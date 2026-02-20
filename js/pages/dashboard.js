// Dashboard Page
const DashboardPage = {
  // Auto-refresh timer for notifications
  notificationRefreshTimer: null,
  
  render(container) {
    const user = AuthService.getUser();
    const roleConfig = APP_CONFIG.roles[user.role];

    const loginInfo = user.name
      ? `Logged in as ${roleConfig.label} — ${user.name} ${user.cms ? '(CMS: ' + user.cms + ')' : ''} • ${user.division.toUpperCase()} ${user.hq ? '• ' + user.hq : ''}`
      : 'Please login to access personalized features and auto-fill quiz.';

    container.innerHTML = `
      <div class="page active">
        <div class="page-header">
          <div class="page-title">Overview</div>
          <div class="muted">Role: <strong id="roleLabel">${roleConfig.label}</strong></div>
        </div>
        
        <div class="card">
          <div class="card-title">Welcome to NWR Chalak Mitra</div>
          <div class="muted">${loginInfo}</div>
        </div>

        <!-- Notification Widget Section -->
        ${user.name ? this.renderNotificationWidget(user) : ''}

        <!-- Chalak Mitra Featured Card -->
        <div class="card" style="background: linear-gradient(135deg, #1565c0 0%, #1976d2 50%, #2196f3 100%); color: white; border: none; cursor: pointer; transition: all 0.3s ease;" onclick="NavigationService.navigateTo('chalakMitra')" onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 30px rgba(21, 101, 192, 0.4)';" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none';">
          <div style="display: flex; align-items: center; gap: 16px;">
            <div style="width: 80px; height: 80px; flex-shrink: 0;">
              <img src="./assets/images/chalak-mitra-logo.png" alt="Chalak Mitra" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.style.display='none'; this.parentElement.innerHTML='<div style=font-size:48px;display:flex;align-items:center;justify-content:center;height:100%>🤖</div>';">
            </div>
            <div>
              <div style="font-size: 22px; font-weight: 700; margin-bottom: 4px;">Chalak Mitra</div>
              <div style="font-size: 14px; opacity: 0.95;">Your AI Locomotive Troubleshooting Assistant</div>
              <div style="font-size: 12px; opacity: 0.85; margin-top: 8px;">💬 Ask in Hindi/English • 🔧 Step-by-step solutions • 📋 55+ fault codes</div>
            </div>
          </div>
          <div style="display: flex; gap: 12px; margin-top: 16px; flex-wrap: wrap;">
            <span style="background: rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 20px; font-size: 11px;">DJ/VCB Issues</span>
            <span style="background: rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 20px; font-size: 11px;">Pantograph Problems</span>
            <span style="background: rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 20px; font-size: 11px;">Traction Faults</span>
            <span style="background: rgba(255,255,255,0.2); padding: 6px 12px; border-radius: 20px; font-size: 11px;">Converter Errors</span>
          </div>
        </div>

        <div class="dashboard-grid">
          <div class="card">
            <div class="card-title">Quick Access</div>
            <div class="muted">Access GM Messages, PCEE Messages, Division resources, Rule Books, Locomotive documentation, and SPAD Prevention guidelines.</div>
          </div>
          
          <div class="card">
            <div class="card-title">CLI Quiz System</div>
            <div class="muted">Take counseling quizzes, get instant results, and download certificates with QR codes for verification.</div>
          </div>
          
          <div class="card" onclick="NavigationService.navigateTo('search')" style="cursor: pointer;">
            <div class="card-title">Fault Search</div>
            <div class="muted">Search for locomotive faults by code, symptom, or loco type. Get instant troubleshooting steps.</div>
          </div>
          
          <!-- Dynamic Main Tab Cards -->
          ${this.renderDynamicMainTabCards()}
        </div>
      </div>
    `;

    if (user.name) {
      document.removeEventListener('notificationsUpdated', this.onNotificationsUpdated);
      this.onNotificationsUpdated = (e) => {
        console.log('[Dashboard] notificationsUpdated event received:', e?.detail);
        this.loadNotificationsForWidget();
      };
      document.addEventListener('notificationsUpdated', this.onNotificationsUpdated);
      
      // Also listen to V2 notification events
      document.removeEventListener('notificationCountersUpdated', this.onCountersUpdated);
      this.onCountersUpdated = (e) => {
        console.log('[Dashboard] Counters updated:', e.detail);
        // Refresh the widget when counters change
        this.loadNotificationsForWidget();
        // Also refresh old notification service to keep in sync
        if (window.NotificationService) {
          NotificationService.fetchNotificationsFromServer();
        }
      };
      document.addEventListener('notificationCountersUpdated', this.onCountersUpdated);

      // Listen for user login to re-render dashboard with notifications
      document.removeEventListener('userLoggedIn', this.onUserLoggedIn);
      this.onUserLoggedIn = () => {
        console.log('[Dashboard] User logged in, re-rendering...');
        const mainContent = document.getElementById('mainContent');
        if (mainContent && document.getElementById('notificationWidgetSection')) {
          this.render(mainContent);
        }
      };
      document.addEventListener('userLoggedIn', this.onUserLoggedIn);

      if (window.NotificationService) {
        // Clear any existing interval
        if (this.widgetUpdateInterval) {
          clearInterval(this.widgetUpdateInterval);
        }

        // 1. IMMEDIATE RENDER ATTEMPT
        // Even if empty, render it so we don't just see a spinner if data exists
        // or if we want to show the empty state.
        // We delay slightly to let the DOM settle.
        setTimeout(() => this.loadNotificationsForWidget(), 50);

        // 2. TRIGGER FETCH
        NotificationService.fetchNotificationsFromServer();

        // 3. UI POLLING (Backup for events)
        // Check every 3 seconds if the widget needs updating
        // This ensures that even if an event is missed, the UI updates
        this.widgetUpdateInterval = setInterval(() => {
            const widgetContent = document.getElementById('notificationWidgetContent');
            if (widgetContent) {
                // Always refresh to show new notifications
                this.loadNotificationsForWidget();
                
                // Also refresh counters via V2 service
                if (window.NotificationServiceV2) {
                  NotificationServiceV2.fetchCounters();
                }
                
                // Also refresh old notification service
                if (window.NotificationService) {
                  NotificationService.fetchNotificationsFromServer();
                }
            } else {
                // Widget is gone (page change), stop polling
                clearInterval(this.widgetUpdateInterval);
            }
        }, 3000);

        // Safety timeout: If no response in 2 seconds, remove spinner (optimized for 1s polling)
        setTimeout(() => {
          const widgetContent = document.getElementById('notificationWidgetContent');
          if (widgetContent && widgetContent.querySelector('.spinner')) {
            console.warn('Notification fetch timed out or failed silently, forcing widget update');
            // Force empty state if nothing loaded
            this.loadNotificationsForWidget();
          }
        }, 2000);
      }
    }
  },

  // Render dynamic main tab cards
  renderDynamicMainTabCards() {
    const structure = ContentManagementService.getContentStructure();
    const mainTabs = structure.mainTabs || [];
    
    // Filter out tabs that already have static cards (optional, or just render all new ones)
    // For simplicity, let's render cards for tabs that are NOT in the static list if we want to avoid duplicates.
    // The static list includes: GM Message, PCEE Message (in Quick Access), Rule Books (Quick Access), etc.
    // But "Quick Access" is just a text card.
    // The user wants "show like as card of main tab".
    
    // Let's render cards for all custom main tabs (those not in the default config or just everything).
    // Actually, "Quick Access" links to multiple things.
    // Let's just render a card for each Main Tab found in structure.
    
    let html = '';
    
    mainTabs.forEach(tab => {
      // Skip if it's one of the "Tools" which already have cards (Quiz, Fault Search, Chalak Mitra)
      if (['CLI Quiz', 'Fault Search', 'Chalak Mitra'].includes(tab.name)) return;
      
      const viewId = tab.name.toLowerCase().replace(/\s+/g, '');
      const icon = tab.icon || '📁';
      const color = tab.color || '#667eea';
      
      html += `
        <div class="card" onclick="NavigationService.navigateTo('${viewId}')" style="cursor: pointer; border-left: 4px solid ${color};">
          <div class="card-title" style="display: flex; align-items: center; gap: 8px;">
            <span>${icon}</span> ${tab.name}
          </div>
          <div class="muted">Access ${tab.name} resources and documents.</div>
        </div>
      `;
    });
    
    return html;
  },

  // Render notification widget section
  renderNotificationWidget(user) {
    // Try to get data synchronously
    let content = '';
    
    // Check if we have data or should show empty state immediately
    if (window.NotificationService) {
        // This will return empty arrays if not yet fetched, which is fine
        // It renders "No notices" instead of a spinner
        const { mainNotices, divisionNotices, lobbyNotices } = NotificationService.getNotificationsByScope();
        content = this.generateWidgetHTML(mainNotices, divisionNotices, lobbyNotices, user);
    } else {
        // Fallback only if service not ready
        content = `
          <div style="text-align: center; padding: 40px; color: #9ca3af;">
            <div class="spinner" style="width: 40px; height: 40px; border: 3px solid #e5e7eb; border-top-color: #667eea; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 16px;"></div>
            Loading notices...
          </div>
        `;
    }

    return `
      <div id="notificationWidgetSection" class="notification-widget-section" style="margin-bottom: 20px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 24px;">🔔</span>
            <h3 style="margin: 0; font-size: 18px; font-weight: 600; color: #333;">Latest Notices</h3>
            <span style="font-size: 10px; background: #d1fae5; color: #065f46; padding: 2px 6px; border-radius: 10px; border: 1px solid #10b981;">Live</span>
          </div>
          <button id="refreshNoticesBtn" onclick="DashboardPage.refreshNotices()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 8px 16px; border-radius: 20px; font-size: 12px; cursor: pointer; display: flex; align-items: center; gap: 6px;">
            <span id="refreshIcon">🔄</span> Auto-Refresh (1s)
          </button>
        </div>
        
        <div id="notificationWidgetContent" class="notification-widget-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
          ${content}
        </div>
      </div>
    `;
  },

  // Helper to generate widget HTML
  generateWidgetHTML(mainNotices, divisionNotices, lobbyNotices, user) {
      return `
        <!-- Main Tab Notices -->
        <div class="notice-card" style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 16px; padding: 20px; border: 2px solid #fbbf24;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
            <span style="font-size: 28px;">📢</span>
            <div>
              <h4 style="margin: 0; font-size: 16px; font-weight: 700; color: #92400e;">Main Tab Notices</h4>
              <span style="font-size: 11px; color: #b45309;">For all divisions & lobbies</span>
            </div>
          </div>
          <div class="notice-list" style="max-height: 200px; overflow-y: auto;">
            ${mainNotices.length === 0 ?
          `<div style="color: #92400e; font-size: 13px; padding: 12px; background: rgba(255,255,255,0.5); border-radius: 8px;">No main notices at the moment</div>` :
          mainNotices.slice(0, 3).map(n => this.renderNoticeItem(n, 'main')).join('')
        }
          </div>
          ${mainNotices.length > 3 ? `<div style="text-align: center; margin-top: 12px;"><button onclick="NotificationService.toggleNotifications()" style="background: #92400e; color: white; border: none; padding: 6px 16px; border-radius: 12px; font-size: 11px; cursor: pointer;">View all ${mainNotices.length} notices</button></div>` : ''}
        </div>
        
        <!-- Division Notices -->
        <div class="notice-card" style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border-radius: 16px; padding: 20px; border: 2px solid #3b82f6;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
            <span style="font-size: 28px;">🏢</span>
            <div>
              <h4 style="margin: 0; font-size: 16px; font-weight: 700; color: #1e40af;">${user.division?.toUpperCase() || ''} Division Notices</h4>
              <span style="font-size: 11px; color: #1d4ed8;">For ${user.division?.charAt(0).toUpperCase() + user.division?.slice(1) || 'your'} division crews</span>
            </div>
          </div>
          <div class="notice-list" style="max-height: 200px; overflow-y: auto;">
            ${divisionNotices.length === 0 ?
          `<div style="color: #1e40af; font-size: 13px; padding: 12px; background: rgba(255,255,255,0.5); border-radius: 8px;">No division notices</div>` :
          divisionNotices.slice(0, 3).map(n => this.renderNoticeItem(n, 'division')).join('')
        }
          </div>
          ${divisionNotices.length > 3 ? `<div style="text-align: center; margin-top: 12px;"><button onclick="NotificationService.toggleNotifications()" style="background: #1e40af; color: white; border: none; padding: 6px 16px; border-radius: 12px; font-size: 11px; cursor: pointer;">View all ${divisionNotices.length} notices</button></div>` : ''}
        </div>
        
        <!-- Lobby Notices -->
        <div class="notice-card" style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); border-radius: 16px; padding: 20px; border: 2px solid #10b981;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
            <span style="font-size: 28px;">📬</span>
            <div>
              <h4 style="margin: 0; font-size: 16px; font-weight: 700; color: #065f46;">${user.hq || 'Lobby'} Notices</h4>
              <span style="font-size: 11px; color: #047857;">For ${user.hq || 'your lobby'} crews only</span>
            </div>
          </div>
          <div class="notice-list" style="max-height: 200px; overflow-y: auto;">
            ${lobbyNotices.length === 0 ?
          `<div style="color: #065f46; font-size: 13px; padding: 12px; background: rgba(255,255,255,0.5); border-radius: 8px;">No lobby notices</div>` :
          lobbyNotices.slice(0, 3).map(n => this.renderNoticeItem(n, 'lobby')).join('')
        }
          </div>
          ${lobbyNotices.length > 3 ? `<div style="text-align: center; margin-top: 12px;"><button onclick="NotificationService.toggleNotifications()" style="background: #065f46; color: white; border: none; padding: 6px 16px; border-radius: 12px; font-size: 11px; cursor: pointer;">View all ${lobbyNotices.length} notices</button></div>` : ''}
        </div>
      `;
  },

  // Load notifications for dashboard widget
  async loadNotificationsForWidget() {
    console.log('🔄 loadNotificationsForWidget called');
    const widgetContent = document.getElementById('notificationWidgetContent');
    if (!widgetContent) {
      console.warn('❌ widgetContent not found');
      return;
    }
    
    // Debug: Check NotificationService state
    if (window.NotificationService) {
      console.log('[Dashboard] NotificationService state:', {
        serverNotificationsCount: NotificationService.serverNotifications?.length || 0,
        unreadCount: NotificationService.unreadCount,
        counters: NotificationService.counters
      });
    }

    const user = AuthService.getUser();
    if (!user) {
      console.warn('❌ User not found in loadNotificationsForWidget');
      widgetContent.innerHTML = `
        <div style="text-align: center; padding: 20px; color: #ef4444;">
          Please log in to view notices.
        </div>
      `;
      return;
    }

    try {
      console.log('📊 Getting notifications by scope...');
      
      // Get notifications by scope
      const { mainNotices, divisionNotices, lobbyNotices } = NotificationService.getNotificationsByScope();
      console.log('✅ Notices retrieved:', { main: mainNotices.length, division: divisionNotices.length, lobby: lobbyNotices.length });

      widgetContent.innerHTML = this.generateWidgetHTML(mainNotices, divisionNotices, lobbyNotices, user);
    } catch (error) {
      console.error('Failed to load notifications for widget:', error);
      widgetContent.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #ef4444; grid-column: 1/-1;">
          <div style="font-size: 32px; margin-bottom: 12px;">⚠️</div>
          Failed to load notices. <button onclick="DashboardPage.loadNotificationsForWidget()" style="color: #667eea; background: none; border: none; cursor: pointer; text-decoration: underline;">Try again</button>
        </div>
      `;
    }
  },

  // Render individual notice item
  renderNoticeItem(notice, type) {
    const bgColors = {
      main: 'rgba(255,255,255,0.6)',
      division: 'rgba(255,255,255,0.6)',
      lobby: 'rgba(255,255,255,0.6)'
    };
    const textColors = {
      main: '#92400e',
      division: '#1e40af',
      lobby: '#065f46'
    };

    return `
      <div style="background: ${bgColors[type]}; padding: 12px; border-radius: 10px; margin-bottom: 10px; cursor: pointer;" onclick="NotificationService.openNotification('${notice.id}', {})">
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div style="flex: 1;">
            <div style="font-weight: 600; font-size: 13px; color: ${textColors[type]}; display: flex; align-items: center; gap: 6px;">
              ${!notice.read ? `<span style="width: 8px; height: 8px; background: #ef4444; border-radius: 50%; flex-shrink: 0;"></span>` : ''}
              ${notice.title}
            </div>
            <div style="font-size: 12px; color: #6b7280; margin-top: 4px; line-height: 1.4;">${notice.message.substring(0, 80)}${notice.message.length > 80 ? '...' : ''}</div>
            <div style="font-size: 10px; color: #9ca3af; margin-top: 6px; display: flex; align-items: center; gap: 8px;">
              <span>🕐 ${NotificationService.formatTime(notice.timestamp)}</span>
              ${notice.createdBy ? `<span>👤 ${notice.createdBy}</span>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Manual refresh handler
  async refreshNotices() {
    const btn = document.getElementById('refreshNoticesBtn');
    const icon = document.getElementById('refreshIcon');

    if (btn && icon) {
      // Add rotation animation
      icon.style.transition = 'transform 1s ease';
      icon.style.transform = 'rotate(360deg)';
      btn.disabled = true;
      btn.style.opacity = '0.7';
      btn.innerHTML = '<span id="refreshIcon">🔄</span> Refreshing...';
    }

    try {
      console.log('🔄 Manual refresh initiated');
      // Call service
      await NotificationService.fetchNotificationsFromServer();
      console.log('✅ Manual refresh fetch completed');
    } catch (error) {
      console.error('❌ Manual refresh failed:', error);
    } finally {
      // Force update widget regardless of success/failure
      console.log('🔄 Forcing widget update after refresh');
      await this.loadNotificationsForWidget();
      
      // Ensure periodic fetch is running (just in case)
      if (NotificationService.startPeriodicFetch) {
        NotificationService.startPeriodicFetch();
      }

      // Reset button after short delay
      setTimeout(() => {
        if (btn) {
          btn.innerHTML = '<span id="refreshIcon">🔄</span> Auto-Refresh (1s)';
          btn.disabled = false;
          btn.style.opacity = '1';

          // Find icon again since we reset innerHTML
          const newIcon = document.getElementById('refreshIcon');
          if (newIcon) {
            newIcon.style.transform = 'none';
          }
        }
      }, 1000);
    }
  }
};
