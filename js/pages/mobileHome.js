// Mobile Home (included in dashboard.js)
const MobileHomePage = {
  render(container) {
    const structure = ContentManagementService.getContentStructure();
    const mainTabs = structure.mainTabs || [];

    // Static tabs configuration matching the user's image
    const staticTabs = [
      { name: 'GM Message', icon: '🧑‍💼', target: 'gmMessage' },
      { name: 'PCEE Message', icon: '🧑🏻‍💼', target: 'pceeMessage' },
      { name: 'NWR Notices', icon: '📑', target: 'nwrnotices' },
      { name: 'Divisions', icon: '🗂️', target: 'divisions' },
      { name: 'Electric Loco', icon: '🚆', target: 'electricLoco' },
      { name: 'Diesel Loco', icon: '🚂', target: 'dieselLoco' },
      { name: 'Vande Bharat', icon: '🚅', target: 'vandeBharat' },
      { name: 'SPAD Prevention', icon: '⛔', target: 'spad' },
      { name: 'Rule Books', icon: '📚', target: 'ruleBooks' },
      { name: 'Traffic', icon: '🚦', target: 'traffic' },
      { name: 'C & W', icon: '🔧', target: 'cw' },
      { name: 'OHE', icon: '⚡', target: 'ohe' },
      { name: 'P-Way', icon: '🛤️', target: 'pway' },
      { name: 'About NWR Chalak Mitra', icon: '📄', target: 'aboutNwrChalakMitra' }
    ];

    // Filter dynamic tabs (excluding those already in static list)
    // We normalize names to check for duplicates
    const staticTargets = staticTabs.map(t => t.target.toLowerCase());
    const staticNames = staticTabs.map(t => t.name.toLowerCase().replace(/\s+/g, ''));
    
    // Add "About us" / "About NWR..." if it exists as a dynamic tab? 
    // The user image doesn't show it explicitly but the sidebar request does.
    // We'll append any custom tabs found in structure.mainTabs
    
    const dynamicTabs = mainTabs.filter(t => {
        const tNorm = t.name.toLowerCase().replace(/\s+/g, '');
        // Check if it matches any static tab name or target
        // Map common variations
        if (tNorm === 'electriclocomotives') return false;
        if (tNorm === 'diesellocomotives') return false;
        if (tNorm === 'vandebharatexpress') return false;
        if (tNorm === 'trafficdepartment') return false;
        if (tNorm.includes('overhead')) return false; // OHE
        if (tNorm.includes('carriage')) return false; // C&W
        if (tNorm.includes('permanent')) return false; // P-Way
        
        return !staticNames.includes(tNorm);
    }).map(t => ({
        name: t.name,
        icon: t.icon || '📁',
        target: t.name.toLowerCase().replace(/\s+/g, ''), // View ID
        isDynamic: true,
        color: t.color
    }));

    const allTabs = [...staticTabs, ...dynamicTabs];

    // Generate HTML
    // Header with Chalak Mitra logo
    let html = `
      <div style="background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%); padding: 20px; border-radius: 12px; text-align: center; color: white; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(25, 118, 210, 0.3);">
        <div style="width: 60px; height: 60px; margin: 0 auto 10px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
          <img src="./assets/images/chalak-mitra-logo.png" alt="Logo" style="width: 40px; height: 40px; object-fit: contain;" onerror="this.style.display='none'; this.parentElement.innerHTML='<div style=font-size:30px>🤖</div>'">
        </div>
        <h2 style="margin: 0; font-size: 20px; font-weight: 700;">Chalak Mitra</h2>
        <p style="margin: 5px 0 0; font-size: 12px; opacity: 0.9;">Your AI Troubleshooting Assistant</p>
      </div>
      
      <div class="mobile-grid">
    `;

    // Render Tiles
    allTabs.forEach(tab => {
        let style = '';
        if (tab.isDynamic && tab.color) {
            style = `style="border-left: 3px solid ${tab.color};"`;
        }
        
        html += `
          <div class="tile" data-target="${tab.target}" ${style}>
            <div style="font-size: 32px; margin-bottom: 8px;">${tab.icon}</div>
            <div style="font-size: 12px; font-weight: 600; text-align: center; line-height: 1.3;">${tab.name}</div>
          </div>
        `;
    });

    html += `</div>`;
    
    // Bottom spacer for navigation bar
    html += `<div style="height: 80px;"></div>`;

    container.innerHTML = `
      <div class="page active">
        ${html}
      </div>
    `;
  }
};
