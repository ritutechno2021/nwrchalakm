const DataSyncService = {
  intervalId: null,
  intervalMs: 1000, // Poll every 1 second for real-time updates
  lastUpdates: {},

  init() {
    if (this.intervalId) return;
    console.log('🔄 Data Sync Service initialized');
    this.startPolling();

    // Listen for local storage changes (for multi-tab sync on same device)
    window.addEventListener('storage', (e) => {
      if (e.key === 'quizResults') {
        console.log('📦 Local storage change detected: quizResults');
        this.triggerUpdate('quiz_results');
      }
    });
  },

  startPolling() {
    // Initial check
    this.checkUpdates();
    this.intervalId = setInterval(() => this.checkUpdates(), this.intervalMs);
  },

  stopPolling() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },

  async checkUpdates() {
    // Only poll if user is logged in
    if (!window.AuthService || !AuthService.getUser()) return;

    try {
      const api = window.Api || AuthService.getApi();
      if (!api) return;

      // Add timestamp to prevent caching
      // console.log('Polling for updates...', new Date().toISOString());
      const response = await api.request(`/system/check_updates.php?_=${Date.now()}`);

      if (response.success && response.updates) {
        this.processUpdates(response.updates);
      }
    } catch (e) {
      console.error('Sync error:', e);
    }
  },

  processUpdates(newUpdates) {
    for (const [module, timestamp] of Object.entries(newUpdates)) {
      const lastTimestamp = this.lastUpdates[module];

      // If timestamp changed (and we have a previous timestamp to compare against)
      // Note: On first load, lastTimestamp is undefined. We set it but don't trigger update
      // to avoid double loading (since pages load data on init).
      if (lastTimestamp && lastTimestamp !== timestamp) {
        console.log(`Module ${module} updated: ${lastTimestamp} -> ${timestamp}`);
        this.triggerUpdate(module);
      }

      // Update stored timestamp
      this.lastUpdates[module] = timestamp;
    }
  },

  triggerUpdate(module) {
    console.log(`Triggering update for module: ${module}`);
    const user = AuthService.getUser();
    if (!user) {
        console.log('Update skipped: No user logged in');
        return;
    }
    
    // Check if user is on Admin Panel or Crew Profile
    // We don't restrict by role anymore, just check active view
    
    switch (module) {
      case 'quiz_results':
        // Check Admin Panel: Quiz Results Tab
        const adminPage = document.getElementById('adminPage');
        if (adminPage && adminPage.classList.contains('active')) {
            // Check if quiz results tab is active
            const activeTab = document.querySelector('.admin-tab-btn.active');
            if (activeTab && activeTab.getAttribute('data-tab') === 'quiz-results') {
                console.log('Refreshing Admin Quiz Results...');
                if (typeof window.refreshQuizResults === 'function') {
                    window.refreshQuizResults();
                } else if (typeof AdminPage !== 'undefined' && typeof AdminPage.loadQuizResults === 'function') {
                    AdminPage.loadQuizResults();
                }
            }
        }

        // Check Crew Profile: Quiz History
        const profilePage = document.getElementById('profilePage');
        if (profilePage && profilePage.classList.contains('active')) {
            const profilePageObj = window.ProfilePage || ProfilePage;
            if (profilePageObj && typeof profilePageObj.loadQuizHistory === 'function') {
                console.log('Refreshing Crew Quiz History...', new Date().toISOString());
                profilePageObj.loadQuizHistory(user);
            } else {
                console.warn('ProfilePage object or loadQuizHistory function not found');
            }
        }
        break;

      case 'files':
        // Files are used in FilesPage
        const filesPage = document.getElementById('filesPage');
        const folderFilesPage = document.getElementById('folderFilesPage');
        
        // If either file view is active
        if ((filesPage && filesPage.classList.contains('active')) || (folderFilesPage && folderFilesPage.classList.contains('active'))) {
            if (typeof FilesPage !== 'undefined' && FilesPage.currentTabId) {
                console.log('Refreshing Files...');
                
                // First sync data from server
                if (typeof ContentManagementService !== 'undefined') {
                    ContentManagementService.fetchAndSyncFiles(FilesPage.currentTabId).then(() => {
                        // Then re-render current view
                        if (folderFilesPage && folderFilesPage.classList.contains('active') && FilesPage.currentFolderId) {
                            // If inside a folder, refresh folder view
                            FilesPage.showFolderFiles(FilesPage.currentFolderId, FilesPage.currentFolderName);
                        } else {
                             // Otherwise refresh main list
                             FilesPage.render(FilesPage.currentTabId, FilesPage.currentTabName, FilesPage.currentLobby);
                        }
                    });
                }
            }
        }
        break;
    }
  }
};
