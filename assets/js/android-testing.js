/* ==========================================================================
   XBird — Android Application Security Testing Module (Simulated Only)
   ========================================================================== */

window.XBirdAndroidTesting = (function () {
  const ANDROID_STAGES = [
    'File selected',
    'Package metadata extraction simulation',
    'Manifest analysis simulation',
    'Permission analysis simulation',
    'Static analysis simulation',
    'Dependency analysis simulation',
    'Certificate analysis simulation',
    'Native library analysis simulation',
    'Dynamic testing simulation',
    'MASVS/MASTG mapping',
    'Findings correlation',
    'Report generation'
  ];

  let selectedPkg = {
    fileName: 'xbirdpay-rc4-release.apk',
    format: 'APK',
    packageName: 'com.xbird.pay.demo',
    appName: 'XBirdPay Mobile (Demo)',
    version: '4.2.1 (build 4210)',
    sizeBytes: 18452480,
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (Simulated Preset)',
    profile: 'OWASP MASVS L2 + Dynamic Demo'
  };

  let activeTab = 'static';

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }

  async function computeBrowserSha256(file) {
    if (!window.crypto || !window.crypto.subtle || file.size > 100 * 1024 * 1024) {
      return 'SHA-256 skipped (file > 100 MB browser limit) — Simulated hash assigned';
    }
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch (_) {
      return 'Client-side digest unavailable — Simulated value used';
    }
  }

  async function handlePackageFile(file, root) {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'apk' && ext !== 'aab') {
      XBirdNav.showToast('Android Testing accepts .apk or .aab packages. Use File Testing for universal extensions.');
      return;
    }
    const baseName = file.name.replace(/\.(apk|aab)$/i, '').replace(/[^a-zA-Z0-9._-]/g, '_');
    selectedPkg = {
      fileName: file.name,
      format: ext.toUpperCase(),
      packageName: `com.demo.${baseName.toLowerCase().slice(0, 22)}`,
      appName: `${baseName} (Demo Metadata)`,
      version: '1.0.0-demo (100)',
      sizeBytes: file.size,
      sha256: 'Calculating via Web Crypto API...',
      profile: selectedPkg.profile
    };
    render(root);
    const hash = await computeBrowserSha256(file);
    selectedPkg.sha256 = hash;
    render(root);
  }

  function render(root) {
    const esc = XBirdStore.escapeHtml;
    const activeRun = XBirdSimEngine.getActiveRun();
    const showSim = activeRun && activeRun.moduleType === 'Android';

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Android Application Security Testing</h1>
          <p class="page-subtitle">Simulated static manifest/bytecode inspection, 27 MASVS/MASTG checks, and simulated dynamic instrumentation.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn" id="androidLoadPresetAab"><i data-lucide="package"></i> Load Sample AAB</button>
          <button type="button" class="xb-btn xb-btn-primary" id="androidStartBtn"><i data-lucide="play"></i> Start Analysis (Simulated)</button>
        </div>
      </div>

      <div class="xb-alert alert-warn">
        <i data-lucide="alert-triangle"></i>
        <div><strong>SIMULATED DEMONSTRATION:</strong> APK/AAB files are never installed, decompiled via server tools, or executed on any device or emulator. Dynamic analysis and Frida checks are strictly simulated.</div>
      </div>

      <div id="androidSimContainer"></div>

      <div class="row g-3 mb-4">
        <div class="col-lg-5">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <h6 class="xb-card-title"><i data-lucide="upload-cloud"></i> Package Intake (.APK / .AAB)</h6>
              <span class="xb-badge badge-simulated">${esc(selectedPkg.format)}</span>
            </div>

            <div class="xb-dropzone mb-3" id="androidDropzone">
              <i data-lucide="smartphone" style="width:30px;height:30px;color:var(--accent-primary);"></i>
              <div class="fw-semibold mt-2">Drag &amp; drop APK or AAB package here</div>
              <div class="small text-muted-custom mb-3">Local browser metadata &amp; Web Crypto SHA-256 inspection only</div>
              <input type="file" id="androidFileInput" accept=".apk,.aab" class="d-none" />
              <button type="button" class="xb-btn xb-btn-sm xb-btn-primary" id="androidBrowseBtn">Select Local APK / AAB</button>
            </div>

            <div class="mb-3">
              <label class="xb-label" for="androidProfileSelect">Assessment Profile</label>
              <select class="xb-select" id="androidProfileSelect">
                <option value="OWASP MASVS L2 + Dynamic Demo" ${selectedPkg.profile.includes('L2') ? 'selected' : ''}>OWASP MASVS L2 + Dynamic Demo</option>
                <option value="OWASP MASVS L1 Standard" ${selectedPkg.profile.includes('L1') ? 'selected' : ''}>OWASP MASVS L1 Standard</option>
                <option value="Manifest &amp; Certificate Quick Check" ${selectedPkg.profile.includes('Quick') ? 'selected' : ''}>Manifest &amp; Certificate Quick Check</option>
              </select>
            </div>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <h6 class="xb-card-title"><i data-lucide="cpu"></i> Extracted Package Metadata (Demonstration)</h6>
              <span class="xb-badge badge-info">Static Intake</span>
            </div>
            <div class="row g-3">
              <div class="col-sm-6">
                <div class="small text-muted-custom">Selected File</div>
                <div class="mono fw-semibold">${esc(selectedPkg.fileName)}</div>
              </div>
              <div class="col-sm-6">
                <div class="small text-muted-custom">Package Name</div>
                <div class="mono fw-semibold text-info">${esc(selectedPkg.packageName)}</div>
              </div>
              <div class="col-sm-6">
                <div class="small text-muted-custom">Application Name</div>
                <div class="fw-semibold">${esc(selectedPkg.appName)}</div>
              </div>
              <div class="col-sm-3">
                <div class="small text-muted-custom">Version</div>
                <div class="mono small">${esc(selectedPkg.version)}</div>
              </div>
              <div class="col-sm-3">
                <div class="small text-muted-custom">File Size</div>
                <div class="mono small">${formatBytes(selectedPkg.sizeBytes)}</div>
              </div>
              <div class="col-12">
                <div class="small text-muted-custom">SHA-256 Digest (Web Crypto / Demonstration Value)</div>
                <div class="xb-code-block py-2 mt-1">${esc(selectedPkg.sha256)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Analysis Tabs -->
      <div class="xb-card">
        <div class="xb-tabs">
          <button type="button" class="xb-tab ${activeTab === 'static' ? 'active' : ''}" data-atab="static">
            <i data-lucide="file-code-2" style="width:15px;height:15px;"></i> Static Analysis (27 Categories)
          </button>
          <button type="button" class="xb-tab ${activeTab === 'dynamic' ? 'active' : ''}" data-atab="dynamic">
            <i data-lucide="terminal" style="width:15px;height:15px;"></i> Dynamic Analysis Demonstration (11 Checks)
          </button>
        </div>

        ${activeTab === 'static' ? `
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Static Analysis Category</th>
                  <th>MASVS</th>
                  <th>MASTG</th>
                  <th>Simulated Outcome</th>
                  <th>Demonstration Observation</th>
                </tr>
              </thead>
              <tbody>
                ${XBIRD_DEMO.ANDROID_STATIC_CHECKS.map((chk) => `
                  <tr>
                    <td class="mono text-muted-custom">${chk.id}</td>
                    <td class="fw-semibold">${esc(chk.name)}</td>
                    <td><span class="xb-badge badge-info mono">${esc(chk.masvs)}</span></td>
                    <td class="mono small text-secondary-custom">${esc(chk.mastg)}</td>
                    <td>${XBirdStore.statusBadge(chk.status === 'Finding' ? 'Open' : chk.status === 'Warning' ? 'In Review' : 'Completed')} <span class="small ms-1">${esc(chk.status)}</span></td>
                    <td class="small text-secondary-custom">${esc(chk.detail)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="xb-alert">
            <i data-lucide="cpu"></i>
            <div><strong>Simulated Dynamic Runtime Environment:</strong> All runtime hooks, network captures, and Frida instrumentation demonstrations below are modeled locally without an Android emulator.</div>
          </div>
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>Dynamic Check</th>
                  <th>Domain</th>
                  <th>Simulated Behavior</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                ${XBIRD_DEMO.ANDROID_DYNAMIC_CHECKS.map((d) => `
                  <tr>
                    <td class="fw-semibold">${esc(d.name)}</td>
                    <td><span class="xb-badge badge-simulated">${esc(d.category)}</span></td>
                    <td class="mono small">${esc(d.result)}</td>
                    <td>${XBirdStore.statusBadge(d.status === 'Finding' ? 'Open' : d.status === 'Warning' ? 'In Review' : 'Completed')}</td>
                    <td class="small text-secondary-custom">${esc(d.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;

    const simContainer = root.querySelector('#androidSimContainer');
    if (showSim) XBirdSimEngine.renderSimulationPanel(activeRun, simContainer);

    const fileInput = root.querySelector('#androidFileInput');
    const dropzone = root.querySelector('#androidDropzone');

    root.querySelector('#androidBrowseBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });
    dropzone?.addEventListener('click', () => fileInput.click());
    fileInput?.addEventListener('change', (e) => handlePackageFile(e.target.files[0], root));

    dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); });
    dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      if (e.dataTransfer.files[0]) handlePackageFile(e.dataTransfer.files[0], root);
    });

    root.querySelector('#androidProfileSelect')?.addEventListener('change', (e) => {
      selectedPkg.profile = e.target.value;
    });

    root.querySelector('#androidLoadPresetAab')?.addEventListener('click', () => {
      selectedPkg = {
        fileName: 'xbird-retail-bundle.aab',
        format: 'AAB',
        packageName: 'com.xbird.retail.appbundle',
        appName: 'XBird Retail Suite (Sample AAB)',
        version: '3.9.0 (3902)',
        sizeBytes: 24117248,
        sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08 (Simulated AAB Preset)',
        profile: selectedPkg.profile
      };
      render(root);
      XBirdNav.showToast('Loaded sample Android App Bundle (.aab) metadata.');
    });

    root.querySelectorAll('[data-atab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.atab;
        render(root);
      });
    });

    root.querySelector('#androidStartBtn')?.addEventListener('click', () => {
      const state = XBirdStore.getState();
      const nextNum = 1041 + state.assessments.length;
      const assessmentId = `ASM-2026-${nextNum}`;
      const now = XBirdStore.nowStamp();
      const baseFnd = state.findings.length + 1;

      const plannedFindings = [
        {
          revealAtStage: 2,
          finding: {
            id: `FND-${String(baseFnd).padStart(3, '0')}`,
            title: `Exported Activity & Cleartext Flag in ${selectedPkg.fileName} (Simulated)`,
            description: `Simulated manifest analysis for ${selectedPkg.packageName} identified exported activity and cleartext traffic allowance.`,
            severity: 'High',
            cwe: 'CWE-926',
            cve: 'N/A',
            target: selectedPkg.fileName,
            assessmentId,
            category: 'Android',
            evidence: 'Simulated AndroidManifest.xml: usesCleartextTraffic="true", exported="true".',
            impact: 'Allows local intent hijacking and unencrypted network interception.',
            remediation: 'Restrict exported components and enforce HTTPS via Network Security Config.',
            status: 'Open',
            firstDiscovered: now,
            lastUpdated: now
          }
        },
        {
          revealAtStage: 8,
          finding: {
            id: `FND-${String(baseFnd + 1).padStart(3, '0')}`,
            title: `Missing SSL Pinning Under Simulated Frida Dynamic Test (${selectedPkg.format})`,
            description: `Simulated dynamic instrumentation demonstrated certificate pinning bypass on ${selectedPkg.packageName}.`,
            severity: 'Medium',
            cwe: 'CWE-295',
            cve: 'N/A',
            target: selectedPkg.fileName,
            assessmentId,
            category: 'Android',
            evidence: 'Simulated Frida unpinning script intercepted TLS handshake in model.',
            impact: 'Increases risk of MITM inspection on compromised or proxy-configured devices.',
            remediation: 'Implement Network Security Config pin-set with backup pins and Play Integrity checks.',
            status: 'Open',
            firstDiscovered: now,
            lastUpdated: now
          }
        }
      ];

      const detBase = state.detections.length + 901;
      const plannedDetections = [
        {
          id: `DET-${detBase}`,
          timestamp: now,
          assessmentId,
          source: 'Mobile Telemetry Collector',
          ruleId: 'RULE-MOB-007',
          ruleName: 'Cleartext HTTP Endpoint Beacon Alert',
          ruleType: 'Correlation',
          attackCheck: 'Cleartext traffic behavior (Android Dynamic)',
          attackResult: 'HTTP Beacon Simulated',
          detectionStatus: 'DETECTED',
          latencyMs: 540,
          severity: 'High',
          evidence: { package: selectedPkg.packageName, detection_status: 'DETECTED', simulated: true }
        },
        {
          id: `DET-${detBase + 1}`,
          timestamp: now,
          assessmentId,
          source: 'RASP / Runtime Shield',
          ruleId: 'RULE-MOB-014',
          ruleName: 'Frida Instrumentation Attachment Telemetry',
          ruleType: 'Rule-based',
          attackCheck: 'Frida instrumentation demonstration',
          attackResult: 'Bypass Simulated',
          detectionStatus: 'MISSED',
          latencyMs: null,
          severity: 'Medium',
          evidence: { package: selectedPkg.packageName, detection_status: 'MISSED', simulated: true }
        }
      ];

      XBirdSimEngine.start({
        assessmentId,
        moduleType: 'Android',
        route: 'android-testing',
        target: selectedPkg.fileName,
        name: `${selectedPkg.appName} (${selectedPkg.format})`,
        profile: selectedPkg.profile,
        stages: ANDROID_STAGES,
        totalChecks: 38,
        stageDurationMs: 500,
        plannedFindings,
        plannedDetections,
        onUpdate: (run) => {
          const el = document.getElementById('androidSimContainer');
          if (el) XBirdSimEngine.renderSimulationPanel(run, el);
        },
        onComplete: () => {
          XBirdNav.showToast(`Simulated Android analysis ${assessmentId} completed.`);
          if (XBirdNav.getCurrentRoute() === 'android-testing') {
            render(document.getElementById('xbViewRoot'));
          }
        }
      });
    });
  }

  return { render };
})();
