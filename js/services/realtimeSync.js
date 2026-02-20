/**
 * Real-time Synchronization Service
 * 
 * Provides real-time updates for file uploads, deletions, and edits
 * using Server-Sent Events (SSE) for efficient bidirectional communication.
 */

const RealtimeSyncService = {
  eventSource: null,
  isConnected: false,
  reconnectAttempts: 0,
  maxReconnectAttempts: 5,
  reconnectDelay: 3000,
  reconnectTimer: null,
  lastCheckTime: null,
  pollingInterval: null,
  pollingDelay: 10000, // 10 seconds
  currentView: null, // Track current view to avoid unnecessary refreshes
  
  // Callbacks for different update types
  callbacks: {
    fileUpload: [],
    fileDelete: [],
    fileEdit: [],
    notification: [],
    popup: [],
    connect: [],
    disconnect: [],
    error: []
  },

  /**
   * Initialize the real-time sync service
   */
  init() {
    console.log('[RealtimeSync] Initializing...');
    
    // Check if user is logged in
    const user = AuthService.getUser();
    if (!user || (!user.id && !user.cms)) {
      console.log('[RealtimeSync] No user logged in or user ID missing, skipping initialization');
      return;
    }
    
    this.lastCheckTime = new Date().toISOString().slice(0, 19).replace('T', ' ');
    this.connect();
    this.startPolling(); // Start 10-second polling
    
    // Listen for auth changes
    document.addEventListener('userLoggedIn', () => {
      console.log('[RealtimeSync] User logged in, connecting...');
      // Delay connection to ensure user data is fully loaded
      setTimeout(() => {
        this.connect();
        this.startPolling();
      }, 1000);
    });
    
    document.addEventListener('userLoggedOut', () => {
      console.log('[RealtimeSync] User logged out, disconnecting...');
      this.disconnect();
      this.stopPolling();
    });
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        console.log('[RealtimeSync] Page visible, checking connection...');
        if (!this.isConnected) {
          this.connect();
        } else {
          // Force a sync check when page becomes visible
          this.triggerManualSync();
        }
      }
    });
  },

  /**
   * Connect to the SSE endpoint
   */
  connect() {
    if (this.eventSource) {
      console.log('[RealtimeSync] Already connected or connecting');
      return;
    }
    
    const user = AuthService.getUser();
    if (!user || (!user.id && !user.cms)) {
      console.log('[RealtimeSync] Cannot connect: No user or user ID missing');
      return;
    }
    
    const userId = user.id || user.cms;
    console.log('[RealtimeSync] User ID:', userId);
    
    // Build SSE URL with user parameters
    const baseUrl = this.getBaseUrl();
    const params = new URLSearchParams({
      user_id: userId,
      last_check: this.lastCheckTime || new Date(Date.now() - 86400000).toISOString().slice(0, 19).replace('T', ' ')
    });
    
    if (user.division) {
      params.append('division', user.division);
    }
    if (user.lobby || user.hq) {
      params.append('lobby', user.lobby || user.hq);
    }
    
    const url = `${baseUrl}/system/updates.php?${params.toString()}`;
    console.log('[RealtimeSync] Connecting to:', url);
    
    try {
      this.eventSource = new EventSource(url);
      
      // Connection opened
      this.eventSource.onopen = () => {
        console.log('[RealtimeSync] Connection established');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.triggerCallbacks('connect', { timestamp: new Date() });
      };
      
      // Connected event
      this.eventSource.addEventListener('connected', (event) => {
        const data = JSON.parse(event.data);
        console.log('[RealtimeSync] Connected:', data);
      });
      
      // Update event - main event for file/notification updates
      this.eventSource.addEventListener('update', (event) => {
        const data = JSON.parse(event.data);
        console.log('[RealtimeSync] Update received:', data);
        this.handleUpdate(data);
      });
      
      // Heartbeat event
      this.eventSource.addEventListener('heartbeat', (event) => {
        const data = JSON.parse(event.data);
        this.lastCheckTime = data.timestamp;
        console.log('[RealtimeSync] Heartbeat:', data.timestamp);
      });
      
      // Error event
      this.eventSource.addEventListener('error', (event) => {
        const data = event.data ? JSON.parse(event.data) : { error: 'Unknown error' };
        console.error('[RealtimeSync] Server error:', data);
        this.triggerCallbacks('error', data);
      });
      
      // Connection error
      this.eventSource.onerror = (error) => {
        console.error('[RealtimeSync] Connection error:', error);
        this.isConnected = false;
        this.triggerCallbacks('error', { error: 'Connection error' });
        
        // Close current connection
        if (this.eventSource) {
          this.eventSource.close();
          this.eventSource = null;
        }
        
        // Attempt reconnection
        this.attemptReconnect();
      };
      
    } catch (error) {
      console.error('[RealtimeSync] Failed to create EventSource:', error);
      this.attemptReconnect();
    }
  },

  /**
   * Disconnect from the SSE endpoint
   */
  disconnect() {
    console.log('[RealtimeSync] Disconnecting...');
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.triggerCallbacks('disconnect', { timestamp: new Date() });
  },

  /**
   * Attempt to reconnect with exponential backoff
   */
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('[RealtimeSync] Max reconnection attempts reached');
      return;
    }
    
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`[RealtimeSync] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  },

  /**
   * Handle incoming updates from the server
   */
  handleUpdate(data) {
    if (!data.updates) return;
    
    // Handle file updates
    if (data.updates.files && data.updates.files.length > 0) {
      data.updates.files.forEach(fileUpdate => {
        console.log('[RealtimeSync] File update:', fileUpdate);
        
        switch (fileUpdate.action) {
          case 'upload':
            this.triggerCallbacks('fileUpload', fileUpdate);
            break;
          case 'delete':
            this.triggerCallbacks('fileDelete', fileUpdate);
            break;
          case 'edit':
            this.triggerCallbacks('fileEdit', fileUpdate);
            break;
        }
      });
    }
    
    // Handle notifications
    if (data.updates.notifications && data.updates.notifications.length > 0) {
      data.updates.notifications.forEach(notification => {
        console.log('[RealtimeSync] Notification:', notification);
        this.triggerCallbacks('notification', notification);
      });
    }
    
    // Handle popups
    if (data.updates.popups && data.updates.popups.length > 0) {
      data.updates.popups.forEach(popup => {
        console.log('[RealtimeSync] Popup:', popup);
        this.triggerCallbacks('popup', popup);
      });
    }
    
    // Update last check time
    if (data.timestamp) {
      this.lastCheckTime = data.timestamp;
    }
  },

  /**
   * Trigger manual sync - useful when page becomes visible
   */
  triggerManualSync() {
    console.log('[RealtimeSync] Triggering manual sync');
    
    // Refresh content for current view
    if (window.ContentManagementService) {
      ContentManagementService.syncAllContent();
    }
    
    // Refresh notifications
    if (window.NotificationService) {
      NotificationService.fetchNotificationsFromServer();
    }
  },

  /**
   * Start polling for updates every 10 seconds
   */
  startPolling() {
    // Clear any existing interval
    this.stopPolling();
    
    console.log(`[RealtimeSync] Starting 10-second polling`);
    
    this.pollingInterval = setInterval(() => {
      this.poll();
    }, this.pollingDelay);
  },

  /**
   * Stop polling
   */
  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      console.log('[RealtimeSync] Polling stopped');
    }
  },

  /**
   * Poll for updates without disrupting UI
   */
  async poll() {
    const user = AuthService.getUser();
    if (!user || (!user.id && !user.cms)) {
      return;
    }
    
    try {
      // Silently refresh current view's content
      if (this.currentView) {
        console.log('[RealtimeSync] Polling update for view:', this.currentView);
        
        // Refresh files for current view without UI disruption
        if (window.ContentManagementService) {
          await ContentManagementService.refreshCurrentView(this.currentView);
        }
      }
      
      // Always refresh notifications (silent)
      if (window.NotificationService) {
        await NotificationService.silentRefresh();
      }
    } catch (error) {
      console.error('[RealtimeSync] Polling error:', error);
    }
  },

  /**
   * Set current view for targeted refresh
   */
  setCurrentView(viewInfo) {
    this.currentView = viewInfo;
    console.log('[RealtimeSync] Current view set:', viewInfo);
  },

  /**
   * Register a callback for a specific event type
   */
  on(eventType, callback) {
    if (this.callbacks[eventType]) {
      this.callbacks[eventType].push(callback);
      
      // Return unsubscribe function
      return () => {
        const index = this.callbacks[eventType].indexOf(callback);
        if (index > -1) {
          this.callbacks[eventType].splice(index, 1);
        }
      };
    }
    console.warn('[RealtimeSync] Unknown event type:', eventType);
    return () => {};
  },

  /**
   * Trigger all callbacks for an event type
   */
  triggerCallbacks(eventType, data) {
    if (this.callbacks[eventType]) {
      this.callbacks[eventType].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('[RealtimeSync] Callback error:', error);
        }
      });
    }
  },

  /**
   * Get the base API URL
   */
  getBaseUrl() {
    // Use the same logic as ApiService
    const pathname = window.location.pathname;
    const pathParts = pathname.split('/').filter(part => part && part !== 'null' && part !== 'undefined');
    
    if (pathParts.length > 0) {
      const firstDir = pathParts[0];
      if (firstDir && firstDir.toLowerCase().includes('nwr') && 
          (firstDir.toLowerCase().includes('chalak') || firstDir.toLowerCase().includes('mitra'))) {
        return `/${firstDir}/api`;
      }
    }
    return '/api';
  },

  /**
   * Check if currently connected
   */
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      lastCheckTime: this.lastCheckTime
    };
  }
};

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Delay initialization to ensure AuthService and user data are ready
  setTimeout(() => {
    RealtimeSyncService.init();
    
    // Keep checking if user logs in later (for crew who login after page load)
    const checkLoginInterval = setInterval(() => {
      const user = AuthService.getUser();
      if (user && (user.id || user.cms)) {
        if (!RealtimeSyncService.pollingInterval) {
          console.log('[RealtimeSync] User detected, starting polling...');
          RealtimeSyncService.lastCheckTime = new Date().toISOString().slice(0, 19).replace('T', ' ');
          RealtimeSyncService.startPolling();
        }
        clearInterval(checkLoginInterval);
      }
    }, 1000);
  }, 2000); // Increased to 2 seconds to ensure user data is loaded
});

// Make available globally
window.RealtimeSyncService = RealtimeSyncService;

// Create alias for backward compatibility
window.RealtimeSyncV2 = {
  setCurrentView: (tabId, tabName, lobby, division) => {
    // Forward to main service
    RealtimeSyncService.setCurrentView({ tabId, tabName, lobby, division });
  },
  stopPolling: () => {
    RealtimeSyncService.stopPolling();
  },
  clearCurrentView: () => {
    RealtimeSyncService.setCurrentView(null);
  }
};
