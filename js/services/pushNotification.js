// Push Notification Service
const PushNotificationService = {
  // Send targeted push notification to users in specific division/lobby
  async sendTargetedPushNotification(fileData) {
    try {
      // In a real implementation, you would call your backend API
      // Backend would use OneSignal REST API to send targeted notification
      // Target users based on division/lobby tags
      
      // Example of what the backend API call would look like:
      const response = await fetch('/api/send-push-notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'New File Uploaded',
          message: fileData.name || 'New file available',
          division: fileData.division,
          lobby: fileData.lobby,
          filters: [
            { field: 'tag', key: 'division', relation: '=', value: fileData.division },
            { field: 'tag', key: 'lobby', relation: '=', value: fileData.lobby || 'all' }
          ]
        })
      });
      
      if (response.ok) {
        console.log('Targeted push notification sent successfully');
        return await response.json();
      } else {
        console.error('Failed to send push notification:', await response.text());
        return null;
      }
    } catch (error) {
      console.error('Error sending push notification:', error);
      return null;
    }
  },
  
  // Alternative method: Simulate sending push notification (for development)
  simulatePushNotification(fileData) {
    // This method simulates the push notification functionality
    // In development, when we don't have a real backend
    
    console.log('Simulating push notification for:', {
      division: fileData.division,
      lobby: fileData.lobby,
      fileName: fileData.name,
      filters: [
        { field: 'tag', key: 'division', relation: '=', value: fileData.division },
        { field: 'tag', key: 'lobby', relation: '=', value: fileData.lobby || 'all' }
      ]
    });
    
    // In a real scenario, this would trigger OneSignal server-side API
    // For now, we'll just log the action and return success
    return {
      success: true,
      message: 'Push notification simulation completed',
      recipients: this.getTargetUsers(fileData)
    };
  },
  
  // Get target users based on division/lobby
  getTargetUsers(fileData) {
    // This would normally query the backend to get users
    // For simulation, we'll return mock data
    const users = [];
    
    // In a real implementation, you would:
    // 1. Query the database for users in the specific division
    // 2. Filter by lobby if specified
    // 3. Return the list of user IDs or OneSignal player IDs
    
    // For now, return a mock list based on division
    if (fileData.division) {
      const mockUsers = [
        { id: 1, cms: 'CMS001', name: 'Test User 1', division: fileData.division },
        { id: 2, cms: 'CMS002', name: 'Test User 2', division: fileData.division }
      ];
      
      // Filter by lobby if specified
      if (fileData.lobby) {
        return mockUsers.filter(user => 
          user.division.toLowerCase().includes(fileData.division.toLowerCase())
        );
      }
      
      return mockUsers;
    }
    
    return users;
  },
  
  // Subscribe user to specific tags (division, lobby, etc.)
  async subscribeUserToTags(user) {
    if (!user || !window.OneSignal) return false;
    
    try {
      // Wait for OneSignal to be ready
      await this.waitForOneSignal();
      
      // Set tags for the user to target them with notifications
      await window.OneSignalDeferred.push(function(OneSignal) {
        OneSignal.setTags({
          'division': user.division || 'unassigned',
          'lobby': user.lobby || 'unassigned',
          'role': user.role || 'crew'
        });
      });
      
      console.log('User subscribed to OneSignal tags:', {
        division: user.division,
        lobby: user.lobby,
        role: user.role
      });
      
      return true;
    } catch (error) {
      console.error('Error subscribing user to tags:', error);
      return false;
    }
  },
  
  // Wait for OneSignal to be initialized
  waitForOneSignal() {
    return new Promise((resolve, reject) => {
      const checkOneSignal = () => {
        if (window.OneSignal && window.OneSignal.initialized) {
          resolve();
        } else {
          setTimeout(checkOneSignal, 100);
        }
      };
      
      setTimeout(() => {
        reject(new Error('OneSignal not initialized within timeout'));
      }, 10000); // 10 second timeout
      
      checkOneSignal();
    });
  },
  
  // Request notification permission from user
  async requestNotificationPermission() {
    if (!('Notification' in window)) {
      console.log('Browser does not support notifications');
      return false;
    }
    
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    
    return Notification.permission === 'granted';
  },
  
  // Show notification prompt to user
  showOneSignalPrompt() {
    if (window.OneSignal) {
      window.OneSignalDeferred.push(function(OneSignal) {
        // Show the native prompt if not already shown
        OneSignal.showSlidedownPrompt();
      });
    } else {
      console.log('OneSignal not available');
    }
  }
};

// Initialize push notification service when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Make the service available globally
  window.PushNotificationService = PushNotificationService;
});