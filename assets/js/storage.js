/* ==========================================================================
   XBird — Client-Side State & LocalStorage Persistence Manager
   ========================================================================== */

window.XBirdStore = (function () {
  const STORAGE_KEY = 'xbird_prototype_state_v1';
  const listeners = new Set();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultState() {
    return {
      profile: clone(XBIRD_DEMO.DEFAULT_PROFILE),
      settings: clone(XBIRD_DEMO.DEFAULT_SETTINGS),
      assessments: clone(XBIRD_DEMO.INITIAL_ASSESSMENTS),
      findings: clone(XBIRD_DEMO.INITIAL_FINDINGS),
      detections: clone(XBIRD_DEMO.INITIAL_DETECTIONS),
      notifications: clone(XBIRD_DEMO.INITIAL_NOTIFICATIONS),
      activeRoute: 'overview',
      selectedReportType: 'combined',
      selectedReportAssessmentId: ''
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        profile: { ...def.profile, ...(parsed.profile || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        assessments: Array.isArray(parsed.assessments) ? parsed.assessments : def.assessments,
        findings: Array.isArray(parsed.findings) ? parsed.findings : def.findings,
        detections: Array.isArray(parsed.detections) ? parsed.detections : def.detections,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : def.notifications,
        activeRoute: parsed.activeRoute || 'overview',
        selectedReportType: parsed.selectedReportType || 'combined',
        selectedReportAssessmentId: parsed.selectedReportAssessmentId || ''
      };
    } catch (err) {
      console.warn('XBirdStore fallback to defaults:', err);
      return createDefaultState();
    }
  }

  let state = loadState();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Unable to persist state to localStorage:', err);
    }
    listeners.forEach((fn) => {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function setRoute(route) {
    state.activeRoute = route;
    save();
  }

  function updateSettings(partial) {
    state.settings = { ...state.settings, ...partial };
    applyThemeAndDisplay();
    save();
  }

  function updateProfile(partial) {
    state.profile = { ...state.profile, ...partial };
    save();
  }

  function applyThemeAndDisplay() {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'dark');
    document.body.classList.toggle('compact-mode', !!state.settings.compactMode);
  }

  function nowStamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function nextId(prefix, list, startNum) {
    let max = startNum;
    list.forEach((item) => {
      const m = String(item.id || '').match(/(\d+)$/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n >= max) max = n + 1;
      }
    });
    return `${prefix}${String(max).padStart(3, '0')}`;
  }

  function addNotification(notif) {
    const entry = {
      id: nextId('NOTIF-', state.notifications, 10),
      time: nowStamp(),
      read: false,
      ...notif
    };
    state.notifications.unshift(entry);
    save();
    return entry;
  }

  function markNotificationRead(id) {
    const target = state.notifications.find((n) => n.id === id);
    if (target) {
      target.read = true;
      save();
    }
  }

  function markAllNotificationsRead() {
    state.notifications.forEach((n) => { n.read = true; });
    save();
  }

  function updateFindingStatus(id, newStatus) {
    const f = state.findings.find((item) => item.id === id);
    if (f) {
      f.status = newStatus;
      f.lastUpdated = nowStamp();
      save();
    }
  }

  function recordCompletedSimulation({ assessment, newFindings = [], newDetections = [] }) {
    state.assessments.unshift(assessment);
    newFindings.forEach((f) => state.findings.unshift(f));
    newDetections.forEach((d) => state.detections.unshift(d));

    if (state.settings.notifyAssessmentComplete) {
      addNotification({
        type: 'Assessment Completed',
        title: `${assessment.type} Assessment ${assessment.id} Completed`,
        message: `${assessment.target} completed with ${assessment.findingsCount} simulated findings.`,
        targetRoute: 'history',
        entityId: assessment.id
      });
    }

    const critCount = newFindings.filter((f) => f.severity === 'Critical').length;
    if (critCount > 0 && state.settings.notifyCriticalFinding) {
      addNotification({
        type: 'Critical Finding',
        title: `${critCount} Critical Simulated Finding(s) in ${assessment.id}`,
        message: `Immediate review recommended for ${assessment.target} (demonstration).`,
        targetRoute: 'vulnerabilities',
        entityId: newFindings.find((f) => f.severity === 'Critical').id
      });
    }

    const missedCount = newDetections.filter((d) => d.detectionStatus === 'MISSED').length;
    if (missedCount > 0 && state.settings.notifyDetectionAlert) {
      addNotification({
        type: 'Detection Alert',
        title: `${missedCount} Detection Gap(s) Flagged in ${assessment.id}`,
        message: `Simulated validation recorded MISSED telemetry for ${assessment.target}.`,
        targetRoute: 'detection',
        entityId: newDetections.find((d) => d.detectionStatus === 'MISSED').id
      });
    }

    save();
  }

  function resetDemoData() {
    state = createDefaultState();
    applyThemeAndDisplay();
    save();
  }

  function getMetrics() {
    const assessments = state.assessments;
    const findings = state.findings;
    const detections = state.detections;

    const totalAssessments = assessments.length;
    const activeAssessments = (window.XBirdSimEngine && window.XBirdSimEngine.isRunning()) ? 1 : 0;
    const completedAssessments = assessments.filter((a) => a.status === 'Completed').length;

    const sevCounts = { Critical: 0, High: 0, Medium: 0, Low: 0, Informational: 0 };
    findings.forEach((f) => {
      if (sevCounts[f.severity] !== undefined) sevCounts[f.severity] += 1;
    });

    const typeCounts = { Web: 0, Android: 0, File: 0 };
    assessments.forEach((a) => {
      if (typeCounts[a.type] !== undefined) typeCounts[a.type] += 1;
    });

    const detectedCount = detections.filter((d) => d.detectionStatus === 'DETECTED').length;
    const missedCount = detections.filter((d) => d.detectionStatus === 'MISSED').length;
    const applicableCount = detectedCount + missedCount;
    const detectionRate = applicableCount > 0 ? Math.round((detectedCount / applicableCount) * 100) : 0;

    return {
      totalAssessments,
      activeAssessments,
      completedAssessments,
      totalFindings: findings.length,
      sevCounts,
      typeCounts,
      detectedCount,
      missedCount,
      detectionRate,
      unreadNotifications: state.notifications.filter((n) => !n.read).length
    };
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function severityBadge(sev) {
    const key = String(sev || 'Informational').toLowerCase();
    return `<span class="xb-badge badge-${escapeHtml(key)}">${escapeHtml(sev)}</span>`;
  }

  function statusBadge(status) {
    const slug = String(status || '').toLowerCase().replace(/\s+/g, '-');
    return `<span class="xb-badge badge-${escapeHtml(slug)}">${escapeHtml(status)}</span>`;
  }

  function detectionBadge(status) {
    const slug = String(status || 'NOT_AVAILABLE').toLowerCase();
    return `<span class="xb-badge badge-${escapeHtml(slug)} mono">${escapeHtml(status)}</span>`;
  }

  return {
    subscribe,
    getState,
    setRoute,
    updateSettings,
    updateProfile,
    applyThemeAndDisplay,
    nowStamp,
    nextId,
    addNotification,
    markNotificationRead,
    markAllNotificationsRead,
    updateFindingStatus,
    recordCompletedSimulation,
    resetDemoData,
    getMetrics,
    escapeHtml,
    severityBadge,
    statusBadge,
    detectionBadge
  };
})();
