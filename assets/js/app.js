/* ==========================================================================
   XBird — Application Bootstrap
   ========================================================================== */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    XBirdStore.applyThemeAndDisplay();

    XBirdNav.register('overview', XBirdDashboard.render);
    XBirdNav.register('web-testing', XBirdWebTesting.render);
    XBirdNav.register('android-testing', XBirdAndroidTesting.render);
    XBirdNav.register('file-testing', XBirdFileTesting.render);
    XBirdNav.register('detection', XBirdDetection.render);
    XBirdNav.register('vulnerabilities', XBirdVulnerabilities.render);
    XBirdNav.register('reports', XBirdReports.render);
    XBirdNav.register('history', XBirdHistory.render);
    XBirdNav.register('notifications', XBirdNotifications.render);
    XBirdNav.register('settings', XBirdSettings.render);

    XBirdNav.initShellEvents();

    const hashRoute = (window.location.hash || '').replace(/^#/, '');
    const initialRoute = hashRoute || XBirdStore.getState().activeRoute || 'overview';
    XBirdNav.navigate(initialRoute);
  });
})();
