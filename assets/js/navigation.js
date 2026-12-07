/* ==========================================================================
   XBird — Navigation, Global Search, Modals, Toasts & Topbar Controls
   ========================================================================== */

window.XBirdNav = (function () {
  const routes = {};
  let currentRoute = 'overview';

  function register(route, renderFn) {
    routes[route] = renderFn;
  }

  function showToast(message, variant = 'info') {
    const stack = document.getElementById('xbToastStack');
    if (!stack) return;
    const toast = document.createElement('div');
    toast.className = 'xb-toast';
    const esc = XBirdStore.escapeHtml;
    toast.innerHTML = `
      <span>${esc(message)}</span>
      <button type="button" class="btn-close btn-close-white btn-sm" aria-label="Close" style="font-size:10px;"></button>
    `;
    toast.querySelector('button').addEventListener('click', () => toast.remove());
    stack.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4200);
  }

  function openModal({ title, bodyHtml, footerHtml = '' }) {
    const backdrop = document.getElementById('xbModalBackdrop');
    document.getElementById('xbModalTitle').textContent = title || 'Details';
    document.getElementById('xbModalBody').innerHTML = bodyHtml || '';
    document.getElementById('xbModalFooter').innerHTML =
      footerHtml || `<button type="button" class="xb-btn xb-btn-primary" id="xbDefaultModalClose">Close</button>`;

    backdrop.classList.add('open');
    const defClose = document.getElementById('xbDefaultModalClose');
    if (defClose) defClose.addEventListener('click', closeModal);
    if (window.lucide) window.lucide.createIcons();
  }

  function closeModal() {
    document.getElementById('xbModalBackdrop').classList.remove('open');
  }

  function navigate(route, opts = {}) {
    if (!routes[route]) route = 'overview';
    currentRoute = route;
    XBirdStore.setRoute(route);
    if (window.location.hash !== '#' + route) {
      history.replaceState(null, '', '#' + route);
    }

    document.querySelectorAll('#sidebarNav .nav-item-link').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === route);
    });

    // Close mobile sidebar if open
    document.body.classList.remove('sidebar-mobile-open');
    document.getElementById('sidebarBackdrop').classList.remove('open');

    const root = document.getElementById('xbViewRoot');
    routes[route](root, opts);
    if (window.lucide) window.lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function syncBadges() {
    const metrics = XBirdStore.getMetrics();
    const state = XBirdStore.getState();

    const missedEl = document.getElementById('navMissedBadge');
    const vulnEl = document.getElementById('navVulnBadge');
    const navNotifEl = document.getElementById('navNotifBadge');
    const topNotifEl = document.getElementById('topbarNotifBadge');

    if (missedEl) missedEl.textContent = metrics.missedCount;
    if (vulnEl) vulnEl.textContent = state.findings.filter((f) => f.status === 'Open').length;
    if (navNotifEl) {
      navNotifEl.textContent = metrics.unreadNotifications;
      navNotifEl.classList.toggle('d-none', metrics.unreadNotifications === 0);
    }
    if (topNotifEl) {
      topNotifEl.textContent = metrics.unreadNotifications;
      topNotifEl.classList.toggle('d-none', metrics.unreadNotifications === 0);
    }

    const avatarEl = document.getElementById('topbarAvatar');
    const nameEl = document.getElementById('topbarUserName');
    if (avatarEl) avatarEl.textContent = state.profile.initials || 'SA';
    if (nameEl) nameEl.textContent = state.profile.name || 'Security Analyst';
  }

  function renderTopbarNotifDropdown() {
    const menu = document.getElementById('topbarNotifMenu');
    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;
    const recent = state.notifications.slice(0, 5);
    menu.innerHTML = `
      <div class="p-3 border-bottom border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
        <span class="fw-semibold small">Notifications</span>
        <button type="button" class="xb-btn xb-btn-sm" id="topMarkAllRead">Mark all read</button>
      </div>
      <div style="max-height:280px;overflow-y:auto;">
        ${recent.length === 0 ? '<div class="p-3 small text-muted-custom">No notifications.</div>' : recent.map((n) => `
          <button type="button" class="w-100 text-start border-0 bg-transparent p-3 border-bottom border-secondary border-opacity-10 text-reset notif-pop-item" data-id="${esc(n.id)}" data-route="${esc(n.targetRoute || 'notifications')}">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="small fw-semibold">${esc(n.title)}</span>
              ${!n.read ? '<span class="badge bg-info text-dark" style="font-size:9px;">NEW</span>' : ''}
            </div>
            <div class="small text-secondary-custom">${esc(n.message)}</div>
          </button>
        `).join('')}
      </div>
      <div class="p-2 text-center border-top border-secondary border-opacity-25">
        <button type="button" class="xb-btn xb-btn-sm w-100" id="topOpenAllNotifs">Open Notification Center</button>
      </div>
    `;

    menu.querySelector('#topMarkAllRead')?.addEventListener('click', (e) => {
      e.stopPropagation();
      XBirdStore.markAllNotificationsRead();
      renderTopbarNotifDropdown();
    });

    menu.querySelector('#topOpenAllNotifs')?.addEventListener('click', () => {
      menu.classList.remove('open');
      navigate('notifications');
    });

    menu.querySelectorAll('.notif-pop-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        XBirdStore.markNotificationRead(btn.dataset.id);
        menu.classList.remove('open');
        navigate(btn.dataset.route || 'notifications');
      });
    });
  }

  function renderProfileDropdown() {
    const menu = document.getElementById('topbarProfileMenu');
    const p = XBirdStore.getState().profile;
    const esc = XBirdStore.escapeHtml;
    menu.innerHTML = `
      <div class="p-3 border-bottom border-secondary border-opacity-25">
        <div class="fw-semibold">${esc(p.name)}</div>
        <div class="small text-secondary-custom">${esc(p.role)}</div>
        <div class="small text-muted-custom mono">${esc(p.email)}</div>
      </div>
      <div class="p-2 d-grid gap-1">
        <button type="button" class="xb-btn xb-btn-sm justify-content-start" id="profGoSettings"><i data-lucide="settings"></i> Platform Settings</button>
        <button type="button" class="xb-btn xb-btn-sm xb-btn-danger justify-content-start" id="profResetDemo"><i data-lucide="rotate-ccw"></i> Reset Demo Data</button>
      </div>
    `;
    menu.querySelector('#profGoSettings').addEventListener('click', () => {
      menu.classList.remove('open');
      navigate('settings');
    });
    menu.querySelector('#profResetDemo').addEventListener('click', () => {
      menu.classList.remove('open');
      XBirdStore.resetDemoData();
      showToast('Demonstration dataset restored to defaults.');
      navigate(currentRoute);
    });
    if (window.lucide) window.lucide.createIcons();
  }

  function performGlobalSearch(query) {
    const box = document.getElementById('globalSearchResults');
    const q = query.trim().toLowerCase();
    if (!q) {
      box.classList.remove('open');
      box.innerHTML = '';
      return;
    }

    const state = XBirdStore.getState();
    const esc = XBirdStore.escapeHtml;
    const matches = [];

    state.findings.forEach((f) => {
      if (`${f.id} ${f.title} ${f.cwe} ${f.target}`.toLowerCase().includes(q)) {
        matches.push({ kind: 'Finding', title: `${f.id} — ${f.title}`, sub: `${f.severity} • ${f.target}`, route: 'vulnerabilities', id: f.id });
      }
    });
    state.assessments.forEach((a) => {
      if (`${a.id} ${a.name} ${a.target} ${a.type}`.toLowerCase().includes(q)) {
        matches.push({ kind: 'Assessment', title: `${a.id} — ${a.name}`, sub: `${a.type} • ${a.target}`, route: 'history', id: a.id });
      }
    });
    state.detections.forEach((d) => {
      if (`${d.id} ${d.ruleId} ${d.ruleName} ${d.detectionStatus}`.toLowerCase().includes(q)) {
        matches.push({ kind: 'Detection', title: `${d.id} — ${d.ruleName}`, sub: `${d.detectionStatus} • ${d.ruleId}`, route: 'detection', id: d.id });
      }
    });

    if (matches.length === 0) {
      box.innerHTML = `<div class="p-3 small text-muted-custom">No matches for "${esc(query)}".</div>`;
    } else {
      box.innerHTML = matches.slice(0, 8).map((m) => `
        <button type="button" class="w-100 text-start border-0 bg-transparent p-2 px-3 border-bottom border-secondary border-opacity-10 text-reset global-search-hit" data-route="${esc(m.route)}" data-id="${esc(m.id)}">
          <div class="d-flex justify-content-between align-items-center">
            <span class="small fw-semibold">${esc(m.title)}</span>
            <span class="xb-badge badge-simulated">${esc(m.kind)}</span>
          </div>
          <div class="small text-muted-custom">${esc(m.sub)}</div>
        </button>
      `).join('');
      box.querySelectorAll('.global-search-hit').forEach((btn) => {
        btn.addEventListener('click', () => {
          box.classList.remove('open');
          navigate(btn.dataset.route, { focusId: btn.dataset.id });
        });
      });
    }
    box.classList.add('open');
  }

  function showHelpModal() {
    openModal({
      title: 'XBird Prototype — Platform Guide',
      bodyHtml: `
        <div class="xb-alert">
          <i data-lucide="info"></i>
          <div><strong>PROTOTYPE — SIMULATED SECURITY ASSESSMENT:</strong> This static prototype runs 100% locally in your browser. No real network scanning, exploitation, file execution, or Android device execution occurs.</div>
        </div>
        <h6 class="fw-semibold">Modules Demonstrated</h6>
        <ul class="small text-secondary-custom">
          <li><strong>Web, Android &amp; Universal File Testing:</strong> Interactive intake forms, category matrices, client-side Web Crypto SHA-256 hashing for local files, and a 12-stage live simulation engine.</li>
          <li><strong>Detection Center:</strong> Separates attack/testing outcomes from defensive telemetry outcomes (<code>DETECTED</code>, <code>MISSED</code>, <code>NOT_AVAILABLE</code>, <code>NOT_APPLICABLE</code>, <code>ERROR</code>).</li>
          <li><strong>Vulnerability Management &amp; Reports:</strong> Triage finding statuses, inspect evidence/CWEs, preview executive reports, print, or export JSON/HTML.</li>
        </ul>
      `
    });
  }

  function initShellEvents() {
    document.querySelectorAll('#sidebarNav .nav-item-link, .brand-lockup').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(el.dataset.route);
      });
    });

    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const expandBtn = document.getElementById('sidebarExpandBtn');
    collapseBtn?.addEventListener('click', () => {
      document.body.classList.add('sidebar-collapsed');
      expandBtn.classList.remove('d-none');
    });
    expandBtn?.addEventListener('click', () => {
      document.body.classList.remove('sidebar-collapsed');
      expandBtn.classList.add('d-none');
    });

    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      document.body.classList.toggle('sidebar-mobile-open');
      document.getElementById('sidebarBackdrop').classList.toggle('open');
    });

    document.getElementById('sidebarBackdrop')?.addEventListener('click', () => {
      document.body.classList.remove('sidebar-mobile-open');
      document.getElementById('sidebarBackdrop').classList.remove('open');
    });

    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      const order = ['dark', 'light', 'contrast'];
      const cur = XBirdStore.getState().settings.theme || 'dark';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      XBirdStore.updateSettings({ theme: next });
      showToast(`Theme switched to ${next.toUpperCase()} mode.`);
      navigate(currentRoute);
    });

    document.getElementById('topbarNotifBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('topbarProfileMenu').classList.remove('open');
      const menu = document.getElementById('topbarNotifMenu');
      renderTopbarNotifDropdown();
      menu.classList.toggle('open');
    });

    document.getElementById('topbarProfileBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('topbarNotifMenu').classList.remove('open');
      const menu = document.getElementById('topbarProfileMenu');
      renderProfileDropdown();
      menu.classList.toggle('open');
    });

    document.getElementById('topbarHelpBtn')?.addEventListener('click', showHelpModal);

    const searchInput = document.getElementById('globalSearchInput');
    searchInput?.addEventListener('input', (e) => performGlobalSearch(e.target.value));

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.position-relative')) {
        document.getElementById('topbarNotifMenu')?.classList.remove('open');
        document.getElementById('topbarProfileMenu')?.classList.remove('open');
      }
      if (!e.target.closest('.topbar-search-wrap')) {
        document.getElementById('globalSearchResults')?.classList.remove('open');
      }
    });

    document.getElementById('xbModalCloseBtn')?.addEventListener('click', closeModal);
    document.getElementById('xbModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'xbModalBackdrop') closeModal();
    });

    XBirdStore.subscribe(syncBadges);
    syncBadges();
  }

  return {
    register,
    navigate,
    openModal,
    closeModal,
    showToast,
    syncBadges,
    initShellEvents,
    getCurrentRoute: () => currentRoute
  };
})();
