// Notification Service
const NotificationService = {
  // Cache for server notifications
  serverNotifications: [],
  unreadCount: 0,
  lastFetchTime: null,
  fetchInterval: null,
  
  // Counters for hierarchical badges
  counters: {
    division: 0,
    lobby: 0,
    tabs: {},
    totalNewFiles: 0
  },
  
  // Last visit timestamp for "New" badges
  lastVisitTime: null,

  // Initialize notification service
  init() {
    this.setupEventListeners();
    this.loadNotifications();
    this.updateUI();
    this.initPushNotifications();
    this.requestNotificationPermission();

    // Subscribe logged-in user to OneSignal tags
    this.subscribeUserToTags();

    // Start periodic fetch from server
    this.startPeriodicFetch();
    
    // Listen for user login to start fetching
    document.addEventListener('userLoggedIn', () => {
      console.log('[NotificationService] User logged in, starting fetch...');
      setTimeout(() => {
        this.fetchNotificationsFromServer();
        this.fetchCounters();
      }, 500);
    });
  },

  // Start periodic fetch of notifications from server
  startPeriodicFetch() {
    // Clear existing interval
    if (this.fetchInterval) {
      clearInterval(this.fetchInterval);
    }

    // Fetch immediately
    this.fetchNotificationsFromServer();
    this.fetchCounters();

    // Then fetch every 3 seconds for real-time updates
    // This balances real-time feel with server load
    this.fetchInterval = setInterval(() => {
      this.fetchNotificationsFromServer();
    }, 3000);
    
    // Also fetch counters on the same interval for sync
    setInterval(() => {
      this.fetchCounters();
    }, 3000);
  },

  // Fetch notification counters from server
  async fetchCounters() {
    const user = AuthService.getUser();
    if (!user || (!user.cms && !user.id)) {
      return;
    }

    try {
      const response = await Api.request('/notifications/get_counters.php', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Build query string manually if request method doesn't work
      const baseUrl = Api.getBaseUrl ? Api.getBaseUrl() : '/api';
      const params = new URLSearchParams({
        user_id: user.id || user.cms,
        division: user.division || '',
        lobby: user.lobby || user.hq || ''
      });
      
      const url = `${baseUrl}/notifications/get_counters.php?${params.toString()}`;
      const counterResponse = await fetch(url);
      const data = await counterResponse.json();

      if (data.success && data.counters) {
        this.counters = {
          division: data.counters.division || 0,
          lobby: data.counters.lobby || 0,
          tabs: data.counters.tabs || {},
          totalNewFiles: data.counters.total_new_files || 0,
          notifications: data.counters.notifications || 0
        };
        this.lastVisitTime = data.last_visit;
        
        // Dispatch event for UI updates
        document.dispatchEvent(new CustomEvent('notificationCountersUpdated', {
          detail: { counters: this.counters }
        }));
        
        // Update UI with counters
        this.updateCounterUI();
      }
    } catch (error) {
      console.error('Failed to fetch counters:', error);
    }
  },

  // Update UI with counter badges
  updateCounterUI() {
    // Update divisions nav badge
    if (this.counters.totalNewFiles > 0) {
      const divisionsCounter = document.getElementById('divisionsCounter');
      if (divisionsCounter) {
        divisionsCounter.textContent = this.counters.totalNewFiles > 99 ? '99+' : this.counters.totalNewFiles;
        divisionsCounter.style.display = 'flex';
      }
    } else {
      const divisionsCounter = document.getElementById('divisionsCounter');
      if (divisionsCounter) {
        divisionsCounter.style.display = 'none';
      }
    }
    
    // Update division badge
    this.updateBadge('divisionCounter', this.counters.division);
    
    // Update lobby badge
    this.updateBadge('lobbyCounter', this.counters.lobby);
    
    // Update tab badges
    if (this.counters.tabs && Array.isArray(this.counters.tabs)) {
      this.counters.tabs.forEach(tab => {
        if (tab.section && tab.count > 0) {
          this.updateTabBadge(tab.section, tab.count);
        }
      });
    }
  },

  // Update a specific badge element
  updateBadge(elementId, count) {
    let badge = document.getElementById(elementId);
    if (!badge) {
      // Try to find or create badge for navigation items
      return;
    }
    
    if (count > 0) {
      badge.textContent = count > 99 ? '99+' : count;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  },

  // Update tab-specific badge
  updateTabBadge(sectionName, count) {
    // Find tab elements by section name and update their badges
    const tabElements = document.querySelectorAll(`[data-section="${sectionName}"], [data-tab="${sectionName}"]`);
    tabElements.forEach(el => {
      let badge = el.querySelector('.tab-counter');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'tab-counter';
        badge.style.cssText = `
          background: linear-gradient(135deg, #ff4757 0%, #ff6b81 100%);
          color: white;
          font-size: 10px;
          font-weight: 700;
          min-width: 18px;
          height: 18px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: 8px;
          padding: 0 5px;
        `;
        el.appendChild(badge);
      }
      
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    });
  },

  // Mark a file as viewed (removes "New" badge)
  async markFileAsViewed(fileId) {
    const user = AuthService.getUser();
    if (!user || !fileId) return;

    try {
      const baseUrl = Api.getBaseUrl ? Api.getBaseUrl() : '/api';
      await fetch(`${baseUrl}/notifications/mark_read.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id || user.cms,
          file_id: fileId,
          action: 'mark_file_viewed'
        })
      });
      
      // Refresh counters
      this.fetchCounters();
    } catch (error) {
      console.error('Failed to mark file as viewed:', error);
    }
  },

  // Check if a file is "New" (uploaded since last visit)
  isFileNew(uploadedAt) {
    if (!this.lastVisitTime || !uploadedAt) return false;
    return new Date(uploadedAt) > new Date(this.lastVisitTime);
  },

  // Fetch notifications from server
  async fetchNotificationsFromServer() {
    const user = AuthService.getUser();

    // Ensure we don't return silently, as that causes infinite spinners
    if (!user || (!user.cms && !user.id)) {
      console.warn('Cannot fetch notifications: User ID/CMS missing');
      document.dispatchEvent(new CustomEvent('notificationsUpdated', {
        detail: {
          notifications: [],
          unreadCount: 0,
          success: false,
          error: 'User ID missing'
        }
      }));
      return;
    }

    try {
      // console.log('🔔 Fetching notifications for user:', {
      //   userId: user.id || user.cms,
      //   role: user.role,
      //   division: user.division,
      //   lobby: user.lobby || user.hq
      // });

      const response = await Api.getNotifications(user.id || user.cms, {
        role: user.role,
        division: user.division,
        lobby: user.lobby || user.hq,
        limit: 50,
        _t: Date.now() // Prevent caching
      });

      console.log('📥 Notifications response:', {
        success: response.success,
        count: response.count,
        unread: response.unread_count,
        userDivisionId: response.user_division_id,
        userLobbyId: response.user_lobby_id
      });

      if (response.success && response.notifications) {
        // Convert server notifications to local format
        const serverNotifications = response.notifications.map(n => ({
          id: n.id,
          title: n.title,
          message: n.message,
          type: n.type,
          scope: n.scope,
          divisionName: n.division_name,
          lobbyName: n.lobby_name,
          createdBy: n.created_by_name,
          timestamp: n.created_at,
          read: parseInt(n.is_read) === 1,
          isFromServer: true
        }));
        
        // Preserve local notifications (upload notifications that haven't been synced to server yet)
        // These are notifications added by triggerFileNotification for real-time display
        const localNotifications = this.serverNotifications.filter(n => 
          !n.isFromServer && !n.read && 
          new Date() - new Date(n.timestamp) < 300000 // Keep local notifications for 5 minutes
        );
        
        // Merge server notifications with local notifications
        // Local notifications take precedence (they're newer)
        const serverIds = new Set(serverNotifications.map(n => n.id));
        const uniqueLocalNotifications = localNotifications.filter(n => !serverIds.has(n.id));
        
        this.serverNotifications = [...uniqueLocalNotifications, ...serverNotifications];

        console.log('📊 Notifications by scope:', this.getNotificationsByScope());
        console.log('[NotificationService] Merged notifications:', {
          serverCount: serverNotifications.length,
          localCount: uniqueLocalNotifications.length,
          totalCount: this.serverNotifications.length
        });

        this.unreadCount = response.unread_count || 0;
        this.lastFetchTime = new Date();
        this.updateUI();

        // Check if dropdown is open and update it
        const dropdown = document.getElementById('notificationDropdown');
        if (dropdown && dropdown.style.display === 'block') {
          this.renderNotifications();
        }

        // Dispatch event for dashboard widget
        document.dispatchEvent(new CustomEvent('notificationsUpdated', {
          detail: {
            notifications: this.serverNotifications,
            unreadCount: this.unreadCount,
            success: true
          }
        }));
      } else {
        // Even if success is false (e.g. API error handled gracefully), dispatch event to stop spinner
        document.dispatchEvent(new CustomEvent('notificationsUpdated', {
          detail: {
            notifications: this.serverNotifications || [],
            unreadCount: this.unreadCount || 0,
            success: false
          }
        }));
      }
    } catch (error) {
      console.error('Failed to fetch notifications from server:', error);
      // Dispatch event to stop spinner on error
      document.dispatchEvent(new CustomEvent('notificationsUpdated', {
        detail: {
          notifications: this.serverNotifications || [],
          unreadCount: this.unreadCount || 0,
          success: false,
          error: error.message
        }
      }));
    }
  },

  /**
   * Silent refresh - fetch notifications without updating UI
   * Used by 10-second polling to avoid disruption
   */
  async silentRefresh() {
    const user = AuthService.getUser();
    if (!user || (!user.cms && !user.id)) {
      return;
    }

    try {
      const response = await Api.getNotifications(user.id || user.cms, {
        role: user.role,
        division: user.division,
        lobby: user.lobby || user.hq,
        limit: 50,
        _t: Date.now()
      });

      if (response.success && response.notifications) {
        const newNotifications = response.notifications.map(n => ({
          id: n.id,
          title: n.title,
          message: n.message,
          type: n.type,
          scope: n.scope,
          divisionName: n.division_name,
          lobbyName: n.lobby_name,
          createdBy: n.created_by_name,
          timestamp: n.created_at,
          read: parseInt(n.is_read) === 1,
          isFromServer: true
        }));

        // Check if there are new notifications (by comparing IDs)
        const hasNewNotifications = newNotifications.some(nn => 
          !this.serverNotifications.find(on => on.id === nn.id)
        );

        if (hasNewNotifications || response.unread_count !== this.unreadCount) {
          // Update data without triggering full UI refresh
          this.serverNotifications = newNotifications;
          this.unreadCount = response.unread_count || 0;
          this.lastFetchTime = new Date();
          
          // Only update the badge count
          this.updateUI();
          
          // Dispatch silent event
          document.dispatchEvent(new CustomEvent('notificationsUpdatedSilent', {
            detail: {
              notifications: this.serverNotifications,
              unreadCount: this.unreadCount,
              success: true
            }
          }));
        }
      }
    } catch (error) {
      console.error('[NotificationService] Silent refresh error:', error);
    }
  },

  // Get notifications grouped by scope (for dashboard widget)
  getNotificationsByScope() {
    // Ensure serverNotifications is an array
    if (!Array.isArray(this.serverNotifications)) {
      console.warn('serverNotifications is not an array, resetting to empty array');
      this.serverNotifications = [];
    }

    const mainNotices = [];
    const divisionNotices = [];
    const lobbyNotices = [];

    this.serverNotifications.forEach(n => {
      if (n.read) return; // Skip read notifications

      if (n.scope === 'main') {
        mainNotices.push(n);
      } else if (n.scope === 'division') {
        divisionNotices.push(n);
      } else if (n.scope === 'lobby') {
        lobbyNotices.push(n);
      }
    });

    return { mainNotices, divisionNotices, lobbyNotices };
  },

  // Subscribe user to OneSignal tags for targeted notifications
  async subscribeUserToTags() {
    // Wait a bit for auth service to initialize
    setTimeout(async () => {
      const user = AuthService.getUser();
      if (user && window.PushNotificationService) {
        await PushNotificationService.subscribeUserToTags(user);
      }
    }, 1000);
  },

  // Request notification permission
  requestNotificationPermission() {
    if (!('Notification' in window)) {
      console.log('Browser does not support notifications');
      return;
    }

    if (Notification.permission === 'default') {
      // Ask user for permission
      Notification.requestPermission().then(function (permission) {
        if (permission === 'granted') {
          console.log('Notification permission granted');
        } else {
          console.log('Notification permission denied');
        }
      });
    }
  },

  // Initialize push notifications (OneSignal)
  initPushNotifications() {
    // Check if we're in a browser environment
    if (typeof window !== 'undefined' && window.OneSignal) {
      this.setupOneSignal();
    } else {
      // Load OneSignal SDK if not already loaded
      this.loadOneSignalSDK();
    }
  },

  // Load OneSignal SDK
  loadOneSignalSDK() {
    // Only load on secure contexts (HTTPS or localhost)
    if (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      const script = document.createElement('script');
      script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
      script.defer = true;
      script.async = true;
      script.onload = () => {
        this.setupOneSignal();
      };
      document.head.appendChild(script);
    }
  },

  // Setup OneSignal
  setupOneSignal() {
    if (typeof window !== 'undefined' && window.OneSignal) {
      window.OneSignalDeferred = window.OneSignalDeferred || [];

      window.OneSignalDeferred.push(function (OneSignal) {
        OneSignal.init({
          appId: APP_CONFIG.onesignal.appId, // Use app config for OneSignal app ID
          allowLocalhostAsSecureOrigin: true,
          promptOptions: {
            // Custom prompt options
            actionMessage: 'Do you want to receive notifications about new files and updates?',
            acceptButton: 'Allow',
            cancelButton: 'No Thanks',
            enable: true
          },
          notificationClickHandlerMatch: 'origin',
          notificationClickHandlerAction: 'navigate',
          // Additional OneSignal configuration
          autoResubscribe: true,
          autoPrompt: false, // We'll handle prompts manually
          webhooks: {
            cors: true
          }
        });

        OneSignal.on('subscriptionChange', function (isSubscribed) {
          console.log('User is subscribed to OneSignal:', isSubscribed);
        });

        // Handle notification received
        OneSignal.on('notificationDisplay', function (notification) {
          console.log('Notification displayed:', notification);
        });

        // Handle notification clicked
        OneSignal.on('notificationClick', function (event) {
          console.log('Notification clicked:', event);
          // You can handle custom notification click behavior here
          // event.notification is the notification object
        });
      });
    }
  },

  // Setup event listeners
  setupEventListeners() {
    // Listen for file uploads to trigger notifications
    document.addEventListener('fileUploaded', (event) => {
      this.handleFileUpload(event.detail);
    });

    // Update notifications when window gains focus
    window.addEventListener('focus', () => {
      console.log('🔔 Window focused, fetching notifications...');
      this.fetchNotificationsFromServer();
    });
  },

  // Handle file upload notification
  handleFileUpload(fileData) {
    const user = AuthService.getUser();
    if (!user || user.role !== 'crew') return;

    // Check if the file is relevant to this crew member's division/lobby
    if (this.isRelevantNotification(user, fileData)) {
      this.addNotification({
        id: Date.now().toString(),
        type: 'file_upload',
        title: 'New File Uploaded',
        message: fileData.name || 'New file',
        fileData: fileData,
        timestamp: new Date().toISOString(),
        read: false
      });
    }
  },

  // Check if notification is relevant to user
  isRelevantNotification(user, fileData) {
    // For file uploads, check if the file is in the user's division or lobby
    if (fileData.division && user.division && fileData.division.toLowerCase() === user.division.toLowerCase()) {
      return true;
    }

    // Check if it's in a lobby that belongs to user's division
    if (fileData.lobby && user.division) {
      const lobbies = APP_CONFIG.lobbies[user.division] || [];
      return lobbies.some(lobby => lobby.toLowerCase().includes(fileData.lobby.toLowerCase()) ||
        fileData.lobby.toLowerCase().includes(lobby.toLowerCase()));
    }

    // Check if it's in a section that belongs to user's division
    if (fileData.section && user.division) {
      // If file is in a division section, check if it matches user's division
      return fileData.section.toLowerCase().includes(user.division.toLowerCase()) ||
        user.division.toLowerCase().includes(fileData.section.toLowerCase());
    }

    return false;
  },

  // Add a new notification
  addNotification(notification) {
    if (!this.serverNotifications) {
      this.serverNotifications = [];
    }
    this.serverNotifications.unshift(notification);
    if (!notification.read) {
      this.unreadCount = (this.unreadCount || 0) + 1;
    }
    this.updateUI();

    showNotification(`🔔 ${notification.title}: ${notification.message}`, 'info');

    this.sendPushNotification(notification);

    document.dispatchEvent(new CustomEvent('notificationsUpdated', {
      detail: {
        notifications: this.serverNotifications,
        unreadCount: this.unreadCount
      }
    }));
  },

  // Send push notification via OneSignal
  sendPushNotification(notification) {
    if (typeof window !== 'undefined' && window.OneSignalPush) {
      window.OneSignalPush.push(function () {
        // Check if user is subscribed to push notifications
        window.OneSignalPush.isPushNotificationsEnabled().then(function (isEnabled) {
          if (isEnabled) {
            // Send notification via OneSignal
            // Note: For actual OneSignal push notifications, you'd typically send from your server
            // This is a client-side notification that appears immediately
            console.log('Sending push notification:', notification);

            // Show a local notification if user is subscribed
            if ('serviceWorker' in navigator && 'PushManager' in window) {
              // Browser native push notification approach
              NotificationService.showNativeNotification(notification);
            }
          }
        });
      });
    }
  },

  // Show native browser notification
  showNativeNotification(notification) {
    // Check if browser supports notifications
    if (!('Notification' in window)) {
      console.log('Browser does not support notifications');
      return;
    }

    // Check if user has granted permission
    if (Notification.permission === 'granted') {
      // Create notification
      const notificationOptions = {
        body: notification.message,
        icon: '/icon-192x192.png', // Default icon
        badge: '/icon-192x192.png',
        tag: notification.id,
        data: {
          url: '/divisions', // Default URL to open when notification is clicked
          fileData: notification.fileData || null
        }
      };

      // Show notification
      new Notification(notification.title, notificationOptions);
    } else if (Notification.permission !== 'denied') {
      // Request permission
      Notification.requestPermission().then(function (permission) {
        if (permission === 'granted') {
          const notificationOptions = {
            body: notification.message,
            icon: '/icon-192x192.png',
            badge: '/icon-192x192.png',
            tag: notification.id,
            data: {
              url: '/divisions',
              fileData: notification.fileData || null
            }
          };
          new Notification(notification.title, notificationOptions);
        }
      });
    }
  },

  getNotifications() {
    return this.serverNotifications || [];
  },

  saveNotifications(notifications) {
    this.serverNotifications = notifications || [];
  },

  // Mark notification as read
  async markAsRead(notificationId) {
    const user = AuthService.getUser();
    if (!user) return;

    const serverNotification = this.serverNotifications.find(n => n.id == notificationId);
    if (serverNotification) {
      serverNotification.read = true;

      // Send to server
      try {
        await Api.markNotificationRead(user.id || user.cms, notificationId);
        this.unreadCount = Math.max(0, this.unreadCount - 1);
      } catch (error) {
        console.error('Failed to mark notification as read on server:', error);
      }
    }

    this.updateUI();

    // Dispatch event to update dashboard widget
    document.dispatchEvent(new CustomEvent('notificationsUpdated', {
      detail: {
        notifications: this.serverNotifications,
        unreadCount: this.unreadCount
      }
    }));
  },

  // Mark all notifications as read
  async markAllAsRead() {
    const user = AuthService.getUser();
    if (!user) return;

    this.serverNotifications.forEach(n => n.read = true);

    // Send to server
    try {
      await Api.markNotificationRead(user.id || user.cms, null, true);
      this.unreadCount = 0;
    } catch (error) {
      console.error('Failed to mark all notifications as read on server:', error);
    }

    this.updateUI();

    // Dispatch event to update dashboard widget
    document.dispatchEvent(new CustomEvent('notificationsUpdated', {
      detail: {
        notifications: this.serverNotifications,
        unreadCount: this.unreadCount
      }
    }));
  },

  loadNotifications() {
    this.serverNotifications = [];
    this.unreadCount = 0;
  },

  // Update UI elements
  updateUI() {
    const user = AuthService.getUser();
    const bell = document.getElementById('notificationBell');
    const badge = document.getElementById('notificationBadge');

    console.log('🔔 NotificationService.updateUI called:', {
      hasUser: !!user,
      hasBell: !!bell,
      userId: user?.cms || user?.id,
      userRole: user?.role
    });

    if (!user || !bell) {
      console.log('⚠️ Bell not shown - user:', !!user, 'bell element:', !!bell);
      if (bell) bell.style.display = 'none';
      return;
    }

    // Show notification bell for all logged-in users
    bell.style.display = 'flex';
    console.log('✅ Bell displayed for user:', user.name || user.cms);

    // Use server unread count if available, otherwise calculate from local
    const unreadCount = this.unreadCount || this.getUnreadCount();

    if (badge) {
      if (unreadCount > 0) {
        badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
        badge.style.display = 'flex';
        // Add animation when count changes
        badge.style.animation = 'none';
        badge.offsetHeight; // Trigger reflow
        badge.style.animation = 'badgePulse 2s infinite';
      } else {
        badge.style.display = 'none';
      }

      // Update favicon badge
      this.updateFaviconBadge(unreadCount);
    }
  },

  // Update favicon with badge
  updateFaviconBadge(count) {
    const favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) return;

    // Also try to update apple touch icon if it exists
    const touchIcon = document.querySelector('link[rel="apple-touch-icon"]');

    // Set app badge if supported
    if ('setAppBadge' in navigator) {
      if (count > 0) {
        navigator.setAppBadge(count).catch(err => console.error('Error setting app badge:', err));
      } else {
        navigator.clearAppBadge().catch(err => console.error('Error clearing app badge:', err));
      }
    }

    // If no count, reset to original but keep it round-ish if we can
    // The user said "fevicon and touch app icons show in round spahe".
    // So we should ALWAYS generate the round icon, even if count is 0.

    const generateIcon = (imageSrc, badgeCount) => {
      const image = new Image();
      image.crossOrigin = 'Anonymous';
      image.src = imageSrc;

      image.onload = () => {
        const size = 64; // Use higher resolution for better quality
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // 1. Draw rounded icon
        ctx.save();
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(image, 0, 0, size, size);
        ctx.restore();

        // 2. Draw badge if count > 0
        if (badgeCount > 0) {
          const badgeSize = size * 0.45;
          const x = size - badgeSize;
          const y = 0; // Top right corner

          ctx.beginPath();
          ctx.arc(x + badgeSize / 2, y + badgeSize / 2, badgeSize / 2, 0, 2 * Math.PI);
          ctx.fillStyle = '#ff4757'; // Red
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3; // Thicker border for high res
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = `bold ${badgeSize * 0.6}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const countText = badgeCount > 9 ? '9+' : badgeCount.toString();
          ctx.fillText(countText, x + badgeSize / 2, y + badgeSize / 2 + 2);
        }

        const dataUrl = canvas.toDataURL('image/png');
        favicon.href = dataUrl;
        if (touchIcon) touchIcon.href = dataUrl;
      };
    };

    generateIcon('assets/images/appstore.png', count);
  },

  getUnreadCount() {
    return this.unreadCount || 0;
  },

  // Toggle notifications dropdown
  toggleNotifications() {
    const dropdown = document.getElementById('notificationDropdown');
    if (dropdown) {
      dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
      if (dropdown.style.display === 'block') {
        this.renderNotifications();
        // Removed auto-mark-all-read to allow individual reading/hiding
        // this.markAllAsRead(); 
      }
    } else {
      this.createNotificationDropdown();
    }
  },

  // Create notification dropdown
  createNotificationDropdown() {
    // Remove existing dropdown if any
    const existing = document.getElementById('notificationDropdown');
    if (existing) existing.remove();

    const dropdown = document.createElement('div');
    dropdown.id = 'notificationDropdown';
    dropdown.className = 'notification-dropdown';
    dropdown.style.cssText = `
      position: absolute;
      top: 50px;
      right: 0;
      width: 350px;
      max-height: 400px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      z-index: 1000;
      display: block;
      border: 1px solid #e5e7eb;
    `;

    // Add dropdown content
    this.renderNotifications(dropdown);

    // Add close handler
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && e.target.closest('.notification-bell') !== document.querySelector('.notification-bell')) {
        dropdown.remove();
      }
    });

    // Position the dropdown
    const bell = document.querySelector('.notification-bell');
    if (bell) {
      const rect = bell.getBoundingClientRect();
      dropdown.style.top = rect.bottom + 5 + 'px';
      dropdown.style.right = '0px';
    }

    document.body.appendChild(dropdown);
  },

  // Render notifications in dropdown
  renderNotifications(container = null) {
    const dropdown = container || document.getElementById('notificationDropdown');
    if (!dropdown) return;

    // Save scroll position if updating existing dropdown
    const list = dropdown.querySelector('.notification-list');
    const scrollTop = list ? list.scrollTop : 0;

    const allNotifications = this.serverNotifications.filter(n => !n.read);

    // Sort by timestamp descending
    allNotifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Group notifications by scope
    const grouped = {
      main: allNotifications.filter(n => n.scope === 'main'),
      division: allNotifications.filter(n => n.scope === 'division'),
      lobby: allNotifications.filter(n => n.scope === 'lobby')
    };

    const unreadCount = this.unreadCount || this.getUnreadCount();
    const user = AuthService.getUser();

    let html = `
      <div style="padding: 16px; border-bottom: 1px solid #e5e7eb; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3 style="margin: 0; font-size: 16px; color: white; font-weight: 600;">
            <span style="margin-right: 8px;">🔔</span>Notifications ${unreadCount > 0 ? `<span style="background: #ff4757; padding: 2px 8px; border-radius: 12px; font-size: 12px; margin-left: 6px;">${unreadCount}</span>` : ''}
          </h3>
          ${allNotifications.length > 0 ? `<button onclick="NotificationService.markAllAsRead()" style="background: rgba(255,255,255,0.2); border: none; color: white; font-size: 11px; cursor: pointer; padding: 4px 10px; border-radius: 12px;">Mark all read</button>` : ''}
        </div>
        ${user ? `<div style="font-size: 11px; color: rgba(255,255,255,0.8); margin-top: 6px;">📍 ${user.division?.toUpperCase() || 'All'} ${user.hq ? '• ' + user.hq : ''}</div>` : ''}
      </div>
      
      <div class="notification-list" style="max-height: 400px; overflow-y: auto;">`;

    if (allNotifications.length === 0) {
      html += `
          <div style="padding: 32px; text-align: center; color: #6b7280;">
            <div style="font-size: 48px; margin-bottom: 12px;">📭</div>
            <div style="font-weight: 500;">No notifications yet</div>
            <div style="font-size: 12px; margin-top: 4px; color: #9ca3af;">You'll see updates from your division and lobby here</div>
          </div>
        `;
    } else {
      // Helper to render a group
      const renderGroup = (title, items, icon) => {
        if (items.length === 0) return '';

        // Define colors based on group title
        let borderColor, bgHeader;
        if (title.includes('Main')) {
          borderColor = '#f59e0b'; // Yellow-500
          bgHeader = '#fffbeb';    // Amber-50
        } else if (title.includes('Division')) {
          borderColor = '#3b82f6'; // Blue-500
          bgHeader = '#eff6ff';    // Blue-50
        } else {
          borderColor = '#10b981'; // Emerald-500
          bgHeader = '#ecfdf5';    // Emerald-50
        }

        return `
            <div class="notification-group">
                <div style="padding: 8px 16px; background: ${bgHeader}; border-left: 4px solid ${borderColor}; font-weight: 600; font-size: 12px; color: #4b5563; display: flex; align-items: center; gap: 6px; position: sticky; top: 0; z-index: 10;">
                    <span>${icon}</span> ${title} (${items.length})
                </div>
                ${items.map(notification => `
                    <div class="notification-item" style="padding: 14px 16px; border-bottom: 1px solid #f3f4f6; cursor: pointer; ${!notification.read ? 'background: linear-gradient(90deg, #f0f9ff 0%, #ffffff 100%);' : ''} transition: background 0.2s;" 
                         onclick="NotificationService.openNotification('${notification.id}', ${JSON.stringify(notification.fileData || {}).replace(/'/g, '&quot;')})">
                      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                        <div style="flex: 1;">
                          <div style="font-weight: 600; color: #333; font-size: 13px;">${notification.title}</div>
                          <div style="color: #6b7280; font-size: 12px; margin-top: 4px; line-height: 1.4;">${notification.message}</div>
                          <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
                            <span style="color: #9ca3af; font-size: 10px;">🕐 ${this.formatTime(notification.timestamp)}</span>
                            ${notification.createdBy ? `<span style="color: #9ca3af; font-size: 10px;">👤 ${notification.createdBy}</span>` : ''}
                          </div>
                        </div>
                        ${!notification.read ? '<div style="width: 8px; height: 8px; background: #ef4444; border-radius: 50%; margin-top: 6px;"></div>' : ''}
                      </div>
                    </div>
                `).join('')}
            </div>
        `;
      };

      html += renderGroup('Main Notices', grouped.main, '📢');
      html += renderGroup('Division Notices', grouped.division, '🏢');
      html += renderGroup('Lobby Notices', grouped.lobby, '📬');
    }

    html += `</div>`;
    dropdown.innerHTML = html;

    // Restore scroll position
    const newList = dropdown.querySelector('.notification-list');
    if (newList) newList.scrollTop = scrollTop;
  },

  // Get scope icon
  getScopeIcon(scope) {
    switch (scope) {
      case 'main': return '📢';
      case 'division': return '🏢';
      case 'lobby': return '📬';
      default: return '📌';
    }
  },

  // Get scope badge style
  getScopeBadgeStyle(scope) {
    switch (scope) {
      case 'main': return 'background: #fef3c7; color: #92400e;';
      case 'division': return 'background: #dbeafe; color: #1e40af;';
      case 'lobby': return 'background: #d1fae5; color: #065f46;';
      default: return 'background: #f3f4f6; color: #374151;';
    }
  },

  // Get scope label
  getScopeLabel(scope, notification) {
    switch (scope) {
      case 'main': return 'Main Notice';
      case 'division': return notification.divisionName ? `${notification.divisionName} Division` : 'Division';
      case 'lobby': return notification.lobbyName || 'Lobby';
      default: return 'Notice';
    }
  },

  // Format time for display
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    }
  },

  // Open notification (redirect to file view)
  openNotification(notificationId, fileData) {
    this.markAsRead(notificationId);

    // Close dropdown
    const dropdown = document.getElementById('notificationDropdown');
    if (dropdown) {
      dropdown.remove();
    }

    // Attempt to reconstruct fileData if missing (e.g. from dashboard click)
    if (!fileData || !fileData.tabId) {
      const notification = this.serverNotifications.find(n => n.id == notificationId) ||
        this.getNotifications().find(n => n.id == notificationId);

      if (notification) {
        fileData = fileData || {};
        // Set a dummy tabId to ensure we enter the navigation logic
        fileData.tabId = 'auto_nav';

        if (notification.scope === 'division' && notification.divisionName) {
          fileData.division = notification.divisionName;
        } else if (notification.scope === 'lobby' && notification.lobbyName) {
          fileData.lobby = notification.lobbyName;
          // If we have lobby, we likely need division too for context
          if (notification.divisionName) fileData.division = notification.divisionName;
        } else if (notification.scope === 'main') {
          // Main scope logic - usually maps to 'filesPage' with 'files' tab
          fileData.tabId = 'files';
        }
      }
    }

    // Navigate to the relevant page based on file data
    if (fileData && fileData.tabId) {
      // If it's a division tab notification
      if (fileData.division) {
        NavigationService.navigateTo('divisions');
        // We'll need to programmatically navigate to the specific division and tab
        setTimeout(() => {
          if (window.DepartmentsPage) {
            // Load the division details
            window.DepartmentsPage.loadDivisionDetails(fileData.division);

            // If there's a specific section (like lobby section), wait and navigate to it
            if (fileData.section) {
              setTimeout(() => {
                // Try to find and open the specific section
                const sectionBtn = document.querySelector(`[onclick*="${fileData.section}"]`);
                if (sectionBtn) {
                  sectionBtn.click();
                }
              }, 500);
            }
          }
        }, 300);
      } else if (fileData.lobby) {
        // If it's a lobby notification
        NavigationService.navigateTo('divisions');
        setTimeout(() => {
          if (window.DepartmentsPage) {
            // Load the user's division if division isn't specified
            const targetDivision = fileData.division || AuthService.getUser().division;
            window.DepartmentsPage.loadDivisionDetails(targetDivision);

            // Wait for the lobby section to load
            setTimeout(() => {
              // Try to find and click the lobby section
              const lobbyBtn = document.querySelector(`[onclick*="${fileData.lobby}"]`);
              if (lobbyBtn) {
                lobbyBtn.click();
              }
            }, 500);
          }
        }, 300);
      } else {
        // General file navigation - navigate to the specific tab
        NavigationService.navigateTo('filesPage');
        setTimeout(() => {
          if (window.FilesPage) {
            window.FilesPage.render(fileData.tabId, fileData.tabName || 'Files', fileData.lobby);
          }
        }, 300);
      }
    }
  },

  // Trigger notification for file upload (called from content management)
  triggerFileNotification(fileData) {
    // Add notification to the list immediately for real-time display
    const notification = {
      id: 'upload_' + Date.now(),
      title: 'New File Uploaded',
      message: fileData.name || 'New file uploaded',
      type: 'info',
      scope: fileData.lobby ? 'lobby' : (fileData.division ? 'division' : 'main'),
      divisionName: fileData.division,
      lobbyName: fileData.lobby,
      timestamp: new Date().toISOString(),
      read: false,
      isFromServer: false, // Mark as local notification
      fileData: fileData
    };
    
    // Add to beginning of notifications array
    this.serverNotifications.unshift(notification);
    this.unreadCount++;
    
    console.log('[NotificationService] Added notification:', notification);
    console.log('[NotificationService] Total notifications:', this.serverNotifications.length);
    
    this.updateUI();
    
    // Dispatch event for other components
    const event = new CustomEvent('fileUploaded', {
      detail: fileData
    });
    document.dispatchEvent(event);
    
    // Dispatch notificationsUpdated for dashboard widget
    document.dispatchEvent(new CustomEvent('notificationsUpdated', {
      detail: {
        notifications: this.serverNotifications,
        unreadCount: this.unreadCount,
        success: true
      }
    }));

    // Also send targeted push notification to relevant users
    this.sendTargetedPushNotification(fileData);
  },

  // Send targeted push notification to users in specific division/lobby
  async sendTargetedPushNotification(fileData) {
    // Use the dedicated push notification service
    if (window.PushNotificationService) {
      // Try the real API first, fall back to simulation
      const result = await PushNotificationService.sendTargetedPushNotification(fileData);
      if (!result) {
        // If the real API call failed, simulate the notification
        return PushNotificationService.simulatePushNotification(fileData);
      }
      return result;
    } else {
      // Fallback to console logging if service is not available
      console.log('PushNotificationService not available, simulating notification:', {
        division: fileData.division,
        lobby: fileData.lobby,
        fileName: fileData.name
      });

      return {
        success: true,
        message: 'Notification simulated (service not loaded)'
      };
    }
  }
};

// Initialize notification service when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Initialize immediately or with very short delay
  setTimeout(() => {
    if (window.NotificationService) {
      NotificationService.init();
    }
  }, 100);
});
