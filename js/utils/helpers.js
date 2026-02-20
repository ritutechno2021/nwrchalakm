// Helper Utility Functions

// Generate beautiful file card HTML (responsive)
function generateFileCard(file, index, options = {}) {
  const {
    canDelete = false,
    onView = `ContentManagementService.viewFile('${file.id}')`,
    onDelete = `ContentManagementService.deleteFile('${options.tabId}', '${file.id}')`,
    tabId = ''
  } = options;
  
  const fileIcon = {
    'pdf': '📄',
    'image': '🖼️',
    'excel': '📊',
    'url': '🔗',
    'html': '🌐',
    'message': '💬'
  }[file.type] || '📁';
  
  const fileColor = {
    'pdf': '#dc2626',
    'image': '#7c3aed',
    'excel': '#059669',
    'url': '#0891b2',
    'html': '#ea580c',
    'message': '#f59e0b'
  }[file.type] || '#6b7280';
  
  const date = file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';
  const dateShort = file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'N/A';
  
  return `
    <div style="background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%); border: 2px solid rgba(59, 130, 246, 0.2); border-radius: 12px; padding: 16px; transition: all 0.3s ease;"
         onmouseover="this.style.borderColor='${fileColor}'; this.style.boxShadow='0 4px 12px rgba(59, 130, 246, 0.2)'; this.style.transform='translateY(-2px)';" 
         onmouseout="this.style.borderColor='rgba(59, 130, 246, 0.2)'; this.style.boxShadow='none'; this.style.transform='translateY(0)';">
      
      <!-- Desktop Layout -->
      <div class="file-card-desktop" style="display: grid; grid-template-columns: auto 1fr auto; gap: 16px; align-items: center;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 40px; height: 40px; background: ${fileColor}; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">${fileIcon}</div>
          <div style="background: rgba(59, 130, 246, 0.1); color: #3b82f6; font-weight: 700; font-size: 14px; padding: 4px 12px; border-radius: 6px;">#${index + 1}</div>
        </div>
        
        <div style="min-width: 0;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
            <h4 style="margin: 0; font-size: 16px; font-weight: 600; color: var(--text-primary);">${file.name || 'Untitled'}</h4>
            <span style="background: ${fileColor}; color: white; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 4px; text-transform: uppercase;">${file.type || 'file'}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
            ${file.description ? `<p style="margin: 0; font-size: 13px; color: var(--text-secondary); flex: 1; max-width: 500px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${file.description.substring(0, 80)}${file.description.length > 80 ? '...' : ''}</p>` : ''}
            <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-muted);">
              <span>📅</span><span>${date}</span>
            </div>
          </div>
        </div>
        
        <div style="display: flex; gap: 8px; align-items: center; flex-shrink: 0;">
          <button class="btn-sm btn-primary" onclick="event.stopPropagation(); ${onView}" style="display: flex; align-items: center; gap: 6px; padding: 8px 16px; white-space: nowrap;"><span>👁️</span><span>View</span></button>
          ${canDelete ? `<button class="btn-sm" onclick="event.stopPropagation(); ${onDelete}" style="background: #dc2626; color: white; display: flex; align-items: center; gap: 6px; padding: 8px 16px; white-space: nowrap;" onmouseover="this.style.background='#b91c1c'" onmouseout="this.style.background='#dc2626'"><span>🗑️</span><span>Delete</span></button>` : ''}
        </div>
      </div>
      
      <!-- Mobile Layout -->
      <div class="file-card-mobile" style="display: none;">
        <div style="display: flex; gap: 12px; margin-bottom: 12px;">
          <div style="width: 48px; height: 48px; background: ${fileColor}; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;">${fileIcon}</div>
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              <span style="background: rgba(59, 130, 246, 0.1); color: #3b82f6; font-weight: 700; font-size: 12px; padding: 2px 8px; border-radius: 4px;">#${index + 1}</span>
              <span style="background: ${fileColor}; color: white; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 4px; text-transform: uppercase;">${file.type || 'file'}</span>
            </div>
            <h4 style="margin: 0; font-size: 15px; font-weight: 600; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${file.name || 'Untitled'}</h4>
          </div>
        </div>
        ${file.description ? `<p style="margin: 0 0 12px 0; font-size: 13px; color: var(--text-secondary); line-height: 1.4;">${file.description.substring(0, 100)}${file.description.length > 100 ? '...' : ''}</p>` : ''}
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(59, 130, 246, 0.1);">
          <div style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-muted);"><span>📅</span><span>${dateShort}</span></div>
          <div style="display: flex; gap: 6px;">
            <button class="btn-sm btn-primary" onclick="event.stopPropagation(); ${onView}" style="display: flex; align-items: center; gap: 4px; padding: 6px 12px; font-size: 13px;"><span>👁️</span><span>View</span></button>
            ${canDelete ? `<button class="btn-sm" onclick="event.stopPropagation(); ${onDelete}" style="background: #dc2626; color: white; padding: 6px 12px; font-size: 13px;" onmouseover="this.style.background='#b91c1c'" onmouseout="this.style.background='#dc2626'"><span>🗑️</span></button>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}

// Check if mobile device
function isMobile() {
  return window.innerWidth <= 767;
}

// Shuffle array (Fisher-Yates algorithm)
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Copy text to clipboard
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => {
        showNotification('✅ Copied to clipboard!', 'success');
      })
      .catch(() => {
        fallbackCopyToClipboard(text);
      });
  } else {
    fallbackCopyToClipboard(text);
  }
}

// Fallback copy method for older browsers
function fallbackCopyToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-9999px';
  document.body.appendChild(textArea);
  textArea.select();
  
  try {
    document.execCommand('copy');
    showNotification('✅ Copied to clipboard!', 'success');
  } catch (err) {
    showNotification('❌ Failed to copy', 'error');
  }
  
  document.body.removeChild(textArea);
}

// Show beautiful unauthorized access error popup
function showUnauthorizedPopup(message = "You don't have permission to access this feature.") {
  // Remove any existing popup
  const existingPopup = document.getElementById('unauthorized-popup');
  if (existingPopup) existingPopup.remove();
  
  const popupHTML = `
    <div id="unauthorized-popup" style="
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      animation: fadeIn 0.3s ease;
      padding: 20px;
    ">
      <div style="
        background: linear-gradient(135deg, #ffffff 0%, #fefefe 100%);
        border-radius: 24px;
        padding: 40px;
        max-width: 450px;
        width: 90%;
        text-align: center;
        box-shadow: 0 30px 80px rgba(0, 0, 0, 0.3), 0 10px 25px rgba(0, 0, 0, 0.2);
        animation: slideUp 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        position: relative;
        overflow: hidden;
        border: 1px solid rgba(239, 68, 68, 0.2);
      ">
        <div style="position: absolute; top: 0; left: 0; right: 0; height: 8px; background: linear-gradient(90deg, #ef4444, #f87171);"></div>
        
        <div style="
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          box-shadow: 0 8px 20px rgba(239, 68, 68, 0.2);
          border: 2px solid #fecaca;
        ">
          <span style="font-size: 40px; color: #ef4444;">⚠️</span>
        </div>
        
        <h2 style="
          font-size: 24px;
          font-weight: 700;
          color: #dc2626;
          margin-bottom: 16px;
          letter-spacing: -0.5px;
        ">Access Denied</h2>
        
        <p style="
          font-size: 16px;
          color: #6b7280;
          line-height: 1.6;
          margin-bottom: 32px;
        ">${message}</p>
        
        <div style="display: flex; justify-content: center; gap: 12px;">
          <button onclick="document.getElementById('unauthorized-popup').remove()" style="
            padding: 14px 28px;
            border-radius: 12px;
            border: 2px solid #ef4444;
            background: transparent;
            color: #ef4444;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
          " onmouseover="this.style.background='#ef4444'; this.style.color='white';" 
             onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">Close</button>
        </div>
      </div>
    </div>
    
    <style>
      @keyframes fadeIn { 
        from { opacity: 0; } 
        to { opacity: 1; } 
      }
      
      @keyframes slideUp { 
        from { 
          opacity: 0; 
          transform: translateY(30px) scale(0.95); 
        } 
        to { 
          opacity: 1; 
          transform: translateY(0) scale(1); 
        } 
      }
      
      #unauthorized-popup:hover {
        cursor: pointer;
      }
    </style>
  `;
  
  document.body.insertAdjacentHTML('beforeend', popupHTML);
  
  // Close on backdrop click
  document.getElementById('unauthorized-popup').addEventListener('click', (e) => {
    if (e.target.id === 'unauthorized-popup') {
      document.getElementById('unauthorized-popup').remove();
    }
  });
  
  // Auto close after 5 seconds
  setTimeout(() => {
    const popup = document.getElementById('unauthorized-popup');
    if (popup) {
      popup.style.animation = 'fadeOut 0.3s ease';
      setTimeout(() => popup.remove(), 300);
    }
  }, 5000);
}

// Show notification - Beautiful Toast System
function showNotification(message, type = 'info', duration = 1000) {
  // Create toast container if it doesn't exist
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 400px;
      pointer-events: none;
    `;
    document.body.appendChild(toastContainer);
  }
  
  // Toast configuration based on type
  const toastConfig = {
    success: {
      icon: '✓',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      iconBg: 'rgba(16, 185, 129, 0.2)',
      borderColor: 'rgba(16, 185, 129, 0.3)',
      title: 'Success'
    },
    error: {
      icon: '✕',
      gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      iconBg: 'rgba(239, 68, 68, 0.2)',
      borderColor: 'rgba(239, 68, 68, 0.3)',
      title: 'Error'
    },
    warning: {
      icon: '⚠',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      iconBg: 'rgba(245, 158, 11, 0.2)',
      borderColor: 'rgba(245, 158, 11, 0.3)',
      title: 'Warning'
    },
    info: {
      icon: 'ℹ',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      iconBg: 'rgba(59, 130, 246, 0.2)',
      borderColor: 'rgba(59, 130, 246, 0.3)',
      title: 'Info'
    }
  };
  
  const config = toastConfig[type] || toastConfig.info;
  
  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.style.cssText = `
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(20px);
    border-radius: 16px;
    padding: 16px 20px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.1);
    border: 1px solid ${config.borderColor};
    display: flex;
    align-items: flex-start;
    gap: 14px;
    pointer-events: auto;
    transform: translateX(120%);
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    max-width: 100%;
    overflow: hidden;
  `;
  
  // Clean message (remove emoji prefixes if present)
  const cleanMessage = message.replace(/^[✅❌⚠️ℹ️🚧✓✕]+\s*/i, '');
  
  toast.innerHTML = `
    <div style="
      width: 44px;
      height: 44px;
      background: ${config.gradient};
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 4px 12px ${config.borderColor};
    ">
      <span style="color: white; font-size: 20px; font-weight: bold;">${config.icon}</span>
    </div>
    <div style="flex: 1; min-width: 0;">
      <div style="
        font-weight: 700;
        font-size: 14px;
        color: #1f2937;
        margin-bottom: 4px;
        letter-spacing: -0.3px;
      ">${config.title}</div>
      <div style="
        font-size: 13px;
        color: #6b7280;
        line-height: 1.5;
        word-wrap: break-word;
      ">${cleanMessage}</div>
    </div>
    <button onclick="this.parentElement.remove()" style="
      background: none;
      border: none;
      padding: 4px;
      cursor: pointer;
      color: #9ca3af;
      font-size: 18px;
      line-height: 1;
      transition: color 0.2s, transform 0.2s;
      flex-shrink: 0;
    " onmouseover="this.style.color='#374151'; this.style.transform='scale(1.1)'" 
       onmouseout="this.style.color='#9ca3af'; this.style.transform='scale(1)'">
      ×
    </button>
    <div style="
      position: absolute;
      bottom: 0;
      left: 0;
      height: 3px;
      background: ${config.gradient};
      border-radius: 0 0 16px 16px;
      animation: toast-progress ${duration}ms linear forwards;
    "></div>
  `;
  
  // Add progress bar animation
  if (!document.getElementById('toast-styles')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'toast-styles';
    styleSheet.textContent = `
      @keyframes toast-progress {
        from { width: 100%; }
        to { width: 0%; }
      }
      @keyframes toast-shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
      }
      .toast-notification:hover {
        transform: translateX(0) scale(1.02) !important;
        box-shadow: 0 15px 50px rgba(0, 0, 0, 0.2), 0 6px 15px rgba(0, 0, 0, 0.15) !important;
      }
      @media (max-width: 480px) {
        #toast-container {
          top: 10px !important;
          right: 10px !important;
          left: 10px !important;
          max-width: none !important;
        }
        .toast-notification {
          border-radius: 12px !important;
          padding: 12px 14px !important;
        }
      }
    `;
    document.head.appendChild(styleSheet);
  }
  
  // Add to container
  toastContainer.appendChild(toast);
  
  // Animate in
  requestAnimationFrame(() => {
    toast.style.transform = 'translateX(0)';
    toast.style.opacity = '1';
  });
  
  // Add shake effect for errors
  if (type === 'error') {
    setTimeout(() => {
      toast.style.animation = 'toast-shake 0.5s ease';
    }, 400);
  }
  
  // Auto remove
  setTimeout(() => {
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// Format date
function formatDate(date) {
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(date).toLocaleString('en-IN', options);
}

// Capitalize first letter
function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Generate unique ID
function generateId() {
  return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Debounce function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Data URL to Blob conversion
function dataURLtoBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)[1];
  const bstr = atob(parts[1]);
  const n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  for (let i = 0; i < n; i++) {
    u8arr[i] = bstr.charCodeAt(i);
  }
  
  return new Blob([u8arr], { type: mime });
}

// Validate email
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Get initials from name
function getInitials(name) {
  if (!name) return '';
  return name
    .split(/\s+/)
    .map(word => word[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 3);
}
