/* ==========================================================================
   XBird — Reusable Client-Side Assessment Simulation Engine
   ========================================================================== */

window.XBirdSimEngine = (function () {
  let activeRun = null;
  let timerHandle = null;

  function formatDuration(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function isRunning() {
    return !!(activeRun && activeRun.status === 'running');
  }

  function getActiveRun() {
    return activeRun;
  }

  function stop() {
    if (!activeRun || activeRun.status !== 'running') return;
    clearInterval(timerHandle);
    timerHandle = null;
    activeRun.status = 'cancelled';
    activeRun.feed.unshift({
      time: new Date().toLocaleTimeString(),
      level: 'WARN',
      message: 'Simulation stopped by analyst before completion (SIMULATED).'
    });
    if (typeof activeRun.onUpdate === 'function') activeRun.onUpdate(activeRun);
  }

  /**
   * Starts a sequential 12-stage simulated security assessment.
   * @param {Object} config
   */
  function start(config) {
    if (isRunning()) {
      stop();
    }

    const settings = XBirdStore.getState().settings;
    const speedFactor = Number(settings.simSpeedMultiplier || 1);
    const baseStageMs = Math.max(220, Math.round((config.stageDurationMs || 650) / speedFactor));

    activeRun = {
      id: config.assessmentId,
      moduleType: config.moduleType,
      target: config.target,
      name: config.name,
      profile: config.profile,
      stages: config.stages || [],
      totalChecks: config.totalChecks || 30,
      completedChecks: 0,
      stageIndex: 0,
      progress: 0,
      status: 'running',
      simulateErrorAtStage: config.simulateError ? Math.min(4, (config.stages || []).length - 1) : -1,
      startTs: Date.now(),
      elapsedMs: 0,
      discoveredFindings: [],
      plannedFindings: config.plannedFindings || [],
      plannedDetections: config.plannedDetections || [],
      feed: [
        {
          time: new Date().toLocaleTimeString(),
          level: 'INFO',
          message: `[SIMULATED] Initialized ${config.moduleType} assessment ${config.assessmentId} for ${config.target}`
        }
      ],
      timeline: [],
      onUpdate: config.onUpdate,
      onComplete: config.onComplete
    };

    if (settings.notifyAssessmentStart) {
      XBirdStore.addNotification({
        type: 'Assessment Started',
        title: `${config.moduleType} Simulation Started (${config.assessmentId})`,
        message: `Running ${config.stages.length} simulated stages for ${config.target}.`,
        targetRoute: config.route || 'overview',
        entityId: config.assessmentId
      });
    }

    if (typeof activeRun.onUpdate === 'function') activeRun.onUpdate(activeRun);

    let lastStageTick = Date.now();

    timerHandle = setInterval(() => {
      if (!activeRun || activeRun.status !== 'running') {
        clearInterval(timerHandle);
        timerHandle = null;
        return;
      }

      const now = Date.now();
      activeRun.elapsedMs = now - activeRun.startTs;

      if (now - lastStageTick >= baseStageMs) {
        lastStageTick = now;

        // Error demonstration branch
        if (activeRun.simulateErrorAtStage === activeRun.stageIndex) {
          activeRun.status = 'error';
          clearInterval(timerHandle);
          timerHandle = null;
          activeRun.feed.unshift({
            time: new Date().toLocaleTimeString(),
            level: 'ERROR',
            message: `[SIMULATED ERROR] Stage "${activeRun.stages[activeRun.stageIndex]}" encountered a demonstrated timeout / parser fault.`
          });
          activeRun.timeline.push({
            stage: activeRun.stages[activeRun.stageIndex],
            timestamp: new Date().toLocaleTimeString(),
            outcome: 'ERROR (Simulated)'
          });
          if (typeof activeRun.onUpdate === 'function') activeRun.onUpdate(activeRun);
          return;
        }

        const stageLabel = activeRun.stages[activeRun.stageIndex];
        activeRun.timeline.push({
          stage: stageLabel,
          timestamp: new Date().toLocaleTimeString(),
          outcome: 'Completed (Simulated)'
        });
        activeRun.feed.unshift({
          time: new Date().toLocaleTimeString(),
          level: 'INFO',
          message: `[SIMULATED] ${stageLabel} — OK`
        });

        // Reveal any planned finding mapped to this stage
        activeRun.plannedFindings.forEach((pf) => {
          if (pf.revealAtStage === activeRun.stageIndex) {
            activeRun.discoveredFindings.push(pf.finding);
            activeRun.feed.unshift({
              time: new Date().toLocaleTimeString(),
              level: 'FINDING',
              message: `[SIMULATED FINDING] ${pf.finding.severity.toUpperCase()}: ${pf.finding.title}`
            });
          }
        });

        activeRun.stageIndex += 1;
        const ratio = Math.min(1, activeRun.stageIndex / activeRun.stages.length);
        activeRun.progress = Math.round(ratio * 100);
        activeRun.completedChecks = Math.round(ratio * activeRun.totalChecks);

        if (activeRun.stageIndex >= activeRun.stages.length) {
          clearInterval(timerHandle);
          timerHandle = null;
          activeRun.status = 'completed';
          activeRun.progress = 100;
          activeRun.completedChecks = activeRun.totalChecks;
          activeRun.feed.unshift({
            time: new Date().toLocaleTimeString(),
            level: 'SUCCESS',
            message: `[SIMULATED] Assessment ${activeRun.id} completed. ${activeRun.discoveredFindings.length} simulated finding(s) correlated.`
          });

          const newFindings = activeRun.discoveredFindings;
          const newDetections = activeRun.plannedDetections;
          const severities = newFindings.map((f) => f.severity);
          const riskLevel = severities.includes('Critical')
            ? 'Critical'
            : severities.includes('High')
            ? 'High'
            : severities.includes('Medium')
            ? 'Medium'
            : 'Low';

          const detected = newDetections.filter((d) => d.detectionStatus === 'DETECTED').length;
          const missed = newDetections.filter((d) => d.detectionStatus === 'MISSED').length;
          const detectionRate = detected + missed > 0 ? Math.round((detected / (detected + missed)) * 100) : 100;

          const assessmentRecord = {
            id: activeRun.id,
            type: activeRun.moduleType,
            name: activeRun.name,
            target: activeRun.target,
            profile: activeRun.profile,
            startTime: XBirdStore.nowStamp(),
            duration: formatDuration(activeRun.elapsedMs),
            status: 'Completed',
            findingsCount: newFindings.length,
            riskLevel,
            checksTotal: activeRun.totalChecks,
            checksPassed: Math.max(0, activeRun.totalChecks - newFindings.length),
            detectionRate,
            simulated: true
          };

          XBirdStore.recordCompletedSimulation({
            assessment: assessmentRecord,
            newFindings,
            newDetections
          });

          if (typeof activeRun.onComplete === 'function') {
            activeRun.onComplete(activeRun, assessmentRecord);
          }
        }
      }

      if (typeof activeRun.onUpdate === 'function') activeRun.onUpdate(activeRun);
    }, 140);

    return activeRun;
  }

  function renderSimulationPanel(run, containerEl, controls = {}) {
    if (!containerEl || !run) return;
    const esc = XBirdStore.escapeHtml;
    const badgeClass =
      run.status === 'running'
        ? 'badge-running'
        : run.status === 'completed'
        ? 'badge-completed'
        : run.status === 'error'
        ? 'badge-error'
        : 'badge-cancelled';

    const currentStageName =
      run.status === 'completed'
        ? 'Assessment completed'
        : run.stages[run.stageIndex] || run.stages[run.stages.length - 1] || 'Initializing';

    containerEl.innerHTML = `
      <div class="sim-panel">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <div class="d-flex align-items-center gap-2">
              <span class="xb-badge badge-simulated">SIMULATED DEMONSTRATION</span>
              <span class="xb-badge ${badgeClass}">${esc(run.status.toUpperCase())}</span>
              <span class="mono text-secondary-custom small">${esc(run.id)}</span>
            </div>
            <h6 class="mt-2 mb-0 fw-semibold">${esc(run.name)} — <span class="mono">${esc(run.target)}</span></h6>
          </div>
          <div class="d-flex gap-2">
            ${run.status === 'running'
              ? `<button type="button" class="xb-btn xb-btn-danger xb-btn-sm" id="simStopBtn"><i data-lucide="square"></i> Stop Assessment</button>`
              : `<button type="button" class="xb-btn xb-btn-sm" id="simOpenReportBtn"><i data-lucide="file-text"></i> View Report</button>`
            }
          </div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-6 col-md-3">
            <div class="small text-muted-custom">Current Phase</div>
            <div class="fw-semibold small">${esc(currentStageName)}</div>
          </div>
          <div class="col-6 col-md-2">
            <div class="small text-muted-custom">Progress</div>
            <div class="fw-bold">${run.progress}%</div>
          </div>
          <div class="col-6 col-md-2">
            <div class="small text-muted-custom">Elapsed Time</div>
            <div class="mono fw-semibold">${formatDuration(run.elapsedMs)}</div>
          </div>
          <div class="col-6 col-md-2">
            <div class="small text-muted-custom">Checks</div>
            <div class="mono fw-semibold">${run.completedChecks} / ${run.totalChecks}</div>
          </div>
          <div class="col-12 col-md-3">
            <div class="small text-muted-custom">Findings Discovered</div>
            <div class="fw-bold text-info">${run.discoveredFindings.length} simulated</div>
          </div>
        </div>

        <div class="sim-progress-track mb-3" role="progressbar" aria-valuenow="${run.progress}" aria-valuemin="0" aria-valuemax="100">
          <div class="sim-progress-fill" style="width:${run.progress}%"></div>
        </div>

        <div class="sim-stage-list mb-3">
          ${run.stages.map((st, idx) => {
            let cls = '';
            if (run.status === 'completed' || idx < run.stageIndex) cls = 'done';
            else if (idx === run.stageIndex && run.status === 'running') cls = 'active';
            return `<div class="sim-stage-pill ${cls}"><span>${idx + 1}.</span><span>${esc(st)}</span></div>`;
          }).join('')}
        </div>

        <div class="row g-3">
          <div class="col-lg-7">
            <div class="small fw-semibold mb-1 text-secondary-custom">Live Event Feed (Simulated)</div>
            <div class="sim-feed">
              ${run.feed.slice(0, 20).map((f) => `
                <div class="sim-feed-entry">
                  <span class="text-muted-custom">[${esc(f.time)}]</span>
                  <span class="fw-semibold ${f.level === 'FINDING' ? 'text-warning' : f.level === 'ERROR' ? 'text-danger' : f.level === 'SUCCESS' ? 'text-success' : 'text-info'}">${esc(f.level)}</span>
                  <span>${esc(f.message)}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="col-lg-5">
            <div class="small fw-semibold mb-1 text-secondary-custom">Simulated Execution Timeline</div>
            <div class="sim-feed">
              ${run.timeline.length === 0
                ? '<div class="text-muted-custom">Waiting for first stage completion...</div>'
                : run.timeline.slice().reverse().map((t) => `
                  <div class="sim-feed-entry d-flex justify-content-between gap-2">
                    <span>${esc(t.stage)}</span>
                    <span class="text-secondary-custom">${esc(t.timestamp)}</span>
                  </div>
                `).join('')
              }
            </div>
          </div>
        </div>
      </div>
    `;

    const stopBtn = containerEl.querySelector('#simStopBtn');
    if (stopBtn) stopBtn.addEventListener('click', () => stop());

    const repBtn = containerEl.querySelector('#simOpenReportBtn');
    if (repBtn) {
      repBtn.addEventListener('click', () => {
        XBirdStore.getState().selectedReportAssessmentId = run.id;
        XBirdStore.getState().selectedReportType = run.moduleType.toLowerCase();
        if (typeof controls.onOpenReport === 'function') controls.onOpenReport(run.id);
        else XBirdNav.navigate('reports');
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  return {
    start,
    stop,
    isRunning,
    getActiveRun,
    formatDuration,
    renderSimulationPanel
  };
})();
