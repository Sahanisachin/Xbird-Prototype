/* ==========================================================================
   XBird — Vulnerability Management Module
   ========================================================================== */

window.XBirdVulnerabilities = (function () {
  let searchQuery = '';
  let sevFilter = 'ALL';
  let statusFilter = 'ALL';
  let sortBy = 'id_desc';

  function sevWeight(sev) {
    return { Critical: 5, High: 4, Medium: 3, Low: 2, Informational: 1 }[sev] || 0;
  }

  function openFindingModal(id, onAfterUpdate) {
    const f = XBirdStore.getState().findings.find((item) => item.id === id);
    if (!f) return;
    const esc = XBirdStore.escapeHtml;

    XBirdNav.openModal({
      title: `${f.id} — ${f.title}`,
      bodyHtml: `
        <div class="d-flex flex-wrap gap-2 mb-3">
          ${XBirdStore.severityBadge(f.severity)}
          ${XBirdStore.statusBadge(f.status)}
          <span class="xb-badge badge-info">${esc(f.category)}</span>
          <span class="xb-badge badge-simulated">SIMULATED FINDING</span>
        </div>
        <p class="small text-secondary-custom">${esc(f.description)}</p>
        <div class="row g-2 small mb-3">
          <div class="col-sm-6"><strong>CWE / CVE:</strong> <span class="mono">${esc(f.cwe)} / ${esc(f.cve)}</span></div>
          <div class="col-sm-6"><strong>Assessment ID:</strong> <span class="mono">${esc(f.assessmentId)}</span></div>
          <div class="col-12"><strong>Affected Target / File:</strong> <span class="mono">${esc(f.target)}</span></div>
          <div class="col-sm-6"><strong>First Discovered:</strong> ${esc(f.firstDiscovered)}</div>
          <div class="col-sm-6"><strong>Last Updated:</strong> ${esc(f.lastUpdated)}</div>
        </div>
        <div class="mb-3">
          <div class="small fw-semibold mb-1">Simulated Evidence</div>
          <div class="xb-code-block">${esc(f.evidence)}</div>
        </div>
        <div class="mb-3">
          <div class="small fw-semibold mb-1">Impact</div>
          <div class="small text-secondary-custom">${esc(f.impact)}</div>
        </div>
        <div class="mb-3">
          <div class="small fw-semibold mb-1">Remediation Guidance</div>
          <div class="small text-secondary-custom">${esc(f.remediation)}</div>
        </div>
        <div>
          <label class="xb-label" for="modalFindingStatusSelect">Update Finding Status</label>
          <select class="xb-select" id="modalFindingStatusSelect">
            ${['Open', 'In Review', 'Mitigated', 'Accepted Risk', 'Resolved'].map(
              (st) => `<option value="${st}" ${f.status === st ? 'selected' : ''}>${st}</option>`
            ).join('')}
          </select>
        </div>
      `,
      footerHtml: `
        <button type="button" class="xb-btn" id="modalCloseVulnBtn">Close</button>
        <button type="button" class="xb-btn xb-btn-primary" id="modalSaveVulnStatusBtn">Save Status</button>
      `
    });

    document.getElementById('modalCloseVulnBtn')?.addEventListener('click', XBirdNav.closeModal);
    document.getElementById('modalSaveVulnStatusBtn')?.addEventListener('click', () => {
      const nextStatus = document.getElementById('modalFindingStatusSelect').value;
      XBirdStore.updateFindingStatus(f.id, nextStatus);
      XBirdNav.closeModal();
      XBirdNav.showToast(`${f.id} status updated to ${nextStatus}.`);
      if (typeof onAfterUpdate === 'function') onAfterUpdate();
    });
  }

  function render(root, opts = {}) {
    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;

    let list = state.findings.filter((f) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch = !q || `${f.id} ${f.title} ${f.cwe} ${f.target} ${f.assessmentId}`.toLowerCase().includes(q);
      const matchSev = sevFilter === 'ALL' || f.severity === sevFilter;
      const matchStatus = statusFilter === 'ALL' || f.status === statusFilter;
      return matchSearch && matchSev && matchStatus;
    });

    list = list.slice().sort((a, b) => {
      if (sortBy === 'sev_desc') return sevWeight(b.severity) - sevWeight(a.severity);
      if (sortBy === 'sev_asc') return sevWeight(a.severity) - sevWeight(b.severity);
      if (sortBy === 'id_asc') return a.id.localeCompare(b.id);
      return b.id.localeCompare(a.id);
    });

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Vulnerability Management</h1>
          <p class="page-subtitle">Triage simulated security findings, review CWE/evidence, and track remediation workflow states.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn" id="vulnExportJsonBtn"><i data-lucide="download"></i> Export Findings JSON</button>
        </div>
      </div>

      <div class="xb-card mb-3">
        <div class="row g-2 align-items-end">
          <div class="col-md-4">
            <label class="xb-label" for="vulnSearchInput">Search Findings</label>
            <input type="search" class="xb-input" id="vulnSearchInput" value="${esc(searchQuery)}" placeholder="Filter by ID, title, CWE, target..." />
          </div>
          <div class="col-6 col-md-2">
            <label class="xb-label" for="vulnSevFilter">Severity</label>
            <select class="xb-select" id="vulnSevFilter">
              <option value="ALL">All Severities</option>
              ${['Critical', 'High', 'Medium', 'Low', 'Informational'].map((s) => `<option value="${s}" ${sevFilter === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="xb-label" for="vulnStatusFilter">Workflow Status</label>
            <select class="xb-select" id="vulnStatusFilter">
              <option value="ALL">All Statuses</option>
              ${['Open', 'In Review', 'Mitigated', 'Accepted Risk', 'Resolved'].map((s) => `<option value="${s}" ${statusFilter === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <label class="xb-label" for="vulnSortSelect">Sort By</label>
            <select class="xb-select" id="vulnSortSelect">
              <option value="id_desc" ${sortBy === 'id_desc' ? 'selected' : ''}>Newest ID First</option>
              <option value="id_asc" ${sortBy === 'id_asc' ? 'selected' : ''}>Oldest ID First</option>
              <option value="sev_desc" ${sortBy === 'sev_desc' ? 'selected' : ''}>Highest Severity</option>
              <option value="sev_asc" ${sortBy === 'sev_asc' ? 'selected' : ''}>Lowest Severity</option>
            </select>
          </div>
        </div>
      </div>

      <div class="xb-card">
        <div class="xb-card-header">
          <h6 class="xb-card-title">Findings Register (${list.length})</h6>
          <span class="xb-badge badge-simulated">PROTOTYPE DEMO FINDINGS</span>
        </div>
        ${list.length === 0 ? `
          <div class="xb-empty-state">No findings match the current filter criteria.</div>
        ` : `
          <div class="xb-table-wrap">
            <table class="xb-table">
              <thead>
                <tr>
                  <th>Finding ID</th>
                  <th>Title</th>
                  <th>Severity</th>
                  <th>CWE / CVE</th>
                  <th>Target / File</th>
                  <th>Assessment</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${list.map((f) => `
                  <tr>
                    <td class="mono fw-semibold">${esc(f.id)}</td>
                    <td>
                      <div class="fw-semibold">${esc(f.title)}</div>
                      <div class="small text-muted-custom">${esc(f.category)} • Updated ${esc(f.lastUpdated)}</div>
                    </td>
                    <td>${XBirdStore.severityBadge(f.severity)}</td>
                    <td class="mono small">${esc(f.cwe)}</td>
                    <td class="mono small text-truncate" style="max-width:210px;" title="${esc(f.target)}">${esc(f.target)}</td>
                    <td class="mono small">${esc(f.assessmentId)}</td>
                    <td>${XBirdStore.statusBadge(f.status)}</td>
                    <td><button type="button" class="xb-btn xb-btn-sm vuln-view-btn" data-fid="${esc(f.id)}">View Details</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;

    root.querySelector('#vulnSearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render(root);
      const inp = root.querySelector('#vulnSearchInput');
      if (inp) { inp.focus(); inp.setSelectionRange(searchQuery.length, searchQuery.length); }
    });
    root.querySelector('#vulnSevFilter')?.addEventListener('change', (e) => { sevFilter = e.target.value; render(root); });
    root.querySelector('#vulnStatusFilter')?.addEventListener('change', (e) => { statusFilter = e.target.value; render(root); });
    root.querySelector('#vulnSortSelect')?.addEventListener('change', (e) => { sortBy = e.target.value; render(root); });

    root.querySelector('#vulnExportJsonBtn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ prototype: true, exportedAt: new Date().toISOString(), findings: list }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'xbird-findings-demo.json';
      a.click();
      URL.revokeObjectURL(url);
      XBirdNav.showToast('Exported findings demonstration JSON.');
    });

    root.querySelectorAll('.vuln-view-btn').forEach((btn) => {
      btn.addEventListener('click', () => openFindingModal(btn.dataset.fid, () => render(root)));
    });

    if (opts.focusId) {
      openFindingModal(opts.focusId, () => render(root));
    }
  }

  return { render, openFindingModal };
})();
