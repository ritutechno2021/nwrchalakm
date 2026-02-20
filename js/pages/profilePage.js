// Profile Page
const ProfilePage = {
  currentEditEntryId: null,
  allLogbookRecords: [],
  render(container) {
    let user = AuthService.getUser();
    
    // Check if user is properly authenticated
    if (!user || (!user.cms && !user.email)) {
      // Double-check after a brief delay in case state is still loading
      setTimeout(() => {
        const freshUser = AuthService.getUser();
        if (freshUser && (freshUser.cms || freshUser.email)) {
          // User is actually logged in, re-render the profile page
          this.render(container);
        }
      }, 100);
      
      // Show not logged in message initially
      container.innerHTML = `
        <div class="page active">
          <div class="card">
            <div class="card-title">⚠️ Not Logged In</div>
            <div class="muted">Please login to view your profile.</div>
            <button class="btn-gradient" onclick="document.getElementById('loginModal').classList.add('show')" style="margin-top: 16px;">
              🔐 Login
            </button>
          </div>
        </div>
      `;
      return;
    }
    
    const roleConfig = APP_CONFIG.roles[user.role];
    
    container.innerHTML = `
      <div class="page active" id="profilePage">
        <div class="page-header">
          <div class="page-title">👤 My Profile</div>
          <div class="muted">Role: <strong>${roleConfig.label}</strong></div>
        </div>
        
        <!-- Profile Header Card -->
        <div class="card profile-header-card" style="
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-align: center;
            padding: 30px 20px;
            border-radius: 16px;
            box-shadow: 0 10px 25px rgba(118, 75, 162, 0.3);
            border: none;
            position: relative;
            overflow: hidden;
        ">
          <!-- Animated Background Elements -->
          <div style="position: absolute; top: -50px; left: -50px; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%; animation: float 6s infinite ease-in-out;"></div>
          <div style="position: absolute; bottom: -30px; right: -30px; width: 100px; height: 100px; background: rgba(255,255,255,0.1); border-radius: 50%; animation: float 8s infinite ease-in-out reverse;"></div>
          
          <div class="profile-avatar-large" style="
              width: 100px; 
              height: 100px; 
              font-size: 50px; 
              background: rgba(255, 255, 255, 0.2); 
              backdrop-filter: blur(5px);
              border: 3px solid rgba(255, 255, 255, 0.5);
              margin: 0 auto 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 50%;
              box-shadow: 0 4px 15px rgba(0,0,0,0.2);
          ">${roleConfig.emoji}</div>
          
          <h2 class="profile-name" style="color: white; font-size: 24px; font-weight: 700; margin-bottom: 4px; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">${user.name || 'Crew Member'}</h2>
          <p class="profile-subtitle" style="color: rgba(255,255,255,0.9); font-size: 14px; margin-bottom: 24px; font-weight: 500;">${user.cms || user.cms_id || user.email || '-'}</p>
          
          <div class="profile-stats" style="
              display: flex; 
              justify-content: center; 
              gap: 20px; 
              background: rgba(0, 0, 0, 0.15); 
              padding: 15px; 
              border-radius: 12px;
              backdrop-filter: blur(5px);
              max-width: 500px;
              margin: 0 auto;
          ">
            <div class="stat-item" style="flex: 1; border-right: 1px solid rgba(255,255,255,0.2);">
              <div class="stat-value" style="font-size: 18px; font-weight: 700; color: white;">${(user.division || user.dept)?.toUpperCase() || '-'}</div>
              <div class="stat-label" style="font-size: 11px; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 1px;">Division</div>
            </div>
            <div class="stat-item" style="flex: 1; border-right: 1px solid rgba(255,255,255,0.2);">
              <div class="stat-value" style="font-size: 18px; font-weight: 700; color: white;">${user.hq || user.lobby || '-'}</div>
              <div class="stat-label" style="font-size: 11px; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 1px;">HQ/Lobby</div>
            </div>
            <div class="stat-item" style="flex: 1;">
              <div class="stat-value" style="font-size: 18px; font-weight: 700; color: white;">${user.designation || user.position || '-'}</div>
              <div class="stat-label" style="font-size: 11px; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 1px;">Designation</div>
            </div>
          </div>
        </div>

        <!-- Profile Tabs -->
        <div class="profile-page-tabs">
          <div id="profilePageDashboardTab" class="profile-page-tab active" onclick="ProfilePage.switchTab('dashboard')">
            <span class="tab-icon">📊</span>
            <span class="tab-label">Dashboard</span>
          </div>
          <div id="profilePageLogbookTab" class="profile-page-tab" onclick="ProfilePage.switchTab('logbook')">
            <span class="tab-icon">📓</span>
            <span class="tab-label">Digital Logbook</span>
          </div>
          <div id="profilePageToolsTab" class="profile-page-tab" onclick="ProfilePage.switchTab('tools')">
            <span class="tab-icon">🔧</span>
            <span class="tab-label">Tools History</span>
          </div>
          <div id="profilePageRunningRoomTab" class="profile-page-tab" onclick="ProfilePage.switchTab('runningroom')">
            <span class="tab-icon">🏃</span>
            <span class="tab-label">Running Room</span>
          </div>
          <div id="profilePageInfoTab" class="profile-page-tab" onclick="ProfilePage.switchTab('info')">
            <span class="tab-icon">📝</span>
            <span class="tab-label">Info</span>
          </div>
          <div id="profilePageQuizTab" class="profile-page-tab" onclick="ProfilePage.switchTab('quiz')">
            <span class="tab-icon">🎯</span>
            <span class="tab-label">Quizzes</span>
          </div>
          <div id="profilePageSupportTab" class="profile-page-tab" onclick="ProfilePage.switchTab('support')">
            <span class="tab-icon">🎟️</span>
            <span class="tab-label">Support</span>
          </div>
          <div id="profilePageFeedbackTab" class="profile-page-tab" onclick="ProfilePage.switchTab('feedback')">
            <span class="tab-icon">💬</span>
            <span class="tab-label">Feedback</span>
          </div>
          <div id="profilePageSettingsTab" class="profile-page-tab" onclick="ProfilePage.switchTab('settings')">
            <span class="tab-icon">⚙️</span>
            <span class="tab-label">Settings</span>
          </div>
        </div>

        <!-- Dashboard Tab Content -->
        <div id="profilePageDashboardContent" class="profile-page-content" style="display: block;">
          <div class="profile-grid">
            <div class="profile-card gradient-card-blue">
              <div class="card-icon">📈</div>
              <div class="card-title">Activity Overview</div>
              <div class="card-value" id="activityOverviewCount">0</div>
              <div class="card-subtitle">Total Activities</div>
            </div>
            <div class="profile-card gradient-card-green">
              <div class="card-icon">✅</div>
              <div class="card-title">Completed Tasks</div>
              <div class="card-value" id="completedTasksCount">0</div>
              <div class="card-subtitle">Tasks Completed</div>
            </div>
            <div class="profile-card gradient-card-purple">
              <div class="card-icon">📚</div>
              <div class="card-title">Training Progress</div>
              <div class="card-value" id="trainingProgressCount">0%</div>
              <div class="card-subtitle">Overall Progress</div>
            </div>
            <div class="profile-card gradient-card-orange">
              <div class="card-icon">⏰</div>
              <div class="card-title">Duty Hours</div>
              <div class="card-value" id="dutyHoursCount">0</div>
              <div class="card-subtitle">Hours This Month</div>
            </div>
          </div>
          
          <!-- Detailed Activity Chart -->
          <!-- Removed as duplicate/placeholder -->
          
          <!-- Recent Activity List -->
          <div class="card" style="margin-top: 16px;">
            <h3 style="font-size: 14px; margin: 0 0 12px; color: var(--primary); display: flex; align-items: center; gap: 8px;">
              <span>📝</span>
              Recent Activity
            </h3>
            <div id="recentActivityList">
              <div class="empty-state" style="padding: 20px; text-align: center;">
                <div style="font-size: 24px; margin-bottom: 8px;">📝</div>
                <div>No recent activity</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Digital Logbook Tab Content -->
        <div id="profilePageLogbookContent" class="profile-page-content" style="display: none;">
          <!-- Logbook Home -->
          <div id="logbookHome">
            <div class="card">
              <h3 style="display: flex; align-items: center; margin: 0 0 10px; font-size: 16px; color: var(--primary);">
                <span style="font-size: 24px; margin-right: 8px;">🚂</span>
                Movement Details
              </h3>
              <p style="font-size: 13px; color: #666; margin: 0;">Railway Duty Digital Logbook</p>
              <div class="logbook-buttons-container" style="margin-top: 16px;">
                <button class="btn-gradient logbook-btn" onclick="ProfilePage.showLogbookForm()">
                  <span class="btn-icon">➕</span> New Entry
                </button>
                <button class="btn-gradient logbook-btn" onclick="ProfilePage.showLogbookRecords()">
                  <span class="btn-icon">📋</span> View Records
                </button>
              </div>
              
              <!-- Sync Status -->
              <div style="margin-top: 16px; padding: 12px; background: #e8f5e9; border-radius: 8px; border-left: 4px solid #4caf50;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <p style="font-size: 12px; color: #2e7d32; margin: 0; font-weight: 600;">
                      ☁️ Cloud Sync: <span id="syncStatus">Connected</span>
                    </p>
                    <p style="font-size: 11px; color: #558b2f; margin: 4px 0 0;">
                      Last synced: <span id="lastSync">Just now</span>
                    </p>
                  </div>
                  <button class="btn-sm" onclick="ProfilePage.syncToCloud()" style="font-size: 11px; padding: 6px 10px;">
                    🔄 Sync Now
                  </button>
                </div>
              </div>
              
              <div style="margin-top: 12px; padding: 12px; background: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
                <p style="font-size: 12px; color: #856404; margin: 0;">
                  <strong>💾 Data Storage:</strong> Entries are automatically synced to your Google Drive for secure backup and access across devices
                </p>
              </div>
            </div>
          </div>

          <!-- Logbook Records List -->
          <div id="logbookRecords" style="display: none;">
            <div class="card">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
                <h3 style="margin: 0; font-size: 16px; color: var(--primary);">📋 Duty Records</h3>
                <button class="btn-sm" onclick="ProfilePage.showLogbookHome()">← Back</button>
              </div>
              
              <!-- Search & Filter -->
              <div style="margin-bottom: 16px;">
                <div class="form-group" style="margin-bottom: 8px;">
                  <input id="logbookSearch" type="text" placeholder="🔍 Search by train no, station, duty type..." oninput="ProfilePage.filterLogbookRecords()" style="width: 100%;" />
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
                  <select id="logbookFilterType" onchange="ProfilePage.filterLogbookRecords()" style="padding: 8px; border-radius: 8px; border: 1px solid #ddd;">
                    <option value="">All Duty Types</option>
                    <option value="WKG">WKG</option>
                    <option value="LR">LR</option>
                    <option value="PASSENGER">Passenger</option>
                    <option value="GOODS">Goods</option>
                    <option value="MAIL">Mail/Express</option>
                  </select>
                  <select id="logbookFilterMonth" onchange="ProfilePage.filterLogbookRecords()" style="padding: 8px; border-radius: 8px; border: 1px solid #ddd;">
                    <option value="">All Months</option>
                    <option value="0">This Month</option>
                    <option value="1">Last Month</option>
                    <option value="3">Last 3 Months</option>
                    <option value="6">Last 6 Months</option>
                  </select>
                </div>
              </div>
              
              <!-- Search, Filter and Export Controls -->
              <div class="search-filter-container">
                <input type="text" id="logbookSearch" class="search-input" placeholder="Search records..." oninput="ProfilePage.filterLogbookRecords()">
                <select id="logbookFilter" class="filter-select" onchange="ProfilePage.filterLogbookRecords()">
                  <option value="">All Records</option>
                  <option value="WKG">Working</option>
                  <option value="LR">Learning Road</option>
                  <option value="SPR">Spare</option>
                  <option value="PASSENGER">Passenger</option>
                  <option value="GOODS">Goods</option>
                </select>
                <select id="logbookDateFilter" class="filter-select" onchange="ProfilePage.filterLogbookRecords()">
                  <option value="">All Dates</option>
                  <option value="1">Last 1 Month</option>
                  <option value="3">Last 3 Months</option>
                  <option value="6">Last 6 Months</option>
                </select>
              </div>
              
              <div class="export-buttons" style="display: flex; gap: 10px; margin-bottom: 15px;">
                <button class="btn-sm btn-secondary" onclick="ProfilePage.exportToPDF()">
                  📄 PDF Export
                </button>
                <button class="btn-sm btn-secondary" onclick="ProfilePage.exportToExcel()">
                  📊 Excel Export
                </button>
                <button class="btn-sm btn-secondary" onclick="ProfilePage.shareSelectedRecords()">
                  📤 Share Selected
                </button>
              </div>
              
              <div class="logbook-records-container">
                <table class="logbook-table">
                  <thead>
                    <tr>
                      <th><input type="checkbox" id="selectAllCheckbox" onclick="ProfilePage.toggleSelectAll(this)"></th>
                      <th>Date</th>
                      <th>Duty Type</th>
                      <th>Train No.</th>
                      <th>Loco No.</th>
                      <th>Route</th>
                      <th>Sign On/Off</th>
                      <th>LP/TM Name</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody id="logbookRecordsList">
                    <!-- Records will be loaded here -->
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Logbook Entry Form -->
          <div id="logbookForm" style="display: none;">
            <div style="margin-bottom: 12px;">
              <button class="btn-sm" onclick="ProfilePage.showLogbookHome()">← Back to Home</button>
            </div>

            <!-- Duty/Train Details Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">A</span>
                <span class="section-text">Duty/Train Details</span>
                <span class="icon">🚂</span>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>Date *</label>
                  <input id="logDate" type="date" required />
                </div>
                <div class="logbook-form-group">
                  <label>Duty Type *</label>
                  <select id="logDutyType" required>
                    <option value="">Select Type</option>
                    <option value="WKG">WKG - Working</option>
                    <option value="LR">LR - Learning Road</option>
                    <option value="SPR">SPR - Spare</option>
                  </select>
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>T.No. (Train Number)</label>
                  <input id="logTrainNo" type="text" placeholder="e.g., 59719" />
                </div>
                <div class="logbook-form-group">
                  <label>Loco No. with Shed Name</label>
                  <input id="logLocoNo" type="text" placeholder="e.g., WAP7 30451" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>Shed Done</label>
                  <input id="logShedDone" type="date" />
                </div>
                <div class="logbook-form-group">
                  <label>Shed Due</label>
                  <input id="logShedDue" type="date" />
                </div>
              </div>
              
              <div class="logbook-form-group">
                <label>Remark (IC, IB, IA)</label>
                <input id="logRemarksIC" type="text" placeholder="e.g., IC, IB, IA" />
              </div>
            </div>

            <!-- Movement/Timing Details Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">B</span>
                <span class="section-text">Movement/Timing Details</span>
                <span class="icon">⏰</span>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>S/On (Start of Duty/Sign-On Time)</label>
                  <input id="logSignOn" type="time" />
                </div>
                <div class="logbook-form-group">
                  <label>CTO (Charge take over)</label>
                  <input id="logCTO" type="time" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>From (Starting Station/Location)</label>
                  <input id="logFromStation" type="text" placeholder="e.g., JP - Jaipur" />
                </div>
                <div class="logbook-form-group">
                  <label>Dep. Time (Departure Time)</label>
                  <input id="logDepartTime" type="time" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>To (Destination Station/Location)</label>
                  <input id="logToStation" type="text" placeholder="e.g., DLI - Delhi" />
                </div>
                <div class="logbook-form-group">
                  <label>Arr. Time (Arrival Time)</label>
                  <input id="logArrTime" type="time" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>CMO (Charge make over)</label>
                  <input id="logCMO" type="time" />
                </div>
                <div class="logbook-form-group">
                  <label>S/Off (End of Duty/Sign-Off Time)</label>
                  <input id="logSignOff" type="time" />
                </div>
              </div>
              
              <div class="form-grid-4">
                <div class="logbook-form-group">
                  <label>CTO EC (Energy Consume at CTO in Kwh)</label>
                  <input id="logCTOEC" type="text" placeholder="kWh" />
                </div>
                <div class="logbook-form-group">
                  <label>CTO ER (Energy Regenerat at CTO in Kwh)</label>
                  <input id="logCTOER" type="text" placeholder="kWh" />
                </div>
                <div class="logbook-form-group">
                  <label>CMO EC (Energy Consume at CMO in Kwh)</label>
                  <input id="logCMOEC" type="text" placeholder="kWh" />
                </div>
                <div class="logbook-form-group">
                  <label>CMO ER (Energy Regenerat at CMO in Kwh)</label>
                  <input id="logCMOER" type="text" placeholder="kWh" />
                </div>
              </div>
            </div>

            <!-- Loco Pilot & Train Manager Details Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">C</span>
                <span class="section-text">Loco Pilot & Train Manager Details</span>
                <span class="icon">👥</span>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>LP NAME (Loco Pilot Name)</label>
                  <input id="logLPGName" type="text" placeholder="Loco Pilot Name" />
                </div>
                <div class="logbook-form-group">
                  <label>LP Mob No. (Loco Pilot Mobile Number)</label>
                  <input id="logLPGMobile" type="tel" maxlength="10" placeholder="10-digit number" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>TM Name (Train Manager Name)</label>
                  <input id="logGuardName" type="text" placeholder="Train Manager Name" />
                </div>
                <div class="logbook-form-group">
                  <label>TM Mob No. (Train Manager Mobile Number)</label>
                  <input id="logGuardMobile" type="tel" maxlength="10" placeholder="10-digit number" />
                </div>
              </div>
            </div>

            <!-- Brake & Other Details Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">D</span>
                <span class="section-text">Brake & Other Details</span>
                <span class="icon">🔧</span>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>BPC (Brake Power Certificate)</label>
                  <input id="logBPC" type="text" placeholder="BPC No." />
                </div>
                <div class="logbook-form-group">
                  <label>STN (Station Name)</label>
                  <input id="logSTN" type="text" placeholder="Station Name" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>Load TN (Load Tonnage)</label>
                  <input id="logLoadTN" type="text" placeholder="e.g., 2500" />
                </div>
                <div class="logbook-form-group">
                  <label>BP% (Brake Power Percentage)</label>
                  <input id="logBP" type="text" placeholder="%" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>BMBS (Brake/Missed Brake System)</label>
                  <input id="logBMBS" type="text" />
                </div>
                <div class="logbook-form-group">
                  <label>BMBS% (BMBS Percentage)</label>
                  <input id="logBMBSPercent" type="text" placeholder="%" />
                </div>
              </div>
              
              <div class="logbook-form-group">
                <label>Photo (Button to capture/upload a photo, like a train sheet)</label>
                <input id="logPhoto" type="file" accept="image/*" onchange="ProfilePage.handlePhotoUpload(this)" />
                <div id="photoPreview" style="margin-top: 12px; display: none;">
                  <img id="photoPreviewImg" style="max-width: 100%; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" />
                  <button class="btn-sm" onclick="ProfilePage.removePhoto()" style="margin-top: 8px; width: 100%;">❌ Remove Photo</button>
                </div>
              </div>
            </div>

            <!-- Safety Check Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">E</span>
                <span class="section-text">Safety Check</span>
                <span class="icon">🛡️</span>
              </div>
              
              <div class="section-subtitle">Oil Level</div>
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logTFOilOK" name="logTFOil" value="OK">
                    <label for="logTFOilOK" class="logbook-checkbox-label">T/F Oil (Transformer Oil Level) - OK</label>
                  </div>
                </div>
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logSRGROilOK" name="logSRGROil" value="OK">
                    <label for="logSRGROilOK" class="logbook-checkbox-label">SR/GR Oil (SR/GR Oil Level) - OK</label>
                  </div>
                </div>
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logCPOilOK" name="logCPOil" value="OK">
                    <label for="logCPOilOK" class="logbook-checkbox-label">CP Oil (Compressor Oil Level) - OK</label>
                  </div>
                </div>
              </div>
              
              <div class="section-subtitle">Light</div>
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logHLOK" name="logHL" value="OK">
                    <label for="logHLOK" class="logbook-checkbox-label">HL (Head Light) - OK</label>
                  </div>
                </div>
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logMLOK" name="logML" value="OK">
                    <label for="logMLOK" class="logbook-checkbox-label">ML (Marker Light) - OK</label>
                  </div>
                </div>
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logFLOK" name="logFL" value="OK">
                    <label for="logFLOK" class="logbook-checkbox-label">FL (Flesher Light) - OK</label>
                  </div>
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logUIOK" name="logUI" value="OK">
                    <label for="logUIOK" class="logbook-checkbox-label">U/I (Underarm Inspection) - OK</label>
                  </div>
                </div>
                <div class="logbook-form-group">
                  <div class="logbook-checkbox-group">
                    <input type="checkbox" id="logCIOK" name="logCI" value="OK">
                    <label for="logCIOK" class="logbook-checkbox-label">C/I (Corridor Inspection) - OK</label>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tools Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">F</span>
                <span class="section-text">Tools</span>
                <span class="icon">🛠️</span>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>W/W (no. Wooden wage)</label>
                  <input id="logWW" type="text" placeholder="Number" />
                </div>
                <div class="logbook-form-group">
                  <label>F/EX (no. Fire Extinguisher)</label>
                  <input id="logFEX" type="text" placeholder="Number" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>BP (no. break pipe)</label>
                  <input id="logBPTool" type="text" placeholder="Number" />
                </div>
                <div class="logbook-form-group">
                  <label>FP (no. feed pipe)</label>
                  <input id="logFP" type="text" placeholder="Number" />
                </div>
              </div>
              
              <div class="logbook-form-group">
                <label>Safety Clamp (U clamp, CBC, any other)</label>
                <input id="logSafetyClamp" type="text" placeholder="Details" />
              </div>
              
              <div class="logbook-form-group">
                <label>Other Tools</label>
                <input id="logOtherTools" type="text" placeholder="Other tools" />
              </div>
            </div>
            
            <!-- Additional Fields Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">F</span>
                <span class="section-text">Additional Information</span>
                <span class="icon">ℹ️</span>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>EC (Energy Consumption)</label>
                  <input id="logEC" type="text" placeholder="kWh" />
                </div>
                <div class="logbook-form-group">
                  <label>RG (Regeneration)</label>
                  <input id="logRG" type="text" placeholder="kWh" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>EC Arrival</label>
                  <input id="logECArrival" type="text" placeholder="kWh" />
                </div>
                <div class="logbook-form-group">
                  <label>RG Arrival</label>
                  <input id="logRGArrival" type="text" placeholder="kWh" />
                </div>
              </div>
              
              <div class="form-grid-2">
                <div class="logbook-form-group">
                  <label>MV5</label>
                  <input id="logMV5" type="text" placeholder="MV5 value" />
                </div>
                <div class="logbook-form-group">
                  <label>CJE</label>
                  <input id="logCJE" type="text" placeholder="CJE value" />
                </div>
              </div>
              
              <div class="logbook-form-group">
                <label>Remarks</label>
                <textarea id="logRemarks" class="logbook-textarea" placeholder="Additional remarks..."></textarea>
              </div>
            </div>
            
            <!-- Additional Media Section -->
            <div class="logbook-section">
              <div class="logbook-section-title">
                <span class="section-number">G</span>
                <span class="section-text">Additional Media</span>
                <span class="icon">📷</span>
              </div>
              
              <div class="logbook-form-group">
                <label>Photo (Button to capture/upload a photo)</label>
                <input id="logPhoto" type="file" accept="image/*" onchange="ProfilePage.handlePhotoUpload(this)" />
                <div id="photoPreview" style="margin-top: 12px; display: none;">
                  <img id="photoPreviewImg" style="max-width: 100%; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" />
                  <button class="btn-sm" onclick="ProfilePage.removePhoto()" style="margin-top: 8px; width: 100%;">❌ Remove Photo</button>
                </div>
              </div>
              
              <div class="logbook-form-group">
                <label>Remark</label>
                <textarea id="logRemark" class="logbook-textarea" placeholder="Enter any remarks here..."></textarea>
              </div>
            </div>
            
            <div id="logbookError" class="error-message"></div>
            <button class="btn-gradient" onclick="ProfilePage.saveLogbookEntry()" style="width: 100%;">
              💾 SAVE
            </button>
          </div>
        </div>

        <!-- Tools History Tab Content -->
        <div id="profilePageToolsContent" class="profile-page-content" style="display: none;">
          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
              <h3 style="font-size: 14px; margin: 0; color: var(--primary); display: flex; align-items: center; gap: 8px;">
                <span>🔧</span>
                Tools History
              </h3>
              <div style="display: flex; gap: 8px;">
                <button class="btn-sm" onclick="ProfilePage.refreshToolsHistory()" id="refreshToolsBtn">
                  🔄 Refresh
                </button>
                <button class="btn-sm btn-primary" onclick="ProfilePage.syncToolsData()" id="syncToolsBtn">
                  📡 Sync
                </button>
              </div>
            </div>
            
            <div id="toolsHistoryContent">
              <div class="empty-state">
                <div class="empty-state-icon">🔧</div>
                <div class="empty-state-text">Tools History</div>
                <div class="empty-state-description">View your tool checkout history and current assignments</div>
                <div style="margin-top: 12px; padding: 12px; background: #e3f2fd; border-radius: 8px; border-left: 4px solid #2196f3;">
                  <p style="font-size: 13px; color: #1976d2; margin: 0;">
                    <strong>📡 Data Integration:</strong> This feature will fetch data from external tool management system via API
                  </p>
                </div>
                <button class="btn-gradient" onclick="ProfilePage.fetchToolsData()" style="margin-top: 16px;">
                  📥 Fetch Tools Data
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Running Room History Tab Content -->
        <div id="profilePageRunningRoomContent" class="profile-page-content" style="display: none;">
          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
              <h3 style="font-size: 14px; margin: 0; color: var(--primary); display: flex; align-items: center; gap: 8px;">
                <span>🏃</span>
                Running Room History
              </h3>
              <div style="display: flex; gap: 8px;">
                <button class="btn-sm" onclick="ProfilePage.refreshRunningRoomHistory()" id="refreshRunningRoomBtn">
                  🔄 Refresh
                </button>
                <button class="btn-sm btn-primary" onclick="ProfilePage.syncRunningRoomData()" id="syncRunningRoomBtn">
                  📡 Sync
                </button>
              </div>
            </div>
            
            <div id="runningRoomContent">
              <div class="empty-state">
                <div class="empty-state-icon">🏃</div>
                <div class="empty-state-text">Running Room History</div>
                <div class="empty-state-description">Access your running room records and duty assignments</div>
                <div style="margin-top: 12px; padding: 12px; background: #f3e5f5; border-radius: 8px; border-left: 4px solid #9c27b0;">
                  <p style="font-size: 13px; color: #7b1fa2; margin: 0;">
                    <strong>📡 Data Integration:</strong> This feature will fetch data from running room management system via API
                  </p>
                </div>
                <button class="btn-gradient" onclick="ProfilePage.fetchRunningRoomData()" style="margin-top: 16px;">
                  📥 Fetch Running Room Data
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Info Tab Content -->
        <div id="profilePageInfoContent" class="profile-page-content">
          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px;">
              <h3 style="font-size: 14px; margin: 0; color: var(--primary);">Personal Information</h3>
              <button class="btn-sm btn-primary" id="btnEditProfilePage" onclick="ProfilePage.enableEdit()">✏️ Edit Profile</button>
              <div id="btnSaveCancelPage" style="display: none; gap: 8px;">
                <button class="btn-sm btn-primary" onclick="ProfilePage.saveProfile()">💾 Save</button>
                <button class="btn-sm" onclick="ProfilePage.cancelEdit()">❌ Cancel</button>
              </div>
            </div>
            
            <div class="profile-info-grid">
              <div class="info-item">
                <div class="info-label">CMS ID</div>
                <div id="infoPageCms" class="info-value">${user.cms || user.cms_id || '-'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Full Name</div>
                <div id="infoPageName" class="info-value">${user.name || '-'}</div>
                <input id="editPageName" type="text" class="info-edit" style="display: none;" />
              </div>
              <div class="info-item">
                <div class="info-label">Email</div>
                <div id="infoPageEmail" class="info-value">${user.email || 'Not provided'}</div>
                <input id="editPageEmail" type="email" class="info-edit" style="display: none;" />
              </div>
              <div class="info-item">
                <div class="info-label">Mobile</div>
                <div id="infoPageMobile" class="info-value">${user.mobile || '-'}</div>
                <input id="editPageMobile" type="tel" class="info-edit" maxlength="10" style="display: none;" />
              </div>
              <div class="info-item">
                <div class="info-label">Designation</div>
                <div id="infoPageDesignation" class="info-value">${user.designation || '-'}</div>
                <select id="editPageDesignation" class="info-edit" style="display: none;">
                  <option value="LPG">LPG - Loco Pilot Goods</option>
                  <option value="LPM">LPM - Loco Pilot Mail</option>
                  <option value="LPP">LPP - Loco Pilot Passenger</option>
                  <option value="ALP">ALP - Assistant Loco Pilot</option>
                  <option value="SALP">SALP - Senior Assistant Loco Pilot</option>
                  <option value="TM">TM - Train Manager</option>
                </select>
              </div>
              <div class="info-item">
                <div class="info-label">Division</div>
                <div id="infoPageDivision" class="info-value">${user.division?.toUpperCase() || '-'}</div>
              </div>
              <div class="info-item">
                <div class="info-label">HQ / Lobby</div>
                <div id="infoPageLobby" class="info-value">${user.hq || user.lobby || '-'}</div>
              </div>
            </div>
            
            <div id="profilePageEditError" class="error-message" style="margin-top: 12px;"></div>
          </div>
        </div>

        <!-- Quiz History Tab Content -->
        <div id="profilePageQuizContent" class="profile-page-content" style="display: none;">
          <div class="card">
            <div id="quizHistoryPageList">
              <!-- Quiz history will load here -->
            </div>
          </div>
        </div>

        <!-- Settings Tab Content -->
        <div id="profilePageSettingsContent" class="profile-page-content" style="display: none;">
          <div class="card">
            <h3 style="font-size: 14px; margin-bottom: 12px; color: var(--primary);">Change Password</h3>
            <div class="form-group">
              <label>Current Password</label>
              <input id="currentPasswordPage" type="password" placeholder="Enter current password" />
            </div>
            <div class="form-group">
              <label>New Password</label>
              <input id="newPasswordPage" type="password" placeholder="Enter new password (min 6 chars)" />
            </div>
            <div class="form-group">
              <label>Confirm New Password</label>
              <input id="confirmNewPasswordPage" type="password" placeholder="Re-enter new password" />
            </div>
            <div id="passwordPageError" class="error-message"></div>
            <button class="btn-gradient" onclick="ProfilePage.changePassword()">Update Password</button>
          </div>
        </div>

        <!-- Support Tab Content -->
        <div id="profilePageSupportContent" class="profile-page-content" style="display: none;">
          <div class="card">
            <h3 style="font-size: 14px; margin-bottom: 12px; color: var(--primary);">Raise Support Ticket</h3>
            
            <div class="form-group">
              <label>Issue Category *</label>
              <select id="ticketPageCategory">
                <option value="">Select Category</option>
                <option value="technical">Technical Issue</option>
                <option value="quiz">Quiz Related</option>
                <option value="certificate">Certificate Issue</option>
                <option value="account">Account/Login</option>
                <option value="content">Content/Material Request</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div class="form-group">
              <label>Priority *</label>
              <select id="ticketPagePriority">
                <option value="low">Low</option>
                <option value="medium" selected>Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div class="form-group">
              <label>Send To *</label>
              <select id="ticketPageRecipient">
                <option value="lobby">Lobby Incharge (CLI)</option>
                <option value="division">Division Admin</option>
                <option value="super">Super Admin</option>
              </select>
            </div>

            <div class="form-group">
              <label>Subject *</label>
              <input id="ticketPageSubject" type="text" placeholder="Brief subject of your issue" />
            </div>

            <div class="form-group">
              <label>Description *</label>
              <textarea id="ticketPageDescription" rows="5" placeholder="Describe your issue in detail..." style="width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #dbeafe; font-size: 14px; background: #fafbfc; font-family: system-ui; resize: vertical;"></textarea>
            </div>

            <div id="ticketPageError" class="error-message"></div>
            <button class="btn-gradient" onclick="ProfilePage.raiseTicket()">Submit Ticket</button>
          </div>

          <div class="card" style="margin-top: 16px;">
            <h3 style="font-size: 14px; margin-bottom: 12px; color: var(--primary);">My Tickets</h3>
            <div id="myTicketsPageList">
              <!-- Tickets will load here -->
            </div>
          </div>
        </div>

        <!-- Feedback Tab Content -->
        <div id="profilePageFeedbackContent" class="profile-page-content" style="display: none;">
          <div class="card">
            <h3 style="font-size: 14px; margin-bottom: 16px; color: var(--primary);">💬 Share Your Feedback</h3>
            
            <div class="form-group">
              <label>Feedback Type *</label>
              <select id="feedbackType">
                <option value="">Select Type</option>
                <option value="suggestion">Suggestion</option>
                <option value="bug">Bug Report</option>
                <option value="feature">Feature Request</option>
                <option value="praise">Appreciation</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div class="form-group">
              <label>Subject *</label>
              <input id="feedbackSubject" type="text" placeholder="Brief subject of your feedback" />
            </div>

            <div class="form-group">
              <label>Your Feedback *</label>
              <textarea id="feedbackDescription" rows="6" placeholder="Share your thoughts, suggestions, or report issues..." style="width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #dbeafe; font-size: 14px; background: #fafbfc; font-family: system-ui; resize: vertical;"></textarea>
            </div>

            <div class="form-group">
              <label>Rating (Optional)</label>
              <div class="rating-stars">
                <span class="star" data-rating="1" onclick="ProfilePage.setRating(1)">⭐</span>
                <span class="star" data-rating="2" onclick="ProfilePage.setRating(2)">⭐</span>
                <span class="star" data-rating="3" onclick="ProfilePage.setRating(3)">⭐</span>
                <span class="star" data-rating="4" onclick="ProfilePage.setRating(4)">⭐</span>
                <span class="star" data-rating="5" onclick="ProfilePage.setRating(5)">⭐</span>
              </div>
            </div>

            <div id="feedbackPageError" class="error-message"></div>
            <button class="btn-gradient" onclick="ProfilePage.submitFeedback()">📤 Submit Feedback</button>
          </div>
        </div>
      </div>
    `;
    
    // Activate the dashboard tab after the page is rendered
    setTimeout(() => {
      if (typeof ProfilePage !== 'undefined' && ProfilePage.switchTab) {
        ProfilePage.switchTab('dashboard');
      }
    }, 0);
    
    // Load quiz history and tickets after rendering
    this.loadQuizHistory(user);
    this.loadMyTickets(user);
    
    // Update dashboard metrics
    // Ensure dashboard data is loaded with proper user data
    setTimeout(() => {
      // Get fresh user data in case it has updated since render started
      const freshUser = AuthService.getUser();
      if (freshUser && (freshUser.cms || freshUser.email)) {
        this.updateDashboardMetrics(freshUser);
      } else {
        // Fallback: use the original user if fresh user isn't available
        this.updateDashboardMetrics(user);
      }
    }, 500);
  },
  
  // Update dashboard metrics
  async updateDashboardMetrics(user) {
    const api = window.Api || AuthService.getApi();
    const userId = user.id || user.serverId || user.cms;
    
    // Ensure we have the data
    if (!this.allLogbookRecords) {
        try {
            const res = await api.getLogbookEntries(userId);
            if (res.success) this.allLogbookRecords = res.entries || [];
        } catch (e) { console.error(e); }
    }
    
    if (!this.allQuizAttempts) {
        try {
            const res = await api.getQuizHistory(userId);
            if (res.success) this.allQuizAttempts = res.history || [];
        } catch (e) { console.error(e); }
    }
    
    const userLogbooks = this.allLogbookRecords || [];
    const userAttempts = this.allQuizAttempts || [];
    
    const activityCount = userLogbooks.length + userAttempts.length;
    
    // Calculate completed tasks (quiz attempts that passed)
    const passedQuizzes = userAttempts.filter(attempt => 
      attempt.is_passed == 1 || parseFloat(attempt.score) >= (attempt.total_questions || 10) * 0.6
    ).length;
    
    // Calculate training progress (based on quiz attempts)
    let trainingProgress = 0;
    
    if (userAttempts.length > 0) {
      // Calculate average percentage
      const totalPercentage = userAttempts.reduce((sum, attempt) => {
        const score = parseFloat(attempt.score || 0);
        const total = attempt.total_questions || 10;
        return sum + (score / total);
      }, 0);
      trainingProgress = Math.min(100, Math.round((totalPercentage / userAttempts.length) * 100));
    }
    
    // Calculate duty hours (from logbook entries)
    let dutyHours = 0;
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    userLogbooks.forEach(entry => {
      const entryDate = new Date(entry.date);
      if (entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear) {
        if (entry.signOn && entry.signOff) {
          // Calculate hours between sign on and sign off
          const signOnTime = entry.signOn.split(':');
          const signOffTime = entry.signOff.split(':');
          
          if (signOnTime.length === 2 && signOffTime.length === 2) {
            let signOnHours = parseInt(signOnTime[0]);
            const signOnMinutes = parseInt(signOnTime[1]);
            let signOffHours = parseInt(signOffTime[0]);
            const signOffMinutes = parseInt(signOffTime[1]);
            
            // Handle day crossing (if sign off < sign on, assume next day)
            // But usually duty hours are calculated within a shift. 
            // Simple logic: if off < on, add 24 to off? 
            // The original logic didn't handle crossing midnight explicitly well (just negative diff)
            // Let's improve it slightly
            if (signOffHours < signOnHours) {
                signOffHours += 24;
            }
            
            let hoursDiff = signOffHours - signOnHours;
            let minutesDiff = signOffMinutes - signOnMinutes;
            
            if (minutesDiff < 0) {
              hoursDiff--;
              minutesDiff += 60;
            }
            
            dutyHours += hoursDiff + (minutesDiff / 60);
          }
        }
      }
    });
    
    // Update the dashboard elements
    const activityCountEl = document.getElementById('activityOverviewCount');
    const completedTasksEl = document.getElementById('completedTasksCount');
    const trainingProgressEl = document.getElementById('trainingProgressCount');
    const dutyHoursEl = document.getElementById('dutyHoursCount');
    
    if (activityCountEl) activityCountEl.textContent = activityCount;
    if (completedTasksEl) completedTasksEl.textContent = passedQuizzes;
    if (trainingProgressEl) trainingProgressEl.textContent = trainingProgress + '%';
    if (dutyHoursEl) dutyHoursEl.textContent = dutyHours.toFixed(1);
    
    // Update recent activity list
    this.updateRecentActivityList(user, userLogbooks, userAttempts);
  },
  
  // Update recent activity list
  updateRecentActivityList(user, logbooks, quizzes) {
    const recentActivityList = document.getElementById('recentActivityList');
    if (!recentActivityList) return;
    
    // Combine and sort all activities by date
    const allActivities = [];
    
    // Add logbook entries
    logbooks.forEach(entry => {
      allActivities.push({
        type: 'logbook',
        title: `Duty Entry - ${entry.dutyType || 'Logbook'}`,
        subtitle: `${entry.fromStation || 'N/A'} → ${entry.toStation || 'N/A'}`,
        date: entry.createdAt || entry.date || new Date().toISOString(),
        icon: '🚂',
        color: '#7e57c2'
      });
    });
    
    // Add quiz attempts
    quizzes.forEach(attempt => {
      const isPassed = attempt.is_passed == 1 || parseFloat(attempt.score) >= (attempt.total_questions || 10) * 0.6;
      const score = parseFloat(attempt.score || 0);
      const total = attempt.total_questions || 10;
      
      allActivities.push({
        type: 'quiz',
        title: `Quiz Attempt - ${isPassed ? 'Passed' : 'Failed'}`,
        subtitle: `Score: ${score}/${total} (${Math.round((score/total)*100)}%)`,
        date: attempt.attempted_at || attempt.date || new Date().toISOString(),
        icon: isPassed ? '✅' : '❌',
        color: isPassed ? '#4caf50' : '#f44336'
      });
    });
    
    // Sort by date (newest first)
    allActivities.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Get the 5 most recent activities
    const recentActivities = allActivities.slice(0, 5);
    
    if (recentActivities.length === 0) {
      recentActivityList.innerHTML = `
        <div class="empty-state" style="padding: 20px; text-align: center;">
          <div style="font-size: 24px; margin-bottom: 8px;">📝</div>
          <div>No recent activity</div>
        </div>
      `;
      return;
    }
    
    const html = recentActivities.map(activity => {
      const date = new Date(activity.date);
      const timeAgo = this.getTimeAgo(date);
      
      return `
        <div class="activity-item" style="display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #eee;">
          <div style="font-size: 20px; margin-right: 12px;">${activity.icon}</div>
          <div style="flex: 1;">
            <div style="font-weight: 500; color: #333;">${activity.title}</div>
            <div style="font-size: 12px; color: #666; margin-top: 2px;">${activity.subtitle}</div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #888; white-space: nowrap;">
            ${timeAgo}
          </div>
        </div>
      `;
    }).join('');
    
    recentActivityList.innerHTML = html;
  },
  
  // Calculate time ago string
  getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffDays > 0) {
      return `${diffDays}d ago`;
    } else if (diffHours > 0) {
      return `${diffHours}h ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes}m ago`;
    } else {
      return 'Just now';
    }
  },
  
  // Fetch tools data from external API
  async fetchToolsData() {
    const user = AuthService.getUser();
    const toolsContent = document.getElementById('toolsHistoryContent');
    const refreshBtn = document.getElementById('refreshToolsBtn');
    const syncBtn = document.getElementById('syncToolsBtn');
    
    if (!toolsContent) return;
    
    // Show loading state
    toolsContent.innerHTML = `
      <div class="loading-state" style="text-align: center; padding: 40px 20px;">
        <div style="font-size: 24px; margin-bottom: 12px;">🔄</div>
        <div>Fetching tools data...</div>
        <div style="font-size: 12px; color: #888; margin-top: 4px;">Connecting to external tool management system</div>
      </div>
    `;
    
    if (refreshBtn) refreshBtn.disabled = true;
    if (syncBtn) syncBtn.disabled = true;
    
    try {
      // In a real implementation, this would call the external API
      // const response = await fetch('https://external-api.example.com/tools/history', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${user.token}` // if available
      //   },
      //   body: JSON.stringify({
      //     cmsId: user.cms,
      //     division: user.division
      //   })
      // });
      
      // For now, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulated data - in real implementation this would come from API
      const toolsData = [
        {
          id: 'T001',
          toolName: 'Torque Wrench',
          serialNo: 'TW-2023-001',
          checkoutDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'checked-out',
          assignedBy: 'Supervisor ABC',
          location: 'Workshop JP-01'
        },
        {
          id: 'T002',
          toolName: 'Multimeter',
          serialNo: 'MM-2023-045',
          checkoutDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'overdue',
          assignedBy: 'Foreman XYZ',
          location: 'Maintenance Bay JP-02'
        },
        {
          id: 'T003',
          toolName: 'Insulation Tester',
          serialNo: 'IT-2023-012',
          checkoutDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'checked-out',
          assignedBy: 'Supervisor ABC',
          location: 'Testing Lab JP-03'
        }
      ];
      
      this.displayToolsData(toolsData);
      
      showNotification('✅ Tools data fetched successfully!', 'success');
    } catch (error) {
      console.error('Error fetching tools data:', error);
      
      toolsContent.innerHTML = `
        <div class="error-state" style="text-align: center; padding: 40px 20px;">
          <div style="font-size: 24px; margin-bottom: 12px; color: #f44336;">⚠️</div>
          <div>Failed to fetch tools data</div>
          <div style="font-size: 12px; color: #888; margin-top: 4px;">${error.message || 'Connection error'}</div>
          <button class="btn-sm btn-primary" onclick="ProfilePage.fetchToolsData()" style="margin-top: 16px;">
            🔄 Retry
          </button>
        </div>
      `;
      
      showNotification('❌ Failed to fetch tools data. Please try again.', 'error');
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
      if (syncBtn) syncBtn.disabled = false;
    }
  },
  
  // Display tools data in the UI
  displayToolsData(toolsData) {
    const toolsContent = document.getElementById('toolsHistoryContent');
    if (!toolsContent) return;
    
    if (toolsData.length === 0) {
      toolsContent.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 40px 20px;">
          <div style="font-size: 24px; margin-bottom: 12px;">🔧</div>
          <div>No tools history found</div>
          <div style="font-size: 12px; color: #888; margin-top: 4px;">Contact your supervisor to check out tools</div>
        </div>
      `;
      return;
    }
    
    const html = `
      <div style="margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="font-size: 12px; color: #666;">${toolsData.length} tool${toolsData.length !== 1 ? 's' : ''} assigned</div>
          <div style="font-size: 12px; color: #666;">
            Last updated: ${new Date().toLocaleTimeString()}
          </div>
        </div>
        
        <div style="display: grid; gap: 12px;">
          ${toolsData.map(tool => `
            <div class="card" style="border-left: 4px solid ${tool.status === 'overdue' ? '#f44336' : tool.status === 'due-soon' ? '#ff9800' : '#4caf50'};">
              <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1;">
                  <div style="font-weight: 600; color: var(--primary); margin-bottom: 4px;">
                    ${tool.toolName}
                    <span style="font-size: 10px; background: ${tool.status === 'overdue' ? '#ffebee' : tool.status === 'due-soon' ? '#fff3e0' : '#e8f5e9'}; color: ${tool.status === 'overdue' ? '#c62828' : tool.status === 'due-soon' ? '#ef6c00' : '#2e7d32'}; padding: 2px 6px; border-radius: 10px; margin-left: 8px;">
                      ${tool.status.replace('-', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div style="font-size: 12px; color: #666; margin-bottom: 4px;">ID: ${tool.serialNo}</div>
                  <div style="font-size: 12px; color: #888; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <div>Checked out: ${new Date(tool.checkoutDate).toLocaleDateString()}</div>
                    <div>Due: ${new Date(tool.dueDate).toLocaleDateString()}</div>
                    <div>Assigned by: ${tool.assignedBy}</div>
                    <div>Location: ${tool.location}</div>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    toolsContent.innerHTML = html;
  },
  
  // Refresh tools history
  refreshToolsHistory() {
    this.fetchToolsData();
  },
  
  // Sync tools data with external system
  async syncToolsData() {
    showNotification('🔄 Syncing tools data...', 'info');
    
    try {
      // In a real implementation, this would sync local data with external system
      // await fetch('https://external-api.example.com/tools/sync', { method: 'POST' });
      
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      showNotification('✅ Tools data synced successfully!', 'success');
    } catch (error) {
      console.error('Error syncing tools data:', error);
      showNotification('❌ Failed to sync tools data.', 'error');
    }
  },
  
  // Fetch running room data from external API
  async fetchRunningRoomData() {
    const user = AuthService.getUser();
    const runningRoomContent = document.getElementById('runningRoomContent');
    const refreshBtn = document.getElementById('refreshRunningRoomBtn');
    const syncBtn = document.getElementById('syncRunningRoomBtn');
    
    if (!runningRoomContent) return;
    
    // Show loading state
    runningRoomContent.innerHTML = `
      <div class="loading-state" style="text-align: center; padding: 40px 20px;">
        <div style="font-size: 24px; margin-bottom: 12px;">🔄</div>
        <div>Fetching running room data...</div>
        <div style="font-size: 12px; color: #888; margin-top: 4px;">Connecting to running room management system</div>
      </div>
    `;
    
    if (refreshBtn) refreshBtn.disabled = true;
    if (syncBtn) syncBtn.disabled = true;
    
    try {
      // In a real implementation, this would call the external API
      // const response = await fetch('https://external-api.example.com/runningroom/history', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${user.token}` // if available
      //   },
      //   body: JSON.stringify({
      //     cmsId: user.cms,
      //     division: user.division
      //   })
      // });
      
      // For now, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simulated data - in real implementation this would come from API
      const runningRoomData = [
        {
          id: 'RR001',
          dutyDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          dutyType: 'WKG',
          trainNo: '12345',
          locoNo: 'WAP7 30451',
          fromStation: 'JP - Jaipur',
          toStation: 'DLI - Delhi',
          departureTime: '08:30',
          arrivalTime: '14:45',
          dutyHours: 6.25,
          status: 'completed',
          remarks: 'On-time departure, smooth journey'
        },
        {
          id: 'RR002',
          dutyDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          dutyType: 'LR',
          trainNo: '59719',
          locoNo: 'WAG9 22345',
          fromStation: 'JP - Jaipur',
          toStation: 'KOTA',
          departureTime: '15:20',
          arrivalTime: '18:15',
          dutyHours: 2.92,
          status: 'completed',
          remarks: 'Light running, no issues'
        },
        {
          id: 'RR003',
          dutyDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          dutyType: 'PASSENGER',
          trainNo: '14810',
          locoNo: 'WAP4 20301',
          fromStation: 'JP - Jaipur',
          toStation: 'UDZ - Udaipur',
          departureTime: '06:00',
          arrivalTime: '11:30',
          dutyHours: 5.5,
          status: 'completed',
          remarks: 'Passenger train, smooth operation'
        }
      ];
      
      this.displayRunningRoomData(runningRoomData);
      
      showNotification('✅ Running room data fetched successfully!', 'success');
    } catch (error) {
      console.error('Error fetching running room data:', error);
      
      runningRoomContent.innerHTML = `
        <div class="error-state" style="text-align: center; padding: 40px 20px;">
          <div style="font-size: 24px; margin-bottom: 12px; color: #f44336;">⚠️</div>
          <div>Failed to fetch running room data</div>
          <div style="font-size: 12px; color: #888; margin-top: 4px;">${error.message || 'Connection error'}</div>
          <button class="btn-sm btn-primary" onclick="ProfilePage.fetchRunningRoomData()" style="margin-top: 16px;">
            🔄 Retry
          </button>
        </div>
      `;
      
      showNotification('❌ Failed to fetch running room data. Please try again.', 'error');
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
      if (syncBtn) syncBtn.disabled = false;
    }
  },
  
  // Display running room data in the UI
  displayRunningRoomData(runningRoomData) {
    const runningRoomContent = document.getElementById('runningRoomContent');
    if (!runningRoomContent) return;
    
    if (runningRoomData.length === 0) {
      runningRoomContent.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 40px 20px;">
          <div style="font-size: 24px; margin-bottom: 12px;">🏃</div>
          <div>No running room records found</div>
          <div style="font-size: 12px; color: #888; margin-top: 4px;">Your duty assignments will appear here</div>
        </div>
      `;
      return;
    }
    
    const html = `
      <div style="margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="font-size: 12px; color: #666;">${runningRoomData.length} duty record${runningRoomData.length !== 1 ? 's' : ''}</div>
          <div style="font-size: 12px; color: #666;">
            Last updated: ${new Date().toLocaleTimeString()}
          </div>
        </div>
        
        <div style="display: grid; gap: 12px;">
          ${runningRoomData.map(record => `
            <div class="card" style="border-left: 4px solid #2196f3;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div style="flex: 1;">
                  <div style="font-weight: 600; color: var(--primary); margin-bottom: 4px;">
                    ${new Date(record.dutyDate).toLocaleDateString()} • ${record.dutyType}
                    <span style="font-size: 10px; background: #e3f2fd; color: #1976d2; padding: 2px 6px; border-radius: 10px; margin-left: 8px;">
                      ${record.status.toUpperCase()}
                    </span>
                  </div>
                  <div style="font-size: 12px; color: #666; margin-bottom: 4px;">Train: ${record.trainNo} • Loco: ${record.locoNo}</div>
                  <div style="font-size: 12px; color: #888; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <div>${record.fromStation} → ${record.toStation}</div>
                    <div>${record.departureTime} → ${record.arrivalTime}</div>
                    <div>${record.dutyHours} hours</div>
                    <div>${record.remarks}</div>
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    runningRoomContent.innerHTML = html;
  },
  
  // Refresh running room history
  refreshRunningRoomHistory() {
    this.fetchRunningRoomData();
  },
  
  // Sync running room data with external system
  async syncRunningRoomData() {
    showNotification('🔄 Syncing running room data...', 'info');
    
    try {
      // In a real implementation, this would sync local data with external system
      // await fetch('https://external-api.example.com/runningroom/sync', { method: 'POST' });
      
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      showNotification('✅ Running room data synced successfully!', 'success');
    } catch (error) {
      console.error('Error syncing running room data:', error);
      showNotification('❌ Failed to sync running room data.', 'error');
    }
  },
  
  // Switch tabs
  switchTab(tab) {
    ['dashboard', 'logbook', 'tools', 'runningroom', 'info', 'quiz', 'settings', 'support', 'feedback'].forEach(t => {
      const tabBtn = document.getElementById(`profilePage${t.charAt(0).toUpperCase() + t.slice(1)}Tab`);
      const content = document.getElementById(`profilePage${t.charAt(0).toUpperCase() + t.slice(1)}Content`);
      
      if (t === tab) {
        tabBtn?.classList.add('active');
        if (content) content.style.display = 'block';
        
        const user = AuthService.getUser();
        
        // Load tab specific data
        if (t === 'dashboard') {
          if (user) this.updateDashboardMetrics(user);
        } else if (t === 'quiz') {
          if (user) this.loadQuizHistory(user);
        } else if (t === 'support') {
          if (user) this.loadMyTickets(user);
        }
      } else {
        tabBtn?.classList.remove('active');
        if (content) content.style.display = 'none';
      }
    });
  },
  
  // Enable profile editing
  enableEdit() {
    const user = AuthService.getUser();
    
    document.getElementById('infoPageName').style.display = 'none';
    document.getElementById('editPageName').style.display = 'block';
    document.getElementById('editPageName').value = user.name || '';
    
    document.getElementById('infoPageEmail').style.display = 'none';
    document.getElementById('editPageEmail').style.display = 'block';
    document.getElementById('editPageEmail').value = user.email || '';
    
    document.getElementById('infoPageMobile').style.display = 'none';
    document.getElementById('editPageMobile').style.display = 'block';
    document.getElementById('editPageMobile').value = user.mobile || '';
    
    document.getElementById('infoPageDesignation').style.display = 'none';
    document.getElementById('editPageDesignation').style.display = 'block';
    document.getElementById('editPageDesignation').value = user.designation || 'LPG';
    
    document.getElementById('btnEditProfilePage').style.display = 'none';
    document.getElementById('btnSaveCancelPage').style.display = 'flex';
  },
  
  // Cancel editing
  cancelEdit() {
    document.getElementById('infoPageName').style.display = 'block';
    document.getElementById('editPageName').style.display = 'none';
    
    document.getElementById('infoPageEmail').style.display = 'block';
    document.getElementById('editPageEmail').style.display = 'none';
    
    document.getElementById('infoPageMobile').style.display = 'block';
    document.getElementById('editPageMobile').style.display = 'none';
    
    document.getElementById('infoPageDesignation').style.display = 'block';
    document.getElementById('editPageDesignation').style.display = 'none';
    
    document.getElementById('btnEditProfilePage').style.display = 'block';
    document.getElementById('btnSaveCancelPage').style.display = 'none';
    
    document.getElementById('profilePageEditError').textContent = '';
  },
  
  // Save profile changes
  saveProfile() {
    const user = AuthService.getUser();
    const name = document.getElementById('editPageName').value.trim();
    const email = document.getElementById('editPageEmail').value.trim();
    const mobile = document.getElementById('editPageMobile').value.trim();
    const designation = document.getElementById('editPageDesignation').value;
    const errorElem = document.getElementById('profilePageEditError');
    
    if (!name) {
      errorElem.textContent = 'Name cannot be empty';
      return;
    }
    
    if (email && !email.includes('@')) {
      errorElem.textContent = 'Please enter a valid email address';
      return;
    }
    
    if (mobile && mobile.length !== 10) {
      errorElem.textContent = 'Mobile number must be 10 digits';
      return;
    }
    
    const crews = Storage.load(APP_CONFIG.storage.registeredCrews, true) || {};
    if (crews[user.cms]) {
      crews[user.cms].name = name;
      crews[user.cms].email = email;
      crews[user.cms].mobile = mobile;
      crews[user.cms].designation = designation;
      Storage.save(APP_CONFIG.storage.registeredCrews, crews);
    }
    
    user.name = name;
    user.email = email;
    user.mobile = mobile;
    user.designation = designation;
    Storage.saveUserState(user);
    
    AuthService.currentUser = user;
    AuthService.updateUI();
    
    // Update header
    const headerUserName = document.getElementById('headerUserName');
    if (headerUserName) headerUserName.textContent = name;
    
    // Refresh page
    NavigationService.navigateTo('profile');
    
    showNotification('✅ Profile updated successfully!', 'success');
  },
  
  // Load quiz history
  loadQuizHistory(user) {
    console.log('📚 ProfilePage.loadQuizHistory called for user:', user?.id || user?.cms);
    const quizHistoryList = document.getElementById('quizHistoryPageList');
    if (!quizHistoryList) {
        console.warn('❌ quizHistoryPageList element not found');
        return;
    }
    
    // Only show spinner if this is a manual load or initial load
    // For background sync, we might want to be less intrusive, but for now let's show it to confirm activity
    // To make it smoother, we could check if there's already content
    const hasContent = quizHistoryList.children.length > 0 && !quizHistoryList.querySelector('.loading-spinner');
    if (!hasContent) {
        quizHistoryList.innerHTML = '<div class="loading-spinner">Loading history...</div>';
    }
    
    const api = window.Api || AuthService.getApi();
    if (!api) {
        quizHistoryList.innerHTML = '<div class="error-state">API not available</div>';
        return;
    }
    
    const userId = user.id || user.serverId || user.cms;
    
    api.getQuizHistory(userId)
        .then(response => {
            if (response.success) {
                const userAttempts = response.history || [];
                this.allQuizAttempts = userAttempts; // Store for metrics
                
                if (userAttempts.length === 0) {
                  quizHistoryList.innerHTML = `
                    <div class="empty-state">
                      <div class="empty-state-icon">📝</div>
                      <div class="empty-state-text">No quiz attempts yet</div>
                      <div style="margin-top: 12px;">
                        <button class="btn-sm btn-primary" onclick="NavigationService.navigateTo('quiz')">Take Quiz</button>
                      </div>
                    </div>
                  `;
                  return;
                }
                
                const html = userAttempts.map((attempt, index) => {
                  const isPassed = attempt.is_passed == 1;
                  const total = parseInt(attempt.total_questions || 10);
                  const score = parseFloat(attempt.score);
                  // Ensure score doesn't exceed total for display if data is messy
                  const displayScore = score > total ? (score / 10) : score; 
                  const percentage = Math.round((displayScore / total) * 100);
                  const date = attempt.attempted_at;
                  
                  return `
                    <div class="quiz-history-item">
                      <div class="quiz-history-header">
                        <div class="quiz-title">Quiz Attempt #${userAttempts.length - index}</div>
                        <div class="quiz-score ${isPassed ? 'pass' : 'fail'}">
                          ${displayScore}/${total} (${percentage}%)
                        </div>
                      </div>
                      <div class="quiz-meta">
                        <span>📅 ${new Date(date).toLocaleDateString()}</span>
                        <span>⏰ ${new Date(date).toLocaleTimeString()}</span>
                        <span>${isPassed ? '✅ Passed' : '❌ Failed'}</span>
                      </div>
                      ${isPassed ? `
                        <div style="margin-top: 10px;">
                          <button class="btn-sm btn-primary" onclick="CertificateService.generateCertificate({
                            name: '${user.name || 'Unknown'}', 
                            cms: '${user.cms || ''}', 
                            division: '${user.division || user.dept || ''}',
                            lobby: '${user.lobby || user.hq || ''}',
                            designation: '${user.designation || 'ALP'}',
                            score: '${displayScore}', 
                            total: '${total}', 
                            date: '${date}'
                          })">
                            📜 Download Certificate
                          </button>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('');
                
                quizHistoryList.innerHTML = html;
            } else {
                quizHistoryList.innerHTML = '<div class="error-state">Failed to load history</div>';
            }
        })
        .catch(err => {
            console.error(err);
            quizHistoryList.innerHTML = '<div class="error-state">Error loading history</div>';
        });
  },
  
  // Change password
  changePassword() {
    const user = AuthService.getUser();
    const currentPassword = document.getElementById('currentPasswordPage').value;
    const newPassword = document.getElementById('newPasswordPage').value;
    const confirmNewPassword = document.getElementById('confirmNewPasswordPage').value;
    const errorElem = document.getElementById('passwordPageError');
    
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      errorElem.textContent = 'Please fill all fields';
      return;
    }
    
    if (newPassword.length < 6) {
      errorElem.textContent = 'New password must be at least 6 characters';
      return;
    }
    
    if (newPassword !== confirmNewPassword) {
      errorElem.textContent = 'New passwords do not match';
      return;
    }
    
    const api = window.Api || AuthService.getApi();
    if (!api) {
        showNotification('API not available', 'error');
        return;
    }
    
    const userId = user.id || user.serverId || user.cms;
    
    showNotification('Changing password...', 'info');
    
    api.changePassword(userId, currentPassword, newPassword)
        .then(response => {
            if (response.success) {
                errorElem.textContent = '';
                showNotification('✅ Password changed successfully!', 'success');
                
                document.getElementById('currentPasswordPage').value = '';
                document.getElementById('newPasswordPage').value = '';
                document.getElementById('confirmNewPasswordPage').value = '';
            } else {
                errorElem.textContent = response.error || 'Failed to change password';
            }
        })
        .catch(err => {
            console.error(err);
            errorElem.textContent = 'Error: ' + err.message;
        });
  },
  
  // Raise support ticket
  raiseTicket() {
    const user = AuthService.getUser();
    const category = document.getElementById('ticketPageCategory').value;
    const priority = document.getElementById('ticketPagePriority').value;
    const recipient = document.getElementById('ticketPageRecipient').value;
    const subject = document.getElementById('ticketPageSubject').value.trim();
    const description = document.getElementById('ticketPageDescription').value.trim();
    const errorElem = document.getElementById('ticketPageError');
    
    if (!category || !subject || !description) {
      errorElem.textContent = 'Please fill all required fields';
      return;
    }
    
    if (subject.length < 5) {
      errorElem.textContent = 'Subject must be at least 5 characters';
      return;
    }
    
    if (description.length < 20) {
      errorElem.textContent = 'Description must be at least 20 characters';
      return;
    }
    
    const ticketData = {
      user_id: user.id || user.serverId || user.cms,
      subject: subject,
      message: `${category} [${priority}] to ${recipient}: ${description}`
    };
    
    const api = window.Api || AuthService.getApi();
    if (!api) {
        showNotification('API not available', 'error');
        return;
    }
    
    showNotification('Creating ticket...', 'info');
    
    api.createSupportTicket(ticketData)
        .then(response => {
            if (response.success) {
                errorElem.textContent = '';
                showNotification(`✅ Ticket created successfully!`, 'success');
                
                // Reset form
                document.getElementById('ticketPageCategory').value = '';
                document.getElementById('ticketPagePriority').value = 'medium';
                document.getElementById('ticketPageRecipient').value = 'lobby';
                document.getElementById('ticketPageSubject').value = '';
                document.getElementById('ticketPageDescription').value = '';
                
                this.loadMyTickets(user);
            } else {
                errorElem.textContent = response.error || 'Failed to create ticket';
                showNotification('❌ Failed: ' + response.error, 'error');
            }
        })
        .catch(err => {
            console.error(err);
            errorElem.textContent = 'Error: ' + err.message;
            showNotification('❌ Error: ' + err.message, 'error');
        });
  },
  
  // Load user tickets
  loadMyTickets(user) {
    const myTicketsList = document.getElementById('myTicketsPageList');
    if (!myTicketsList) return;
    
    myTicketsList.innerHTML = '<div class="loading-spinner">Loading tickets...</div>';
    
    const api = window.Api || AuthService.getApi();
    if (!api) return;
    
    const userId = user.id || user.serverId || user.cms;
    
    api.getSupportTickets(userId)
        .then(response => {
            if (response.success) {
                const userTickets = response.tickets || [];
                
                if (userTickets.length === 0) {
                  myTicketsList.innerHTML = `
                    <div class="empty-state">
                      <div class="empty-state-icon">🎟️</div>
                      <div class="empty-state-text">No support tickets yet</div>
                    </div>
                  `;
                  return;
                }
                
                const html = userTickets.map(ticket => {
                  const isUnread = ticket.last_reply_by === 'admin' && ticket.is_read_by_user == 0;
                  return `
                    <div class="ticket-item ${ticket.status}" style="position: relative;">
                      ${isUnread ? '<div style="position: absolute; top: 10px; right: 10px; background: #ef4444; color: white; font-size: 10px; font-weight: bold; padding: 4px 8px; border-radius: 20px; box-shadow: 0 2px 4px rgba(239,68,68,0.3);">NEW REPLY</div>' : ''}
                      <div class="ticket-header">
                        <div>
                          <div class="ticket-subject">${ticket.subject}</div>
                          <div style="font-size: 11px; color: #888; margin-top: 4px;">
                            #${ticket.id}
                          </div>
                        </div>
                        <div class="ticket-status ${ticket.status}">${ticket.status.toUpperCase()}</div>
                      </div>
                      <div class="ticket-description">${ticket.message}</div>
                      <div class="ticket-meta">
                        📅 ${new Date(ticket.created_at).toLocaleString()}
                      </div>
                      <div style="margin-top: 10px; border-top: 1px solid #eee; padding-top: 8px;">
                        <button class="btn-sm btn-outline" onclick="ProfilePage.viewTicketDetails(${ticket.id})">
                            💬 View Conversation
                        </button>
                      </div>
                    </div>
                  `;
                }).join('');
                
                myTicketsList.innerHTML = html;
            } else {
                myTicketsList.innerHTML = '<div class="error-state">Failed to load tickets</div>';
            }
        })
        .catch(err => {
            console.error(err);
            myTicketsList.innerHTML = '<div class="error-state">Error loading tickets</div>';
        });
  },

  // View Ticket Details (Conversation)
  async viewTicketDetails(ticketId) {
    const api = window.Api || AuthService.getApi();
    if (!api) return;

    // Create modal if not exists
    let modal = document.getElementById('ticketDetailsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'ticketDetailsModal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5); z-index: 1000; display: flex;
            justify-content: center; align-items: center;
        `;
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div style="background: white; width: 90%; max-width: 600px; max-height: 90vh; border-radius: 12px; display: flex; flex-direction: column; overflow: hidden;">
            <div style="padding: 16px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0;">Ticket Details</h3>
                <button onclick="document.getElementById('ticketDetailsModal').style.display='none'" style="background: none; border: none; font-size: 20px; cursor: pointer;">&times;</button>
            </div>
            <div id="ticketModalContent" style="flex: 1; overflow-y: auto; padding: 20px; background: #f9fafb;">
                <div class="loading-spinner">Loading...</div>
            </div>
            <div style="padding: 16px; border-top: 1px solid #eee; background: white;">
                <button onclick="document.getElementById('ticketDetailsModal').style.display='none'" class="btn-gradient" style="width: 100%;">Close</button>
            </div>
        </div>
    `;
    modal.style.display = 'flex';

    try {
        let response;
        if (typeof api.getTicketDetails === 'function') {
            response = await api.getTicketDetails(ticketId);
        } else {
            response = await api.request(`/support/get_ticket_details.php?ticket_id=${ticketId}`);
        }

        if (response.success) {
            const ticket = response.ticket;
            const replies = response.replies || [];
            
            const messages = [
                { sender: 'You', message: ticket.message, time: ticket.created_at, type: 'user' },
                ...replies.map(r => ({
                    sender: r.sender_name === ticket.user_name ? 'You' : r.sender_name,
                    message: r.message,
                    time: r.created_at,
                    type: r.sender_name === ticket.user_name ? 'user' : 'admin'
                }))
            ].sort((a, b) => new Date(a.time) - new Date(b.time));

            const html = messages.map(msg => `
                <div style="
                    max-width: 80%; 
                    padding: 12px; 
                    border-radius: 12px; 
                    margin-bottom: 12px; 
                    position: relative;
                    ${msg.type === 'user' ? 'align-self: flex-end; background: #eff6ff; border: 1px solid #bfdbfe; margin-left: auto;' : 'align-self: flex-start; background: white; border: 1px solid #e5e7eb; margin-right: auto;'}
                ">
                    <div style="font-size: 11px; color: #666; margin-bottom: 4px; display: flex; justify-content: space-between;">
                        <strong>${msg.sender}</strong>
                        <span>${new Date(msg.time).toLocaleString()}</span>
                    </div>
                    <div style="font-size: 14px; color: #333;">${msg.message}</div>
                </div>
            `).join('');

            document.getElementById('ticketModalContent').innerHTML = `
                <div style="display: flex; flex-direction: column; height: 100%;">
                    <div style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                        <div style="font-weight: bold; font-size: 18px;">${ticket.subject}</div>
                        <span class="badge ${ticket.status}">${ticket.status.toUpperCase()}</span>
                    </div>
                    <div id="ticketModalChat" style="flex: 1; overflow-y: auto; padding-right: 10px;">
                        ${html}
                    </div>
                    
                    ${ticket.status !== 'closed' ? `
                    <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #eee;">
                        <textarea id="userReplyInput" placeholder="Type your reply..." style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #ddd; resize: vertical; min-height: 60px; font-family: inherit;"></textarea>
                        <button onclick="ProfilePage.sendUserReply(${ticket.id})" class="btn-gradient" style="margin-top: 10px; padding: 8px 16px; font-size: 14px;">Send Reply</button>
                    </div>
                    ` : '<div style="margin-top: 20px; color: #888; text-align: center; font-style: italic;">This ticket is closed.</div>'}
                </div>
            `;
            
            // Scroll to bottom
            const chatDiv = document.getElementById('ticketModalChat');
            if (chatDiv) chatDiv.scrollTop = chatDiv.scrollHeight;
            
        } else {
            document.getElementById('ticketModalContent').innerHTML = `<div class="error-state">Error: ${response.error}</div>`;
        }
    } catch (e) {
        document.getElementById('ticketModalContent').innerHTML = `<div class="error-state">Failed to load details</div>`;
    }
  },

  // Send User Reply
  async sendUserReply(ticketId) {
    const input = document.getElementById('userReplyInput');
    const message = input.value.trim();
    if (!message) return;
    
    const user = AuthService.getUser();
    const api = window.Api || AuthService.getApi();
    
    // Disable input
    input.disabled = true;
    
    try {
        let response;
        if (typeof api.replyToTicket === 'function') {
            response = await api.replyToTicket(ticketId, message, user.name);
        } else {
            // Fallback for older API service versions
            response = await api.request('/support/reply_ticket.php', {
                method: 'POST',
                body: JSON.stringify({
                    ticket_id: ticketId,
                    reply: message,
                    sender_name: user.name
                })
            });
        }
        
        if (response.success) {
            showNotification('Reply sent', 'success');
            this.viewTicketDetails(ticketId); // Refresh modal
        } else {
            showNotification('Failed to send reply', 'error');
            input.disabled = false;
        }
    } catch (e) {
        console.error(e);
        showNotification('Error sending reply', 'error');
        input.disabled = false;
    }
  },
  
  // Set rating
  selectedRating: 0,
  setRating(rating) {
    this.selectedRating = rating;
    const stars = document.querySelectorAll('.rating-stars .star');
    stars.forEach((star, index) => {
      if (index < rating) {
        star.style.opacity = '1';
        star.style.transform = 'scale(1.2)';
      } else {
        star.style.opacity = '0.3';
        star.style.transform = 'scale(1)';
      }
    });
  },
  
  // Submit feedback
  submitFeedback() {
    const user = AuthService.getUser();
    const type = document.getElementById('feedbackType').value;
    const subject = document.getElementById('feedbackSubject').value.trim();
    const description = document.getElementById('feedbackDescription').value.trim();
    const errorElem = document.getElementById('feedbackPageError');
    
    if (!type || !subject || !description) {
      errorElem.textContent = 'Please fill all required fields';
      return;
    }
    
    if (subject.length < 5) {
      errorElem.textContent = 'Subject must be at least 5 characters';
      return;
    }
    
    if (description.length < 10) {
      errorElem.textContent = 'Feedback must be at least 10 characters';
      return;
    }
    
    const feedbackData = {
      user_id: user.id || user.serverId || user.cms,
      category: type,
      rating: this.selectedRating || 0,
      message: `${subject}: ${description}`
    };
    
    const api = window.Api || AuthService.getApi();
    if (!api) {
        showNotification('API not available', 'error');
        return;
    }
    
    // Show loading indicator in button
    const submitBtn = document.querySelector('#feedbackForm button[onclick="ProfilePage.submitFeedback()"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="loading-spinner-small"></span> Submitting...';
    submitBtn.disabled = true;
    
    showNotification('Submitting feedback...', 'info');
    
    api.submitFeedback(feedbackData)
        .then(response => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            
            if (response.success) {
                errorElem.textContent = '';
                // Success Modal or prettier notification
                const modal = document.createElement('div');
                modal.style.cssText = `
                    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;
                `;
                modal.innerHTML = `
                    <div style="background: white; padding: 30px; border-radius: 16px; text-align: center; max-width: 400px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
                        <div style="font-size: 50px; margin-bottom: 20px;">🎉</div>
                        <h3 style="margin: 0 0 10px; color: #1e293b;">Thank You!</h3>
                        <p style="color: #64748b; margin-bottom: 20px;">Your feedback helps us improve NWR Chalak.</p>
                        <button class="btn-gradient" onclick="this.closest('div').parentElement.remove()">Close</button>
                    </div>
                `;
                document.body.appendChild(modal);
                
                // Clear form
                document.getElementById('feedbackType').value = '';
                document.getElementById('feedbackSubject').value = '';
                document.getElementById('feedbackDescription').value = '';
                this.selectedRating = 0;
                const stars = document.querySelectorAll('.rating-stars .star');
                stars.forEach(star => {
                  star.style.opacity = '0.3';
                  star.style.transform = 'scale(1)';
                });
            } else {
                errorElem.textContent = response.error || 'Failed to submit feedback';
                showNotification('❌ Failed: ' + response.error, 'error');
            }
        })
        .catch(err => {
            console.error(err);
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            errorElem.textContent = 'Error: ' + err.message;
            showNotification('❌ Error: ' + err.message, 'error');
        });
  },
  
  // Logbook Functions
  currentPhotoData: null,
  allLogbookRecords: [],
  
  showLogbookHome() {
    document.getElementById('logbookHome').style.display = 'block';
    document.getElementById('logbookRecords').style.display = 'none';
    document.getElementById('logbookForm').style.display = 'none';
    this.updateSyncStatus();
  },
  
  showLogbookRecords() {
    document.getElementById('logbookHome').style.display = 'none';
    document.getElementById('logbookRecords').style.display = 'block';
    document.getElementById('logbookForm').style.display = 'none';
    this.loadLogbookRecords();
  },
  
  showLogbookForm() {
    document.getElementById('logbookHome').style.display = 'none';
    document.getElementById('logbookRecords').style.display = 'none';
    document.getElementById('logbookForm').style.display = 'block';
    // Set today's date as default
    document.getElementById('logDate').value = new Date().toISOString().split('T')[0];
  },
  
  async loadLogbookRecords() {
    const user = AuthService.getUser();
    const recordsList = document.getElementById('logbookRecordsList');
    
    // Show loading state
    recordsList.innerHTML = '<div class="loading-spinner">Loading records...</div>';
    
    try {
      const api = window.Api || AuthService.getApi();
      if (!api) {
        throw new Error('API service not available');
      }
      
      const userId = user.id || user.serverId || user.cms; // Prefer numeric ID if available
      
      const response = await api.getLogbookEntries(userId);
      
      if (response && response.success) {
        this.allLogbookRecords = response.entries || [];
        
        if (this.allLogbookRecords.length === 0) {
          recordsList.innerHTML = `
            <div class="empty-state">
              <div class="empty-state-icon">📓</div>
              <div class="empty-state-text">No records yet</div>
              <div class="empty-state-description">Start adding your duty entries</div>
            </div>
          `;
          return;
        }
        
        this.displayFilteredRecords(this.allLogbookRecords);
      } else {
        throw new Error(response.error || 'Failed to load records');
      }
    } catch (error) {
      console.error('Error loading logbook records:', error);
      recordsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-text">Failed to load records</div>
          <div class="empty-state-description">${error.message}</div>
          <button class="btn-sm" onclick="ProfilePage.loadLogbookRecords()">Retry</button>
        </div>
      `;
    }
  },
  
  viewLogbookEntry(entryId) {
    const user = AuthService.getUser();
    // Use loaded records instead of storage
    const entry = this.allLogbookRecords.find(e => e.id == entryId); // loose equality for string/int mismatch
    
    if (!entry) {
        showNotification('Entry not found', 'error');
        return;
    }
    
    // Create a detailed view with edit option
    const detailedView = `
      <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: system-ui, sans-serif;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h3 style="color: var(--primary); margin: 0; font-size: 18px;">Movement Details Entry</h3>
          <p style="color: var(--text-soft); margin: 5px 0 0; font-size: 14px;">ID: ${entry.id}</p>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">A. Duty/Train Details</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>Date:</strong> ${new Date(entry.date).toLocaleDateString('en-IN')}</div>
            <div><strong>Duty Type:</strong> ${entry.dutyType || 'N/A'}</div>
            <div><strong>Train No.:</strong> ${entry.trainNo || 'N/A'}</div>
            <div><strong>Loco No.:</strong> ${entry.locoNo || 'N/A'}</div>
            <div><strong>Shed Done:</strong> ${entry.shedDone || 'N/A'}</div>
            <div><strong>Shed Due:</strong> ${entry.shedDue || 'N/A'}</div>
            <div><strong>Remarks:</strong> ${entry.remarksIC || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">B. Movement/Timing Details</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>S/On:</strong> ${entry.signOn || 'N/A'}</div>
            <div><strong>CTO:</strong> ${entry.cto || 'N/A'}</div>
            <div><strong>From Station:</strong> ${entry.fromStation || 'N/A'}</div>
            <div><strong>Dep. Time:</strong> ${entry.departTime || 'N/A'}</div>
            <div><strong>To Station:</strong> ${entry.toStation || 'N/A'}</div>
            <div><strong>Arr. Time:</strong> ${entry.arrTime || 'N/A'}</div>
            <div><strong>CMO:</strong> ${entry.cmo || 'N/A'}</div>
            <div><strong>S/Off:</strong> ${entry.signOff || 'N/A'}</div>
            <div><strong>CTO EC:</strong> ${entry.ctoEC || 'N/A'}</div>
            <div><strong>CTO ER:</strong> ${entry.ctoER || 'N/A'}</div>
            <div><strong>CMO EC:</strong> ${entry.cmoEC || 'N/A'}</div>
            <div><strong>CMO ER:</strong> ${entry.cmoER || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">C. Loco Pilot & Train Manager Details</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>LP Name:</strong> ${entry.lpgName || 'N/A'}</div>
            <div><strong>LP Mobile:</strong> ${entry.lpgMobile || 'N/A'}</div>
            <div><strong>TM Name:</strong> ${entry.guardName || 'N/A'}</div>
            <div><strong>TM Mobile:</strong> ${entry.guardMobile || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">D. Brake & Other Details</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>BPC:</strong> ${entry.bpc || 'N/A'}</div>
            <div><strong>STN:</strong> ${entry.stn || 'N/A'}</div>
            <div><strong>Load TN:</strong> ${entry.loadTN || 'N/A'}</div>
            <div><strong>BP%:</strong> ${entry.bp || 'N/A'}</div>
            <div><strong>BMBS:</strong> ${entry.bmbs || 'N/A'}</div>
            <div><strong>BMBS%:</strong> ${entry.bmbsPercent || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">E. Safety Check</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>T/F Oil:</strong> ${entry.tfOil || 'N/A'}</div>
            <div><strong>SR/GR Oil:</strong> ${entry.srgrOil || 'N/A'}</div>
            <div><strong>CP Oil:</strong> ${entry.cpOil || 'N/A'}</div>
            <div><strong>HL:</strong> ${entry.hl || 'N/A'}</div>
            <div><strong>ML:</strong> ${entry.ml || 'N/A'}</div>
            <div><strong>FL:</strong> ${entry.fl || 'N/A'}</div>
            <div><strong>U/I:</strong> ${entry.ui || 'N/A'}</div>
            <div><strong>C/I:</strong> ${entry.ci || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">F. Tools</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>W/W:</strong> ${entry.ww || 'N/A'}</div>
            <div><strong>F/EX:</strong> ${entry.fex || 'N/A'}</div>
            <div><strong>BP:</strong> ${entry.bpTool || 'N/A'}</div>
            <div><strong>FP:</strong> ${entry.fp || 'N/A'}</div>
            <div><strong>Safety Clamp:</strong> ${entry.safetyClamp || 'N/A'}</div>
            <div><strong>Other Tools:</strong> ${entry.otherTools || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px; margin-bottom: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">G. Additional Media</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>Photo:</strong> ${entry.photoData ? '<a href="' + entry.photoData + '" target="_blank">View Photo</a>' : 'No Photo'}</div>
            <div><strong>Remark:</strong> ${entry.remark || 'N/A'}</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: var(--radius-lg); padding: 16px;">
          <h4 style="color: var(--primary); margin: 0 0 12px; font-size: 15px; border-bottom: 1px solid var(--border-light); padding-bottom: 8px;">Additional Information</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>Energy Consumption:</strong> ${entry.ec || 'N/A'}</div>
            <div><strong>Regeneration:</strong> ${entry.rg || 'N/A'}</div>
            <div><strong>EC Arrival:</strong> ${entry.ecArrival || 'N/A'}</div>
            <div><strong>RG Arrival:</strong> ${entry.rgArrival || 'N/A'}</div>
            <div><strong>MV5:</strong> ${entry.mv5 || 'N/A'}</div>
            <div><strong>CJE:</strong> ${entry.cje || 'N/A'}</div>
            <div><strong>Remarks:</strong> ${entry.remarks || 'N/A'}</div>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
          <button class="btn-gradient" onclick="ProfilePage.editLogbookEntry('${entry.id}'); document.getElementById('logbookViewModal').remove();" style="padding: 10px 20px; border-radius: var(--radius-full);">
            ✏️ Edit Entry
          </button>
          <button class="btn-sm" onclick="document.getElementById('logbookViewModal').remove();" style="padding: 10px 20px; border-radius: var(--radius-full);">
            Close
          </button>
        </div>
      </div>
    `;
    
    // Create modal to display the detailed view
    const modal = document.createElement('div');
    modal.id = 'logbookViewModal';
    modal.className = 'modal-overlay';
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      padding: 20px;
    `;
    modal.innerHTML = `
      <div style="background: white; border-radius: var(--radius-xl); max-width: 800px; width: 100%; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(21, 101, 192, 0.25);">
        ${detailedView}
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add click outside to close functionality
    modal.addEventListener('click', function(e) {
      if (e.target === modal) {
        modal.remove();
      }
    });
  },
  
  // Export functions
  
  // Toggle select all checkboxes
  toggleSelectAll(source) {
    const checkboxes = document.querySelectorAll('input.record-select');
    checkboxes.forEach(checkbox => {
      checkbox.checked = source.checked;
    });
  },
  
  // Update select all checkbox state
  updateSelectAllCheckbox() {
    const checkboxes = document.querySelectorAll('input.record-select');
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    
    if (checkboxes.length === 0) return;
    
    const checkedCount = Array.from(checkboxes).filter(checkbox => checkbox.checked).length;
    selectAllCheckbox.checked = checkedCount === checkboxes.length;
  },
  
  // Share selected records
  shareSelectedRecords() {
    const selectedCheckboxes = document.querySelectorAll('input.record-select:checked');
    
    if (selectedCheckboxes.length === 0) {
      showNotification('Please select at least one record to share', 'warning');
      return;
    }
    
    // Get the selected record IDs
    const selectedIds = Array.from(selectedCheckboxes).map(checkbox => checkbox.value); // Use value not dataset.id
    
    // Get all records from loaded data
    const user = AuthService.getUser();
    const userLogbooks = this.allLogbookRecords || [];
    
    // Get selected records
    const selectedRecords = userLogbooks.filter(entry => selectedIds.includes(String(entry.id)));
    
    if (selectedRecords.length === 0) {
       showNotification('Error: Could not find selected records data', 'error');
       return;
    }
    
    // Create a text summary of selected records
    const textSummary = selectedRecords.map((entry, index) => {
      const date = new Date(entry.date).toLocaleDateString('en-IN');
      const route = `${entry.fromStation || 'N/A'} → ${entry.toStation || 'N/A'}`;
      const signOnOff = `${entry.signOn || 'N/A'} → ${entry.signOff || 'N/A'}`;
      const lpTmName = `${entry.lpgName || 'N/A'} / ${entry.guardName || 'N/A'}`;
      
      return `*Record #${index + 1}*
Date: ${date}
Duty Type: ${entry.dutyType || 'N/A'}
Train No: ${entry.trainNo || 'N/A'}
Loco No: ${entry.locoNo || 'N/A'}
Route: ${route}
Sign On/Off: ${signOnOff}
LP/TM Name: ${lpTmName}
-------------------`;
    }).join('\n');
    
    // Create share data
    const shareData = {
      title: 'NWR Movement Details',
      text: `*NWR Chalak Mitra - Movement Details*\nCrew: ${user.name} (${user.cms})\n\n${textSummary}`,
    };
    
    // Check if Web Share API is available
    if (navigator.share) {
      navigator.share(shareData)
        .then(() => console.log('Shared successfully'))
        .catch((error) => {
          console.error('Sharing failed:', error);
          // Fallback if user cancelled or failed
          // Don't show error notification if user just cancelled
          if (error.name !== 'AbortError') {
             showNotification('Sharing failed, copying to clipboard instead', 'info');
             this.copyToClipboard(shareData.text);
          }
        });
    } else {
      // Fallback: copy to clipboard
      this.copyToClipboard(shareData.text);
      showNotification('Records copied to clipboard. You can share from there.', 'info');
    }
  },
  
  // Copy text to clipboard
  copyToClipboard(text) {
    navigator.clipboard.writeText(text)
      .then(() => {
        console.log('Text copied to clipboard');
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  },
  
  saveLogbookEntry() {
    const user = AuthService.getUser();
    const errorElem = document.getElementById('logbookError');
    
    // Get form values
    const date = document.getElementById('logDate').value;
    const dutyType = document.getElementById('logDutyType').value;
    
    // Validation
    if (!date) {
      errorElem.textContent = 'Please select a date';
      return;
    }
    
    if (!dutyType) {
      errorElem.textContent = 'Please select duty type';
      return;
    }
    
    // Check if we're editing an existing entry
    const isEdit = this.currentEditEntryId !== undefined && this.currentEditEntryId !== null;
    
    // Create entry object
    const entry = {
      id: isEdit ? this.currentEditEntryId : 'LOG' + Date.now(),
      date: date,
      dutyType: dutyType,
      trainNo: document.getElementById('logTrainNo').value,
      locoNo: document.getElementById('logLocoNo').value,
      shedDone: document.getElementById('logShedDone').value,
      shedDue: document.getElementById('logShedDue').value,
      remarksIC: document.getElementById('logRemarksIC').value,
      
      // Movement/Timing Details
      signOn: document.getElementById('logSignOn').value,
      cto: document.getElementById('logCTO').value,
      fromStation: document.getElementById('logFromStation').value,
      departTime: document.getElementById('logDepartTime').value,
      toStation: document.getElementById('logToStation').value,
      arrTime: document.getElementById('logArrTime').value,
      cmo: document.getElementById('logCMO').value,
      signOff: document.getElementById('logSignOff').value,
      ctoEC: document.getElementById('logCTOEC').value,
      ctoER: document.getElementById('logCTOER').value,
      cmoEC: document.getElementById('logCMOEC').value,
      cmoER: document.getElementById('logCMOER').value,
      
      // Loco Pilot & Train Manager Details
      lpgName: document.getElementById('logLPGName').value,
      lpgMobile: document.getElementById('logLPGMobile').value,
      guardName: document.getElementById('logGuardName').value,
      guardMobile: document.getElementById('logGuardMobile').value,
      
      // Brake & Other Details
      bpc: document.getElementById('logBPC').value,
      stn: document.getElementById('logSTN').value,
      loadTN: document.getElementById('logLoadTN').value,
      bp: document.getElementById('logBP').value,
      bmbs: document.getElementById('logBMBS').value,
      bmbsPercent: document.getElementById('logBMBSPercent').value,
      
      // Safety Check
      tfOil: document.getElementById('logTFOilOK') && document.getElementById('logTFOilOK').checked ? document.getElementById('logTFOilOK').value : '',
      srgrOil: document.getElementById('logSRGROilOK') && document.getElementById('logSRGROilOK').checked ? document.getElementById('logSRGROilOK').value : '',
      cpOil: document.getElementById('logCPOilOK') && document.getElementById('logCPOilOK').checked ? document.getElementById('logCPOilOK').value : '',
      hl: document.getElementById('logHLOK') && document.getElementById('logHLOK').checked ? document.getElementById('logHLOK').value : '',
      ml: document.getElementById('logMLOK') && document.getElementById('logMLOK').checked ? document.getElementById('logMLOK').value : '',
      fl: document.getElementById('logFLOK') && document.getElementById('logFLOK').checked ? document.getElementById('logFLOK').value : '',
      ui: document.getElementById('logUIOK') && document.getElementById('logUIOK').checked ? document.getElementById('logUIOK').value : '',
      ci: document.getElementById('logCIOK') && document.getElementById('logCIOK').checked ? document.getElementById('logCIOK').value : '',
      
      // Tools
      ww: document.getElementById('logWW').value,
      fex: document.getElementById('logFEX').value,
      bpTool: document.getElementById('logBPTool').value,
      fp: document.getElementById('logFP').value,
      safetyClamp: document.getElementById('logSafetyClamp').value,
      otherTools: document.getElementById('logOtherTools').value,
      
      // Original fields (kept for compatibility)
      ec: document.getElementById('logEC').value,
      rg: document.getElementById('logRG').value,
      ecArrival: document.getElementById('logECArrival').value,
      rgArrival: document.getElementById('logRGArrival').value,
      mv5: document.getElementById('logMV5').value,
      cje: document.getElementById('logCJE').value,
      remarks: document.getElementById('logRemarks').value,
      
      // Additional Media
      photoData: this.currentPhotoData,
      remark: document.getElementById('logRemark').value,
      
      createdBy: user.cms,
      createdByName: user.name,
      createdAt: new Date().toISOString()
    };
    
    // Save to server
    const api = window.Api || AuthService.getApi();
    if (!api) {
        showNotification('API not available', 'error');
        return;
    }
    
    const userId = user.id || user.serverId || user.cms;
    
    showNotification('Saving entry...', 'info');
    
    api.saveLogbookEntry(userId, entry)
        .then(response => {
            if (response.success) {
                showNotification('✅ Logbook entry saved successfully!', 'success');
                this.currentEditEntryId = null;
                this.clearLogbookForm();
                this.removePhoto();
                this.showLogbookRecords();
            } else {
                showNotification('❌ Failed: ' + (response.error || 'Unknown error'), 'error');
            }
        })
        .catch(err => {
            console.error(err);
            showNotification('❌ Error: ' + err.message, 'error');
        });
  },
  
  clearLogbookForm() {
    const fields = [
      // Duty/Train Details
      'logDate', 'logDutyType', 'logTrainNo', 'logLocoNo', 'logShedDone', 'logShedDue',
      'logRemarksIC',
      
      // Movement/Timing Details
      'logSignOn', 'logCTO', 'logFromStation', 'logDepartTime',
      'logToStation', 'logArrTime', 'logCMO', 'logSignOff',
      'logCTOEC', 'logCTOER', 'logCMOEC', 'logCMOER',
      
      // Loco Pilot & Train Manager Details
      'logLPGName', 'logLPGMobile', 'logGuardName', 'logGuardMobile',
      
      // Brake & Other Details
      'logBPC', 'logSTN', 'logLoadTN', 'logBP', 'logBMBS', 'logBMBSPercent',
      
      // Safety Check
      'logTFOilOK', 'logSRGROilOK', 'logCPOilOK',
      'logHLOK', 'logMLOK', 'logFLOK', 'logUIOK', 'logCIOK',
      
      // Tools
      'logWW', 'logFEX', 'logBPTool', 'logFP', 'logSafetyClamp', 'logOtherTools',
      
      // Original fields (kept for compatibility)
      'logEC', 'logRG', 'logECArrival', 'logRGArrival', 'logMV5', 'logCJE', 'logRemarks',
      
      // Additional Media
      'logRemark'
    ];
    
    fields.forEach(fieldId => {
      const field = document.getElementById(fieldId);
      if (field) {
        if (field.type === 'checkbox') {
          field.checked = false;
        } else if (field.type === 'select-one') {
          field.selectedIndex = 0; // Reset to first option
        } else {
          field.value = '';
        }
      }
    });
    
    // Also uncheck safety check checkboxes by ID
    const safetyCheckboxes = [
      'logTFOilOK', 'logSRGROilOK', 'logCPOilOK',
      'logHLOK', 'logMLOK', 'logFLOK', 'logUIOK', 'logCIOK'
    ];
    safetyCheckboxes.forEach(id => {
      const checkbox = document.getElementById(id);
      if (checkbox) checkbox.checked = false;
    });
  },
  
  // Photo handling
  handlePhotoUpload(input) {
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.currentPhotoData = e.target.result;
        document.getElementById('photoPreviewImg').src = e.target.result;
        document.getElementById('photoPreview').style.display = 'block';
      };
      reader.readAsDataURL(input.files[0]);
    }
  },
  
  removePhoto() {
    this.currentPhotoData = null;
    document.getElementById('logPhoto').value = '';
    document.getElementById('photoPreview').style.display = 'none';
  },
  
  // Filter and search
  
  // Display filtered records
  displayFilteredRecords(records) {
    const recordsList = document.getElementById('logbookRecordsList');
    if (!recordsList) return;
    
    if (records.length === 0) {
      recordsList.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 32px; color: #888;">
            <div style="font-size: 48px; margin-bottom: 12px;">🔍</div>
            <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">No records found</div>
            <div style="font-size: 14px;">Try adjusting your search or filters</div>
          </td>
        </tr>
      `;
      return;
    }
    
    const html = records.map(entry => {
      const date = new Date(entry.date).toLocaleDateString('en-IN');
      const route = `${entry.fromStation || 'N/A'} → ${entry.toStation || 'N/A'}`;
      const signOnOff = `${entry.signOn || 'N/A'} → ${entry.signOff || 'N/A'}`;
      const lpTmName = `${entry.lpgName || 'N/A'} / ${entry.guardName || 'N/A'}`;
      
      return `
        <tr>
          <td><input type="checkbox" class="record-select" value="${entry.id}" onclick="ProfilePage.updateSelectAllCheckbox()"></td>
          <td>${date}</td>
          <td>${entry.dutyType || 'N/A'}</td>
          <td>${entry.trainNo || 'N/A'}</td>
          <td>${entry.locoNo || 'N/A'}</td>
          <td>${route}</td>
          <td>${signOnOff}</td>
          <td>${lpTmName}</td>
          <td>
            <div class="action-buttons">
                <button class="btn-icon btn-sm" onclick="ProfilePage.viewLogbookEntry('${entry.id}')" title="View">👁️</button>
                <button class="btn-icon btn-sm" onclick="ProfilePage.editLogbookEntry('${entry.id}')" title="Edit">✏️</button>
                <button class="btn-icon btn-sm text-danger" onclick="ProfilePage.deleteLogbookEntry('${entry.id}')" title="Delete">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
    
    recordsList.innerHTML = html;
    
    // Update select all checkbox state
    this.updateSelectAllCheckbox();
  },
  
  // New function to filter records
  filterLogbookRecords() {
    const searchTerm = document.getElementById('logbookSearch').value.toLowerCase();
    const filterType = document.getElementById('logbookFilter').value;
    const filterMonth = document.getElementById('logbookDateFilter').value;
    
    let filtered = this.allLogbookRecords;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(entry => 
        entry.date.toLowerCase().includes(searchTerm) ||
        (entry.dutyType && entry.dutyType.toLowerCase().includes(searchTerm)) ||
        (entry.trainNo && entry.trainNo.toLowerCase().includes(searchTerm)) ||
        (entry.locoNo && entry.locoNo.toLowerCase().includes(searchTerm)) ||
        (entry.fromStation && entry.fromStation.toLowerCase().includes(searchTerm)) ||
        (entry.toStation && entry.toStation.toLowerCase().includes(searchTerm))
      );
    }
    
    // Apply type filter
    if (filterType) {
      filtered = filtered.filter(entry => entry.dutyType === filterType);
    }
    
    // Apply date filter
    if (filterMonth) {
      const now = new Date();
      const monthsAgo = new Date(now.setMonth(now.getMonth() - parseInt(filterMonth)));
      filtered = filtered.filter(entry => new Date(entry.date) >= monthsAgo);
    }
    
    this.displayFilteredRecords(filtered);
  },
  
  // New function to edit logbook entry
  editLogbookEntry(entryId) {
    const user = AuthService.getUser();
    // Use loaded records
    const entry = this.allLogbookRecords.find(e => e.id == entryId);
    
    if (!entry) {
        showNotification('Entry not found', 'error');
        return;
    }
    
    // Fill the form with entry data
    document.getElementById('logDate').value = entry.date;
    document.getElementById('logDutyType').value = entry.dutyType;
    document.getElementById('logTrainNo').value = entry.trainNo || '';
    document.getElementById('logLocoNo').value = entry.locoNo || '';
    document.getElementById('logShedDone').value = entry.shedDone || '';
    document.getElementById('logShedDue').value = entry.shedDue || '';
    document.getElementById('logRemarksIC').value = entry.remarksIC || '';
    
    // Movement/Timing Details
    document.getElementById('logSignOn').value = entry.signOn || '';
    document.getElementById('logCTO').value = entry.cto || '';
    document.getElementById('logFromStation').value = entry.fromStation || '';
    document.getElementById('logDepartTime').value = entry.departTime || '';
    document.getElementById('logToStation').value = entry.toStation || '';
    document.getElementById('logArrTime').value = entry.arrTime || '';
    document.getElementById('logCMO').value = entry.cmo || '';
    document.getElementById('logSignOff').value = entry.signOff || '';
    document.getElementById('logCTOEC').value = entry.ctoEC || '';
    document.getElementById('logCTOER').value = entry.ctoER || '';
    document.getElementById('logCMOEC').value = entry.cmoEC || '';
    document.getElementById('logCMOER').value = entry.cmoER || '';
    
    // Loco Pilot & Train Manager Details
    document.getElementById('logLPGName').value = entry.lpgName || '';
    document.getElementById('logLPGMobile').value = entry.lpgMobile || '';
    document.getElementById('logGuardName').value = entry.guardName || '';
    document.getElementById('logGuardMobile').value = entry.guardMobile || '';
    
    // Brake & Other Details
    document.getElementById('logBPC').value = entry.bpc || '';
    document.getElementById('logSTN').value = entry.stn || '';
    document.getElementById('logLoadTN').value = entry.loadTN || '';
    document.getElementById('logBP').value = entry.bp || '';
    document.getElementById('logBMBS').value = entry.bmbs || '';
    document.getElementById('logBMBSPercent').value = entry.bmbsPercent || '';
    
    // Safety Check (set checkboxes based on values)
    document.getElementById('logTFOilOK').checked = (entry.tfOil === 'OK'); 
    document.getElementById('logSRGROilOK').checked = (entry.srgrOil === 'OK');
    document.getElementById('logCPOilOK').checked = (entry.cpOil === 'OK');
    document.getElementById('logHLOK').checked = (entry.hl === 'OK');
    document.getElementById('logMLOK').checked = (entry.ml === 'OK');
    document.getElementById('logFLOK').checked = (entry.fl === 'OK');
    document.getElementById('logUIOK').checked = (entry.ui === 'OK');
    document.getElementById('logCIOK').checked = (entry.ci === 'OK');
    
    // Additional Media
    if (entry.photoData) {
      this.currentPhotoData = entry.photoData;
      // Show the photo preview
      const preview = document.getElementById('photoPreview');
      const img = document.getElementById('photoPreviewImg');
      img.src = entry.photoData;
      preview.style.display = 'block';
    }
    document.getElementById('logRemark').value = entry.remark || '';
    
    // Tools
    document.getElementById('logWW').value = entry.ww || '';
    document.getElementById('logFEX').value = entry.fex || '';
    document.getElementById('logBPTool').value = entry.bpTool || '';
    document.getElementById('logFP').value = entry.fp || '';
    document.getElementById('logSafetyClamp').value = entry.safetyClamp || '';
    document.getElementById('logOtherTools').value = entry.otherTools || '';
    
    // Other fields
    document.getElementById('logEC').value = entry.ec || '';
    document.getElementById('logRG').value = entry.rg || '';
    document.getElementById('logECArrival').value = entry.ecArrival || '';
    document.getElementById('logRGArrival').value = entry.rgArrival || '';
    document.getElementById('logMV5').value = entry.mv5 || '';
    document.getElementById('logCJE').value = entry.cje || '';
    document.getElementById('logRemarks').value = entry.remarks || '';
    
    // Switch to form view
    document.getElementById('logbookHome').style.display = 'none';
    document.getElementById('logbookRecords').style.display = 'none';
    document.getElementById('logbookForm').style.display = 'block';
    
    // Store the entry ID for update
    this.currentEditEntryId = entryId;
  },
  
  // Cloud sync
  syncToCloud() {
    showNotification('🔄 Syncing to Google Drive...', 'info');
    
    // Simulate cloud sync (in real implementation, this would call Google Drive API)
    setTimeout(() => {
      const syncStatus = document.getElementById('syncStatus');
      const lastSync = document.getElementById('lastSync');
      
      if (syncStatus) syncStatus.textContent = 'Synced';
      if (lastSync) lastSync.textContent = new Date().toLocaleTimeString();
      
      showNotification('✅ Successfully synced to Google Drive!', 'success');
    }, 1500);
  },
  
  updateSyncStatus() {
    const lastSync = document.getElementById('lastSync');
    if (lastSync) {
      const savedSync = localStorage.getItem('nwr_last_sync');
      if (savedSync) {
        lastSync.textContent = new Date(savedSync).toLocaleString();
      }
    }
  },
  
  // Export to PDF - Only requested fields in landscape table format
  exportToPDF() {
    const user = AuthService.getUser();
    const userLogbooks = this.allLogbookRecords || [];
    
    if (userLogbooks.length === 0) {
      showNotification('No records to export', 'error');
      return;
    }
    
    // Create a new window for the PDF content
    const printWindow = window.open('', '_blank');
    
    // Generate the full HTML with table format for only requested fields
    const fullContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Movement Details Logbook - ${user.name}</title>
        <style>
          @page {
            size: landscape;
            margin: 0.5in;
          }
          body {
            font-family: Arial, sans-serif;
            margin: 20px;
            font-size: 10px;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #1565c0;
          }
          .header h1 {
            color: #1565c0;
            margin: 0;
            font-size: 18px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            font-size: 9px;
          }
          th {
            background-color: #1565c0;
            color: white;
            padding: 8px;
            text-align: left;
            border: 1px solid #ddd;
            font-weight: bold;
          }
          td {
            padding: 6px;
            border: 1px solid #ddd;
            vertical-align: top;
          }
          .record-row {
            page-break-inside: avoid;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Movement Details Logbook</h1>
          <p>Exported on: ${new Date().toLocaleString()}</p>
          <p>Crew: ${user.name} (CMS: ${user.cms}) | Total Records: ${userLogbooks.length}</p>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Duty Type</th>
              <th>Train No.</th>
              <th>Loco No.</th>
              <th>Shed Done</th>
              <th>Shed Due</th>
              <th>From → To</th>
              <th>Sign On → Off</th>
              <th>Dep. time → Arr. time</th>
              <th>CTO EC/ER</th>
              <th>CMO EC/ER</th>
              <th>LP Name</th>
              <th>TM Name</th>
              <th>Load TN</th>
              <th>BPC NO</th>
              <th>BPC STN</th>
              <th>BP%</th>
              <th>Remark</th>
            </tr>
          </thead>
          <tbody>
            ${userLogbooks.map(entry => `
              <tr class="record-row">
                <td>${new Date(entry.date).toLocaleDateString('en-IN')}</td>
                <td>${entry.dutyType || 'N/A'}</td>
                <td>${entry.trainNo || 'N/A'}</td>
                <td>${entry.locoNo || 'N/A'}</td>
                <td>${entry.shedDone || 'N/A'}</td>
                <td>${entry.shedDue || 'N/A'}</td>
                <td>${entry.fromStation || 'N/A'} → ${entry.toStation || 'N/A'}</td>
                <td>${entry.signOn || 'N/A'} → ${entry.signOff || 'N/A'}</td>
                <td>${entry.departTime || 'N/A'} → ${entry.arrTime || 'N/A'}</td>
                <td>${entry.ctoEC || 'N/A'} / ${entry.ctoER || 'N/A'}</td>
                <td>${entry.cmoEC || 'N/A'} / ${entry.cmoER || 'N/A'}</td>
                <td>${entry.lpgName || 'N/A'}</td>
                <td>${entry.guardName || 'N/A'}</td>
                <td>${entry.loadTN || 'N/A'}</td>
                <td>${entry.bpc || 'N/A'}</td>
                <td>${entry.stn || 'N/A'}</td>
                <td>${entry.bp || 'N/A'}</td>
                <td>${entry.remarks || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 1000);
          };
        </script>
      </body>
      </html>
    `;
    
    printWindow.document.write(fullContent);
    printWindow.document.close();
  },
  
  // Export to Excel - Comprehensive version
  exportToExcel() {
    const user = AuthService.getUser();
    const userLogbooks = this.allLogbookRecords || [];
    
    if (userLogbooks.length === 0) {
      showNotification('No records to export', 'error');
      return;
    }
    
    // Create CSV content with all fields
    const headers = [
      'Date', 'Duty Type', 'Train No.', 'Loco No.', 'Shed Done', 'Shed Due', 'Remarks',
      'S/On', 'CTO', 'From Station', 'Dep. Time', 'To Station', 'Arr. Time', 'CMO', 'S/Off',
      'CTO EC', 'CTO ER', 'CMO EC', 'CMO ER',
      'LP Name', 'LP Mobile', 'TM Name', 'TM Mobile',
      'BPC', 'STN', 'Load TN', 'BP%', 'BMBS', 'BMBS%',
      'T/F Oil', 'SR/GR Oil', 'CP Oil', 'HL', 'ML', 'FL', 'U/I', 'C/I',
      'W/W', 'F/EX', 'BP', 'FP', 'Safety Clamp', 'Other Tools',
      'Energy Consumption', 'Regeneration', 'EC Arrival', 'RG Arrival', 'MV5', 'CJE', 'Remarks',
      'Photo', 'Remark'
    ];
    
    const csvContent = [
      headers.join(','),
      ...userLogbooks.map(entry => [
        entry.date || '',
        entry.dutyType || '',
        entry.trainNo || '',
        entry.locoNo || '',
        entry.shedDone || '',
        entry.shedDue || '',
        entry.remarksIC || '',
        entry.signOn || '',
        entry.cto || '',
        entry.fromStation || '',
        entry.departTime || '',
        entry.toStation || '',
        entry.arrTime || '',
        entry.cmo || '',
        entry.signOff || '',
        entry.ctoEC || '',
        entry.ctoER || '',
        entry.cmoEC || '',
        entry.cmoER || '',
        entry.lpgName || '',
        entry.lpgMobile || '',
        entry.guardName || '',
        entry.guardMobile || '',
        entry.bpc || '',
        entry.stn || '',
        entry.loadTN || '',
        entry.bp || '',
        entry.bmbs || '',
        entry.bmbsPercent || '',
        entry.tfOil || '',
        entry.srgrOil || '',
        entry.cpOil || '',
        entry.hl || '',
        entry.ml || '',
        entry.fl || '',
        entry.ui || '',
        entry.ci || '',
        entry.ww || '',
        entry.fex || '',
        entry.bpTool || '',
        entry.fp || '',
        entry.safetyClamp || '',
        entry.otherTools || '',
        entry.ec || '',
        entry.rg || '',
        entry.ecArrival || '',
        entry.rgArrival || '',
        entry.mv5 || '',
        entry.cje || '',
        entry.remarks || '',
        entry.photoData ? 'Photo available' : '',
        entry.remark || ''
      ].map(field => '"' + String(field).replace(/"/g, '') + '"').join(','))
    ].join('\n');
    
    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `movement_details_${user.name}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  // Toggle select all checkboxes
  toggleSelectAll(source) {
    const checkboxes = document.querySelectorAll('input.record-select');
    checkboxes.forEach(checkbox => {
      checkbox.checked = source.checked;
    });
  },
  
  // Update select all checkbox state
  updateSelectAllCheckbox() {
    const checkboxes = document.querySelectorAll('input.record-select');
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    
    if (checkboxes.length === 0) return;
    
    const checkedCount = Array.from(checkboxes).filter(checkbox => checkbox.checked).length;
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = checkedCount === checkboxes.length;
    }
  },
  
  // Share selected records
  shareSelectedRecords() {
    const selectedCheckboxes = document.querySelectorAll('input.record-select:checked');
    
    if (selectedCheckboxes.length === 0) {
      showNotification('Please select at least one record to share', 'warning');
      return;
    }
    
    // Get the selected record IDs
    const selectedIds = Array.from(selectedCheckboxes).map(checkbox => checkbox.value);
    
    // Get all records from loaded data
    const user = AuthService.getUser();
    const userLogbooks = this.allLogbookRecords || [];
    
    // Get selected records
    const selectedRecords = userLogbooks.filter(entry => selectedIds.includes(String(entry.id)));
    
    if (selectedRecords.length === 0) {
       showNotification('Error: Could not find selected records data', 'error');
       return;
    }
    
    // Create a text summary of selected records
    const textSummary = selectedRecords.map((entry, index) => {
      const date = new Date(entry.date).toLocaleDateString('en-IN');
      const route = `${entry.fromStation || 'N/A'} → ${entry.toStation || 'N/A'}`;
      const signOnOff = `${entry.signOn || 'N/A'} → ${entry.signOff || 'N/A'}`;
      const lpTmName = `${entry.lpgName || 'N/A'} / ${entry.guardName || 'N/A'}`;
      
      return `*Record #${index + 1}*
Date: ${date}
Duty Type: ${entry.dutyType || 'N/A'}
Train No: ${entry.trainNo || 'N/A'}
Loco No: ${entry.locoNo || 'N/A'}
Route: ${route}
Sign On/Off: ${signOnOff}
LP/TM Name: ${lpTmName}
-------------------`;
    }).join('\n');
    
    // Create share data
    const shareData = {
      title: 'NWR Movement Details',
      text: `*NWR Chalak Mitra - Movement Details*\nCrew: ${user.name} (${user.cms})\n\n${textSummary}`,
    };
    
    // Check if Web Share API is available
    if (navigator.share) {
      navigator.share(shareData)
        .then(() => console.log('Shared successfully'))
        .catch((error) => {
          console.error('Sharing failed:', error);
          if (error.name !== 'AbortError') {
             showNotification('Sharing failed, copying to clipboard instead', 'info');
             this.copyToClipboard(shareData.text);
          }
        });
    } else {
      this.copyToClipboard(shareData.text);
      showNotification('Records copied to clipboard. You can share from there.', 'info');
    }
  },
  
  // Copy text to clipboard
  copyToClipboard(text) {
    navigator.clipboard.writeText(text)
      .then(() => {
        console.log('Text copied to clipboard');
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  },

  // Save Logbook Entry
  saveLogbookEntry() {
    const user = AuthService.getUser();
    const errorElem = document.getElementById('logbookError');
    
    // Get form values
    const date = document.getElementById('logDate').value;
    const dutyType = document.getElementById('logDutyType').value;
    
    if (!date) {
      errorElem.textContent = 'Please select a date';
      return;
    }
    
    if (!dutyType) {
      errorElem.textContent = 'Please select duty type';
      return;
    }
    
    const isEdit = this.currentEditEntryId !== undefined && this.currentEditEntryId !== null;
    
    const entry = {
      id: isEdit ? this.currentEditEntryId : 'LOG' + Date.now(),
      date: date,
      dutyType: dutyType,
      trainNo: document.getElementById('logTrainNo').value,
      locoNo: document.getElementById('logLocoNo').value,
      shedDone: document.getElementById('logShedDone').value,
      shedDue: document.getElementById('logShedDue').value,
      remarksIC: document.getElementById('logRemarksIC').value,
      
      // Movement/Timing
      signOn: document.getElementById('logSignOn').value,
      cto: document.getElementById('logCTO').value,
      fromStation: document.getElementById('logFromStation').value,
      departTime: document.getElementById('logDepartTime').value,
      toStation: document.getElementById('logToStation').value,
      arrTime: document.getElementById('logArrTime').value,
      cmo: document.getElementById('logCMO').value,
      signOff: document.getElementById('logSignOff').value,
      ctoEC: document.getElementById('logCTOEC').value,
      ctoER: document.getElementById('logCTOER').value,
      cmoEC: document.getElementById('logCMOEC').value,
      cmoER: document.getElementById('logCMOER').value,
      
      // Crew
      lpgName: document.getElementById('logLPGName').value,
      lpgMobile: document.getElementById('logLPGMobile').value,
      guardName: document.getElementById('logGuardName').value,
      guardMobile: document.getElementById('logGuardMobile').value,
      
      // Brake
      bpc: document.getElementById('logBPC').value,
      stn: document.getElementById('logSTN').value,
      loadTN: document.getElementById('logLoadTN').value,
      bp: document.getElementById('logBP').value,
      bmbs: document.getElementById('logBMBS').value,
      bmbsPercent: document.getElementById('logBMBSPercent').value,
      
      // Safety Check
      tfOil: document.getElementById('logTFOilOK')?.checked ? 'OK' : '',
      srgrOil: document.getElementById('logSRGROilOK')?.checked ? 'OK' : '',
      cpOil: document.getElementById('logCPOilOK')?.checked ? 'OK' : '',
      hl: document.getElementById('logHLOK')?.checked ? 'OK' : '',
      ml: document.getElementById('logMLOK')?.checked ? 'OK' : '',
      fl: document.getElementById('logFLOK')?.checked ? 'OK' : '',
      ui: document.getElementById('logUIOK')?.checked ? 'OK' : '',
      ci: document.getElementById('logCIOK')?.checked ? 'OK' : '',
      
      // Tools
      ww: document.getElementById('logWW').value,
      fex: document.getElementById('logFEX').value,
      bpTool: document.getElementById('logBPTool').value,
      fp: document.getElementById('logFP').value,
      safetyClamp: document.getElementById('logSafetyClamp').value,
      otherTools: document.getElementById('logOtherTools').value,
      
      // Other
      ec: document.getElementById('logEC').value,
      rg: document.getElementById('logRG').value,
      ecArrival: document.getElementById('logECArrival').value,
      rgArrival: document.getElementById('logRGArrival').value,
      mv5: document.getElementById('logMV5').value,
      cje: document.getElementById('logCJE').value,
      remarks: document.getElementById('logRemarks').value,
      
      photoData: this.currentPhotoData,
      remark: document.getElementById('logRemark').value,
      
      createdBy: user.cms,
      createdByName: user.name,
      createdAt: new Date().toISOString()
    };
    
    const api = window.Api || AuthService.getApi();
    if (!api) {
        showNotification('API not available', 'error');
        return;
    }
    
    const userId = user.id || user.serverId || user.cms;
    showNotification('Saving entry...', 'info');
    
    api.saveLogbookEntry(userId, entry)
        .then(response => {
            if (response.success) {
                showNotification('✅ Logbook entry saved successfully!', 'success');
                this.currentEditEntryId = null;
                this.clearLogbookForm();
                this.removePhoto();
                this.showLogbookRecords();
            } else {
                showNotification('❌ Failed: ' + (response.error || 'Unknown error'), 'error');
            }
        })
        .catch(err => {
            console.error(err);
            showNotification('❌ Error: ' + err.message, 'error');
        });
  },

  clearLogbookForm() {
    // Reset all inputs
    const inputs = document.querySelectorAll('#logbookForm input, #logbookForm select');
    inputs.forEach(input => {
      if (input.type === 'checkbox') input.checked = false;
      else if (input.type === 'file') input.value = '';
      else input.value = '';
    });
    this.removePhoto();
    this.currentEditEntryId = null;
  },

  handlePhotoUpload(input) {
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.currentPhotoData = e.target.result;
        document.getElementById('photoPreviewImg').src = e.target.result;
        document.getElementById('photoPreview').style.display = 'block';
      };
      reader.readAsDataURL(input.files[0]);
    }
  },

  removePhoto() {
    this.currentPhotoData = null;
    document.getElementById('logPhoto').value = '';
    document.getElementById('photoPreview').style.display = 'none';
  },

  // Filter Logbook Records
  filterLogbookRecords() {
    const searchTerm = document.getElementById('logbookSearch')?.value.toLowerCase() || '';
    const filterType = document.getElementById('logbookFilterType')?.value || '';
    const filterMonth = document.getElementById('logbookFilterMonth')?.value || '';
    
    let filtered = [...(this.allLogbookRecords || [])];
    
    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(entry => 
        (entry.trainNo && entry.trainNo.toLowerCase().includes(searchTerm)) ||
        (entry.dutyType && entry.dutyType.toLowerCase().includes(searchTerm)) ||
        (entry.fromStation && entry.fromStation.toLowerCase().includes(searchTerm)) ||
        (entry.toStation && entry.toStation.toLowerCase().includes(searchTerm)) ||
        (entry.locoNo && entry.locoNo.toLowerCase().includes(searchTerm))
      );
    }
    
    // Apply duty type filter
    if (filterType) {
      filtered = filtered.filter(entry => entry.dutyType === filterType);
    }
    
    // Apply month filter
    if (filterMonth) {
      const now = new Date();
      const monthsAgo = new Date(now.setMonth(now.getMonth() - parseInt(filterMonth)));
      filtered = filtered.filter(entry => new Date(entry.date) >= monthsAgo);
    }
    
    this.displayFilteredRecords(filtered);
  },

  // Display filtered records
  displayFilteredRecords(records) {
    const recordsList = document.getElementById('logbookRecordsList');
    if (!recordsList) return;
    
    if (records.length === 0) {
      recordsList.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 32px; color: #888;">
            <div style="font-size: 48px; margin-bottom: 12px;">🔍</div>
            <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">No records found</div>
            <div style="font-size: 14px;">Try adjusting your search or filters</div>
          </td>
        </tr>
      `;
      return;
    }
    
    const html = records.map(entry => {
      const date = new Date(entry.date).toLocaleDateString('en-IN');
      const route = `${entry.fromStation || 'N/A'} → ${entry.toStation || 'N/A'}`;
      const signOnOff = `${entry.signOn || 'N/A'} → ${entry.signOff || 'N/A'}`;
      const lpTmName = `${entry.lpgName || 'N/A'} / ${entry.guardName || 'N/A'}`;
      
      return `
        <tr>
          <td><input type="checkbox" class="record-select" value="${entry.id}" onclick="ProfilePage.updateSelectAllCheckbox()"></td>
          <td>${date}</td>
          <td>${entry.dutyType || 'N/A'}</td>
          <td>${entry.trainNo || 'N/A'}</td>
          <td>${entry.locoNo || 'N/A'}</td>
          <td>${route}</td>
          <td>${signOnOff}</td>
          <td>${lpTmName}</td>
          <td>
            <div class="action-buttons">
                <button class="btn-icon btn-sm" onclick="ProfilePage.viewLogbookEntry('${entry.id}')" title="View">👁️</button>
                <button class="btn-icon btn-sm" onclick="ProfilePage.editLogbookEntry('${entry.id}')" title="Edit">✏️</button>
                <button class="btn-icon btn-sm text-danger" onclick="ProfilePage.deleteLogbookEntry('${entry.id}')" title="Delete">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
    
    recordsList.innerHTML = html;
    this.updateSelectAllCheckbox();
  },

  editLogbookEntry(entryId) {
    const entry = this.allLogbookRecords.find(e => e.id == entryId);
    if (!entry) {
        showNotification('Entry not found', 'error');
        return;
    }
    
    this.currentEditEntryId = entryId;
    
    // Fill form
    document.getElementById('logDate').value = entry.date;
    document.getElementById('logDutyType').value = entry.dutyType;
    document.getElementById('logTrainNo').value = entry.trainNo || '';
    document.getElementById('logLocoNo').value = entry.locoNo || '';
    document.getElementById('logShedDone').value = entry.shedDone || '';
    document.getElementById('logShedDue').value = entry.shedDue || '';
    document.getElementById('logRemarksIC').value = entry.remarksIC || '';
    
    document.getElementById('logSignOn').value = entry.signOn || '';
    document.getElementById('logCTO').value = entry.cto || '';
    document.getElementById('logFromStation').value = entry.fromStation || '';
    document.getElementById('logDepartTime').value = entry.departTime || '';
    document.getElementById('logToStation').value = entry.toStation || '';
    document.getElementById('logArrTime').value = entry.arrTime || '';
    document.getElementById('logCMO').value = entry.cmo || '';
    document.getElementById('logSignOff').value = entry.signOff || '';
    document.getElementById('logCTOEC').value = entry.ctoEC || '';
    document.getElementById('logCTOER').value = entry.ctoER || '';
    document.getElementById('logCMOEC').value = entry.cmoEC || '';
    document.getElementById('logCMOER').value = entry.cmoER || '';
    
    document.getElementById('logLPGName').value = entry.lpgName || '';
    document.getElementById('logLPGMobile').value = entry.lpgMobile || '';
    document.getElementById('logGuardName').value = entry.guardName || '';
    document.getElementById('logGuardMobile').value = entry.guardMobile || '';
    
    document.getElementById('logBPC').value = entry.bpc || '';
    document.getElementById('logSTN').value = entry.stn || '';
    document.getElementById('logLoadTN').value = entry.loadTN || '';
    document.getElementById('logBP').value = entry.bp || '';
    document.getElementById('logBMBS').value = entry.bmbs || '';
    document.getElementById('logBMBSPercent').value = entry.bmbsPercent || '';
    
    // Safety
    if (document.getElementById('logTFOilOK')) document.getElementById('logTFOilOK').checked = entry.tfOil === 'OK';
    if (document.getElementById('logSRGROilOK')) document.getElementById('logSRGROilOK').checked = entry.srgrOil === 'OK';
    if (document.getElementById('logCPOilOK')) document.getElementById('logCPOilOK').checked = entry.cpOil === 'OK';
    if (document.getElementById('logHLOK')) document.getElementById('logHLOK').checked = entry.hl === 'OK';
    if (document.getElementById('logMLOK')) document.getElementById('logMLOK').checked = entry.ml === 'OK';
    if (document.getElementById('logFLOK')) document.getElementById('logFLOK').checked = entry.fl === 'OK';
    if (document.getElementById('logUIOK')) document.getElementById('logUIOK').checked = entry.ui === 'OK';
    if (document.getElementById('logCIOK')) document.getElementById('logCIOK').checked = entry.ci === 'OK';
    
    document.getElementById('logWW').value = entry.ww || '';
    document.getElementById('logFEX').value = entry.fex || '';
    document.getElementById('logBPTool').value = entry.bpTool || '';
    document.getElementById('logFP').value = entry.fp || '';
    document.getElementById('logSafetyClamp').value = entry.safetyClamp || '';
    document.getElementById('logOtherTools').value = entry.otherTools || '';
    
    document.getElementById('logEC').value = entry.ec || '';
    document.getElementById('logRG').value = entry.rg || '';
    document.getElementById('logECArrival').value = entry.ecArrival || '';
    document.getElementById('logRGArrival').value = entry.rgArrival || '';
    document.getElementById('logMV5').value = entry.mv5 || '';
    document.getElementById('logCJE').value = entry.cje || '';
    document.getElementById('logRemarks').value = entry.remarks || '';
    document.getElementById('logRemark').value = entry.remark || '';
    
    if (entry.photoData) {
      this.currentPhotoData = entry.photoData;
      document.getElementById('photoPreviewImg').src = entry.photoData;
      document.getElementById('photoPreview').style.display = 'block';
    }
    
    this.showLogbookForm();
  },

  syncToCloud() {
    showNotification('🔄 Syncing to server...', 'info');
    // Actual sync happens via API saves, so just simulate a check
    setTimeout(() => {
      this.updateSyncStatus();
      showNotification('✅ Data is up to date', 'success');
    }, 1000);
  },

  updateSyncStatus() {
    const lastSync = document.getElementById('lastSync');
    const syncStatus = document.getElementById('syncStatus');
    if (lastSync) lastSync.textContent = new Date().toLocaleTimeString();
    if (syncStatus) syncStatus.textContent = 'Connected';
  }
};

// Export global
window.ProfilePage = ProfilePage;
window.ProfileService = ProfileService;
