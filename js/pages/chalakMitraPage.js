// Chalak Mitra Chat Page - Virtual Assistant UI with Full Features
const ChalakMitraPage = {
  isTyping: false,
  isListening: false,
  recognition: null,
  lastBotMessage: '',
  currentView: 'chat', // chat, emergency, safety, maintenance, history
  
  render(container) {
    const autoSpeakChecked = ChalakMitraService.autoSpeak ? 'checked' : '';
    const offlineStatus = ChalakMitraService.isOfflineReady ? '🟢 Offline Ready' : '🟡 Online Only';
    
    container.innerHTML = `
      <div class="chalak-mitra-container">
        <!-- Header with Logo -->
        <div class="cm-header">
          <div class="cm-header-content">
            <div class="cm-logo-avatar">
              <img src="./assets/images/chalak-mitra-logo.png" alt="Chalak Mitra" class="cm-logo-img" onerror="this.onerror=null; this.style.display='none'; document.querySelector('.cm-avatar-fallback').style.display='flex';">
              <div class="cm-avatar-fallback"><span></span></div>
              <span class="cm-status-dot"></span>
            </div>
            <div class="cm-header-info">
              <div class="cm-title">Chalak Mitra</div>
              <div class="cm-subtitle"> NWR AI Virtual Assistant</div>
              <div class="cm-offline-status">${offlineStatus}</div>
            </div>
          </div>
          <div class="cm-header-actions">
            <button class="cm-action-btn cm-emergency-btn" onclick="ChalakMitraPage.showEmergency()" title="Emergency Procedures">
              <span>🚨</span>
            </button>
            <button class="cm-action-btn" onclick="ChalakMitraPage.openSettings()" title="Voice Settings" id="settingsBtn">
              <span>⚙️</span>
            </button>
            <button class="cm-action-btn" onclick="ChalakMitraPage.toggleSpeaker()" title="Listen to Response" id="speakBtn">
              <span>🔈</span>
            </button>
            <button class="cm-action-btn" onclick="ChalakMitraPage.clearChat()" title="Clear Chat">
              <span>🗑️</span>
            </button>
          </div>
        </div>
        
        <!-- Feature Tabs -->
        <div class="cm-tabs">
          <button class="cm-tab active" data-tab="chat" onclick="ChalakMitraPage.switchTab('chat')">
            💬 Chat
          </button>
          <button class="cm-tab" data-tab="emergency" onclick="ChalakMitraPage.switchTab('emergency')">
            🚨 Emergency
          </button>
          <button class="cm-tab" data-tab="safety" onclick="ChalakMitraPage.switchTab('safety')">
            ✅ Safety
          </button>
          <button class="cm-tab" data-tab="maintenance" onclick="ChalakMitraPage.switchTab('maintenance')">
            🔧 Maintenance
          </button>
          <button class="cm-tab" data-tab="history" onclick="ChalakMitraPage.switchTab('history')">
            📜 History
          </button>
        </div>

        <!-- Voice Settings Panel -->
        <div class="cm-settings-panel" id="settingsPanel" style="display: none;">
          <div class="cm-settings-header">
            <span>🎤 Voice & Language Settings</span>
            <button onclick="ChalakMitraPage.closeSettings()">✕</button>
          </div>
          <div class="cm-settings-content">
            <div class="cm-setting-item">
              <label>
                <input type="checkbox" id="autoSpeakToggle" ${autoSpeakChecked} onchange="ChalakMitraPage.toggleAutoSpeak()">
                <span>Auto-speak responses</span>
              </label>
            </div>
            <div class="cm-setting-item">
              <label>Speech Speed:</label>
              <input type="range" id="speechRate" min="0.5" max="1.5" step="0.1" value="${ChalakMitraService.speechRate}" onchange="ChalakMitraPage.updateSpeechRate(this.value)">
              <span id="speedLabel">${ChalakMitraService.speechRate}x</span>
            </div>
            <div class="cm-setting-item">
              <label>Voice Language:</label>
              <select id="speechLang" onchange="ChalakMitraPage.updateSpeechLang(this.value)">
                <option value="hi-IN" ${ChalakMitraService.speechLang === 'hi-IN' ? 'selected' : ''}>Hindi (Hinglish)</option>
                <option value="en-IN" ${ChalakMitraService.speechLang === 'en-IN' ? 'selected' : ''}>English (India)</option>
                <option value="mr-IN" ${ChalakMitraService.speechLang === 'mr-IN' ? 'selected' : ''}>Marathi</option>
                <option value="ta-IN" ${ChalakMitraService.speechLang === 'ta-IN' ? 'selected' : ''}>Tamil</option>
                <option value="te-IN" ${ChalakMitraService.speechLang === 'te-IN' ? 'selected' : ''}>Telugu</option>
                <option value="bn-IN" ${ChalakMitraService.speechLang === 'bn-IN' ? 'selected' : ''}>Bengali</option>
                <option value="en-US" ${ChalakMitraService.speechLang === 'en-US' ? 'selected' : ''}>English (US)</option>
              </select>
            </div>
            <div class="cm-setting-item cm-offline-info">
              <span>📡 Offline Status:</span>
              <span id="offlineStatusText">${ChalakMitraService.isOfflineReady ? '✅ Ready' : '⚠️ Loading...'}</span>
            </div>
          </div>
        </div>

        <!-- Voice Input Indicator -->
        <div class="cm-voice-indicator" id="voiceIndicator" style="display: none;">
          <div class="cm-voice-waves">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="cm-voice-text">🎤 Listening... Speak your query</div>
          <button class="cm-voice-stop" onclick="ChalakMitraPage.stopListening()">✕ Stop</button>
        </div>

        <!-- Quick Actions Bar -->
        <div class="cm-quick-bar">
          <div class="cm-quick-scroll">
            <button class="cm-quick-chip cm-voice-chip" onclick="ChalakMitraPage.startVoiceInput()">
              🎤 Speak Query
            </button>
            <button class="cm-quick-chip" onclick="ChalakMitraPage.sendQuickMessage('DJ close nahi ho raha')">
              🔌 DJ Issue
            </button>
            <button class="cm-quick-chip" onclick="ChalakMitraPage.sendQuickMessage('Pantograph raise nahi ho raha')">
              ⚡ Panto Problem
            </button>
            <button class="cm-quick-chip" onclick="ChalakMitraPage.sendQuickMessage('VCB trip ho raha hai')">
              🔴 VCB Tripping
            </button>
            <button class="cm-quick-chip" onclick="ChalakMitraPage.sendQuickMessage('Traction nahi mil raha')">
              🚆 No Traction
            </button>
            <button class="cm-quick-chip" onclick="ChalakMitraPage.toggleFaultCodes()">
              📋 Fault Codes
            </button>
          </div>
        </div>

        <!-- Fault Codes Dropdown -->
        <div class="cm-fault-codes" id="faultCodesPanel" style="display: none;">
          <div class="cm-fault-codes-title">Common Fault Codes (Click to search)</div>
          <div class="cm-fault-codes-grid">
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0101P1')">F0101P1<br><small>VCB Stuck ON</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0102P1')">F0102P1<br><small>VCB Stuck OFF</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0103P1')">F0103P1<br><small>Panto Fault</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0104P1')">F0104P1<br><small>Catenary Volt</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0201P1')">F0201P1<br><small>Converter 1</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0301P1')">F0301P1<br><small>Converter 2</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0105P1')">F0105P1<br><small>Transformer Oil</small></button>
            <button class="cm-fault-btn" onclick="ChalakMitraPage.sendQuickMessage('F0108P1')">F0108P1<br><small>Over Current</small></button>
          </div>
        </div>

        <!-- Chat Messages Area -->
        <div class="cm-content-panel" id="chatPanel">
          <div class="cm-chat-area" id="chatArea">
            <!-- Messages will be rendered here -->
          </div>
        </div>
        
        <!-- Emergency Panel -->
        <div class="cm-content-panel" id="emergencyPanel" style="display: none;">
          <div class="cm-emergency-content">
            <div class="cm-emergency-header">
              <h3>🚨 Emergency Procedures</h3>
              <p>Quick access to critical emergency protocols</p>
            </div>
            <div class="cm-emergency-grid">
              <button class="cm-emergency-card fire" onclick="ChalakMitraPage.showEmergencyProcedure('fire')">
                <span class="cm-emergency-icon">🔥</span>
                <span class="cm-emergency-title">Fire Emergency</span>
                <span class="cm-emergency-desc">Locomotive/Coach fire procedures</span>
              </button>
              <button class="cm-emergency-card derailment" onclick="ChalakMitraPage.showEmergencyProcedure('derailment')">
                <span class="cm-emergency-icon">🚂</span>
                <span class="cm-emergency-title">Derailment</span>
                <span class="cm-emergency-desc">Derailment response protocol</span>
              </button>
              <button class="cm-emergency-card ohe" onclick="ChalakMitraPage.showEmergencyProcedure('ohe')">
                <span class="cm-emergency-icon">⚡</span>
                <span class="cm-emergency-title">OHE Breakdown</span>
                <span class="cm-emergency-desc">Overhead equipment failure</span>
              </button>
              <button class="cm-emergency-card accident" onclick="ChalakMitraPage.showEmergencyProcedure('accident')">
                <span class="cm-emergency-icon">🚨</span>
                <span class="cm-emergency-title">Accident</span>
                <span class="cm-emergency-desc">Accident reporting & action</span>
              </button>
              <button class="cm-emergency-card medical" onclick="ChalakMitraPage.showEmergencyProcedure('medical')">
                <span class="cm-emergency-icon">🏥</span>
                <span class="cm-emergency-title">Medical Emergency</span>
                <span class="cm-emergency-desc">Crew/passenger medical aid</span>
              </button>
              <button class="cm-emergency-card security" onclick="ChalakMitraPage.showEmergencyProcedure('security')">
                <span class="cm-emergency-icon">🚨</span>
                <span class="cm-emergency-title">Security Alert</span>
                <span class="cm-emergency-desc">RPF/GRP contact & protocol</span>
              </button>
            </div>
            <div class="cm-emergency-contacts">
              <h4>📞 Emergency Contacts</h4>
              <div class="cm-contact-list">
                <div class="cm-contact"><span>Control Room:</span> <a href="tel:139">139</a></div>
                <div class="cm-contact"><span>RPF Helpline:</span> <a href="tel:182">182</a></div>
                <div class="cm-contact"><span>Railway Helpline:</span> <a href="tel:138">138</a></div>
                <div class="cm-contact"><span>Medical Emergency:</span> <a href="tel:108">108</a></div>
              </div>
              
              <h4 style="margin-top: 16px;">📱 NWR Important Numbers</h4>
              <div class="cm-nwr-contacts">
                <div class="cm-contact-group">
                  <h5>Bikaner Division</h5>
                  <div class="cm-contact"><span>PCR/BKN:</span> <a href="tel:09001034605">090010-34605</a></div>
                  <div class="cm-contact"><span>CPCR/BKN:</span> <a href="tel:09001032651">090010-32651</a></div>
                  <div class="cm-contact"><span>DY.CTNL/BKN:</span> <a href="tel:09829187002">098291-87002</a></div>
                </div>
                <div class="cm-contact-group">
                  <h5>Jaipur Division</h5>
                  <div class="cm-contact"><span>PCR/CREW/JP:</span> <a href="tel:09001199384">090011-99384</a></div>
                  <div class="cm-contact"><span>PCR/DSL/JP:</span> <a href="tel:09001030101">090010-30101</a></div>
                  <div class="cm-contact"><span>TLC/JP:</span> <a href="tel:09001033719">090010-33719</a></div>
                </div>
                <div class="cm-contact-group">
                  <h5>Jodhpur Division</h5>
                  <div class="cm-contact"><span>PCR/CREW/JU:</span> <a href="tel:09001198449">090011-98449</a></div>
                  <div class="cm-contact"><span>PCR/DSL/JU:</span> <a href="tel:09001032118">090010-32118</a></div>
                  <div class="cm-contact"><span>CTNL FREIGHT:</span> <a href="tel:09001198916">090011-98916</a></div>
                  <div class="cm-contact"><span>CTNL OPERATING:</span> <a href="tel:09001198917">090011-98917</a></div>
                </div>
                <div class="cm-contact-group">
                  <h5>CTC Controls</h5>
                  <div class="cm-contact"><span>CTC/UMB:</span> <a href="tel:09729539482">097295-39482</a></div>
                  <div class="cm-contact"><span>CTC/UMB:</span> <a href="tel:09729532014">097295-32014</a></div>
                  <div class="cm-contact"><span>CTC/DLI:</span> <a href="tel:09717633529">097176-33529</a></div>
                  <div class="cm-contact"><span>CTC/DLI:</span> <a href="tel:09717632708">097176-32708</a></div>
                </div>
                <div class="cm-contact-group">
                  <h5>Firozpur</h5>
                  <div class="cm-contact"><span>PCR/FZR:</span> <a href="tel:09779232482">097792-32482</a></div>
                  <div class="cm-contact"><span>TLC/FZR:</span> <a href="tel:08146632811">081466-32811</a></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Safety Checklist Panel -->
        <div class="cm-content-panel" id="safetyPanel" style="display: none;">
          <div class="cm-safety-content">
            <div class="cm-safety-header">
              <h3>✅ Safety Checklists</h3>
              <p>Pre-departure and safety protocols</p>
            </div>
            <div class="cm-checklist-section">
              <h4>🚂 Pre-Departure Checklist</h4>
              <div class="cm-checklist" id="preDepartureChecklist">
                ${this.renderChecklist('preDeparture')}
              </div>
            </div>
            <div class="cm-checklist-section">
              <h4>🚦 Speed Restrictions</h4>
              <div class="cm-speed-input">
                <input type="text" id="sectionInput" placeholder="Enter section (e.g., JP-ABR)">
                <button onclick="ChalakMitraPage.checkSpeedRestrictions()">Check SR</button>
              </div>
              <div id="speedRestrictionResults"></div>
            </div>
            <div class="cm-checklist-section">
              <h4>🚦 Signal Aspects Reminder</h4>
              <div class="cm-signal-grid">
                <div class="cm-signal green"><span>🟢</span> Green - Proceed</div>
                <div class="cm-signal yellow"><span>🟡</span> Yellow - Caution, next signal stop</div>
                <div class="cm-signal double-yellow"><span>🟡🟡</span> Double Yellow - Caution, prepare to stop</div>
                <div class="cm-signal red"><span>🔴</span> Red - Stop & Stay</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Maintenance Panel -->
        <div class="cm-content-panel" id="maintenancePanel" style="display: none;">
          <div class="cm-maintenance-content">
            <div class="cm-maintenance-header">
              <h3>🔧 Preventive Maintenance</h3>
              <p>Track your locomotive maintenance schedule</p>
            </div>
            <div class="cm-loco-input">
              <input type="text" id="locoNumberInput" placeholder="Enter Loco Number (e.g., 30201)">
              <button onclick="ChalakMitraPage.setLocoNumber()">Set Loco</button>
            </div>
            <div class="cm-maintenance-status" id="maintenanceStatus">
              ${this.renderMaintenanceStatus()}
            </div>
            <div class="cm-maintenance-alerts">
              <h4>⚠️ Active Alerts</h4>
              <div id="maintenanceAlerts">
                ${this.renderMaintenanceAlerts()}
              </div>
            </div>
            <div class="cm-trip-log">
              <h4>📝 Trip Log</h4>
              <div class="cm-trip-form">
                <input type="number" id="kmRunInput" placeholder="KM Run this trip">
                <button onclick="ChalakMitraPage.logTrip()">Log Trip</button>
              </div>
              <div id="tripHistory"></div>
            </div>
          </div>
        </div>
        
        <!-- History Panel -->
        <div class="cm-content-panel" id="historyPanel" style="display: none;">
          <div class="cm-history-content">
            <div class="cm-history-header">
              <h3>📜 Troubleshooting History</h3>
              <p>Your saved resolutions and analytics</p>
            </div>
            <div class="cm-history-stats" id="historyStats">
              ${this.renderHistoryStats()}
            </div>
            <div class="cm-saved-solutions">
              <h4>💾 Saved Solutions</h4>
              <div id="savedSolutions">
                ${this.renderSavedSolutions()}
              </div>
            </div>
            <div class="cm-common-issues">
              <h4>📊 Common Issues</h4>
              <div id="commonIssues">
                ${this.renderCommonIssues()}
              </div>
            </div>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div class="cm-typing" id="typingIndicator" style="display: none;">
          <div class="cm-typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span class="cm-typing-text">Chalak Mitra typing...</span>
        </div>

        <!-- Input Area -->
        <div class="cm-input-area">
          <div class="cm-input-container">
            <button class="cm-mic-btn" onclick="ChalakMitraPage.startVoiceInput()" id="micBtn" title="Voice Input">
              <span>🎤</span>
            </button>
            <input 
              type="text" 
              id="chatInput" 
              class="cm-input" 
              placeholder="Type or tap 🎤 to speak your query..."
              autocomplete="off"
            />
            <button class="cm-send-btn" onclick="ChalakMitraPage.sendMessage()" id="sendBtn">
              <span>➤</span>
            </button>
          </div>
          <div class="cm-input-hint">
            💡 Tip: Say "WAP-7 mein DJ close nahi ho raha" or type fault code like "F0101P1"
          </div>
        </div>
      </div>
    `;
    
    // Initialize
    this.init();
  },
  
  init() {
    // Initialize the service
    ChalakMitraService.init();
    
    // Render initial messages
    this.renderMessages();
    
    // Setup event listeners
    this.setupEventListeners();
  },
  
  setupEventListeners() {
    const chatInput = document.getElementById('chatInput');
    
    if (chatInput) {
      // Enter key to send
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
      
      // Focus input
      setTimeout(() => chatInput.focus(), 100);
    }
  },
  
  sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message || this.isTyping) return;
    
    // Stop any ongoing speech
    ChalakMitraService.stopSpeaking();
    
    // Clear input
    input.value = '';
    
    // Add user message
    ChalakMitraService.addUserMessage(message);
    this.renderMessages();
    this.scrollToBottom();
    
    // Show typing indicator
    this.showTypingIndicator();
    
    // Process message with delay for realistic effect
    setTimeout(() => {
      const response = ChalakMitraService.processMessage(message);
      ChalakMitraService.addBotMessage(response);
      this.lastBotMessage = response;
      this.hideTypingIndicator();
      this.renderMessages();
      this.scrollToBottom();
      
      // Auto-speak the response if enabled
      if (ChalakMitraService.autoSpeak) {
        setTimeout(() => {
          ChalakMitraService.speak(response);
        }, 300);
      }
    }, 800 + Math.random() * 700); // 800-1500ms delay
  },
  
  sendQuickMessage(message) {
    const input = document.getElementById('chatInput');
    input.value = message;
    this.sendMessage();
    
    // Hide fault codes panel if open
    const panel = document.getElementById('faultCodesPanel');
    if (panel) panel.style.display = 'none';
  },
  
  renderMessages() {
    const chatArea = document.getElementById('chatArea');
    if (!chatArea) return;
    
    const history = ChalakMitraService.getChatHistory();
    
    chatArea.innerHTML = history.map((msg, index) => {
      if (msg.type === 'user') {
        return `
          <div class="cm-message cm-message-user" style="animation-delay: ${index * 0.05}s">
            <div class="cm-message-content">
              <div class="cm-message-text">${this.escapeHtml(msg.message)}</div>
              <div class="cm-message-time">${this.formatTime(msg.timestamp)}</div>
            </div>
            <div class="cm-message-avatar">👷</div>
          </div>
        `;
      } else {
        return `
          <div class="cm-message cm-message-bot" style="animation-delay: ${index * 0.05}s">
            <div class="cm-message-avatar">🤖</div>
            <div class="cm-message-content">
              <div class="cm-message-text">${this.formatBotMessage(msg.message)}</div>
              <div class="cm-message-footer">
                <span class="cm-message-time">${this.formatTime(msg.timestamp)}</span>
                <button class="cm-speak-msg-btn" onclick="ChalakMitraPage.speakMessage(${index})" title="Listen to this response">
                  🔊 Listen
                </button>
              </div>
            </div>
          </div>
        `;
      }
    }).join('');
  },
  
  speakMessage(index) {
    const history = ChalakMitraService.getChatHistory();
    if (history[index] && history[index].type === 'bot') {
      ChalakMitraService.speak(history[index].message);
    }
  },
  
  formatBotMessage(text) {
    // Convert markdown-style formatting to HTML
    let formatted = this.escapeHtml(text);
    
    // Bold text: **text**
    formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    
    // Line breaks
    formatted = formatted.replace(/\n/g, '<br>');
    
    // Bullet points
    formatted = formatted.replace(/• /g, '<span class="cm-bullet">•</span> ');
    
    return formatted;
  },
  
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
  
  formatTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  },
  
  scrollToBottom() {
    const chatArea = document.getElementById('chatArea');
    if (chatArea) {
      setTimeout(() => {
        chatArea.scrollTop = chatArea.scrollHeight;
      }, 100);
    }
  },
  
  showTypingIndicator() {
    this.isTyping = true;
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.style.display = 'flex';
    this.scrollToBottom();
  },
  
  hideTypingIndicator() {
    this.isTyping = false;
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.style.display = 'none';
  },
  
  toggleFaultCodes() {
    const panel = document.getElementById('faultCodesPanel');
    if (panel) {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }
  },
  
  clearChat() {
    if (confirm('Clear chat history?')) {
      ChalakMitraService.stopSpeaking();
      ChalakMitraService.clearHistory();
      this.renderMessages();
    }
  },
  
  // ===== Voice Input Functions =====
  
  startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      showNotification('❌ Voice input not supported in this browser. Use Chrome or Edge.', 'error');
      return;
    }
    
    // Stop any ongoing speech first
    ChalakMitraService.stopSpeaking();
    
    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'hi-IN'; // Hindi for Hinglish
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 3;
    
    // Show listening indicator
    this.showVoiceIndicator();
    this.isListening = true;
    
    // Update mic button
    const micBtn = document.getElementById('micBtn');
    if (micBtn) {
      micBtn.classList.add('cm-mic-active');
      micBtn.innerHTML = '<span>🔴</span>';
    }
    
    this.recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      
      // Show interim results in voice indicator
      const voiceText = document.querySelector('.cm-voice-text');
      if (voiceText && interimTranscript) {
        voiceText.textContent = `🎤 "${interimTranscript}"`;
      }
      
      // When we have final result, send it
      if (finalTranscript) {
        const input = document.getElementById('chatInput');
        input.value = finalTranscript;
        this.stopListening();
        
        // Auto-send after a short delay
        setTimeout(() => {
          this.sendMessage();
        }, 500);
      }
    };
    
    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.stopListening();
      
      if (event.error === 'no-speech') {
        showNotification('⚠️ No speech detected. Please try again.', 'warning');
      } else if (event.error === 'not-allowed') {
        showNotification('❌ Microphone access denied. Please allow microphone permission.', 'error');
      } else {
        showNotification(`❌ Voice input error: ${event.error}`, 'error');
      }
    };
    
    this.recognition.onend = () => {
      this.stopListening();
    };
    
    try {
      this.recognition.start();
    } catch (e) {
      console.error('Speech recognition start error:', e);
      this.stopListening();
    }
  },
  
  stopListening() {
    this.isListening = false;
    
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
      this.recognition = null;
    }
    
    // Hide voice indicator
    this.hideVoiceIndicator();
    
    // Reset mic button
    const micBtn = document.getElementById('micBtn');
    if (micBtn) {
      micBtn.classList.remove('cm-mic-active');
      micBtn.innerHTML = '<span>🎤</span>';
    }
  },
  
  showVoiceIndicator() {
    const indicator = document.getElementById('voiceIndicator');
    if (indicator) {
      indicator.style.display = 'flex';
    }
  },
  
  hideVoiceIndicator() {
    const indicator = document.getElementById('voiceIndicator');
    if (indicator) {
      indicator.style.display = 'none';
      // Reset text
      const voiceText = indicator.querySelector('.cm-voice-text');
      if (voiceText) {
        voiceText.textContent = '🎤 Listening... Speak your query';
      }
    }
  },
  
  // ===== Voice Output Functions =====
  
  toggleSpeaker() {
    if (ChalakMitraService.isSpeaking) {
      ChalakMitraService.stopSpeaking();
    } else {
      // Speak the last bot message
      const history = ChalakMitraService.getChatHistory();
      const lastBotMsg = [...history].reverse().find(m => m.type === 'bot');
      if (lastBotMsg) {
        ChalakMitraService.speak(lastBotMsg.message);
      } else {
        showNotification('⚠️ No message to read', 'warning');
      }
    }
  },
  
  // ===== Settings Functions =====
  
  openSettings() {
    const panel = document.getElementById('settingsPanel');
    if (panel) {
      panel.style.display = 'block';
    }
  },
  
  closeSettings() {
    const panel = document.getElementById('settingsPanel');
    if (panel) {
      panel.style.display = 'none';
    }
  },
  
  toggleAutoSpeak() {
    const isEnabled = ChalakMitraService.toggleAutoSpeak();
    showNotification(isEnabled ? '🔊 Auto-speak enabled' : '🔇 Auto-speak disabled', 'info');
  },
  
  updateSpeechRate(value) {
    ChalakMitraService.setSpeechRate(parseFloat(value));
    const label = document.getElementById('speedLabel');
    if (label) {
      label.textContent = `${value}x`;
    }
  },
  
  updateSpeechLang(value) {
    ChalakMitraService.setSpeechLang(value);
    showNotification(`🌐 Voice language: ${value}`, 'info');
  },
  
  // ===== Tab Navigation =====
  
  switchTab(tabName) {
    this.currentView = tabName;
    
    // Update tab buttons
    document.querySelectorAll('.cm-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    
    // Show/hide panels
    const panels = {
      chat: 'chatPanel',
      emergency: 'emergencyPanel',
      safety: 'safetyPanel',
      maintenance: 'maintenancePanel',
      history: 'historyPanel'
    };
    
    Object.entries(panels).forEach(([name, panelId]) => {
      const panel = document.getElementById(panelId);
      if (panel) {
        panel.style.display = name === tabName ? 'block' : 'none';
      }
    });
    
    // Hide input area for non-chat tabs
    const inputArea = document.querySelector('.cm-input-area');
    const quickBar = document.querySelector('.cm-quick-bar');
    if (inputArea) inputArea.style.display = tabName === 'chat' ? 'block' : 'none';
    if (quickBar) quickBar.style.display = tabName === 'chat' ? 'block' : 'none';
  },
  
  // ===== Emergency Procedures =====
  
  showEmergency() {
    this.switchTab('emergency');
  },
  
  showEmergencyProcedure(type) {
    const procedures = {
      fire: {
        title: '🔥 Fire Emergency Procedure',
        steps: [
          'IMMEDIATELY apply Emergency Brakes',
          'Switch OFF all electrical equipment',
          'Lower Pantograph (if electric loco)',
          'Inform Control Room on Walkie-Talkie/Phone',
          'Give location: KM, Station, Section',
          'Try to move train away from bridges/tunnels',
          'Evacuate passengers to safe distance (minimum 50m)',
          'Use Fire Extinguisher if safe to do so',
          'DO NOT use water on electrical fires',
          'Wait for Fire Brigade and Railway officials'
        ]
      },
      derailment: {
        title: '🚂 Derailment Procedure',
        steps: [
          'DO NOT move the train',
          'Apply hand brakes',
          'Switch OFF power supply',
          'Protect the train: Place detonators at 600m, 1200m, 1800m',
          'Inform Control Room immediately with exact location',
          'Check for casualties and provide first aid',
          'Keep passengers calm and inside coaches',
          'Do not allow unauthorized persons near site',
          'Preserve clues - do not disturb the site',
          'Wait for ART (Accident Relief Train)'
        ]
      },
      ohe: {
        title: '⚡ OHE Breakdown Procedure',
        steps: [
          'DO NOT touch any wire or fallen equipment',
          'Keep minimum 10m distance from OHE',
          'Lower Pantograph immediately',
          'Inform TPC (Traction Power Controller)',
          'Wait for Power Block confirmation',
          'Never assume OHE is dead',
          'Inform Control Room with exact KM',
          'Keep passengers away from windows',
          'Wait for OHE staff to arrive',
          'Resume only after written memo from OHE official'
        ]
      },
      accident: {
        title: '🚨 Accident Reporting',
        steps: [
          'Stop train and apply brakes',
          'Switch on flasher light',
          'Protect the train both sides',
          'Inform Control immediately with:',
          '  - Train number, Loco number',
          '  - Exact location (KM, Station)',
          '  - Nature of accident',
          '  - Casualties if any',
          'Render first aid to injured',
          'Fill accident memo (Form No. 1)',
          'Preserve all evidence',
          'Give statement only to authorized officials'
        ]
      },
      medical: {
        title: '🏥 Medical Emergency',
        steps: [
          'Inform Guard and Control Room',
          'Check if any doctor/nurse among passengers',
          'Provide First Aid from emergency kit',
          'Keep patient comfortable and calm',
          'Arrange for medical help at next station',
          'If serious, request unscheduled stop',
          'Call 108 for ambulance at station',
          'Document all details in logbook',
          'Take details of patient and witnesses',
          'Hand over to medical staff on arrival'
        ]
      },
      security: {
        title: '🚨 Security Alert',
        steps: [
          'DO NOT touch any suspicious object',
          'Do not use mobile phone near suspicious item',
          'Inform Guard and Control Room',
          'Call RPF Helpline: 182',
          'Evacuate area calmly if required',
          'Note description of suspicious person/object',
          'Keep passengers calm',
          'Maintain safe distance (minimum 100m)',
          'Wait for RPF/GRP to arrive',
          'Provide full cooperation to security forces'
        ]
      }
    };
    
    const proc = procedures[type];
    if (!proc) return;
    
    // Show as modal or switch to chat with info
    const message = `${proc.title}\n\n${proc.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
    
    // Switch to chat and show procedure
    this.switchTab('chat');
    ChalakMitraService.addBotMessage(message);
    this.renderMessages();
    this.scrollToBottom();
    
    // Auto-speak if enabled
    if (ChalakMitraService.autoSpeak) {
      setTimeout(() => ChalakMitraService.speak(message), 300);
    }
  },
  
  // ===== Safety Checklists =====
  
  renderChecklist(type) {
    const checklists = {
      preDeparture: [
        { id: 'pd1', label: 'Brake system check - BP/FP/BC pressure normal', checked: false },
        { id: 'pd2', label: 'Vigilance Device (VCD) tested', checked: false },
        { id: 'pd3', label: 'Speedometer working correctly', checked: false },
        { id: 'pd4', label: 'Horn/Whistle tested', checked: false },
        { id: 'pd5', label: 'Headlight/Marker lights working', checked: false },
        { id: 'pd6', label: 'Flasher light working', checked: false },
        { id: 'pd7', label: 'Walkie-Talkie communication tested', checked: false },
        { id: 'pd8', label: 'Fire extinguisher available', checked: false },
        { id: 'pd9', label: 'First aid box available', checked: false },
        { id: 'pd10', label: 'Detonators and flags available', checked: false },
        { id: 'pd11', label: 'BPC/Caution Order checked', checked: false },
        { id: 'pd12', label: 'Load/brake percentage verified', checked: false }
      ]
    };
    
    const saved = this.loadChecklist(type);
    const items = checklists[type] || [];
    
    return items.map(item => {
      const isChecked = saved[item.id] || false;
      return `
        <div class="cm-check-item">
          <label>
            <input type="checkbox" ${isChecked ? 'checked' : ''} 
              onchange="ChalakMitraPage.toggleCheckItem('${type}', '${item.id}', this.checked)">
            <span>${item.label}</span>
          </label>
        </div>
      `;
    }).join('');
  },
  
  loadChecklist(type) {
    try {
      return JSON.parse(localStorage.getItem(`cm_checklist_${type}`)) || {};
    } catch {
      return {};
    }
  },
  
  toggleCheckItem(type, itemId, checked) {
    const saved = this.loadChecklist(type);
    saved[itemId] = checked;
    localStorage.setItem(`cm_checklist_${type}`, JSON.stringify(saved));
    
    // Check completion
    const checkboxes = document.querySelectorAll(`#preDepartureChecklist input[type="checkbox"]`);
    const total = checkboxes.length;
    const completed = Array.from(checkboxes).filter(cb => cb.checked).length;
    
    if (completed === total) {
      showNotification('✅ Pre-departure checklist complete!', 'success');
    }
  },
  
  checkSpeedRestrictions() {
    const section = document.getElementById('sectionInput').value.trim().toUpperCase();
    const resultsDiv = document.getElementById('speedRestrictionResults');
    
    if (!section) {
      resultsDiv.innerHTML = '<p class="cm-no-data">Please enter a section name</p>';
      return;
    }
    
    // Sample speed restrictions (in real app, this would come from API)
    const restrictions = [
      { km: '125/5-125/8', speed: 30, reason: 'Level Crossing', section: 'JP-ABR' },
      { km: '142/0-142/2', speed: 20, reason: 'Bridge repair', section: 'JP-ABR' },
      { km: '156/3-156/5', speed: 45, reason: 'Curve', section: 'ABR-MJ' },
      { km: '189/0-189/5', speed: 15, reason: 'Track renewal', section: 'MJ-RE' }
    ];
    
    const matches = restrictions.filter(r => 
      r.section.includes(section) || section.includes(r.section.split('-')[0])
    );
    
    if (matches.length === 0) {
      resultsDiv.innerHTML = `<p class="cm-no-data">No speed restrictions found for "${section}". Please verify with Control.</p>`;
    } else {
      resultsDiv.innerHTML = `
        <table class="cm-sr-table">
          <thead><tr><th>KM</th><th>Speed</th><th>Reason</th></tr></thead>
          <tbody>
            ${matches.map(r => `
              <tr>
                <td>${r.km}</td>
                <td><strong>${r.speed} km/h</strong></td>
                <td>${r.reason}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <p class="cm-sr-note">⚠️ Always verify with latest Caution Order</p>
      `;
    }
  },
  
  // ===== Maintenance Tracking =====
  
  renderMaintenanceStatus() {
    const locoData = this.getLocoData();
    if (!locoData.locoNumber) {
      return '<p class="cm-no-data">Enter loco number to view maintenance status</p>';
    }
    
    return `
      <div class="cm-maint-card">
        <div class="cm-maint-loco">🚂 Loco: ${locoData.locoNumber}</div>
        <div class="cm-maint-stats">
          <div class="cm-stat">
            <span class="cm-stat-value">${locoData.totalKm || 0}</span>
            <span class="cm-stat-label">Total KM</span>
          </div>
          <div class="cm-stat">
            <span class="cm-stat-value">${locoData.tripCount || 0}</span>
            <span class="cm-stat-label">Trips</span>
          </div>
          <div class="cm-stat">
            <span class="cm-stat-value">${10000 - (locoData.totalKm % 10000)}</span>
            <span class="cm-stat-label">KM to Service</span>
          </div>
        </div>
      </div>
    `;
  },
  
  renderMaintenanceAlerts() {
    const locoData = this.getLocoData();
    const alerts = [];
    
    if (locoData.totalKm > 9000) {
      alerts.push({ type: 'warning', msg: 'Scheduled maintenance due in ' + (10000 - locoData.totalKm) + ' KM' });
    }
    if (locoData.totalKm > 9500) {
      alerts.push({ type: 'danger', msg: '⚠️ URGENT: Maintenance overdue!' });
    }
    
    if (alerts.length === 0) {
      return '<p class="cm-no-alerts">✅ No active maintenance alerts</p>';
    }
    
    return alerts.map(a => `
      <div class="cm-alert cm-alert-${a.type}">${a.msg}</div>
    `).join('');
  },
  
  getLocoData() {
    try {
      return JSON.parse(localStorage.getItem('cm_loco_data')) || {};
    } catch {
      return {};
    }
  },
  
  saveLocoData(data) {
    localStorage.setItem('cm_loco_data', JSON.stringify(data));
  },
  
  setLocoNumber() {
    const locoNum = document.getElementById('locoNumberInput').value.trim();
    if (!locoNum) {
      showNotification('⚠️ Please enter loco number', 'warning');
      return;
    }
    
    const data = this.getLocoData();
    data.locoNumber = locoNum;
    this.saveLocoData(data);
    
    document.getElementById('maintenanceStatus').innerHTML = this.renderMaintenanceStatus();
    document.getElementById('maintenanceAlerts').innerHTML = this.renderMaintenanceAlerts();
    showNotification(`🚂 Loco ${locoNum} set successfully`, 'success');
  },
  
  logTrip() {
    const kmRun = parseInt(document.getElementById('kmRunInput').value);
    if (!kmRun || kmRun <= 0) {
      showNotification('⚠️ Enter valid KM', 'warning');
      return;
    }
    
    const data = this.getLocoData();
    data.totalKm = (data.totalKm || 0) + kmRun;
    data.tripCount = (data.tripCount || 0) + 1;
    data.trips = data.trips || [];
    data.trips.push({
      km: kmRun,
      date: new Date().toISOString(),
      locoNumber: data.locoNumber
    });
    
    this.saveLocoData(data);
    document.getElementById('kmRunInput').value = '';
    document.getElementById('maintenanceStatus').innerHTML = this.renderMaintenanceStatus();
    document.getElementById('maintenanceAlerts').innerHTML = this.renderMaintenanceAlerts();
    showNotification(`✅ ${kmRun} KM logged successfully`, 'success');
  },
  
  // ===== History & Analytics =====
  
  renderHistoryStats() {
    const history = this.getTroubleshootingHistory();
    const totalQueries = history.length;
    const resolvedCount = history.filter(h => h.resolved).length;
    
    return `
      <div class="cm-stats-grid">
        <div class="cm-stat-card">
          <span class="cm-stat-num">${totalQueries}</span>
          <span class="cm-stat-text">Total Queries</span>
        </div>
        <div class="cm-stat-card">
          <span class="cm-stat-num">${resolvedCount}</span>
          <span class="cm-stat-text">Resolved</span>
        </div>
        <div class="cm-stat-card">
          <span class="cm-stat-num">${totalQueries - resolvedCount}</span>
          <span class="cm-stat-text">Pending</span>
        </div>
      </div>
    `;
  },
  
  renderSavedSolutions() {
    const saved = this.getSavedSolutions();
    if (saved.length === 0) {
      return '<p class="cm-no-data">No saved solutions yet. Save helpful solutions from chat!</p>';
    }
    
    return saved.slice(0, 5).map(s => `
      <div class="cm-saved-item">
        <div class="cm-saved-query">${s.query}</div>
        <div class="cm-saved-date">${new Date(s.date).toLocaleDateString()}</div>
        <button class="cm-load-btn" onclick="ChalakMitraPage.loadSolution('${s.id}')">Load</button>
      </div>
    `).join('');
  },
  
  renderCommonIssues() {
    const history = this.getTroubleshootingHistory();
    const issueCounts = {};
    
    history.forEach(h => {
      const issue = h.issueType || 'Other';
      issueCounts[issue] = (issueCounts[issue] || 0) + 1;
    });
    
    const sorted = Object.entries(issueCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    
    if (sorted.length === 0) {
      return '<p class="cm-no-data">No data yet. Use the assistant to build analytics!</p>';
    }
    
    return `
      <div class="cm-issue-bars">
        ${sorted.map(([issue, count]) => `
          <div class="cm-issue-bar">
            <span class="cm-issue-name">${issue}</span>
            <div class="cm-bar-fill" style="width: ${(count / sorted[0][1]) * 100}%"></div>
            <span class="cm-issue-count">${count}</span>
          </div>
        `).join('')}
      </div>
    `;
  },
  
  getTroubleshootingHistory() {
    try {
      return JSON.parse(localStorage.getItem('cm_troubleshooting_history')) || [];
    } catch {
      return [];
    }
  },
  
  saveTroubleshootingQuery(query, issueType, resolved = false) {
    const history = this.getTroubleshootingHistory();
    history.push({
      id: Date.now().toString(),
      query,
      issueType,
      resolved,
      date: new Date().toISOString()
    });
    localStorage.setItem('cm_troubleshooting_history', JSON.stringify(history));
  },
  
  getSavedSolutions() {
    try {
      return JSON.parse(localStorage.getItem('cm_saved_solutions')) || [];
    } catch {
      return [];
    }
  },
  
  saveSolution(query, response) {
    const saved = this.getSavedSolutions();
    saved.push({
      id: Date.now().toString(),
      query,
      response,
      date: new Date().toISOString()
    });
    localStorage.setItem('cm_saved_solutions', JSON.stringify(saved));
    showNotification('💾 Solution saved!', 'success');
  },
  
  loadSolution(id) {
    const saved = this.getSavedSolutions();
    const solution = saved.find(s => s.id === id);
    if (solution) {
      this.switchTab('chat');
      ChalakMitraService.addBotMessage(solution.response);
      this.renderMessages();
      this.scrollToBottom();
    }
  }
};

// Make it globally available
window.ChalakMitraPage = ChalakMitraPage;
