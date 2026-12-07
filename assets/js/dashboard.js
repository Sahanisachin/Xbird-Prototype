/* ==========================================================================
   XBird — Overview Dashboard Module & Interactive Charts
   ========================================================================== */

window.XBirdDashboard = (function () {
  let chartInstances = [];

  function destroyCharts() {
    chartInstances.forEach((c) => {
      try { c.destroy(); } catch (_) {}
    });
    chartInstances = [];
  }

  function render(root) {
    destroyCharts();
    const state = XBirdStore.getState();
    const m = XBirdStore.getMetrics();
    const esc = XBirdStore.escapeHtml;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Security Validation Overview</h1>
          <p class="page-subtitle">Unified posture across Web, Android, Universal File Testing, and Detection telemetry (Simulated Prototype).</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn" data-quick-nav="web-testing"><i data-lucide="globe"></i> New Web Scan</button>
          <button type="button" class="xb-btn" data-quick-nav="android-testing"><i data-lucide="smartphone"></i> Analyze APK/AAB</button>
          <button type="button" class="xb-btn xb-btn-primary" data-quick-nav="file-testing"><i data-lucide="file-check"></i> Test Files</button>
        </div>
      </div>

      <!-- Primary KPI Strip -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Assessments <i data-lucide="layers" style="width:15px;height:15px;"></i></div>
          <div class="kpi-value">${m.totalAssessments}</div>
          <div class="kpi-meta">${m.activeAssessments} Active • ${m.completedAssessments} Completed</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Total Findings <i data-lucide="shield-alert" style="width:15px;height:15px;"></i></div>
          <div class="kpi-value">${m.totalFindings}</div>
          <div class="kpi-meta">Simulated vulnerabilities correlated</div>
        </div>
        <div class="kpi-card kpi-critical">
          <div class="kpi-label">Critical / High <i data-lucide="alert-octagon" style="width:15px;height:15px;"></i></div>
          <div class="kpi-value">${m.sevCounts.Critical} <span class="fs-6 text-secondary-custom">/ ${m.sevCounts.High}</span></div>
          <div class="kpi-meta">Med: ${m.sevCounts.Medium} • Low: ${m.sevCounts.Low}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Engine Coverage <i data-lucide="activity" style="width:15px;height:15px;"></i></div>
          <div class="kpi-value">${m.typeCounts.Web}<span class="fs-6 text-muted-custom">W</span> ${m.typeCounts.Android}<span class="fs-6 text-muted-custom">A</span> ${m.typeCounts.File}<span class="fs-6 text-muted-custom">F</span></div>
          <div class="kpi-meta">Web • Android • File assessments</div>
        </div>
        <div class="kpi-card kpi-success">
          <div class="kpi-label">Detection Rate <i data-lucide="radar" style="width:15px;height:15px;"></i></div>
          <div class="kpi-value">${m.detectionRate}%</div>
          <div class="kpi-meta">${m.detectedCount} Detected • <span class="text-danger fw-semibold">${m.missedCount} Missed</span></div>
        </div>
      </div>

      <!-- Row 1 Charts -->
      <div class="row g-3 mb-3">
        <div class="col-lg-4">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <div>
                <h6 class="xb-card-title">Vulnerability Severity Distribution</h6>
                <div class="xb-card-subtitle">Active simulated findings by severity</div>
              </div>
            </div>
            <div class="chart-box"><canvas id="chartSeverity"></canvas></div>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <div>
                <h6 class="xb-card-title">Assessment Activity Timeline</h6>
                <div class="xb-card-subtitle">Simulated assessment runs &amp; findings over time</div>
              </div>
            </div>
            <div class="chart-box"><canvas id="chartTimeline"></canvas></div>
          </div>
        </div>
      </div>

      <!-- Row 2 Charts & Recent Findings -->
      <div class="row g-3 mb-3">
        <div class="col-lg-4">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <div>
                <h6 class="xb-card-title">Web vs Android vs File</h6>
                <div class="xb-card-subtitle">Assessments by validation engine</div>
              </div>
            </div>
            <div class="chart-box"><canvas id="chartDistribution"></canvas></div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="xb-card h-100">
            <div class="xb-card-header">
              <div>
                <h6 class="xb-card-title">Detection Performance</h6>
                <div class="xb-card-subtitle">Telemetry outcomes across rules</div>
              </div>
            </div>
            <div class="chart-box"><canvas id="chartDetection"></canvas></div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="xb-card h-100 d-flex flex-column">
            <div class="xb-card-header">
              <div>
                <h6 class="xb-card-title">Recent Security Findings</h6>
                <div class="xb-card-subtitle">Latest simulated exposures</div>
              </div>
              <button type="button" class="xb-btn xb-btn-sm" id="dashViewAllVulns">View All</button>
            </div>
            <div class="d-flex flex-column gap-2 flex-grow-1">
              ${state.findings.slice(0, 5).map((f) => `
                <div class="p-2 rounded border border-secondary border-opacity-25 d-flex align-items-start justify-content-between gap-2 dash-finding-item" style="cursor:pointer;" data-fid="${esc(f.id)}">
                  <div class="min-w-0">
                    <div class="small fw-semibold text-truncate">${esc(f.title)}</div>
                    <div class="small text-muted-custom mono text-truncate">${esc(f.id)} • ${esc(f.target)}</div>
                  </div>
                  ${XBirdStore.severityBadge(f.severity)}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity Table -->
      <div class="xb-card">
        <div class="xb-card-header">
          <div>
            <h6 class="xb-card-title">Recent Assessment Activity</h6>
            <div class="xb-card-subtitle">All entries labeled as simulated prototype runs</div>
          </div>
          <button type="button" class="xb-btn xb-btn-sm" id="dashOpenHistory">Full History</button>
        </div>
        <div class="xb-table-wrap">
          <table class="xb-table">
            <thead>
              <tr>
                <th>Assessment ID</th>
                <th>Type</th>
                <th>Target / Filename</th>
                <th>Start Time</th>
                <th>Status</th>
                <th>Findings</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${state.assessments.slice(0, 8).map((a) => `
                <tr>
                  <td class="mono fw-semibold">${esc(a.id)}</td>
                  <td><span class="xb-badge badge-simulated">${esc(a.type)}</span></td>
                  <td class="mono small">${esc(a.target)}</td>
                  <td class="small text-secondary-custom">${esc(a.startTime)}</td>
                  <td>${XBirdStore.statusBadge(a.status)}</td>
                  <td><span class="fw-semibold">${a.findingsCount}</span></td>
                  <td>
                    <div class="d-flex gap-1">
                      <button type="button" class="xb-btn xb-btn-sm dash-act-details" data-aid="${esc(a.id)}">Details</button>
                      <button type="button" class="xb-btn xb-btn-sm dash-act-report" data-aid="${esc(a.id)}" data-atype="${esc(a.type)}">Report</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-quick-nav]').forEach((btn) => {
      btn.addEventListener('click', () => XBirdNav.navigate(btn.dataset.quickNav));
    });
    root.querySelector('#dashViewAllVulns')?.addEventListener('click', () => XBirdNav.navigate('vulnerabilities'));
    root.querySelector('#dashOpenHistory')?.addEventListener('click', () => XBirdNav.navigate('history'));

    root.querySelectorAll('.dash-finding-item').forEach((el) => {
      el.addEventListener('click', () => XBirdNav.navigate('vulnerabilities', { focusId: el.dataset.fid }));
    });
    root.querySelectorAll('.dash-act-details').forEach((btn) => {
      btn.addEventListener('click', () => XBirdNav.navigate('history', { focusId: btn.dataset.aid }));
    });
    root.querySelectorAll('.dash-act-report').forEach((btn) => {
      btn.addEventListener('click', () => {
        XBirdStore.getState().selectedReportAssessmentId = btn.dataset.aid;
        XBirdStore.getState().selectedReportType = btn.dataset.atype.toLowerCase();
        XBirdNav.navigate('reports');
      });
    });

    initCharts(state, m);
  }

  function initCharts(state, m) {
    if (typeof window.Chart === 'undefined') {
      ['chartSeverity', 'chartTimeline', 'chartDistribution', 'chartDetection'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.parentElement) {
          el.parentElement.innerHTML = '<div class="xb-empty-state small py-5">Interactive chart requires Chart.js (offline fallback active).</div>';
        }
      });
      return;
    }
    const isLight = state.settings.theme === 'light';
    const textColor = isLight ? '#262626' : '#b5b5b5';
    const gridColor = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
    const monoPalette = isLight
      ? ['#000000', '#333333', '#666666', '#999999', '#cccccc']
      : ['#ffffff', '#cccccc', '#999999', '#666666', '#333333'];

    if (Chart.defaults) {
      Chart.defaults.color = textColor;
      if (Chart.defaults.font) Chart.defaults.font.family = "'Inter', sans-serif";
    }

    // 1. Severity Distribution
    const ctxSev = document.getElementById('chartSeverity');
    if (ctxSev) {
      chartInstances.push(new Chart(ctxSev, {
        type: 'doughnut',
        data: {
          labels: ['Critical', 'High', 'Medium', 'Low', 'Info'],
          datasets: [{
            data: [m.sevCounts.Critical, m.sevCounts.High, m.sevCounts.Medium, m.sevCounts.Low, m.sevCounts.Informational],
            backgroundColor: monoPalette,
            borderColor: isLight ? '#ffffff' : '#0b0b0b',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, padding: 12 } } }
        }
      }));
    }

    // 2. Assessment Activity Timeline
    const ctxTime = document.getElementById('chartTimeline');
    if (ctxTime) {
      const recent = state.assessments.slice(0, 7).slice().reverse();
      chartInstances.push(new Chart(ctxTime, {
        type: 'bar',
        data: {
          labels: recent.map((a) => a.id.replace('ASM-2026-', '#')),
          datasets: [
            {
              label: 'Findings Discovered',
              data: recent.map((a) => a.findingsCount),
              backgroundColor: isLight ? 'rgba(0, 0, 0, 0.85)' : 'rgba(255, 255, 255, 0.88)',
              borderRadius: 5
            },
            {
              label: 'Detection Rate (%)',
              data: recent.map((a) => a.detectionRate || 75),
              type: 'line',
              borderColor: isLight ? '#525252' : '#a3a3a3',
              backgroundColor: isLight ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.12)',
              borderDash: [4, 3],
              tension: 0.35,
              yAxisID: 'y1'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, grid: { color: gridColor }, title: { display: true, text: 'Findings' } },
            y1: { position: 'right', min: 0, max: 100, grid: { display: false }, title: { display: true, text: 'Detection %' } },
            x: { grid: { display: false } }
          }
        }
      }));
    }

    // 3. Web vs Android vs File
    const ctxDist = document.getElementById('chartDistribution');
    if (ctxDist) {
      chartInstances.push(new Chart(ctxDist, {
        type: 'bar',
        data: {
          labels: ['Web Testing', 'Android Testing', 'File Testing'],
          datasets: [{
            label: 'Assessments',
            data: [m.typeCounts.Web, m.typeCounts.Android, m.typeCounts.File],
            backgroundColor: [monoPalette[0], monoPalette[1], monoPalette[2]],
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: gridColor } },
            x: { grid: { display: false } }
          }
        }
      }));
    }

    // 4. Detection Performance
    const ctxDet = document.getElementById('chartDetection');
    if (ctxDet) {
      const det = state.detections;
      const counts = ['DETECTED', 'MISSED', 'NOT_AVAILABLE', 'NOT_APPLICABLE', 'ERROR'].map(
        (st) => det.filter((d) => d.detectionStatus === st).length
      );
      chartInstances.push(new Chart(ctxDet, {
        type: 'doughnut',
        data: {
          labels: ['DETECTED', 'MISSED', 'NOT_AVAILABLE', 'NOT_APPLICABLE', 'ERROR'],
          datasets: [{
            data: counts,
            backgroundColor: monoPalette,
            borderColor: isLight ? '#ffffff' : '#0b0b0b',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '58%',
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 11 } } } }
        }
      }));
    }
  }

  return { render };
})();
