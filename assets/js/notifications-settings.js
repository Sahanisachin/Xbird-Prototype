/* ==========================================================================
   XBird — Notifications Center & Platform Settings Modules
   ========================================================================== */

window.XBirdNotifications = (function () {
  let filterType = 'ALL';

  function render(root) {
    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;

    const list = filterType === 'ALL'
      ? state.notifications
      : state.notifications.filter((n) => n.type === filterType);

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Notifications</h1>
          <p class="page-subtitle">Real-time simulation alerts, critical finding notices, detection gaps, and report events.</p>
        </div>
        <div class="page-actions">
          <button type="button" class="xb-btn" id="notifMarkAllBtn"><i data-lucide="check-check"></i> Mark All Read</button>
        </div>
      </div>

      <div class="xb-card mb-3">
        <div class="d-flex flex-wrap gap-2">
          ${['ALL', 'Assessment Started', 'Assessment Completed', 'Critical Finding', 'Report Generated', 'Detection Alert'].map((t) => `
            <button type="button" class="xb-btn xb-btn-sm ${filterType === t ? 'xb-btn-primary' : ''} notif-type-btn" data-ntype="${esc(t)}">${esc(t)}</button>
          `).join('')}
        </div>
      </div>

      <div class="xb-card">
        ${list.length === 0 ? `
          <div class="xb-empty-state">No notifications in this category.</div>
        ` : `
          <div class="d-flex flex-column gap-2">
            ${list.map((n) => `
              <div class="p-3 rounded border ${n.read ? 'border-secondary border-opacity-25' : 'border-info border-opacity-50'} d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div>
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <span class="xb-badge ${n.type.includes('Critical') || n.type.includes('Detection') ? 'badge-critical' : 'badge-simulated'}">${esc(n.type)}</span>
                    ${!n.read ? '<span class="xb-badge badge-running">Unread</span>' : ''}
                    <span class="small text-muted-custom">${esc(n.time)}</span>
                  </div>
                  <div class="fw-semibold">${esc(n.title)}</div>
                  <div class="small text-secondary-custom">${esc(n.message)}</div>
                </div>
                <div class="d-flex gap-2">
                  ${!n.read ? `<button type="button" class="xb-btn xb-btn-sm notif-read-btn" data-nid="${esc(n.id)}">Mark Read</button>` : ''}
                  <button type="button" class="xb-btn xb-btn-sm xb-btn-primary notif-open-btn" data-nid="${esc(n.id)}" data-route="${esc(n.targetRoute || 'overview')}" data-eid="${esc(n.entityId || '')}">Open Details</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    root.querySelector('#notifMarkAllBtn')?.addEventListener('click', () => {
      XBirdStore.markAllNotificationsRead();
      render(root);
      XBirdNav.showToast('All notifications marked as read.');
    });

    root.querySelectorAll('.notif-type-btn').forEach((btn) => {
      btn.addEventListener('click', () => { filterType = btn.dataset.ntype; render(root); });
    });

    root.querySelectorAll('.notif-read-btn').forEach((btn) => {
      btn.addEventListener('click', () => { XBirdStore.markNotificationRead(btn.dataset.nid); render(root); });
    });

    root.querySelectorAll('.notif-open-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        XBirdStore.markNotificationRead(btn.dataset.nid);
        XBirdNav.navigate(btn.dataset.route, btn.dataset.eid ? { focusId: btn.dataset.eid } : {});
      });
    });
  }

  return { render };
})();

