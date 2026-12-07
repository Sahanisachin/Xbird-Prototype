/* ==========================================================================
   XBird — Assessment History & Side-by-Side Comparison Module
   ========================================================================== */

window.XBirdHistory = (function () {
  let search = '';
  let typeFilter = 'ALL';
  let riskFilter = 'ALL';
  let compareIds = new Set();

  function openAssessmentDetails(id) {
    const state = XBirdStore.getState();
    const asm = state.assessments.find((a) => a.id === id);
    if (!asm) return;
    const esc = XBirdStore.escapeHtml;
    const relatedFindings = state.findings.filter((f) => f.assessmentId === asm.id);

    XBirdNav.openModal({
      title: `Assessment Details — ${asm.id}`,
      bodyHtml: `
        <div class="d-flex flex-wrap gap-2 mb-3">
          <span class="xb-badge badge-simulated">${esc(asm.type)}</span>
          ${XBirdStore.statusBadge(asm.status)}
          ${XBirdStore.severityBadge(asm.riskLevel)}
        </div>
        <div class="row g-2 small mb-3">
          <div class="col-sm-6"><strong>Name:</strong> ${esc(asm.name)}</div>
          <div class="col-sm-6"><strong>Profile:</strong> ${esc(asm.profile)}</div>
          <div class="col-12"><strong>Target / Artifact:</strong> <span class="mono">${esc(asm.target)}</span></div>
          <div class="col-sm-4"><strong>Date:</strong> ${esc(asm.startTime)}</div>
          <div class="col-sm-4"><strong>Duration:</strong> <span class="mono">${esc(asm.duration)}</span></div>
          <div class="col-sm-4"><strong>Checks Passed:</strong> ${asm.checksPassed} / ${asm.checksTotal}</div>
        </div>
        <h6 class="fw-semibold">Correlated Simulated Findings (${relatedFindings.length})</h6>
        ${relatedFindings.length === 0 ? '<p class="small text-muted-custom">No findings recorded for this assessment.</p>' : relatedFindings.map((f) => `
          <div class="p-2 rounded border border-secondary border-opacity-25 mb-2 d-flex justify-content-between align-items-center gap-2">
            <div>
              <div class="small fw-semibold">${esc(f.id)} — ${esc(f.title)}</div>
              <div class="small text-muted-custom mono">${esc(f.cwe)} • ${esc(f.status)}</div>
            </div>
            ${XBirdStore.severityBadge(f.severity)}
          </div>
        `).join('')}
      `,
      footerHtml: `
        <button type="button" class="xb-btn" id="histModalClose">Close</button>
        <button type="button" class="xb-btn xb-btn-primary" id="histReopenReport">Reopen Report</button>
      `
    });

    document.getElementById('histModalClose')?.addEventListener('click', XBirdNav.closeModal);
    document.getElementById('histReopenReport')?.addEventListener('click', () => {
      XBirdStore.getState().selectedReportAssessmentId = asm.id;
      XBirdStore.getState().selectedReportType = asm.type.toLowerCase();
      XBirdNav.closeModal();
      XBirdNav.navigate('reports');
    });
  }

  function openCompareModal() {
    const ids = Array.from(compareIds);
    if (ids.length !== 2) {
      XBirdNav.showToast('Select exactly 2 assessments to compare.');
      return;
    }
    const state = XBirdStore.getState();
    const a = state.assessments.find((x) => x.id === ids[0]);
    const b = state.assessments.find((x) => x.id === ids[1]);
    if (!a || !b) return;
    const esc = XBirdStore.escapeHtml;

    XBirdNav.openModal({
      title: `Assessment Comparison — ${a.id} vs ${b.id}`,
      bodyHtml: `
        <div class="xb-table-wrap">
          <table class="xb-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>${esc(a.id)}</th>
                <th>${esc(b.id)}</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Engine Type</td><td>${esc(a.type)}</td><td>${esc(b.type)}</td></tr>
              <tr><td>Target / File</td><td class="mono small">${esc(a.target)}</td><td class="mono small">${esc(b.target)}</td></tr>
              <tr><td>Date</td><td>${esc(a.startTime)}</td><td>${esc(b.startTime)}</td></tr>
              <tr><td>Duration</td><td class="mono">${esc(a.duration)}</td><td class="mono">${esc(b.duration)}</td></tr>
              <tr><td>Checks Total</td><td>${a.checksTotal}</td><td>${b.checksTotal}</td></tr>
              <tr><td>Findings Count</td><td class="fw-bold">${a.findingsCount}</td><td class="fw-bold">${b.findingsCount}</td></tr>
              <tr><td>Risk Level</td><td>${XBirdStore.severityBadge(a.riskLevel)}</td><td>${XBirdStore.severityBadge(b.riskLevel)}</td></tr>
              <tr><td>Detection Rate</td><td>${a.detectionRate || 0}%</td><td>${b.detectionRate || 0}%</td></tr>
            </tbody>
          </table>
        </div>
      `
    });
  }

  function render(root, opts = {}) {
    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;

    const list = state.assessments.filter((a) => {
      const q = search.trim().toLowerCase();
      const matchQ = !q || `${a.id} ${a.name} ${a.target} ${a.type}`.toLowerCase().includes(q);
      const matchT = typeFilter === 'ALL' || a.type === typeFilter;
      const matchR = riskFilter === 'ALL' || a.riskLevel === riskFilter;
      return matchQ && matchT && matchR;
    });

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Assessment History</h1>
          <p class="page-subtitle">Browse past simulated Web, Android, and File assessments, compare runs, or reopen reports.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn xb-btn-primary" id="histCompareBtn" ${compareIds.size !== 2 ? 'disabled' : ''}>
            <i data-lucide="git-compare"></i> Compare Selected (${compareIds.size}/2)
          </button>
        </div>
      </div>

      <div class="xb-card mb-3">
        <div class="row g-2 align-items-end">
          <div class="col-md-5">
            <label class="xb-label" for="histSearch">Search History</label>
            <input type="search" class="xb-input" id="histSearch" value="${esc(search)}" placeholder="Search by ID, name, or target..." />
          </div>
          <div class="col-6 col-md-3">
            <label class="xb-label" for="histType">Assessment Type</label>
            <select class="xb-select" id="histType">
              <option value="ALL">All Types</option>
              <option value="Web" ${typeFilter === 'Web' ? 'selected' : ''}>Web</option>
              <option value="Android" ${typeFilter === 'Android' ? 'selected' : ''}>Android</option>
              <option value="File" ${typeFilter === 'File' ? 'selected' : ''}>File</option>
            </select>
          </div>
          <div class="col-6 col-md-4">
            <label class="xb-label" for="histRisk">Risk Level</label>
            <select class="xb-select" id="histRisk">
              <option value="ALL">All Risk Levels</option>
              ${['Critical', 'High', 'Medium', 'Low'].map((r) => `<option value="${r}" ${riskFilter === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="xb-card">
        <div class="xb-table-wrap">
          <table class="xb-table">
            <thead>
              <tr>
                <th>Compare</th>
                <th>Assessment ID</th>
                <th>Type</th>
                <th>Target / Filename</th>
                <th>Date</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Findings</th>
                <th>Risk Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((a) => `
                <tr>
                  <td><input type="checkbox" class="form-check-input hist-cmp-cb" value="${esc(a.id)}" ${compareIds.has(a.id) ? 'checked' : ''} /></td>
                  <td class="mono fw-semibold">${esc(a.id)}</td>
                  <td><span class="xb-badge badge-simulated">${esc(a.type)}</span></td>
                  <td class="mono small">${esc(a.target)}</td>
                  <td class="small text-muted-custom">${esc(a.startTime)}</td>
                  <td class="mono small">${esc(a.duration)}</td>
                  <td>${XBirdStore.statusBadge(a.status)}</td>
                  <td class="fw-semibold">${a.findingsCount}</td>
                  <td>${XBirdStore.severityBadge(a.riskLevel)}</td>
                  <td>
                    <div class="d-flex gap-1">
                      <button type="button" class="xb-btn xb-btn-sm hist-det-btn" data-aid="${esc(a.id)}">Details</button>
                      <button type="button" class="xb-btn xb-btn-sm hist-rep-btn" data-aid="${esc(a.id)}" data-atype="${esc(a.type)}">Reopen Report</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    root.querySelector('#histSearch')?.addEventListener('input', (e) => {
      search = e.target.value;
      render(root);
      const inp = root.querySelector('#histSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(search.length, search.length); }
    });
    root.querySelector('#histType')?.addEventListener('change', (e) => { typeFilter = e.target.value; render(root); });
    root.querySelector('#histRisk')?.addEventListener('change', (e) => { riskFilter = e.target.value; render(root); });

    root.querySelectorAll('.hist-cmp-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) {
          if (compareIds.size >= 2) {
            cb.checked = false;
            XBirdNav.showToast('You can compare up to 2 assessments at once.');
            return;
          }
          compareIds.add(cb.value);
        } else {
          compareIds.delete(cb.value);
        }
        render(root);
      });
    });

    root.querySelector('#histCompareBtn')?.addEventListener('click', openCompareModal);

    root.querySelectorAll('.hist-det-btn').forEach((btn) => {
      btn.addEventListener('click', () => openAssessmentDetails(btn.dataset.aid));
    });

    root.querySelectorAll('.hist-rep-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedReportAssessmentId = btn.dataset.aid;
        state.selectedReportType = btn.dataset.atype.toLowerCase();
        XBirdNav.navigate('reports');
      });
    });

    if (opts.focusId) {
      openAssessmentDetails(opts.focusId);
    }
  }

  return { render };
})();
