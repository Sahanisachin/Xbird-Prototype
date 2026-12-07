/* ==========================================================================
   XBird — Reporting Center (Interactive Previews, Print, JSON/HTML Export)
   ========================================================================== */

window.XBirdReports = (function () {
  function buildReportData(reportType, assessmentId) {
    const state = XBirdStore.getState();
    let scopedAssessments = state.assessments;
    if (assessmentId) {
      scopedAssessments = state.assessments.filter((a) => a.id === assessmentId);
    } else if (reportType !== 'combined' && reportType !== 'detection') {
      scopedAssessments = state.assessments.filter((a) => a.type.toLowerCase() === reportType);
    }

    const ids = new Set(scopedAssessments.map((a) => a.id));
    const findings = reportType === 'combined' || reportType === 'detection'
      ? (assessmentId ? state.findings.filter((f) => f.assessmentId === assessmentId) : state.findings)
      : state.findings.filter((f) => ids.has(f.assessmentId) || f.category.toLowerCase() === reportType);

    const detections = assessmentId
      ? state.detections.filter((d) => d.assessmentId === assessmentId)
      : state.detections;

    const sev = { Critical: 0, High: 0, Medium: 0, Low: 0, Informational: 0 };
    findings.forEach((f) => { if (sev[f.severity] !== undefined) sev[f.severity] += 1; });

    const titles = {
      web: 'Web Application Security Assessment Report',
      android: 'Android Application Security Assessment Report',
      file: 'Universal File Security Assessment Report',
      detection: 'Detection & Telemetry Validation Report',
      combined: 'Combined Cybersecurity Validation Report'
    };

    return {
      title: titles[reportType] || titles.combined,
      generatedAt: XBirdStore.nowStamp(),
      reportType,
      assessments: scopedAssessments,
      findings,
      detections,
      missedDetections: detections.filter((d) => d.detectionStatus === 'MISSED'),
      sev
    };
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function render(root) {
    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;
    const reportType = state.selectedReportType || 'combined';
    const selectedAsmId = state.selectedReportAssessmentId || '';
    const data = buildReportData(reportType, selectedAsmId);

    root.innerHTML = `
      <div class="page-header no-print">
        <div>
          <h1 class="page-title">Reporting Center</h1>
          <p class="page-subtitle">Preview structured demonstration security reports, print clean copies, or export local JSON / HTML artifacts.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn" id="repPrintBtn"><i data-lucide="printer"></i> Print Report</button>
          <button type="button" class="xb-btn" id="repExportJsonBtn"><i data-lucide="file-json"></i> Export JSON</button>
          <button type="button" class="xb-btn xb-btn-primary" id="repExportHtmlBtn"><i data-lucide="download"></i> Export HTML Report</button>
        </div>
      </div>

      <div class="xb-card mb-3 no-print">
        <div class="row g-3 align-items-end">
          <div class="col-md-5">
            <label class="xb-label" for="repTypeSelect">Report Template</label>
            <select class="xb-select" id="repTypeSelect">
              <option value="combined" ${reportType === 'combined' ? 'selected' : ''}>Combined Security Assessment Report</option>
              <option value="web" ${reportType === 'web' ? 'selected' : ''}>Web Assessment Report</option>
              <option value="android" ${reportType === 'android' ? 'selected' : ''}>Android Assessment Report</option>
              <option value="file" ${reportType === 'file' ? 'selected' : ''}>File Security Report</option>
              <option value="detection" ${reportType === 'detection' ? 'selected' : ''}>Detection Validation Report</option>
            </select>
          </div>
          <div class="col-md-5">
            <label class="xb-label" for="repAsmSelect">Filter by Specific Assessment (Optional)</label>
            <select class="xb-select" id="repAsmSelect">
              <option value="">All Matching Assessments (${state.assessments.length})</option>
              ${state.assessments.map((a) => `
                <option value="${esc(a.id)}" ${selectedAsmId === a.id ? 'selected' : ''}>${esc(a.id)} — ${esc(a.type)}: ${esc(a.target)}</option>
              `).join('')}
            </select>
          </div>
          <div class="col-md-2">
            <button type="button" class="xb-btn w-100" id="repResetScopeBtn">Clear Scope</button>
          </div>
        </div>
      </div>

      <!-- Report Preview Paper -->
      <div class="report-paper" id="reportPaperEl">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-4 border-bottom border-secondary border-opacity-25">
          <div>
            <span class="xb-badge badge-simulated mb-2">PROTOTYPE — SIMULATED SECURITY REPORT</span>
            <h2 class="h4 fw-bold mb-1">${esc(data.title)}</h2>
            <div class="small text-secondary-custom">Generated: ${esc(data.generatedAt)} • Tenant: ${esc(state.profile.org)}</div>
          </div>
          <div class="text-md-end small">
            <div><strong>Analyst:</strong> ${esc(state.profile.name)}</div>
            <div><strong>Assessments Included:</strong> ${data.assessments.length}</div>
            <div><strong>Total Findings:</strong> ${data.findings.length}</div>
          </div>
        </div>

        <section class="mb-4">
          <h5 class="fw-semibold">1. Executive Summary</h5>
          <p class="small text-secondary-custom">
            This local demonstration report summarizes simulated validation exercises performed within the XBird Cybersecurity Validation Platform prototype.
            Across <strong>${data.assessments.length}</strong> assessment(s), <strong>${data.findings.length}</strong> simulated findings were correlated
            (Critical: ${data.sev.Critical}, High: ${data.sev.High}, Medium: ${data.sev.Medium}, Low: ${data.sev.Low}).
            Defensive telemetry validation logged <strong>${data.detections.filter((d) => d.detectionStatus === 'DETECTED').length}</strong> DETECTED events and
            <strong>${data.missedDetections.length}</strong> MISSED detection gaps.
          </p>
        </section>

        <section class="mb-4">
          <h5 class="fw-semibold">2. Assessment Scope &amp; Methodology</h5>
          <p class="small text-secondary-custom mb-2">
            Methodology follows staged client-side simulation models aligned with OWASP Top 10, OWASP MASVS/MASTG, and universal ingress file policy validation.
          </p>
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>Assessment ID</th>
                  <th>Engine</th>
                  <th>Target / Artifact</th>
                  <th>Profile</th>
                  <th>Checks</th>
                  <th>Findings</th>
                </tr>
              </thead>
              <tbody>
                ${data.assessments.map((a) => `
                  <tr>
                    <td class="mono fw-semibold">${esc(a.id)}</td>
                    <td>${esc(a.type)}</td>
                    <td class="mono small">${esc(a.target)}</td>
                    <td class="small">${esc(a.profile)}</td>
                    <td class="mono small">${a.checksTotal}</td>
                    <td class="fw-semibold">${a.findingsCount}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="mb-4">
          <h5 class="fw-semibold">3. Findings &amp; Evidence</h5>
          ${data.findings.length === 0 ? '<p class="small text-muted-custom">No findings in selected scope.</p>' : data.findings.map((f) => `
            <div class="p-3 rounded border border-secondary border-opacity-25 mb-2">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                <div class="fw-semibold">${esc(f.id)}: ${esc(f.title)}</div>
                <div class="d-flex gap-1">${XBirdStore.severityBadge(f.severity)} ${XBirdStore.statusBadge(f.status)}</div>
              </div>
              <div class="small text-secondary-custom mb-1">${esc(f.description)}</div>
              <div class="small mono text-muted-custom mb-1">Target: ${esc(f.target)} • ${esc(f.cwe)}</div>
              <div class="small"><strong>Evidence (Simulated):</strong> <span class="mono">${esc(f.evidence)}</span></div>
              <div class="small"><strong>Recommendation:</strong> ${esc(f.remediation)}</div>
            </div>
          `).join('')}
        </section>

        <section class="mb-4">
          <h5 class="fw-semibold">4. Detection Results &amp; Gaps</h5>
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Rule</th>
                  <th>Attack Result</th>
                  <th>Detection Status</th>
                </tr>
              </thead>
              <tbody>
                ${data.detections.map((d) => `
                  <tr>
                    <td class="mono small">${esc(d.id)}</td>
                    <td class="small">${esc(d.ruleId)} — ${esc(d.ruleName)}</td>
                    <td class="small">${esc(d.attackResult)}</td>
                    <td>${XBirdStore.detectionBadge(d.detectionStatus)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="mb-2">
          <h5 class="fw-semibold">5. Prototype Limitations &amp; Disclaimer</h5>
          <div class="xb-alert alert-warn mb-0">
            <i data-lucide="info"></i>
            <div>
              <strong>Limitations:</strong> All findings, evidence, and detection outcomes in this prototype are locally generated demonstrations. No external targets were scanned, no uploaded files were executed, and no production backend PDF service is used.
            </div>
          </div>
        </section>
      </div>
    `;

    root.querySelector('#repTypeSelect')?.addEventListener('change', (e) => {
      state.selectedReportType = e.target.value;
      render(root);
    });
    root.querySelector('#repAsmSelect')?.addEventListener('change', (e) => {
      state.selectedReportAssessmentId = e.target.value;
      render(root);
    });
    root.querySelector('#repResetScopeBtn')?.addEventListener('click', () => {
      state.selectedReportType = 'combined';
      state.selectedReportAssessmentId = '';
      render(root);
    });

    root.querySelector('#repPrintBtn')?.addEventListener('click', () => {
      window.print();
    });

    root.querySelector('#repExportJsonBtn')?.addEventListener('click', () => {
      downloadFile(
        `xbird-report-${reportType}-demo.json`,
        JSON.stringify({ prototype: true, simulatedOnly: true, ...data }, null, 2),
        'application/json'
      );
      XBirdStore.addNotification({
        type: 'Report Generated',
        title: `JSON Report Exported (${reportType})`,
        message: 'Local demonstration report downloaded as JSON.',
        targetRoute: 'reports'
      });
      XBirdNav.showToast('Downloaded demonstration JSON report.');
    });

    root.querySelector('#repExportHtmlBtn')?.addEventListener('click', () => {
      const paperHtml = document.getElementById('reportPaperEl').innerHTML;
      const doc = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(data.title)}</title><style>body{font-family:Inter,Segoe UI,sans-serif;max-width:960px;margin:32px auto;padding:0 20px;color:#0f172a;line-height:1.5}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}.xb-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;border:1px solid #94a3b8}</style></head><body>${paperHtml}</body></html>`;
      downloadFile(`xbird-report-${reportType}-demo.html`, doc, 'text/html');
      XBirdNav.showToast('Exported standalone HTML demonstration report.');
    });
  }

  return { render };
})();
