/* ==========================================================================
   XBird — Detection Center (Telemetry, Correlation & Validation Gaps)
   ========================================================================== */

window.XBirdDetection = (function () {
  let activeTab = 'overview';
  let statusFilter = 'ALL';

  function render(root, opts = {}) {
    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;
    const detections = state.detections;

    const counts = {
      DETECTED: detections.filter((d) => d.detectionStatus === 'DETECTED').length,
      MISSED: detections.filter((d) => d.detectionStatus === 'MISSED').length,
      NOT_AVAILABLE: detections.filter((d) => d.detectionStatus === 'NOT_AVAILABLE').length,
      NOT_APPLICABLE: detections.filter((d) => d.detectionStatus === 'NOT_APPLICABLE').length,
      ERROR: detections.filter((d) => d.detectionStatus === 'ERROR').length
    };

    const latencies = detections.filter((d) => typeof d.latencyMs === 'number').map((d) => d.latencyMs);
    const avgLatency = latencies.length ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;

    const filtered = statusFilter === 'ALL'
      ? detections
      : detections.filter((d) => d.detectionStatus === statusFilter);

    const jsonlText = filtered
      .map((d) => JSON.stringify({
        id: d.id,
        timestamp: d.timestamp,
        assessment_id: d.assessmentId,
        rule_id: d.ruleId,
        attack_result: d.attackResult,
        detection_status: d.detectionStatus,
        latency_ms: d.latencyMs,
        evidence: d.evidence
      }))
      .join('\n');

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Detection Center</h1>
          <p class="page-subtitle">Validate defensive telemetry independently from attack outcomes: rule-based, threshold-based, and correlated detections.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn xb-btn-primary" id="detSimulateEventBtn"><i data-lucide="zap"></i> Simulate Telemetry Event</button>
        </div>
      </div>

      <div class="xb-alert">
        <i data-lucide="radar"></i>
        <div><strong>Validation Principle:</strong> An attack check succeeding does <em>not</em> imply detection succeeded. XBird tracks defensive telemetry strictly as <code>DETECTED</code>, <code>MISSED</code>, <code>NOT_AVAILABLE</code>, <code>NOT_APPLICABLE</code>, or <code>ERROR</code>.</div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card kpi-success">
          <div class="kpi-label">DETECTED</div>
          <div class="kpi-value">${counts.DETECTED}</div>
          <div class="kpi-meta">Avg Latency: ${avgLatency} ms</div>
        </div>
        <div class="kpi-card kpi-critical">
          <div class="kpi-label">MISSED (Gaps)</div>
          <div class="kpi-value">${counts.MISSED}</div>
          <div class="kpi-meta">Attack succeeded without alert</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">NOT_AVAILABLE</div>
          <div class="kpi-value">${counts.NOT_AVAILABLE}</div>
          <div class="kpi-meta">Telemetry source offline</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">NOT_APPLICABLE</div>
          <div class="kpi-value">${counts.NOT_APPLICABLE}</div>
          <div class="kpi-meta">Static posture checks</div>
        </div>
        <div class="kpi-card kpi-medium">
          <div class="kpi-label">ERROR</div>
          <div class="kpi-value">${counts.ERROR}</div>
          <div class="kpi-meta">Parser / ingestion failure</div>
        </div>
      </div>

      <div class="xb-card">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div class="xb-tabs mb-0 border-0 pb-0">
            <button type="button" class="xb-tab ${activeTab === 'overview' ? 'active' : ''}" data-dtab="overview">Detection Validation</button>
            <button type="button" class="xb-tab ${activeTab === 'rules' ? 'active' : ''}" data-dtab="rules">Rules &amp; Thresholds</button>
            <button type="button" class="xb-tab ${activeTab === 'jsonl' ? 'active' : ''}" data-dtab="jsonl">JSON / JSONL Event Stream</button>
            <button type="button" class="xb-tab ${activeTab === 'timeline' ? 'active' : ''}" data-dtab="timeline">Correlation &amp; Timeline</button>
          </div>
          <div class="d-flex align-items-center gap-2">
            <select class="xb-select xb-btn-sm" id="detStatusFilter" style="width:auto;">
              <option value="ALL" ${statusFilter === 'ALL' ? 'selected' : ''}>All Statuses</option>
              <option value="DETECTED" ${statusFilter === 'DETECTED' ? 'selected' : ''}>DETECTED</option>
              <option value="MISSED" ${statusFilter === 'MISSED' ? 'selected' : ''}>MISSED</option>
              <option value="NOT_AVAILABLE" ${statusFilter === 'NOT_AVAILABLE' ? 'selected' : ''}>NOT_AVAILABLE</option>
              <option value="NOT_APPLICABLE" ${statusFilter === 'NOT_APPLICABLE' ? 'selected' : ''}>NOT_APPLICABLE</option>
              <option value="ERROR" ${statusFilter === 'ERROR' ? 'selected' : ''}>ERROR</option>
            </select>
          </div>
        </div>

        ${activeTab === 'overview' ? `
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>Event ID</th>
                  <th>Timestamp</th>
                  <th>Rule / Sensor</th>
                  <th>Attack / Testing Result</th>
                  <th>Detection Result</th>
                  <th>Latency</th>
                  <th>Evidence</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((d) => `
                  <tr>
                    <td class="mono fw-semibold">${esc(d.id)}</td>
                    <td class="small text-muted-custom">${esc(d.timestamp)}</td>
                    <td>
                      <div class="fw-semibold small">${esc(d.ruleName)}</div>
                      <div class="mono text-muted-custom" style="font-size:11px;">${esc(d.ruleId)} • ${esc(d.source)} (${esc(d.ruleType)})</div>
                    </td>
                    <td>
                      <div class="small fw-semibold">${esc(d.attackCheck)}</div>
                      <div class="small text-secondary-custom">${esc(d.attackResult)}</div>
                    </td>
                    <td>${XBirdStore.detectionBadge(d.detectionStatus)}</td>
                    <td class="mono small">${d.latencyMs !== null ? `${d.latencyMs} ms` : '—'}</td>
                    <td><button type="button" class="xb-btn xb-btn-sm det-view-ev" data-did="${esc(d.id)}">Inspect</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : activeTab === 'rules' ? `
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>Rule ID</th>
                  <th>Rule Name</th>
                  <th>Engine Type</th>
                  <th>Threshold / Condition</th>
                  <th>Status</th>
                  <th>Simulated Hit Rate</th>
                </tr>
              </thead>
              <tbody>
                ${XBIRD_DEMO.DETECTION_RULES.map((r) => `
                  <tr>
                    <td class="mono fw-semibold">${esc(r.id)}</td>
                    <td>${esc(r.name)}</td>
                    <td><span class="xb-badge badge-simulated">${esc(r.type)}</span></td>
                    <td class="mono small">${esc(r.threshold)}</td>
                    <td>${XBirdStore.statusBadge(r.status === 'Gap Detected' ? 'Open' : r.status === 'Needs Tuning' ? 'In Review' : 'Completed')} <span class="small ms-1">${esc(r.status)}</span></td>
                    <td class="fw-semibold">${esc(r.hitRate)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : activeTab === 'jsonl' ? `
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="small text-secondary-custom">Application &amp; telemetry log simulation (JSONL format)</span>
            <button type="button" class="xb-btn xb-btn-sm" id="detCopyJsonl"><i data-lucide="copy"></i> Copy JSONL</button>
          </div>
          <div class="xb-code-block" style="max-height:420px;overflow-y:auto;">${esc(jsonlText)}</div>
        ` : `
          <div class="d-flex flex-column gap-3">
            ${filtered.map((d) => `
              <div class="p-3 rounded border border-secondary border-opacity-25 d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div>
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <span class="mono fw-semibold">${esc(d.id)}</span>
                    ${XBirdStore.detectionBadge(d.detectionStatus)}
                    <span class="xb-badge badge-info">${esc(d.ruleType)}</span>
                  </div>
                  <div class="small fw-semibold">${esc(d.attackCheck)}</div>
                  <div class="small text-muted-custom">Assessment ${esc(d.assessmentId)} • ${esc(d.timestamp)} • Latency: ${d.latencyMs !== null ? `${d.latencyMs} ms` : 'N/A'}</div>
                </div>
                <button type="button" class="xb-btn xb-btn-sm det-view-ev" data-did="${esc(d.id)}">View Correlated Evidence</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    root.querySelectorAll('[data-dtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.dtab;
        render(root);
      });
    });

    root.querySelector('#detStatusFilter')?.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      render(root);
    });

    root.querySelector('#detCopyJsonl')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(jsonlText);
      XBirdNav.showToast('JSONL telemetry stream copied to clipboard.');
    });

    root.querySelector('#detSimulateEventBtn')?.addEventListener('click', () => {
      const statuses = ['DETECTED', 'MISSED', 'NOT_AVAILABLE', 'NOT_APPLICABLE', 'ERROR'];
      const picked = statuses[Math.floor(Math.random() * statuses.length)];
      const newId = `DET-${910 + state.detections.length}`;
      const newEvt = {
        id: newId,
        timestamp: XBirdStore.nowStamp(),
        assessmentId: state.assessments[0]?.id || 'ASM-2026-1041',
        source: 'Simulated SIEM Pipeline',
        ruleId: 'RULE-SIM-021',
        ruleName: 'Live Correlation Validation Probe',
        ruleType: picked === 'MISSED' ? 'Threshold-based' : 'Correlation',
        attackCheck: 'Simulated probe validation event',
        attackResult: 'Test Payload Delivered (Simulated)',
        detectionStatus: picked,
        latencyMs: picked === 'DETECTED' ? 245 : null,
        severity: picked === 'MISSED' ? 'High' : 'Medium',
        evidence: {
          event_id: newId.toLowerCase(),
          ts: new Date().toISOString(),
          detection_status: picked,
          simulated: true
        }
      };
      state.detections.unshift(newEvt);
      XBirdStore.addNotification({
        type: 'Detection Alert',
        title: `Simulated Detection Event ${newId}: ${picked}`,
        message: `Correlation probe recorded status ${picked}.`,
        targetRoute: 'detection',
        entityId: newId
      });
      render(root);
      XBirdNav.showToast(`Injected simulated detection event (${picked}).`);
    });

    function showDetEvidence(id) {
      const d = state.detections.find((item) => item.id === id);
      if (!d) return;
      XBirdNav.openModal({
        title: `Detection Evidence — ${d.id}`,
        bodyHtml: `
          <div class="d-flex gap-2 mb-3">
            ${XBirdStore.detectionBadge(d.detectionStatus)}
            <span class="xb-badge badge-simulated">${esc(d.ruleType)}</span>
            <span class="xb-badge badge-info mono">${esc(d.ruleId)}</span>
          </div>
          <div class="row g-2 mb-3 small">
            <div class="col-sm-6"><strong>Attack Check:</strong> ${esc(d.attackCheck)}</div>
            <div class="col-sm-6"><strong>Attack Result:</strong> ${esc(d.attackResult)}</div>
            <div class="col-sm-6"><strong>Source:</strong> ${esc(d.source)}</div>
            <div class="col-sm-6"><strong>Detection Latency:</strong> ${d.latencyMs !== null ? `${d.latencyMs} ms` : 'N/A'}</div>
          </div>
          <div class="small fw-semibold mb-1">Raw Telemetry Evidence (JSON)</div>
          <div class="xb-code-block">${esc(JSON.stringify(d.evidence, null, 2))}</div>
        `
      });
    }

    root.querySelectorAll('.det-view-ev').forEach((btn) => {
      btn.addEventListener('click', () => showDetEvidence(btn.dataset.did));
    });

    if (opts.focusId) {
      showDetEvidence(opts.focusId);
    }
  }

  return { render };
})();
