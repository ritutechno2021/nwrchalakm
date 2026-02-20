// Chalak Mitra - Virtual Assistant Service for Locomotive Troubleshooting
const ChalakMitraService = {
  // Chat history
  chatHistory: [],
  
  // Voice settings
  voiceEnabled: true,
  autoSpeak: true,
  speechRate: 0.85,
  speechLang: 'hi-IN',
  isSpeaking: false,
  currentUtterance: null,
  voicesLoaded: false,
  availableVoices: [],
  
  // Offline support
  isOfflineReady: false,
  isOnline: navigator.onLine,
  
  // Multi-language support
  currentLanguage: 'hi', // hi, mr, ta, te, bn, en
  languages: {
    hi: { name: 'Hindi (Hinglish)', code: 'hi-IN', voiceCode: 'hi-IN' },
    en: { name: 'English', code: 'en-IN', voiceCode: 'en-IN' },
    mr: { name: 'Marathi', code: 'mr-IN', voiceCode: 'mr-IN' },
    ta: { name: 'Tamil', code: 'ta-IN', voiceCode: 'ta-IN' },
    te: { name: 'Telugu', code: 'te-IN', voiceCode: 'te-IN' },
    bn: { name: 'Bengali', code: 'bn-IN', voiceCode: 'bn-IN' }
  },
  
  // Comprehensive Hinglish keyword patterns for fault detection
  hinglishPatterns: {
    // DJ/VCB related - comprehensive patterns
    dj_not_closing: [
      'dj close nahi', 'dj band nahi', 'dj nahi ho raha', 'vcb close nahi',
      'dj nahi lag raha', 'dj nahi chal raha', 'circuit breaker nahi',
      'dj problem', 'vcb problem', 'dj fault', 'dj issue', 'dj kharab',
      'main switch nahi', 'dj on nahi', 'vcb on nahi', 'dj hold nahi',
      'dj girta hai', 'dj stuck', 'vcb stuck off', 'dj off position'
    ],
    dj_tripping: [
      'dj trip', 'vcb trip', 'dj gir raha', 'dj gir jata', 'dj bar bar',
      'vcb bar bar', 'dj open ho jata', 'vcb open', 'dj automatically',
      'dj khul jata', 'dj cut', 'trip ho raha', 'trip ho jata'
    ],
    // Pantograph issues
    panto_not_raising: [
      'panto nahi', 'pantograph nahi', 'panto raise nahi', 'panto upar nahi',
      'panto up nahi', 'panto problem', 'panto fault', 'panto kharab',
      'pantograph raise', 'panto stuck', 'panto down', 'panto neeche'
    ],
    // Traction/Power issues  
    no_traction: [
      'traction nahi', 'te nahi', 'power nahi', 'loco chal nahi',
      'train nahi chal', 'current nahi', 'load nahi', 'pulling nahi',
      'engine nahi', 'motor nahi', 'speed nahi', 'acceleration nahi',
      'loco move nahi', 'gadi nahi chal'
    ],
    // Oil pressure
    oil_pressure: [
      'oil pressure', 'oil low', 'tel kam', 'oil nahi', 'oil problem',
      'oil fault', 'pressure low', 'oil level', 'transformer oil',
      'converter oil', 'oil temperature', 'oil garam'
    ],
    // Motor/Temperature
    motor_hot: [
      'motor garam', 'motor hot', 'overheat', 'temperature high',
      'tm garam', 'traction motor garam', 'motor heating', 'smoke'
    ],
    // Brake issues
    brake_problem: [
      'brake nahi', 'brake problem', 'brake fault', 'brake release nahi',
      'brake binding', 'brake lag raha', 'braking nahi', 'be nahi',
      'regenerative nahi', 'dynamic brake'
    ],
    // Compressor/Air
    air_pressure: [
      'air pressure', 'hawa nahi', 'compressor nahi', 'mcpa nahi',
      'pressure kam', 'mr pressure', 'bp pressure', 'air fault'
    ],
    // Converter issues
    converter_fault: [
      'converter fault', 'converter problem', 'inverter', 'bur fault',
      'auxiliary fault', 'converter trip', 'sr fault', 'bogie isolate'
    ]
  },
  
  // Common greetings
  greetings: ['hello', 'hi', 'namaste', 'namaskar', 'hey', 'haan', 'ji', 'bhai', 'sahab'],
  
  // Initialize service
  init() {
    this.chatHistory = [];
    this.loadVoiceSettings();
    this.initSpeechSynthesis();
    this.initOfflineSupport();
    this.addBotMessage(this.getWelcomeMessage());
  },
  
  // Initialize offline support
  initOfflineSupport() {
    // Check if service worker is registered
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        this.isOfflineReady = true;
        console.log('Chalak Mitra: Offline support ready');
      });
    }
    
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      if (typeof showNotification === 'function') {
        showNotification('🟢 Back online!', 'success');
      }
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      if (typeof showNotification === 'function') {
        showNotification('🟡 Offline mode - Using cached data', 'warning');
      }
    });
  },
  
  // Load voice settings from storage
  loadVoiceSettings() {
    const saved = localStorage.getItem('chalakMitraVoice');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        this.voiceEnabled = settings.voiceEnabled ?? true;
        this.autoSpeak = settings.autoSpeak ?? true;
        this.speechRate = settings.speechRate ?? 0.85;
        // Default to Hindi for Hinglish content
        this.speechLang = settings.speechLang ?? 'hi-IN';
      } catch (e) {
        console.error('Error loading voice settings:', e);
      }
    } else {
      // First time - set Hindi as default
      this.speechLang = 'hi-IN';
      this.autoSpeak = true;
      this.saveVoiceSettings();
    }
  },
  
  // Save voice settings
  saveVoiceSettings() {
    localStorage.setItem('chalakMitraVoice', JSON.stringify({
      voiceEnabled: this.voiceEnabled,
      autoSpeak: this.autoSpeak,
      speechRate: this.speechRate,
      speechLang: this.speechLang
    }));
  },
  
  // Initialize speech synthesis with proper voice loading
  initSpeechSynthesis() {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      return;
    }
    
    // Load voices - they may load asynchronously
    const loadVoices = () => {
      this.availableVoices = window.speechSynthesis.getVoices();
      if (this.availableVoices.length > 0) {
        this.voicesLoaded = true;
        console.log('Voices loaded:', this.availableVoices.length);
      }
    };
    
    // Try to load immediately
    loadVoices();
    
    // Also listen for voices changed event (Chrome loads async)
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    
    // Fallback: try again after a delay
    setTimeout(loadVoices, 100);
    setTimeout(loadVoices, 500);
  },
  
  // Get best available voice for the language (Female soft Hindi voice like Google)
  getBestVoice() {
    if (!this.availableVoices || this.availableVoices.length === 0) {
      this.availableVoices = window.speechSynthesis.getVoices();
    }
    
    const voices = this.availableVoices;
    console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
    
    // Helper to check if voice is female (by name patterns)
    const isFemaleVoice = (voice) => {
      const name = voice.name.toLowerCase();
      // Common female voice indicators
      return name.includes('female') || 
             name.includes('lekha') ||       // Hindi female
             name.includes('swara') ||       // Hindi female
             name.includes('aditi') ||       // Hindi female (AWS)
             name.includes('priya') ||       // Hindi female
             name.includes('neerja') ||      // Hindi female
             name.includes('sunita') ||      // Hindi female
             name.includes('google') ||      // Google voices are usually good quality
             name.includes('zira') ||        // Microsoft female
             name.includes('heera') ||       // Microsoft Hindi female
             name.includes('kalpana');       // Hindi female
    };
    
    // 1. Try Hindi female voice first (priority for comfort)
    let voice = voices.find(v => v.lang === 'hi-IN' && isFemaleVoice(v));
    if (voice) {
      console.log('Using Hindi female voice:', voice.name);
      return voice;
    }
    
    // 2. Try Google Hindi voice (usually female and natural)
    voice = voices.find(v => v.lang === 'hi-IN' && v.name.toLowerCase().includes('google'));
    if (voice) {
      console.log('Using Google Hindi voice:', voice.name);
      return voice;
    }
    
    // 3. Try any Hindi voice
    voice = voices.find(v => v.lang === 'hi-IN');
    if (voice) {
      console.log('Using Hindi voice:', voice.name);
      return voice;
    }
    
    // 4. Try any hi-* variant
    voice = voices.find(v => v.lang.startsWith('hi'));
    if (voice) {
      console.log('Using Hindi variant:', voice.name);
      return voice;
    }
    
    // 5. Try Google Hindi voice by name
    voice = voices.find(v => v.name.toLowerCase().includes('hindi'));
    if (voice) {
      console.log('Using Google Hindi:', voice.name);
      return voice;
    }
    
    // 6. Try Indian English female voice
    voice = voices.find(v => v.lang === 'en-IN' && isFemaleVoice(v));
    if (voice) {
      console.log('Using Indian English female:', voice.name);
      return voice;
    }
    
    // 7. Fallback to Indian English
    voice = voices.find(v => v.lang === 'en-IN');
    if (voice) {
      console.log('Using Indian English:', voice.name);
      return voice;
    }
    
    // 8. Any English female voice
    voice = voices.find(v => v.lang.startsWith('en') && isFemaleVoice(v));
    if (voice) {
      console.log('Using English female:', voice.name);
      return voice;
    }
    
    // 9. Any English voice
    voice = voices.find(v => v.lang.startsWith('en'));
    if (voice) return voice;
    
    // Last resort
    return voices[0] || null;
  },
  
  // Text-to-Speech: Speak the response (FIXED)
  speak(text, onEnd = null) {
    // Check if speech synthesis is available
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not available');
      if (onEnd) onEnd();
      return;
    }
    
    if (!this.voiceEnabled) {
      console.log('Voice disabled');
      if (onEnd) onEnd();
      return;
    }
    
    // Stop any current speech
    this.stopSpeaking();
    
    // Clean text for speech (remove markdown, emojis, etc.)
    const cleanText = this.cleanTextForSpeech(text);
    
    if (!cleanText || cleanText.trim().length === 0) {
      if (onEnd) onEnd();
      return;
    }
    
    // Create utterance with female soft voice settings
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = this.speechRate;  // Default 0.85 for clear speech
    utterance.pitch = 1.1;             // Slightly higher pitch for soft female voice
    utterance.volume = 1.0;
    
    // Get best voice
    const voice = this.getBestVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = this.speechLang;
    }
    
    // Events
    utterance.onstart = () => {
      this.isSpeaking = true;
      this.updateSpeakingUI(true);
      console.log('Started speaking');
    };
    
    utterance.onend = () => {
      this.isSpeaking = false;
      this.updateSpeakingUI(false);
      console.log('Finished speaking');
      if (onEnd) onEnd();
    };
    
    utterance.onerror = (e) => {
      console.error('Speech error:', e.error);
      this.isSpeaking = false;
      this.updateSpeakingUI(false);
      if (onEnd) onEnd();
    };
    
    this.currentUtterance = utterance;
    
    // Chrome workaround: cancel and speak with delay
    window.speechSynthesis.cancel();
    setTimeout(() => {
      window.speechSynthesis.speak(utterance);
    }, 50);
  },
  
  // Stop speaking
  stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.updateSpeakingUI(false);
    }
  },
  
  // Clean text for speech synthesis (improved)
  cleanTextForSpeech(text) {
    return text
      // Remove markdown bold
      .replace(/\*\*(.+?)\*\*/g, '$1')
      // Remove all emojis
      .replace(/[\u{1F000}-\u{1FFFF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F300}-\u{1F9FF}]/gu, '')
      // Replace bullet points with pause
      .replace(/[•●]/g, '. ')
      // Add pauses for step numbers
      .replace(/Step (\d+):/gi, '... Step $1 ... ')
      .replace(/(\d+)\./g, '... $1. ')
      // Clean up technical terms for pronunciation
      .replace(/MCB/g, 'M C B')
      .replace(/VCB/g, 'V C B')
      .replace(/OHE/g, 'O H E')
      .replace(/DJ/g, 'D J')
      .replace(/MCPA/g, 'M C P A')
      .replace(/TLC/g, 'T L C')
      .replace(/DDS/g, 'D D S')
      .replace(/BPFA/g, 'B P F A')
      .replace(/LSDJ/g, 'L S D J')
      .replace(/LSFI/g, 'L S F I')
      // Add pause after colons for better pacing
      .replace(/:/g, ': ')
      // Clean up multiple spaces and newlines
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();
  },
  
  // Update UI when speaking
  updateSpeakingUI(isSpeaking) {
    const speakBtn = document.getElementById('speakBtn');
    if (speakBtn) {
      if (isSpeaking) {
        speakBtn.innerHTML = '<span>🔊</span>';
        speakBtn.classList.add('cm-speaking');
        speakBtn.title = 'Stop Speaking';
      } else {
        speakBtn.innerHTML = '<span>🔈</span>';
        speakBtn.classList.remove('cm-speaking');
        speakBtn.title = 'Listen to Response';
      }
    }
  },
  
  // Toggle voice enabled
  toggleVoice() {
    this.voiceEnabled = !this.voiceEnabled;
    this.saveVoiceSettings();
    return this.voiceEnabled;
  },
  
  // Toggle auto-speak
  toggleAutoSpeak() {
    this.autoSpeak = !this.autoSpeak;
    this.saveVoiceSettings();
    return this.autoSpeak;
  },
  
  // Set speech rate
  setSpeechRate(rate) {
    this.speechRate = Math.max(0.5, Math.min(1.5, rate));
    this.saveVoiceSettings();
  },
  
  // Set speech language
  setSpeechLang(lang) {
    this.speechLang = lang;
    this.saveVoiceSettings();
  },
  
  // Get welcome message (Friendly like Google Gemini)
  getWelcomeMessage() {
    return `🚆 **Namaste! Main hoon aapki Chalak Mitra**

Aapka apna personal locomotive troubleshooting assistant. Main Hindi mein baat karti hoon aur aapki har problem solve karne mein madad karungi!

✨ **Main kya kar sakti hoon:**

🔧 **Fault Troubleshooting**
• 3-Phase Locos: WAP-7, WAG-9, WAP-5
• Diesel Locos: WDP-4, WDG-4
• 55+ fault codes ke solutions

💬 **Aap mujhse pooch sakte hain:**
• "DJ close nahi ho raha"
• "Panto raise nahi ho raha"
• "F0101P1 fault aa raha hai"
• "Traction loss ho raha hai"
• "Oil pressure low hai"

🚨 **Emergency mein:**
Emergency tab pe click karein for quick contacts!

🎤 **Bolke ya type karke** apni problem batayein, main turant help karungi!`;
  },
  
  // Process user message (IMPROVED)
  processMessage(userMessage) {
    const message = userMessage.toLowerCase().trim();
    const originalMessage = userMessage;
    
    // Don't add to history here - it's already added by the caller
    
    // Check for greetings
    if (this.isGreeting(message)) {
      return this.handleGreeting();
    }
    
    // Check for help request
    if (message.includes('help') || message.includes('madad') || message.includes('kaise') || message.includes('kya kar')) {
      return this.getHelpMessage();
    }
    
    // Check for fault code pattern (F0101P1, F0201P2, etc.)
    const faultCodeMatch = message.match(/f\d{4}p\d/i);
    if (faultCodeMatch) {
      return this.searchByFaultCode(faultCodeMatch[0].toUpperCase());
    }
    
    // Check for DDS message codes (like 0020, 0037, etc.)
    const ddsMatch = message.match(/(?:slg|message|code)[\s-]*(\d{4})/i);
    if (ddsMatch) {
      return this.searchByDDSCode(ddsMatch[1]);
    }
    
    // Detect issue type using comprehensive Hinglish patterns
    const issueType = this.detectIssueType(message);
    
    if (issueType) {
      return this.getTroubleshootingGuide(issueType, message, originalMessage);
    }
    
    // Search for relevant faults in database
    return this.searchAndRespond(message, originalMessage);
  },
  
  // Detect issue type from Hinglish patterns (NEW)
  detectIssueType(message) {
    // Check each pattern category
    for (const [issueType, patterns] of Object.entries(this.hinglishPatterns)) {
      for (const pattern of patterns) {
        if (message.includes(pattern)) {
          return issueType;
        }
      }
    }
    
    // Fuzzy matching for partial matches
    const words = message.split(/\s+/);
    
    // DJ/VCB detection
    if (words.some(w => ['dj', 'vcb', 'breaker'].includes(w))) {
      if (words.some(w => ['nahi', 'problem', 'fault', 'issue', 'close', 'band', 'on'].includes(w))) {
        return 'dj_not_closing';
      }
      if (words.some(w => ['trip', 'gir', 'open', 'cut', 'off'].includes(w))) {
        return 'dj_tripping';
      }
    }
    
    // Pantograph detection
    if (words.some(w => ['panto', 'pantograph'].includes(w))) {
      return 'panto_not_raising';
    }
    
    // Traction detection
    if (words.some(w => ['traction', 'te', 'power', 'load', 'chal'].includes(w)) &&
        words.some(w => ['nahi', 'problem', 'kam', 'no', 'loss'].includes(w))) {
      return 'no_traction';
    }
    
    // Oil detection
    if (words.some(w => ['oil', 'tel'].includes(w))) {
      return 'oil_pressure';
    }
    
    // Motor/Temperature detection
    if (words.some(w => ['motor', 'tm'].includes(w)) &&
        words.some(w => ['garam', 'hot', 'heat', 'temperature'].includes(w))) {
      return 'motor_hot';
    }
    
    // Brake detection
    if (words.some(w => ['brake', 'braking', 'be'].includes(w))) {
      return 'brake_problem';
    }
    
    // Air pressure detection
    if (words.some(w => ['air', 'hawa', 'compressor', 'pressure', 'mcpa'].includes(w))) {
      return 'air_pressure';
    }
    
    // Converter detection
    if (words.some(w => ['converter', 'inverter', 'bur', 'auxiliary', 'bogie'].includes(w))) {
      return 'converter_fault';
    }
    
    return null;
  },
  
  // Search by DDS message code (NEW)
  searchByDDSCode(code) {
    // Common DDS codes mapping
    const ddsCodes = {
      '0020': 'F0104P1', // Catenary voltage
      '0037': 'F0107P1', // Contactor stuck
      '0039': 'F0107P1',
      '0052': 'F0107P2', // Tacho generator
      '0053': 'F0107P2',
      '0054': 'F0107P2',
      '0083': 'F0208P2'  // Radar
    };
    
    if (ddsCodes[code]) {
      return this.searchByFaultCode(ddsCodes[code]);
    }
    
    return `DDS code ${code} ke liye specific troubleshooting available nahi hai. Kripya fault code (jaise F0101P1) ya symptom batayein.`;
  },
  
  // Get comprehensive troubleshooting guide for detected issue type (NEW)
  getTroubleshootingGuide(issueType, message, originalMessage) {
    const guides = {
      dj_not_closing: this.getDJNotClosingGuide(),
      dj_tripping: this.getDJTrippingGuide(),
      panto_not_raising: this.getPantoGuide(),
      no_traction: this.getNoTractionGuide(),
      oil_pressure: this.getOilPressureGuide(),
      motor_hot: this.getMotorHotGuide(),
      brake_problem: this.getBrakeProblemGuide(),
      air_pressure: this.getAirPressureGuide(),
      converter_fault: this.getConverterFaultGuide()
    };
    
    return guides[issueType] || this.searchAndRespond(message, originalMessage);
  },
  
  // DJ/VCB Not Closing Guide
  getDJNotClosingGuide() {
    return `🔧 **DJ/VCB Close Nahi Ho Raha - Troubleshooting Guide**

🚨 **Pehle Yeh Check Karein:**

**Step 1:** Battery Voltage check karein
• 92V se upar hona chahiye
• Battery isolator ON hai ya nahi dekho

**Step 2:** ZPT Handle Position
• ZPT handle "UP" position mein hona chahiye
• Handle properly latched ho

**Step 3:** MCB Check (SB-1 Panel)
• MCB 127.1 tripped toh nahi?
• Agar tripped hai toh reset karo

**Step 4:** Auxiliary Reservoir Pressure
• 5.2 kg/cm² se zyada hona chahiye
• Pressure gauge check karo

**Step 5:** VCB Isolating Cock
• Pneumatic panel pe VCB isolating cock OPEN hai?
• Horizontal position mein hona chahiye

**Step 6:** Control Electronics
• BL Key "D" position mein hai?
• Control electronics ON hai?

**Step 7:** BLDJ Button
• BLDJ press karke VCB close karne ki koshish karo

📌 **Agar Tab Bhi Nahi Hua:**
• Control electronics OFF/ON karo
• Second cab se try karo
• TLC ko inform karo

⚠️ **Related Fault Codes:** F0102P1, F0101P1

💡 *Specific fault code hai toh batayein!*`;
  },
  
  // DJ/VCB Tripping Guide
  getDJTrippingGuide() {
    return `🔧 **DJ/VCB Trip Ho Raha Hai - Troubleshooting Guide**

🚨 **Immediate Actions:**

**Step 1:** Throttle "0" position mein lao
• BPFA fault acknowledge karo (ACK press karo)

**Step 2:** DDS Display Check Karo
• Fault code note karo
• Background message dekho

**Step 3:** Machine Room Check
• Fire ya smoke toh nahi hai?
• Oil leakage check karo
• OCR-78 relay target check karo (SB-1 panel)

**Step 4:** Oil Levels Check
• Transformer oil expansion tank
• Converter oil expansion tank
• Min-Max ke beech mein hona chahiye

**Step 5:** MCB Panel Check
• HB-1, HB-2, SB-1, SB-2 panels pe
• Koi MCB tripped toh nahi?

**Step 6:** VCB Close Karne Ki Koshish
• BLDJ press karo
• Agar close ho jaye toh cautiously traction start karo

📌 **Repeated Tripping Mein:**
• Control electronics OFF karo
• 5 minute wait karo
• Phir ON karke try karo
• Second cab se try karo

⚠️ **Related Fault Codes:** F0101P1, F0108P1, F0110P1

💡 *OCR-78 drop hua ho toh usse reset karke try karo*`;
  },
  
  // Pantograph Guide
  getPantoGuide() {
    return `🔧 **Pantograph Raise Nahi Ho Raha - Troubleshooting Guide**

🚨 **Step-by-Step Solution:**

**Step 1:** Air Pressure Check
• Auxiliary reservoir pressure 5.2 kg/cm² se zyada chahiye
• MR pressure bhi check karo

**Step 2:** MCPA Check
• MCPA running hai ya nahi?
• MCB 48.1 (SB-2) check karo - tripped toh nahi?
• Agar tripped hai toh reset karo

**Step 3:** Pneumatic Panel Check
• IG-38 (blue key) half position mein hona chahiye
• CCB-2 locos mein shut position
• Panto isolating cock OPEN hai?

**Step 4:** Pressure Switch
• Pressure switch 130.4/1 ya 130.4/2 tap karo
• Pneumatic panel ke rear side se

**Step 5:** Panto Selector Switch (85)
• Position change karke try karo
• Panto 1 se Panto 2 switch karo

**Step 6:** Second Panto Try Karo
• Agar ek panto kaam nahi kar raha
• Dusra panto select karke raise karo

📌 **Agar Tab Bhi Nahi Hua:**
• Control electronics OFF/ON karo
• Second cab se try karo
• MCPA drain cock closed hai check karo

⚠️ **Related Fault Code:** F0103P1

💡 *Panto damage check karo - carbon strip condition dekho*`;
  },
  
  // No Traction Guide
  getNoTractionGuide() {
    return `🔧 **Traction Nahi Mil Raha - Troubleshooting Guide**

🚨 **Step-by-Step Check:**

**Step 1:** VCB Status Check
• VCB closed hai? LSDJ lamp check karo
• Agar open hai toh pehle VCB close karo

**Step 2:** Throttle & Master Controller
• Throttle properly working hai?
• Notches smooth change ho rahe hain?

**Step 3:** Bogie Isolation Switch (154)
• SB-1 panel pe check karo
• "N" (Neutral) position mein hona chahiye
• "I" ya "II" position mein toh nahi?

**Step 4:** DDS Display
• Koi fault message toh nahi?
• TE demand show ho raha hai?

**Step 5:** MCB Panels Check
• MCB 127.1/1, 127.1/2 (SB panels)
• MCB 127.11/1, 127.11/2
• Tripped MCBs reset karo

**Step 6:** Converter Status
• Both converters working hain?
• BUR-1, BUR-2 isolated toh nahi?

**Step 7:** Speed Sensor/Tacho
• Error Tacho Generator message?
• Toggle switch operate karo (agar available)

📌 **Half Traction Situation:**
• Ek bogie isolate ho sakti hai
• Switch 154 check karo
• Converter MCBs check karo

⚠️ **Related Fault Codes:** F0201P1, F0301P1, F0107P2

💡 *DDS pe specific message dekho aur batao*`;
  },
  
  // Oil Pressure Guide
  getOilPressureGuide() {
    return `🔧 **Oil Pressure Problem - Troubleshooting Guide**

🚨 **Immediate Checks:**

**Step 1:** Oil Level Check
• Transformer expansion tank
• Converter expansion tank (SR-1, SR-2)
• Min-Max ke beech mein hona chahiye

**Step 2:** Oil Pump Operation
• Transformer oil pump - inlet/outlet pipe touch karo
• Garam feel ho toh pump running hai
• SR oil pump bhi check karo

**Step 3:** Related MCBs Check
• MCB 62.1/1, 62.1/2 (Transformer oil pump) - HB panels
• MCB 63.1/1, 63.1/2 (Converter oil pump) - HB panels
• Tripped hai toh VCB open karke reset karo

**Step 4:** Oil Cooling Blower
• MCB 59.1/1, 59.1/2 check karo
• Machine room mein blower running hai?

**Step 5:** Oil Leakage Check
• Machine room mein oil leak toh nahi?
• Underframe mein radiator check karo

📌 **Agar Oil Level Low Hai:**
• Related bogie isolate karo (Switch 154)
• TLC ko inform karo
• Half traction pe chalo

⚠️ **Related Fault Codes:** F0105P1, F0206P1, F0306P1, F0102P2

⚠️ **Warning:** Oil leak ho toh fire risk hai - careful raho!`;
  },
  
  // Motor Hot Guide
  getMotorHotGuide() {
    return `🔧 **Traction Motor Garam Hai - Troubleshooting Guide**

🚨 **Immediate Actions:**

**Step 1:** Throttle Reduce Karo
• TE kam karo
• Blank section clear karo agar possible

**Step 2:** TM Blower Check
• Traction Motor Blower running hai?
• TM louver se air suction feel karo

**Step 3:** Related MCBs
• MCB 53.1/1 (HB-1) - Bogie 1 TM blower
• MCB 53.1/2 (HB-2) - Bogie 2 TM blower
• Tripped hai toh VCB open karke reset karo

**Step 4:** Cooling Period
• Loco idle position mein rakho
• 10-15 minute cooling ke liye wait karo

**Step 5:** Temperature Monitor
• DDS pe motor temperature dekho
• Normal range mein aane do

📌 **Agar Problem Continue Ho:**
• Related bogie isolate karna pad sakta hai
• TLC ko inform karo
• Reduced speed pe chalo

⚠️ **Related Fault Code:** F0207P1, F0307P1

⚠️ **Warning:** Overheating se motor damage ho sakta hai!`;
  },
  
  // Brake Problem Guide
  getBrakeProblemGuide() {
    return `🔧 **Brake Problem - Troubleshooting Guide**

🚨 **Safety First:**

**Step 1:** BP Pressure Check
• Brake Pipe pressure normal hai?
• 5 kg/cm² ke around hona chahiye

**Step 2:** MR Pressure Check
• Main Reservoir pressure
• Adequate pressure chahiye

**Step 3:** Brake Binding Check
• Parking brake released hai?
• All brake blocks free hain?

**Step 4:** Brake Valve Operation
• A-9 handle check karo
• Proper response aa rahi hai?

**Step 5:** Air Leakage
• Brake pipe mein leak toh nahi?
• Brake cylinder operation check karo

📌 **Regenerative Brake Issue:**
• Speed sensor check karo
• Converter status check karo
• BPCS use mat karo

⚠️ **Related Fault Code:** F0207P2 (Wheel Skidding)

🚨 **Emergency Mein:** Direct brake use karo, TLC contact karo`;
  },
  
  // Air Pressure Guide
  getAirPressureGuide() {
    return `🔧 **Air Pressure Problem - Troubleshooting Guide**

🚨 **Step-by-Step:**

**Step 1:** MCPA Running Check
• Main Compressor running hai?
• Sound sun ke confirm karo

**Step 2:** MCB Check
• MCB 48.1 (SB-2 panel)
• Tripped hai toh reset karo

**Step 3:** Pressure Gauges
• MR pressure dekho
• Auxiliary reservoir pressure dekho

**Step 4:** Air Leakage
• System mein leak toh nahi?
• Pneumatic panel connections check karo

**Step 5:** MCPA Drain Cock
• Pneumatic panel pe drain cock closed hai?
• Open hai toh close karo

📌 **Low Pressure Impact:**
• Panto raise nahi hoga
• VCB close nahi hoga
• Brakes properly kaam nahi karenge

⚠️ **Minimum Requirements:**
• Auxiliary Reservoir: 5.2 kg/cm²
• MR pressure: Adequate level

💡 *Pressure build hone do, rush mat karo*`;
  },
  
  // Converter Fault Guide
  getConverterFaultGuide() {
    return `🔧 **Converter/Inverter Fault - Troubleshooting Guide**

🚨 **Troubleshooting Steps:**

**Step 1:** DDS Message Note Karo
• Kaun sa converter faulty hai?
• SR-1 (Bogie 1) ya SR-2 (Bogie 2)?

**Step 2:** VCB Close Karne Ki Koshish
• Throttle "0" pe lao
• BPFA acknowledge karo
• BLDJ press karo

**Step 3:** MCBs Check Karo
**Converter 1 (SR-1):**
• MCB 127.1/1, 127.11/1 (SB-1)

**Converter 2 (SR-2):**
• MCB 127.1/2, 127.11/2 (SB-2)

**Step 4:** Control Electronics Reset
• Control electronics OFF karo
• 5 minute wait karo
• ON karo, panto raise karo, VCB close karo

**Step 5:** Bogie Isolation (Agar Required)
• Switch 154 use karo (SB-1 panel)
• "I" = Bogie 1 isolate
• "II" = Bogie 2 isolate

📌 **Half Traction Operation:**
• Ek bogie isolate karke chal sakte ho
• Speed restrictions apply hongi
• TLC ko inform karo

⚠️ **Related Fault Codes:** F0201P1, F0301P1, F0601P1, F0701P1

💡 *Converter oil level bhi check karo*`;  
  },
  
  // Check if message is a greeting
  isGreeting(message) {
    return this.greetings.some(g => message.includes(g) && message.length < 20);
  },
  
  // Handle greeting (Friendly feminine voice)
  handleGreeting() {
    const responses = [
      "🙏 Namaste! Main aapki Chalak Mitra hoon. Batayein, kaise madad karoon?",
      "🚆 Ji haan! Koi problem hai kya locomotive mein? Mujhe batayein, main help karungi!",
      "✨ Haan ji! Aapki loco mein kya problem aa rahi hai? Main sunne ke liye ready hoon!",
      "🔧 Hello! Troubleshooting chahiye? Fault details share karein, main turant help karungi!",
      "🙋‍♀️ Namaste! Main yahan hoon aapki help ke liye. Apni problem batayein!"
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  },
  
  // Get help message (Friendly feminine voice)
  getHelpMessage() {
    return `✨ **Main in sab mein aapki help kar sakti hoon:**

**1. 🔢 Fault Code Search:**
   • "F0101P1 ka matlab kya hai?"
   • "F0201P1 troubleshooting batao"

**2. 🚨 Symptom Based Help:**
   • "DJ close nahi ho raha"
   • "Panto raise nahi ho raha"
   • "Traction nahi mil raha"
   • "VCB trip ho gaya"

**3. 🚂 Loco Specific Issues:**
   • "WAP-7 mein power problem"
   • "WAG-9 converter fault"

**4. 🛠️ Component Issues:**
   • "Compressor problem"
   • "Oil pressure low"
   • "Motor garam ho raha hai"

🎤 Bolke ya type karke apni problem batayein! 🚆`;
  },
  
  // Search by fault code
  searchByFaultCode(code) {
    // Search in THREE_PHASE_LOCO_FAULTS
    for (const [ssKey, ssValue] of Object.entries(THREE_PHASE_LOCO_FAULTS)) {
      for (const fault of ssValue.faults) {
        if (fault.code.toUpperCase() === code) {
          return this.formatFaultResponse(fault, ssValue.subsystem);
        }
      }
    }
    
    // Search in FAULT_DATABASE
    const basicFault = FAULT_DATABASE.find(f => f.code.toUpperCase() === code);
    if (basicFault) {
      return this.formatBasicFaultResponse(basicFault);
    }
    
    return `❌ Fault code **${code}** nahi mila database mein.\n\nKya aap symptoms bata sakte hain? Jaise "DJ close nahi ho raha" ya "Traction motor garam hai"`;
  },
  
  // Search and respond based on keywords (IMPROVED)
  searchAndRespond(message, originalMessage) {
    let matchedFaults = [];
    let locoType = this.detectLocoType(message);
    
    // First, search in THREE_PHASE_LOCO_FAULTS for detailed troubleshooting
    matchedFaults = this.searchThreePhaseFaults(message);
    
    // Also search in basic FAULT_DATABASE
    const basicFaults = this.searchBasicFaults(message, locoType);
    
    // Combine results
    if (matchedFaults.length > 0) {
      // Return the most relevant 3-phase fault
      const bestMatch = matchedFaults[0];
      return this.formatFaultResponse(bestMatch.fault, bestMatch.subsystem);
    } else if (basicFaults.length > 0) {
      return this.formatBasicFaultResponse(basicFaults[0]);
    }
    
    // No exact match - provide contextual general guidance
    return this.getSmartGuidance(message, originalMessage);
  },
  
  // Smart guidance based on detected keywords (NEW)
  getSmartGuidance(message, originalMessage) {
    // Check for specific keywords and provide relevant guidance
    const words = message.split(/\s+/);
    
    // Check for loco type mention
    const locoType = this.detectLocoType(message);
    if (locoType) {
      return `🚆 **${locoType} ke liye help chahiye?**

Please batayein:
• Kya problem aa rahi hai? (DJ, Panto, Traction, etc.)
• Koi fault code display ho raha hai?
• DDS pe kya message aa raha hai?

**Examples:**
- "${locoType} mein DJ close nahi ho raha"
- "${locoType} mein F0101P1 fault"
- "${locoType} mein traction nahi mil raha"

💡 *Jitna detail doge, utna better troubleshooting milega!*`;
    }
    
    // Generic fallback with improved suggestions
    return `🤔 **"${originalMessage}" ke liye specific solution dhundh raha hoon...**

Mujhe better help karne ke liye yeh batayein:

🔢 **Option 1: Fault Code**
   - DDS display pe kya code aa raha hai?
   - Example: "F0101P1" ya "F0201P1"

🚨 **Option 2: Symptom**
   - DJ close nahi ho raha?
   - Panto raise nahi ho raha?
   - Traction nahi mil raha?
   - VCB trip ho raha hai?

🚆 **Option 3: Loco Type + Problem**
   - "WAP-7 mein power problem"
   - "WAG-9 mein converter fault"

**Quick Options (click karein):**
🔌 DJ/VCB issues
⚡ Pantograph problems
🚂 Traction problems
🛢️ Oil/Pressure issues

💡 *Ya direct fault code type karein!*`;  
  },
  
  // Detect loco type from message
  detectLocoType(message) {
    if (message.includes('wap7') || message.includes('wap-7')) return 'WAP-7';
    if (message.includes('wap5') || message.includes('wap-5')) return 'WAP-5';
    if (message.includes('wag9') || message.includes('wag-9')) return 'WAG-9';
    if (message.includes('wdp4') || message.includes('wdp-4')) return 'WDP-4';
    if (message.includes('wdg4') || message.includes('wdg-4')) return 'WDG-4';
    if (message.includes('vande') || message.includes('bharat')) return 'Vande Bharat';
    return null;
  },
  
  // Search in THREE_PHASE_LOCO_FAULTS (IMPROVED)
  searchThreePhaseFaults(message) {
    let matches = [];
    
    // DJ/VCB related issues - comprehensive matching
    if (message.match(/\b(dj|vcb|circuit.?breaker)\b/)) {
      if (message.match(/\b(close|band|nahi|problem|fault|stuck.?off|off.?position|on.?nahi)\b/)) {
        const fault = this.findFaultByCode('F0102P1');
        if (fault) matches.push(fault);
      }
      if (message.match(/\b(trip|gir|open|cut|stuck.?on)\b/)) {
        const fault = this.findFaultByCode('F0101P1');
        if (fault) matches.push(fault);
      }
      // If just DJ mentioned without specifics, provide VCB stuck off as default
      if (matches.length === 0) {
        const fault = this.findFaultByCode('F0102P1');
        if (fault) matches.push(fault);
      }
    }
    
    // Pantograph issues
    if (message.match(/\b(panto|pantograph)\b/)) {
      const fault = this.findFaultByCode('F0103P1');
      if (fault) matches.push(fault);
    }
    
    // Catenary/Voltage issues
    if (message.match(/\b(voltage|catenary|ohe|17\.5|29|kv)\b/)) {
      const fault = this.findFaultByCode('F0104P1');
      if (fault) matches.push(fault);
    }
    
    // Transformer oil/temperature
    if (message.match(/\b(transformer)\b/) && message.match(/\b(oil|temp|garam|hot|pressure)\b/)) {
      const fault = this.findFaultByCode('F0105P1');
      if (fault) matches.push(fault);
    }
    
    // Converter/Inverter issues
    if (message.match(/\b(converter|inverter|sr)\b/)) {
      if (message.match(/\b(1|one|ek|bogie.?1|sr.?1|first)\b/)) {
        const fault = this.findFaultByCode('F0201P1');
        if (fault) matches.push(fault);
      } else if (message.match(/\b(2|two|do|bogie.?2|sr.?2|second)\b/)) {
        const fault = this.findFaultByCode('F0301P1');
        if (fault) matches.push(fault);
      } else {
        // Default to converter 1 if no specific mentioned
        const fault = this.findFaultByCode('F0201P1');
        if (fault) matches.push(fault);
      }
    }
    
    // Traction motor temperature
    if (message.match(/\b(motor|tm|traction.?motor)\b/) && 
        message.match(/\b(hot|garam|temp|overheat|heating|smoke)\b/)) {
      const fault = this.findFaultByCode('F0207P1');
      if (fault) matches.push(fault);
    }
    
    // Oil pressure issues
    if (message.match(/\b(oil|tel)\b/) && message.match(/\b(pressure|low|kam|nahi)\b/)) {
      const fault = this.findFaultByCode('F0206P1');
      if (fault) matches.push(fault);
    }
    
    // Primary over current
    if (message.match(/\b(over.?current|ocr|78)\b/)) {
      const fault = this.findFaultByCode('F0108P1');
      if (fault) matches.push(fault);
    }
    
    // Control electronics
    if (message.match(/\b(control.?electronic|lsce|ce.?temp)\b/)) {
      const fault = this.findFaultByCode('F0101P2');
      if (fault) matches.push(fault);
    }
    
    // Harmonic filter
    if (message.match(/\b(harmonic|filter|40.?kmph)\b/)) {
      const fault = this.findFaultByCode('F0401P1');
      if (fault) matches.push(fault);
    }
    
    // Auxiliary converter / BUR
    if (message.match(/\b(bur|auxiliary.?conv)\b/)) {
      if (message.match(/\b(1|one)\b/)) {
        const fault = this.findFaultByCode('F0601P1');
        if (fault) matches.push(fault);
      } else if (message.match(/\b(2|two)\b/)) {
        const fault = this.findFaultByCode('F0701P1');
        if (fault) matches.push(fault);
      } else if (message.match(/\b(3|three)\b/)) {
        const fault = this.findFaultByCode('F0801P1');
        if (fault) matches.push(fault);
      }
    }
    
    // Wheel skidding
    if (message.match(/\b(skid|wheel.?slip|slip|patakna)\b/)) {
      const fault = this.findFaultByCode('F0207P2');
      if (fault) matches.push(fault);
    }
    
    // Hotel load (WAP-7)
    if (message.match(/\b(hotel.?load|hlc)\b/)) {
      const fault = this.findFaultByCode('F0501P1');
      if (fault) matches.push(fault);
    }
    
    // Tacho generator / speed sensor
    if (message.match(/\b(tacho|speed.?sensor|speedometer)\b/)) {
      const fault = this.findFaultByCode('F0107P2');
      if (fault) matches.push(fault);
    }
    
    // Fatal error
    if (message.match(/\b(fatal|shutdown|panto.?lower)\b/)) {
      const fault = this.findFaultByCode('F0110P1');
      if (fault) matches.push(fault);
    }
    
    return matches;
  },
  
  // Find fault by code in THREE_PHASE_LOCO_FAULTS
  findFaultByCode(code) {
    for (const [ssKey, ssValue] of Object.entries(THREE_PHASE_LOCO_FAULTS)) {
      for (const fault of ssValue.faults) {
        if (fault.code === code) {
          return { fault, subsystem: ssValue.subsystem };
        }
      }
    }
    return null;
  },
  
  // Search in basic FAULT_DATABASE
  searchBasicFaults(message, locoType) {
    let matches = [];
    
    for (const fault of FAULT_DATABASE) {
      let score = 0;
      
      // Check loco type match
      if (locoType && fault.loco.includes(locoType.replace('-', ''))) {
        score += 10;
      }
      
      // Check symptom match
      const symptoms = fault.symptom.toLowerCase();
      const words = message.split(/\s+/);
      
      for (const word of words) {
        if (word.length > 2 && symptoms.includes(word)) {
          score += 3;
        }
      }
      
      // Check title match
      const title = fault.title.toLowerCase();
      for (const word of words) {
        if (word.length > 2 && title.includes(word)) {
          score += 5;
        }
      }
      
      if (score > 0) {
        matches.push({ ...fault, score });
      }
    }
    
    // Sort by score
    matches.sort((a, b) => b.score - a.score);
    
    return matches.slice(0, 3);
  },
  
  // Format detailed 3-phase fault response
  formatFaultResponse(fault, subsystem) {
    let response = `🔧 **${fault.code}: ${fault.message}**\n\n`;
    response += `📍 **Subsystem:** ${subsystem}\n`;
    response += `📝 **Description:** ${fault.description}\n\n`;
    
    // Indicators
    if (fault.indicators && Object.keys(fault.indicators).length > 0) {
      response += `🔔 **Indicators:**\n`;
      for (const [key, value] of Object.entries(fault.indicators)) {
        response += `• ${key}: ${value}\n`;
      }
      response += '\n';
    }
    
    // Effects
    if (fault.effects && fault.effects.length > 0) {
      response += `⚠️ **Effects:**\n`;
      for (const effect of fault.effects) {
        response += `• ${effect}\n`;
      }
      response += '\n';
    }
    
    // Troubleshooting steps
    if (fault.troubleshooting && fault.troubleshooting.length > 0) {
      response += `🛠️ **Troubleshooting Steps:**\n\n`;
      fault.troubleshooting.forEach((step, index) => {
        response += `**Step ${index + 1}:** ${step}\n\n`;
      });
    }
    
    response += `\n💡 *Koi aur query hai? Poochhein!*`;
    
    return response;
  },
  
  // Format basic fault response (IMPROVED with Hinglish)
  formatBasicFaultResponse(fault) {
    let response = `🔧 **${fault.code}: ${fault.title}**\n\n`;
    response += `🚆 **Loco Type:** ${fault.loco}\n`;
    response += `📋 **Category:** ${fault.type.toUpperCase()}\n\n`;
    
    response += `⚠️ **Symptoms (Lakshan):**\n${fault.symptom}\n\n`;
    
    response += `🛠️ **Solution (Samadhan):**\n`;
    const fixes = fault.fix.split(';');
    fixes.forEach((fix, index) => {
      if (fix.trim()) {
        response += `**Step ${index + 1}:** ${fix.trim()}\n`;
      }
    });
    
    response += `\n💡 *Aur koi sawal hai? Poochhein!*`;
    
    return response;
  },
  
  // Add user message to history
  addUserMessage(message) {
    this.chatHistory.push({
      type: 'user',
      message: message,
      timestamp: new Date()
    });
  },
  
  // Add bot message to history
  addBotMessage(message) {
    this.chatHistory.push({
      type: 'bot',
      message: message,
      timestamp: new Date()
    });
  },
  
  // Get chat history
  getChatHistory() {
    return this.chatHistory;
  },
  
  // Clear chat history
  clearHistory() {
    this.chatHistory = [];
    this.addBotMessage(this.getWelcomeMessage());
  },
  
  // Quick action handlers
  getQuickActions() {
    return [
      { label: 'DJ Close Issue', query: 'DJ close nahi ho raha' },
      { label: 'Pantograph Problem', query: 'Pantograph raise nahi ho raha' },
      { label: 'VCB Tripping', query: 'VCB baar baar trip ho raha hai' },
      { label: 'Traction Loss', query: 'Traction nahi mil raha' },
      { label: 'Oil Pressure Low', query: 'Converter oil pressure low' },
      { label: 'Motor Overheating', query: 'Traction motor garam hai' }
    ];
  },
  
  // Get common fault codes for quick access
  getCommonFaultCodes() {
    return [
      { code: 'F0101P1', desc: 'VCB Stuck ON' },
      { code: 'F0102P1', desc: 'VCB Stuck OFF' },
      { code: 'F0103P1', desc: 'Panto/Pressure Fault' },
      { code: 'F0104P1', desc: 'Catenary Voltage' },
      { code: 'F0201P1', desc: 'Converter 1 Fault' },
      { code: 'F0301P1', desc: 'Converter 2 Fault' }
    ];
  }
};

// Make it globally available
window.ChalakMitraService = ChalakMitraService;
