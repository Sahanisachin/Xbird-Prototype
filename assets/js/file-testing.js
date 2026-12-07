/* ==========================================================================
   XBird — Universal File Security Testing Module (Browser-Safe & Simulated)
   ========================================================================== */

window.XBirdFileTesting = (function () {
  const FILE_STAGES = [
    'Initializing file assessment',
    'Reading file metadata',
    'Identifying file format',
    'Calculating demonstration hash',
    'Checking file policy',
    'Simulating content inspection',
    'Simulating signature analysis',
    'Simulating security indicators',
    'Evaluating suspicious patterns',
    'Correlating findings',
    'Preparing report',
    'Assessment completed'
  ];

  let queuedFiles = [
    {
      id: 'qf-preset-1',
      name: 'vendor_invoice_q4.xlsm',
      ext: 'xlsm',
      mime: 'application/vnd.ms-excel.sheet.macroEnabled.12',
      size: 482304,
      lastModified: '2026-12-06 14:22',
      category: 'Documents',
      magicHex: '50 4B 03 04 (PK Zip / OOXML)',
      sha256: '4a7d1ed414474e4033ac29ccb8653d9b4a7d1ed414474e4033ac29ccb8653d9b (Preset)',
      status: 'Ready (Simulated)',
      deepNotice: 'Metadata available — deep content inspection simulated in prototype.'
    },
    {
      id: 'qf-preset-2',
      name: 'brand-hero-badge.svg',
      ext: 'svg',
      mime: 'image/svg+xml',
      size: 18432,
      lastModified: '2026-12-07 09:15',
      category: 'Images',
      magicHex: '3C 73 76 67 (<svg XML header)',
      sha256: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92 (Preset)',
      status: 'Ready (Simulated)',
      deepNotice: 'Metadata available — deep content inspection simulated in prototype.'
    }
  ];

  function detectCategory(ext) {
    const clean = (ext || '').toLowerCase();
    for (const [cat, exts] of Object.entries(XBIRD_DEMO.FILE_CATEGORIES)) {
      if (exts.includes(clean)) return cat;
    }
    return 'Other / Binary';
  }

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  }

  function identifyMagicHex(bytes) {
    const hex = Array.from(bytes.slice(0, 8))
      .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');
    if (hex.startsWith('25 50 44 46')) return `${hex} (PDF Signature)`;
    if (hex.startsWith('50 4B 03 04')) return `${hex} (ZIP / OOXML / APK)`;
    if (hex.startsWith('89 50 4E 47')) return `${hex} (PNG Image)`;
    if (hex.startsWith('FF D8 FF')) return `${hex} (JPEG Image)`;
    if (hex.startsWith('4D 5A')) return `${hex} (MZ Executable Header)`;
    if (hex.startsWith('7F 45 4C 46')) return `${hex} (ELF Binary)`;
    return `${hex || 'Empty'} (Raw Header Sample)`;
  }

  async function inspectLocalFile(file) {
    const parts = file.name.split('.');
    const ext = parts.length > 1 ? parts.pop().toLowerCase() : '(none)';
    const category = detectCategory(ext);
    let magicHex = 'Unavailable';
    let sha256 = 'Skipped (> 50 MB memory cap) — Simulated hash assigned';

    try {
      const headerSlice = await file.slice(0, 16).arrayBuffer();
      magicHex = identifyMagicHex(new Uint8Array(headerSlice));
    } catch (_) {}

    if (file.size <= 50 * 1024 * 1024 && window.crypto && window.crypto.subtle) {
      try {
        const buf = await file.arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', buf);
        sha256 = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      } catch (_) {
        sha256 = 'Web Crypto digest unavailable — Simulated value';
      }
    }

    return {
      id: `qf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      ext,
      mime: file.type || 'application/octet-stream (inferred)',
      size: file.size,
      lastModified: new Date(file.lastModified).toISOString().slice(0, 16).replace('T', ' '),
      category,
      magicHex,
      sha256,
      status: 'Inspected (Metadata Only)',
      deepNotice: 'Metadata available — deep content inspection simulated in prototype.'
    };
  }

  async function handleFileList(fileList, root) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    for (const f of files) {
      const entry = await inspectLocalFile(f);
      queuedFiles.push(entry);
    }
    XBirdNav.showToast(`Added ${files.length} file(s) for browser-safe metadata intake.`);
    render(root);
  }

  function render(root) {
    const esc = XBirdStore.escapeHtml;
    const activeRun = XBirdSimEngine.getActiveRun();
    const showSim = activeRun && activeRun.moduleType === 'File';

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Universal File Security Testing</h1>
          <p class="page-subtitle">Unrestricted extension intake with browser-safe metadata, Web Crypto SHA-256 hashing, and 28 simulated inspection checks.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn" id="fileAddSamplesBtn"><i data-lucide="sparkles"></i> Load Multi-Format Samples</button>
          <button type="button" class="xb-btn xb-btn-primary" id="fileStartAssessmentBtn" ${queuedFiles.length === 0 ? 'disabled' : ''}>
            <i data-lucide="play"></i> Start File Assessment (Simulated)
          </button>
        </div>
      </div>

      <div class="xb-alert alert-danger">
        <i data-lucide="shield-alert"></i>
        <div>
          <strong>SIMULATED / DEMONSTRATION ONLY — SAFE FILE HANDLING:</strong>
          Selected files are <strong>never</strong> executed, extracted, or uploaded to any external server. Browser inspection reads only safe metadata &amp; optional Web Crypto SHA-256. Results do <strong>not</strong> certify any file as malware-free.
        </div>
      </div>

      <div id="fileSimContainer"></div>

      <!-- Intake Dropzone + Supported Categories -->
      <div class="row g-3 mb-4">
        <div class="col-lg-5">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <h6 class="xb-card-title"><i data-lucide="folder-up"></i> Universal File Intake</h6>
              <span class="xb-badge badge-info">Any Extension Accepted</span>
            </div>
            <div class="xb-dropzone mb-3" id="fileDropzone">
              <i data-lucide="file-plus-2" style="width:32px;height:32px;color:var(--accent-primary);"></i>
              <div class="fw-semibold mt-2">Drag &amp; drop any file(s) here</div>
              <div class="small text-muted-custom mb-3">Supports multiple files • No extension restriction • Client-side only</div>
              <input type="file" id="universalFileInput" multiple class="d-none" />
              <button type="button" class="xb-btn xb-btn-primary xb-btn-sm" id="fileBrowseBtn">Browse Files</button>
            </div>
            <div class="small text-secondary-custom">
              <strong>Supported Demonstration Categories:</strong>
              <div class="d-flex flex-wrap gap-1 mt-2">
                ${Object.keys(XBIRD_DEMO.FILE_CATEGORIES).map((c) => `<span class="xb-badge badge-simulated">${esc(c)}</span>`).join('')}
                <span class="xb-badge badge-info">Unknown / Raw Binary</span>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <h6 class="xb-card-title"><i data-lucide="files"></i> Selected File Queue (${queuedFiles.length})</h6>
              ${queuedFiles.length > 0 ? `<button type="button" class="xb-btn xb-btn-sm xb-btn-danger" id="fileClearAllBtn">Clear Queue</button>` : ''}
            </div>
            ${queuedFiles.length === 0 ? `
              <div class="xb-empty-state py-4">No files queued. Browse or drop files on the left, or load multi-format samples.</div>
            ` : `
              <div class="xb-table-wrap">
                <table class="xb-table">
                  <thead>
                    <tr>
                      <th>File Name</th>
                      <th>Ext / MIME</th>
                      <th>Category</th>
                      <th>Size</th>
                      <th>Modified</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${queuedFiles.map((f) => `
                      <tr>
                        <td>
                          <div class="mono fw-semibold small">${esc(f.name)}</div>
                          <div class="text-muted-custom mono" style="font-size:11px;">Sig: ${esc(f.magicHex)}</div>
                          <div class="text-info" style="font-size:11px;">${esc(f.deepNotice)}</div>
                        </td>
                        <td>
                          <span class="xb-badge badge-info mono">.${esc(f.ext)}</span>
                          <div class="small text-muted-custom text-truncate" style="max-width:140px;" title="${esc(f.mime)}">${esc(f.mime)}</div>
                        </td>
                        <td><span class="xb-badge badge-simulated">${esc(f.category)}</span></td>
                        <td class="mono small">${formatSize(f.size)}</td>
                        <td class="small text-muted-custom">${esc(f.lastModified)}</td>
                        <td><span class="xb-badge badge-completed">${esc(f.status)}</span></td>
                        <td>
                          <div class="d-flex gap-1">
                            <button type="button" class="xb-btn xb-btn-sm file-view-hash" data-fid="${esc(f.id)}" title="View SHA-256 &amp; Metadata">Hash</button>
                            <button type="button" class="xb-btn xb-btn-sm xb-btn-danger file-remove-btn" data-fid="${esc(f.id)}">Remove</button>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>
      </div>

      <!-- 28 Universal File Assessment Checks -->
      <div class="xb-card">
        <div class="xb-card-header">
          <div>
            <h6 class="xb-card-title"><i data-lucide="list-checks"></i> Universal File Assessment Checks (28 Checks)</h6>
            <div class="xb-card-subtitle">All deep inspection indicators marked SIMULATED / DEMONSTRATION ONLY</div>
          </div>
          <span class="xb-badge badge-simulated">SIMULATED / DEMONSTRATION ONLY</span>
        </div>
        <div class="row g-2">
          ${XBIRD_DEMO.FILE_CHECKS_CATALOG.map((chk, idx) => `
            <div class="col-md-6 col-xl-4">
              <div class="p-2 rounded border border-secondary border-opacity-25 d-flex align-items-center justify-content-between gap-2 small">
                <span><strong class="mono text-info me-1">${idx + 1}.</strong> ${esc(chk)}</span>
                <span class="xb-badge badge-info" style="font-size:10px;">Simulated</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const simContainer = root.querySelector('#fileSimContainer');
    if (showSim) XBirdSimEngine.renderSimulationPanel(activeRun, simContainer);

    const input = root.querySelector('#universalFileInput');
    const dropzone = root.querySelector('#fileDropzone');

    root.querySelector('#fileBrowseBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      input.click();
    });
    dropzone?.addEventListener('click', () => input.click());
    input?.addEventListener('change', (e) => handleFileList(e.target.files, root));

    dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); });
    dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      handleFileList(e.dataTransfer.files, root);
    });

    root.querySelector('#fileClearAllBtn')?.addEventListener('click', () => {
      queuedFiles = [];
      render(root);
    });

    root.querySelectorAll('.file-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        queuedFiles = queuedFiles.filter((f) => f.id !== btn.dataset.fid);
        render(root);
      });
    });

    root.querySelectorAll('.file-view-hash').forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = queuedFiles.find((item) => item.id === btn.dataset.fid);
        if (!f) return;
        XBirdNav.openModal({
          title: `File Metadata — ${f.name}`,
          bodyHtml: `
            <div class="xb-alert"><i data-lucide="info"></i><div>${esc(f.deepNotice)} <strong>SIMULATED / DEMONSTRATION ONLY.</strong></div></div>
            <div class="mb-2"><strong>Category:</strong> ${esc(f.category)} (.${esc(f.ext)})</div>
            <div class="mb-2"><strong>MIME Type:</strong> <span class="mono">${esc(f.mime)}</span></div>
            <div class="mb-2"><strong>Magic Header:</strong> <span class="mono">${esc(f.magicHex)}</span></div>
            <div class="mb-2"><strong>Client-Side SHA-256:</strong><div class="xb-code-block mt-1">${esc(f.sha256)}</div></div>
          `
        });
      });
    });

    root.querySelector('#fileAddSamplesBtn')?.addEventListener('click', () => {
      queuedFiles.push(
        {
          id: `qf-samp-${Date.now()}-1`,
          name: 'installer_patch.exe',
          ext: 'exe',
          mime: 'application/vnd.microsoft.portable-executable',
          size: 1245184,
          lastModified: '2026-12-07 10:12',
          category: 'Executables',
          magicHex: '4D 5A 90 00 (MZ Executable Header)',
          sha256: 'e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683 (Preset)',
          status: 'Ready (Simulated)',
          deepNotice: 'Metadata available — deep content inspection simulated in prototype.'
        },
        {
          id: `qf-samp-${Date.now()}-2`,
          name: '.env.production.bak',
          ext: 'bak',
          mime: 'application/octet-stream',
          size: 4096,
          lastModified: '2026-12-07 11:05',
          category: 'Other / Binary',
          magicHex: '41 57 53 5F (Text Config Header)',
          sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b (Preset)',
          status: 'Ready (Simulated)',
          deepNotice: 'Metadata available — deep content inspection simulated in prototype.'
        }
      );
      render(root);
      XBirdNav.showToast('Added sample executable & unknown binary/backup artifacts.');
    });

    root.querySelector('#fileStartAssessmentBtn')?.addEventListener('click', () => {
      if (queuedFiles.length === 0) return;
      const state = XBirdStore.getState();
      const nextNum = 1041 + state.assessments.length;
      const assessmentId = `ASM-2026-${nextNum}`;
      const now = XBirdStore.nowStamp();
      const targetSummary = queuedFiles.length === 1 ? queuedFiles[0].name : `${queuedFiles[0].name} (+${queuedFiles.length - 1} more)`;
      const baseFnd = state.findings.length + 1;

      const plannedFindings = [
        {
          revealAtStage: 6,
          finding: {
            id: `FND-${String(baseFnd).padStart(3, '0')}`,
            title: `Active Content / Policy Risk Indicator in ${queuedFiles[0].name} (Simulated)`,
            description: `Simulated file security validation flagged active content or suspicious format pattern in ${queuedFiles[0].category} artifact.`,
            severity: queuedFiles[0].category === 'Executables' ? 'Critical' : 'Medium',
            cwe: 'CWE-434',
            cve: 'N/A',
            target: queuedFiles[0].name,
            assessmentId,
            category: 'File',
            evidence: `SIMULATED / DEMONSTRATION ONLY — Magic signature ${queuedFiles[0].magicHex}; YARA demo rule matched.`,
            impact: 'Potentially dangerous active content or unverified binary if delivered to endpoints without sanitization.',
            remediation: 'Apply strict extension allowlisting, magic-byte validation, and CDR sanitization.',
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
          source: 'Ingress CDR / AV Sensor',
          ruleId: 'RULE-FILE-009',
          ruleName: 'Universal File Policy & YARA Indicator',
          ruleType: 'Rule-based',
          attackCheck: `File security assessment (${targetSummary})`,
          attackResult: 'Simulated Risk Flagged',
          detectionStatus: 'DETECTED',
          latencyMs: 390,
          severity: plannedFindings[0].finding.severity,
          evidence: { files: queuedFiles.map((f) => f.name), detection_status: 'DETECTED', simulated: true }
        }
      ];

      XBirdSimEngine.start({
        assessmentId,
        moduleType: 'File',
        route: 'file-testing',
        target: targetSummary,
        name: `Universal File Validation (${queuedFiles.length} file${queuedFiles.length > 1 ? 's' : ''})`,
        profile: 'Universal 28-Check Policy (Simulated)',
        stages: FILE_STAGES,
        totalChecks: 28 * queuedFiles.length,
        stageDurationMs: 460,
        plannedFindings,
        plannedDetections,
        onUpdate: (run) => {
          const el = document.getElementById('fileSimContainer');
          if (el) XBirdSimEngine.renderSimulationPanel(run, el);
        },
        onComplete: () => {
          XBirdNav.showToast(`Simulated File Assessment ${assessmentId} completed.`);
          if (XBirdNav.getCurrentRoute() === 'file-testing') {
            render(document.getElementById('xbViewRoot'));
          }
        }
      });
    });
  }

  return { render };
})();