window.XBirdSettings = (function () {
  function render(root) {
    const state = XBirdStore.getState();
    const p = state.profile;
    const s = state.settings;
    const esc = XBirdStore.escapeHtml;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Platform Settings</h1>
          <p class="page-subtitle">Manage analyst profile, SOC theme, notification preferences, simulation speed, and demonstration data.</p>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-6">
          <div class="xb-card mb-3">
            <h6 class="xb-card-title mb-3"><i data-lucide="user"></i> User Profile (Demo)</h6>
            <form id="settingsProfileForm" class="d-flex flex-column gap-3">
              <div>
                <label class="xb-label" for="profNameInput">Display Name</label>
                <input type="text" class="xb-input" id="profNameInput" value="${esc(p.name)}" required />
              </div>
              <div>
                <label class="xb-label" for="profRoleInput">Role</label>
                <input type="text" class="xb-input" id="profRoleInput" value="${esc(p.role)}" required />
              </div>
              <div class="row g-2">
                <div class="col-sm-8">
                  <label class="xb-label" for="profEmailInput">Email</label>
                  <input type="email" class="xb-input" id="profEmailInput" value="${esc(p.email)}" required />
                </div>
                <div class="col-sm-4">
                  <label class="xb-label" for="profInitialsInput">Initials</label>
                  <input type="text" class="xb-input" id="profInitialsInput" maxlength="3" value="${esc(p.initials)}" required />
                </div>
              </div>
              <button type="submit" class="xb-btn xb-btn-primary align-self-start">Save Profile</button>
            </form>
          </div>

          <div class="xb-card">
            <h6 class="xb-card-title mb-3"><i data-lucide="bell"></i> Notification Preferences</h6>
            <div class="d-flex flex-column gap-2">
              <label class="form-check">
                <input class="form-check-input set-toggle" type="checkbox" data-key="notifyAssessmentStart" ${s.notifyAssessmentStart ? 'checked' : ''} />
                <span class="form-check-label small">Notify when simulated assessment starts</span>
              </label>
              <label class="form-check">
                <input class="form-check-input set-toggle" type="checkbox" data-key="notifyAssessmentComplete" ${s.notifyAssessmentComplete ? 'checked' : ''} />
                <span class="form-check-label small">Notify when assessment completes</span>
              </label>
              <label class="form-check">
                <input class="form-check-input set-toggle" type="checkbox" data-key="notifyCriticalFinding" ${s.notifyCriticalFinding ? 'checked' : ''} />
                <span class="form-check-label small">Alert on Critical simulated findings</span>
              </label>
              <label class="form-check">
                <input class="form-check-input set-toggle" type="checkbox" data-key="notifyDetectionAlert" ${s.notifyDetectionAlert ? 'checked' : ''} />
                <span class="form-check-label small">Alert on Detection gaps (MISSED telemetry)</span>
              </label>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="xb-card mb-3">
            <h6 class="xb-card-title mb-3"><i data-lucide="palette"></i> Theme, Display &amp; Retention</h6>
            <div class="row g-3">
              <div class="col-sm-6">
                <label class="xb-label" for="setThemeSelect">UI Theme</label>
                <select class="xb-select" id="setThemeSelect">
                  <option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Monochrome Black (Default)</option>
                  <option value="light" ${s.theme === 'light' ? 'selected' : ''}>Monochrome White (Light)</option>
                  <option value="contrast" ${s.theme === 'contrast' ? 'selected' : ''}>High-Contrast B&amp;W</option>
                </select>
              </div>
              <div class="col-sm-6">
                <label class="xb-label" for="setSpeedSelect">Simulation Speed</label>
                <select class="xb-select" id="setSpeedSelect">
                  <option value="0.75" ${Number(s.simSpeedMultiplier) === 0.75 ? 'selected' : ''}>0.75x (Detailed)</option>
                  <option value="1" ${Number(s.simSpeedMultiplier) === 1 ? 'selected' : ''}>1.0x (Standard)</option>
                  <option value="2" ${Number(s.simSpeedMultiplier) === 2 ? 'selected' : ''}>2.0x (Fast Demo)</option>
                </select>
              </div>
              <div class="col-sm-6">
                <label class="xb-label" for="setRetentionSelect">Data Retention Policy (Demo)</label>
                <select class="xb-select" id="setRetentionSelect">
                  <option value="30" ${Number(s.retentionDays) === 30 ? 'selected' : ''}>30 Days (Local Browser)</option>
                  <option value="90" ${Number(s.retentionDays) === 90 ? 'selected' : ''}>90 Days (Local Browser)</option>
                  <option value="365" ${Number(s.retentionDays) === 365 ? 'selected' : ''}>365 Days (Local Browser)</option>
                </select>
              </div>
              <div class="col-sm-6 d-flex align-items-end">
                <label class="form-check mb-2">
                  <input class="form-check-input set-toggle" type="checkbox" data-key="compactMode" ${s.compactMode ? 'checked' : ''} />
                  <span class="form-check-label small">Compact Density Mode</span>
                </label>
              </div>
            </div>
          </div>

          <div class="xb-card">
            <h6 class="xb-card-title mb-2"><i data-lucide="info"></i> Prototype Information &amp; State Control</h6>
            <p class="small text-secondary-custom mb-3">
              <strong>XBird Cybersecurity Validation Platform — Interactive Static Prototype v1.0.0</strong><br/>
              Runs completely client-side using HTML5, CSS3, JavaScript, Bootstrap 5, Chart.js, Lucide, Web Crypto API, and <code>localStorage</code>.
              Zero external requests, scanners, or file executions are performed.
            </p>
            <button type="button" class="xb-btn xb-btn-danger" id="settingsResetDemoBtn">
              <i data-lucide="rotate-ccw"></i> Reset Demonstration Data
            </button>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#settingsProfileForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      XBirdStore.updateProfile({
        name: root.querySelector('#profNameInput').value.trim(),
        role: root.querySelector('#profRoleInput').value.trim(),
        email: root.querySelector('#profEmailInput').value.trim(),
        initials: root.querySelector('#profInitialsInput').value.trim().toUpperCase() || 'SA'
      });
      XBirdNav.syncBadges();
      XBirdNav.showToast('Analyst profile updated.');
    });

    root.querySelectorAll('.set-toggle').forEach((cb) => {
      cb.addEventListener('change', () => {
        XBirdStore.updateSettings({ [cb.dataset.key]: cb.checked });
        XBirdNav.showToast('Preference saved.');
      });
    });

    root.querySelector('#setThemeSelect')?.addEventListener('change', (e) => {
      XBirdStore.updateSettings({ theme: e.target.value });
      XBirdNav.showToast(`Theme set to ${e.target.value}.`);
    });

    root.querySelector('#setSpeedSelect')?.addEventListener('change', (e) => {
      XBirdStore.updateSettings({ simSpeedMultiplier: Number(e.target.value) });
      XBirdNav.showToast(`Simulation speed set to ${e.target.value}x.`);
    });

    root.querySelector('#setRetentionSelect')?.addEventListener('change', (e) => {
      XBirdStore.updateSettings({ retentionDays: Number(e.target.value) });
      XBirdNav.showToast(`Retention policy set to ${e.target.value} days (demo).`);
    });

    root.querySelector('#settingsResetDemoBtn')?.addEventListener('click', () => {
      XBirdStore.resetDemoData();
      XBirdNav.showToast('All demonstration data and preferences restored to defaults.');
      render(root);
    });
  }

  return { render };
})();
