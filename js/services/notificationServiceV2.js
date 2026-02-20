/**
 * Notification Service V2
 * 
 * New notification system with:
 * - Hierarchical counter badges (Division -> Lobby -> Tab)
 * - Real-time updates via SSE (Server-Sent Events)
 * - "New" tag on newly uploaded files
 * - Counter persistence and sync
 */

const NotificationServiceV2 = {
  // State
  counters: {
    division: { count: 0, name: '', id: null },
    lobby: { count: 0, name: '', id: null },
    tabs: [],
    notifications: 0,
    total_new_files: 0,
    new_file_ids: []
  },
  
  hierarchy: {},
  lastVisit: null,
  newThreshold: null,
  
  // EventSource for real-time updates
  eventSource: null,
  
  // Polling fallback
  pollInterval: null,
  lastPollTime: null,
  
  // Initialization flag
  isInitialized: false,
  
  /**
   * Initialize the notification service
   */
  init() {
    if (this.isInitialized) return;
    
    console.log('[NotificationServiceV2] Initializing...');
    
    this.setupEventListeners();
    this.fetchCounters();
    
    // Start real-time connection
    this.startRealtimeConnection();
    
    // Listen for user login
    document.addEventListener('userLoggedIn', () => {
      console.log('[NotificationServiceV2] User logged in, starting services...');
      setTimeout(() => {
        this.fetchCounters();
        this.startRealtimeConnection();
      }, 500);
    });
    
    this.isInitialized = true;
    console.log('[NotificationServiceV2] Initialized successfully');
  },
  
  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Note: We don't listen for 'fileUploaded' event here because
    // the old NotificationService already handles it and we don't want
    // duplicate processing. Instead, we rely on the old service to
    // call our handleFileUpload method directly.
    
    // Update counters when window gains focus
    window.addEventListener('focus', () => {
      this.fetchCounters();
    });
    
    // Handle visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.fetchCounters();
      }
    });
    
    // Listen for notificationsUpdated from old service to sync counters
    document.addEventListener('notificationsUpdated', (event) => {
      // Sync with old service counters
      if (window.NotificationService && NotificationService.counters) {
        // Only update if we have valid data
        if (NotificationService.counters.totalNewFiles !== undefined) {
          this.counters.total_new_files = NotificationService.counters.totalNewFiles;
          this.updateUI();
        }
      }
    });
  },
  
  /**
   * Start real-time connection via SSE
   */
  startRealtimeConnection() {
    const user = AuthService.getUser();
    if (!user || (!user.cms && !user.id)) {
      console.log('[NotificationServiceV2] No user logged in, skipping real-time connection');
      return;
    }
    
    // Close existing connection
    this.stopRealtimeConnection();
    
    // Always start polling as primary mechanism (more reliable)
    this.startPolling();
    
    // Try SSE as secondary mechanism
    try {
      const baseUrl = this.getBaseUrl();
      const params = new URLSearchParams({
        user_id: user.id || user.cms,
        division: user.division || '',
        lobby: user.lobby || user.hq || ''
      });
      
      const url = `${baseUrl}/notifications/realtime_updates.php?${params.toString()}`;
      
      this.eventSource = new EventSource(url);
      
      this.eventSource.onopen = () => {
        console.log('[NotificationServiceV2] Real-time connection established');
        // Stop polling if SSE is working
        this.stopPolling();
      };
      
      this.eventSource.addEventListener('connected', (event) => {
        console.log('[NotificationServiceV2] Connected:', JSON.parse(event.data));
      });
      
      this.eventSource.addEventListener('new_files', (event) => {
        const data = JSON.parse(event.data);
        console.log('[NotificationServiceV2] New files received:', data);
        this.handleRealtimeUpdate(data);
      });
      
      this.eventSource.addEventListener('notification', (event) => {
        const data = JSON.parse(event.data);
        console.log('[NotificationServiceV2] New notification received:', data);
        this.handleNotificationUpdate(data);
      });
      
      this.eventSource.addEventListener('heartbeat', (event) => {
        // Heartbeat received, connection is alive
      });
      
      this.eventSource.onerror = (error) => {
        console.error('[NotificationServiceV2] SSE error, falling back to polling');
        // Fall back to polling on error
        this.startPolling();
      };
      
    } catch (error) {
      console.error('[NotificationServiceV2] Failed to start SSE:', error);
      // Polling already started above
    }
  },
  
  /**
   * Stop real-time connection
   */
  stopRealtimeConnection() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
      console.log('[NotificationServiceV2] Real-time connection closed');
    }
  },
  
  /**
   * Start polling fallback
   */
  startPolling() {
    if (this.pollInterval) return;
    
    console.log('[NotificationServiceV2] Starting polling (every 3 seconds)');
    
    // Immediate first fetch
    this.fetchCounters();
    
    this.pollInterval = setInterval(() => {
      this.fetchCounters();
    }, 3000); // Poll every 3 seconds for faster updates
  },
  
  /**
   * Stop polling
   */
  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  },
  
  /**
   * Fetch counters from server
   */
  async fetchCounters() {
    const user = AuthService.getUser();
    if (!user || (!user.cms && !user.id)) {
      return;
    }
    
    try {
      const baseUrl = this.getBaseUrl();
      const params = new URLSearchParams({
        user_id: user.id || user.cms,
        division: user.division || '',
        lobby: user.lobby || user.hq || ''
      });
      
      const url = `${baseUrl}/notifications/get_counters_v2.php?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success && data.counters) {
        const prevTotalNew = this.counters.total_new_files || 0;
        const newTotalNew = data.counters.total_new_files || 0;
        
        this.counters = data.counters;
        this.hierarchy = data.hierarchy || {};
        this.lastVisit = data.last_visit;
        this.newThreshold = data.new_threshold;
        
        // Check if there are new files since last poll
        // Only trigger if: 1) We had previous data (not first fetch), AND 2) Count increased
        const isFirstFetch = prevTotalNew === 0 && this.lastPollTime === null;
        const hasNewFiles = !isFirstFetch && newTotalNew > prevTotalNew;
        
        // Update last poll time
        this.lastPollTime = Date.now();
        
        // Sync counters with old notification service
        if (window.NotificationService) {
          NotificationService.counters = {
            division: data.counters.division?.count || 0,
            lobby: data.counters.lobby?.count || 0,
            tabs: data.counters.tabs || {},
            totalNewFiles: data.counters.total_new_files || 0,
            notifications: data.counters.notifications || 0
          };
          NotificationService.lastVisitTime = data.last_visit;
          NotificationService.updateCounterUI();
          
          // If new files detected, add notification to old service
          if (hasNewFiles && data.hierarchy) {
            this.syncNewFilesToNotificationService(data.hierarchy);
          }
        }
        
        // Dispatch event for UI updates
        document.dispatchEvent(new CustomEvent('notificationCountersUpdated', {
          detail: { 
            counters: this.counters,
            hierarchy: this.hierarchy,
            hasNewFiles: hasNewFiles
          }
        }));
        
        // Update UI
        this.updateUI();
      }
    } catch (error) {
      console.error('[NotificationServiceV2] Failed to fetch counters:', error);
    }
  },
  
  /**
   * Handle real-time update
   */
  handleRealtimeUpdate(data) {
    // Refresh counters to get accurate state
    this.fetchCounters();
    
    // Sync with old notification service
    if (window.NotificationService && data.files && data.files.length > 0) {
      data.files.forEach(file => {
        const notification = {
          id: 'upload_' + file.id + '_' + Date.now(),
          title: 'New File Uploaded',
          message: file.title || file.name || 'New file',
          type: 'info',
          scope: file.lobby_id ? 'lobby' : (file.division_id ? 'division' : 'main'),
          timestamp: file.uploaded_at || new Date().toISOString(),
          read: false,
          fileData: file
        };
        
        // Check if notification already exists
        const exists = NotificationService.serverNotifications.some(n => 
          n.message === notification.message && 
          Math.abs(new Date(n.timestamp) - new Date(notification.timestamp)) < 5000
        );
        
        if (!exists) {
          NotificationService.serverNotifications.unshift(notification);
          NotificationService.unreadCount++;
        }
      });
      
      NotificationService.updateUI();
      
      // Dispatch notificationsUpdated event for dashboard
      document.dispatchEvent(new CustomEvent('notificationsUpdated', {
        detail: {
          notifications: NotificationService.serverNotifications,
          unreadCount: NotificationService.unreadCount,
          success: true
        }
      }));
    }
    
    // Show toast notification for new files
    if (data.files && data.files.length > 0) {
      const fileCount = data.files.length;
      const fileNames = data.files.slice(0, 3).map(f => f.title || f.name).join(', ');
      const moreText = fileCount > 3 ? ` and ${fileCount - 3} more` : '';
      
      showNotification(
        `📁 ${fileCount} new file${fileCount > 1 ? 's' : ''} uploaded: ${fileNames}${moreText}`,
        'info',
        5000
      );
      
      // Play notification sound if enabled
      this.playNotificationSound();
    }
  },
  
  /**
   * Handle notification update
   */
  handleNotificationUpdate(data) {
    this.fetchCounters();
    
    if (data.notifications && data.notifications.length > 0) {
      data.notifications.forEach(notif => {
        showNotification(`🔔 ${notif.title}: ${notif.message}`, 'info', 5000);
      });
      
      this.playNotificationSound();
    }
  },
  
  /**
   * Sync new files from hierarchy to old NotificationService
   * This is called when polling detects new files
   */
  syncNewFilesToNotificationService(hierarchy) {
    if (!window.NotificationService) return;
    
    console.log('[NotificationServiceV2] Syncing new files to notification service:', hierarchy);
    
    // Process each lobby in hierarchy
    Object.entries(hierarchy).forEach(([lobbyName, lobbyData]) => {
      if (lobbyData.tabs) {
        Object.entries(lobbyData.tabs).forEach(([tabName, count]) => {
          if (count > 0) {
            // Create notification for this tab
            const notification = {
              id: 'sync_' + lobbyName + '_' + tabName + '_' + Date.now(),
              title: 'New File Uploaded',
              message: `${count} new file${count > 1 ? 's' : ''} in ${lobbyName} - ${tabName}`,
              type: 'info',
              scope: lobbyName !== 'General' ? 'lobby' : 'division',
              divisionName: this.counters.division?.name,
              lobbyName: lobbyName,
              timestamp: new Date().toISOString(),
              read: false,
              isFromServer: false,
              tabName: tabName
            };
            
            // Check if similar notification already exists (within last 30 seconds)
            const exists = NotificationService.serverNotifications.some(n => 
              n.message === notification.message && 
              Math.abs(new Date() - new Date(n.timestamp)) < 30000
            );
            
            if (!exists) {
              NotificationService.serverNotifications.unshift(notification);
              NotificationService.unreadCount++;
              console.log('[NotificationServiceV2] Added sync notification:', notification.message);
            }
          }
        });
      }
    });
    
    // Update UI and dispatch event
    NotificationService.updateUI();
    document.dispatchEvent(new CustomEvent('notificationsUpdated', {
      detail: {
        notifications: NotificationService.serverNotifications,
        unreadCount: NotificationService.unreadCount,
        success: true
      }
    }));
  },

  /**
   * Handle file upload event
   */
  handleFileUpload(fileData) {
    console.log('[NotificationServiceV2] File uploaded:', fileData);
    
    // Refresh counters immediately
    this.fetchCounters();
    
    // Also trigger old notification service for compatibility
    if (window.NotificationService) {
      // Refresh notifications in old service too
      NotificationService.fetchNotificationsFromServer();
      NotificationService.fetchCounters();
      
      // Add notification to old service's list for bell dropdown
      const notification = {
        id: 'upload_' + Date.now(),
        title: 'New File Uploaded',
        message: fileData.name || 'New file uploaded',
        type: 'info',
        scope: fileData.lobby ? 'lobby' : (fileData.division ? 'division' : 'main'),
        timestamp: new Date().toISOString(),
        read: false,
        fileData: fileData
      };
      
      // Add to beginning of notifications array
      NotificationService.serverNotifications.unshift(notification);
      NotificationService.unreadCount++;
      NotificationService.updateUI();
      
      // Dispatch notificationsUpdated event for dashboard
      document.dispatchEvent(new CustomEvent('notificationsUpdated', {
        detail: {
          notifications: NotificationService.serverNotifications,
          unreadCount: NotificationService.unreadCount,
          success: true
        }
      }));
    }
    
    // Dispatch event for other components
    document.dispatchEvent(new CustomEvent('fileUploadNotification', {
      detail: fileData
    }));
    
    // Show immediate toast notification
    showNotification(`📁 New file uploaded: ${fileData.name || 'File'}`, 'info', 5000);
  },
  
  /**
   * Update UI with counter badges
   */
  updateUI() {
    console.log('[NotificationServiceV2] Updating UI with counters:', this.counters);
    this.updateDivisionBadge();
    this.updateLobbyBadge();
    this.updateTabBadges();
    this.updateNotificationBell();
    this.updateFaviconBadge();
  },
  
  /**
   * Update division counter badge
   */
  updateDivisionBadge() {
    const badge = document.getElementById('divisionCounter');
    if (!badge) {
      console.log('[NotificationServiceV2] Division badge element not found');
      return;
    }
    
    const count = this.counters.division?.count || 0;
    console.log('[NotificationServiceV2] Updating division badge:', count);
    
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count;
      badge.style.display = 'flex';
      badge.classList.add('counter-pulse');
    } else {
      badge.style.display = 'none';
      badge.classList.remove('counter-pulse');
    }
  },
  
  /**
   * Update lobby counter badge
   */
  updateLobbyBadge() {
    const badge = document.getElementById('lobbyCounter');
    if (!badge) return;
    
    const count = this.counters.lobby?.count || 0;
    
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count;
      badge.style.display = 'flex';
      badge.classList.add('counter-pulse');
    } else {
      badge.style.display = 'none';
      badge.classList.remove('counter-pulse');
    }
  },
  
  /**
   * Update tab counter badges
   */
  updateTabBadges() {
    if (!this.counters.tabs || !Array.isArray(this.counters.tabs)) return;
    
    this.counters.tabs.forEach(tab => {
      const section = tab.section;
      const count = parseInt(tab.count) || 0;
      
      // Find tab elements by section name
      const tabElements = document.querySelectorAll(`[data-section="${section}"], [data-tab="${section}"]`);
      
      tabElements.forEach(el => {
        let badge = el.querySelector('.tab-counter');
        
        if (count > 0) {
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'tab-counter';
            el.appendChild(badge);
          }
          
          badge.textContent = count > 99 ? '99+' : count;
          badge.style.display = 'flex';
        } else if (badge) {
          badge.style.display = 'none';
        }
      });
    });
  },
  
  /**
   * Update notification bell badge
   */
  updateNotificationBell() {
    const bell = document.getElementById('notificationBell');
    const badge = document.getElementById('notificationBadge');
    
    if (!bell || !badge) return;
    
    const totalCount = (this.counters.division?.count || 0) + 
                       (this.counters.lobby?.count || 0) + 
                       (this.counters.notifications || 0);
    
    if (totalCount > 0) {
      badge.textContent = totalCount > 99 ? '99+' : totalCount;
      badge.style.display = 'flex';
      bell.classList.add('has-notifications');
    } else {
      badge.style.display = 'none';
      bell.classList.remove('has-notifications');
    }
  },
  
  /**
   * Update favicon with badge
   */
  updateFaviconBadge() {
    const favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) return;
    
    const totalCount = (this.counters.division?.count || 0) + 
                       (this.counters.lobby?.count || 0);
    
    // Set app badge if supported (PWA)
    if ('setAppBadge' in navigator) {
      if (totalCount > 0) {
        navigator.setAppBadge(totalCount).catch(err => {});
      } else {
        navigator.clearAppBadge().catch(err => {});
      }
    }
  },
  
  /**
   * Check if a file is "New" (uploaded since last visit or within 24 hours)
   */
  isFileNew(fileId, uploadedAt) {
    // Check if file ID is in new_file_ids list
    if (this.counters.new_file_ids && this.counters.new_file_ids.includes(parseInt(fileId))) {
      return true;
    }
    
    // Check by timestamp (within 24 hours)
    if (uploadedAt && this.newThreshold) {
      return new Date(uploadedAt) > new Date(this.newThreshold);
    }
    
    return false;
  },
  
  /**
   * Mark a file as viewed
   */
  async markFileAsViewed(fileId) {
    const user = AuthService.getUser();
    if (!user || !fileId) return;
    
    try {
      const baseUrl = this.getBaseUrl();
      const response = await fetch(`${baseUrl}/notifications/mark_file_viewed.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id || user.cms,
          file_id: fileId
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Remove file from new_file_ids
        const idx = this.counters.new_file_ids.indexOf(parseInt(fileId));
        if (idx > -1) {
          this.counters.new_file_ids.splice(idx, 1);
        }
        
        // Refresh counters
        this.fetchCounters();
      }
    } catch (error) {
      console.error('[NotificationServiceV2] Failed to mark file as viewed:', error);
    }
  },
  
  /**
   * Mark all files in a section as viewed
   */
  async markSectionAsViewed(section) {
    const user = AuthService.getUser();
    if (!user || !section) return;
    
    try {
      const baseUrl = this.getBaseUrl();
      const response = await fetch(`${baseUrl}/notifications/mark_file_viewed.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id || user.cms,
          mark_all: true,
          section: section
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        this.fetchCounters();
      }
    } catch (error) {
      console.error('[NotificationServiceV2] Failed to mark section as viewed:', error);
    }
  },
  
  /**
   * Play notification sound
   */
  playNotificationSound() {
    // Check if sound is enabled (could be stored in user preferences)
    const soundEnabled = localStorage.getItem('notification_sound') !== 'false';
    if (!soundEnabled) return;
    
    try {
      const audio = new Audio('assets/sounds/notification.mp3');
      audio.volume = 0.5;
      audio.play().catch(err => {
        // Ignore autoplay errors
      });
    } catch (error) {
      // Ignore sound errors
    }
  },
  
  /**
   * Get base URL for API calls
   */
  getBaseUrl() {
    if (typeof Api !== 'undefined' && Api.getBaseUrl) {
      return Api.getBaseUrl();
    }
    return '/api';
  },
  
  /**
   * Get current counters
   */
  getCounters() {
    return this.counters;
  },
  
  /**
   * Get hierarchical data
   */
  getHierarchy() {
    return this.hierarchy;
  },
  
  /**
   * Destroy the service
   */
  destroy() {
    this.stopRealtimeConnection();
    this.stopPolling();
    this.isInitialized = false;
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    NotificationServiceV2.init();
  }, 100);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  NotificationServiceV2.destroy();
});
