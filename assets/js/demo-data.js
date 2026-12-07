/* ==========================================================================
   XBird — Local Demonstration Data & Security Catalogs (Simulated Only)
   ========================================================================== */

window.XBIRD_DEMO = (function () {
  const DEFAULT_PROFILE = {
    name: 'Sahan Perera',
    role: 'Lead Security Validation Engineer',
    initials: 'SP',
    email: 's.perera@xbird-demo.local',
    org: 'XBird Validation Lab (Demo Tenant)'
  };

  const DEFAULT_SETTINGS = {
    theme: 'dark',
    compactMode: false,
    autoRefreshCharts: true,
    showSimBannerDetails: true,
    retentionDays: 90,
    simSpeedMultiplier: 1,
    notifyAssessmentStart: true,
    notifyAssessmentComplete: true,
    notifyCriticalFinding: true,
    notifyReportGenerated: true,
    notifyDetectionAlert: true
  };

  const WEB_CATEGORIES = [
    {
      id: 'A',
      name: 'A. Reconnaissance',
      description: 'Passive & active surface mapping, exposed artifacts, and technology fingerprinting.',
      checks: [
        'HTTP/HTTPS availability demonstration',
        'Endpoint discovery',
        'HTML link discovery',
        'Form discovery',
        'Input parameter discovery',
        'Technology disclosure',
        'Server header analysis',
        'Information leakage',
        'Common exposed-resource checks',
        'Robots.txt and sitemap',
        'Source map exposure',
        'Directory listing',
        'Backup file exposure',
        'Debug endpoint exposure'
      ]
    },
    {
      id: 'B',
      name: 'B. Configuration Security',
      description: 'TLS posture, HTTP security headers, cookie hardening, and server configuration.',
      checks: [
        'Security headers',
        'HTTPS enforcement',
        'SSL/TLS configuration',
        'Certificate information',
        'TLS version',
        'CORS configuration',
        'Cookie security',
        'Secure cookie attribute',
        'HttpOnly attribute',
        'SameSite attribute',
        'Debug exposure',
        'HTTP methods',
        'Sensitive configuration exposure'
      ]
    },
    {
      id: 'C',
      name: 'C. Injection Testing',
      description: 'Controlled payload simulation for SQLi, reflected XSS, and verbose error handling.',
      checks: [
        'SQL injection demonstration',
        'Error-based SQL injection indicators',
        'Controlled input comparison',
        'Reflected XSS demonstration',
        'HTML context reflection',
        'JavaScript context reflection',
        'Input validation',
        'Parameter validation',
        'Error handling',
        'Verbose error disclosure',
        'Stack trace exposure'
      ]
    },
    {
      id: 'D',
      name: 'D. Access Control',
      description: 'Authentication enforcement, role boundaries, and object-level authorization checks.',
      checks: [
        'Authentication requirement',
        'Protected page checks',
        'Authorization boundaries',
        'Role-based access',
        'Privileged endpoint exposure',
        'Horizontal access control',
        'Vertical access control',
        'IDOR/BOLA demonstration'
      ]
    },
    {
      id: 'E',
      name: 'E. File Security',
      description: 'Path traversal indicators, upload validation, and sensitive download protections.',
      checks: [
        'Path traversal demonstration',
        'File upload validation',
        'Extension validation',
        'MIME-type validation',
        'File exposure',
        'Sensitive file discovery',
        'Backup file exposure',
        'Insecure download',
        'Filename validation',
        'File access control'
      ]
    },
    {
      id: 'F',
      name: 'F. Web Application Validation',
      description: 'CSRF tokens, clickjacking headers, cache policies, and client-side secret leaks.',
      checks: [
        'CSRF configuration',
        'Clickjacking protection',
        'Open redirect',
        'HTTP security configuration',
        'Cache-Control',
        'Sensitive information in HTML',
        'Client-side secret exposure',
        'Source code disclosure',
        'Form security',
        'Session cookie configuration'
      ]
    }
  ];

  const ANDROID_STATIC_CHECKS = [
    { id: 1, name: 'AndroidManifest.xml analysis', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0024', status: 'Warning', detail: 'allowBackup="true" and custom scheme intent-filters detected.' },
    { id: 2, name: 'Application permissions', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0025', status: 'Reviewed', detail: '14 declared permissions parsed from manifest.' },
    { id: 3, name: 'Dangerous permission review', masvs: 'MASVS-PRIVACY-1', mastg: 'MASTG-TEST-0025', status: 'Finding', detail: 'READ_EXTERNAL_STORAGE and ACCESS_FINE_LOCATION requested without runtime rationale indicator.' },
    { id: 4, name: 'Exported activities', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0029', status: 'Finding', detail: 'com.demo.payments.CheckoutWebActivity exported=true without signature permission.' },
    { id: 5, name: 'Exported services', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0029', status: 'Passed', detail: 'All background sync services set exported=false.' },
    { id: 6, name: 'Exported receivers', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0029', status: 'Warning', detail: 'BootCompletedReceiver lacks explicit permission guard.' },
    { id: 7, name: 'Exported content providers', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0030', status: 'Finding', detail: 'com.demo.provider.CacheProvider allows read access without URI permission restrictions.' },
    { id: 8, name: 'Debuggable application detection', masvs: 'MASVS-RESILIENCE-2', mastg: 'MASTG-TEST-0039', status: 'Passed', detail: 'android:debuggable="false" verified.' },
    { id: 9, name: 'Cleartext traffic configuration', masvs: 'MASVS-NETWORK-1', mastg: 'MASTG-TEST-0020', status: 'Finding', detail: 'usesCleartextTraffic="true" permits unencrypted HTTP fallback.' },
    { id: 10, name: 'Network Security Config', masvs: 'MASVS-NETWORK-2', mastg: 'MASTG-TEST-0021', status: 'Warning', detail: 'User-added CA certificates trusted in base-config.' },
    { id: 11, name: 'Hardcoded secret indicators', masvs: 'MASVS-STORAGE-1', mastg: 'MASTG-TEST-0011', status: 'Finding', detail: 'Simulated pattern match for OAuth client secret constant in BuildConfig.' },
    { id: 12, name: 'API key exposure indicators', masvs: 'MASVS-STORAGE-1', mastg: 'MASTG-TEST-0011', status: 'Warning', detail: 'Unrestricted Maps/Telemetry key string referenced in strings.xml.' },
    { id: 13, name: 'Cryptographic implementation indicators', masvs: 'MASVS-CRYPTO-1', mastg: 'MASTG-TEST-0013', status: 'Finding', detail: 'AES/ECB/PKCS5Padding cipher instance indicator found in TokenUtil.' },
    { id: 14, name: 'TLS configuration indicators', masvs: 'MASVS-NETWORK-1', mastg: 'MASTG-TEST-0021', status: 'Passed', detail: 'TLSv1.2 and TLSv1.3 cipher suites enabled.' },
    { id: 15, name: 'Insecure storage indicators', masvs: 'MASVS-STORAGE-1', mastg: 'MASTG-TEST-0001', status: 'Finding', detail: 'SharedPreferences used for session token without EncryptedSharedPreferences.' },
    { id: 16, name: 'WebView configuration', masvs: 'MASVS-PLATFORM-2', mastg: 'MASTG-TEST-0031', status: 'Finding', detail: 'setJavaScriptEnabled(true) combined with addJavascriptInterface.' },
    { id: 17, name: 'Deep link configuration', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0028', status: 'Warning', detail: 'Custom xbirdpay:// scheme lacks App Links assetlinks.json verification.' },
    { id: 18, name: 'FileProvider configuration', masvs: 'MASVS-PLATFORM-1', mastg: 'MASTG-TEST-0030', status: 'Passed', detail: 'Scoped cache-path configured rather than root-path.' },
    { id: 19, name: 'Third-party dependencies', masvs: 'MASVS-CODE-2', mastg: 'MASTG-TEST-0046', status: 'Warning', detail: 'Simulated outdated OkHttp 3.12.x and Jackson Databind dependencies.' },
    { id: 20, name: 'Native library inspection', masvs: 'MASVS-CODE-4', mastg: 'MASTG-TEST-0048', status: 'Reviewed', detail: 'libnative-crypto.so (arm64-v8a) — RELRO & Stack Canary enabled.' },
    { id: 21, name: 'APK signing certificate', masvs: 'MASVS-CODE-1', mastg: 'MASTG-TEST-0044', status: 'Passed', detail: 'v2 + v3 APK Signature Scheme present (RSA-2048 SHA256).' },
    { id: 22, name: 'Signature verification status', masvs: 'MASVS-CODE-1', mastg: 'MASTG-TEST-0044', status: 'Passed', detail: 'Simulated certificate chain integrity valid.' },
    { id: 23, name: 'Code obfuscation indicators', masvs: 'MASVS-RESILIENCE-3', mastg: 'MASTG-TEST-0043', status: 'Warning', detail: 'Class/method names partially unobfuscated in payment package.' },
    { id: 24, name: 'Suspicious behavior indicators', masvs: 'MASVS-PRIVACY-2', mastg: 'MASTG-TEST-0049', status: 'Passed', detail: 'No covert SMS or accessibility abuse indicators simulated.' },
    { id: 25, name: 'Malware signature demonstration', masvs: 'MASVS-CODE-1', mastg: 'MASTG-TEST-0050', status: 'Passed', detail: '0 demo YARA/signature hits in simulated package scan.' },
    { id: 26, name: 'OWASP MASVS mapping', masvs: 'MASVS-ALL', mastg: 'MASTG-OVERVIEW', status: 'Mapped', detail: '7 controls flagged across STORAGE, CRYPTO, NETWORK, PLATFORM.' },
    { id: 27, name: 'OWASP MASTG mapping', masvs: 'MASTG-ALL', mastg: 'MASTG-TESTS', status: 'Mapped', detail: '27 MASTG verification procedures correlated (simulated).' }
  ];

  const ANDROID_DYNAMIC_CHECKS = [
    { name: 'Application launch', category: 'Lifecycle', result: 'Simulated Launch OK (1.8s)', status: 'Passed', note: 'Cold start telemetry captured in sandboxed demo model.' },
    { name: 'Runtime permission behavior', category: 'Privacy', result: 'Fine Location queried pre-consent', status: 'Warning', note: 'Simulated runtime hook flagged early location call.' },
    { name: 'Network traffic behavior', category: 'Network', result: '2 cleartext HTTP telemetry beacons observed', status: 'Finding', note: 'Plaintext POST to http://telemetry.demo.local/v1/ping.' },
    { name: 'Certificate validation behavior', category: 'Network', result: 'SSL pinning absent on secondary API host', status: 'Finding', note: 'Simulated MITM proxy test succeeded without pin rejection.' },
    { name: 'Insecure communication indicators', category: 'Network', result: 'Session token passed in query string once', status: 'Warning', note: 'URL logging risk on intermediate proxies.' },
    { name: 'Local storage behavior', category: 'Storage', result: 'JWT written to plaintext prefs.xml', status: 'Finding', note: 'File creation observed in /shared_prefs/auth_prefs.xml.' },
    { name: 'Root detection behavior', category: 'Resilience', result: 'Basic su binary check bypassed easily', status: 'Warning', note: 'No Play Integrity or multi-signal root validation.' },
    { name: 'Debugging resistance', category: 'Resilience', result: 'JDWP attach indicator unhandled', status: 'Warning', note: 'TracerPid monitoring not detected in simulated runtime.' },
    { name: 'Tamper resistance', category: 'Resilience', result: 'Signature check runs only on startup', status: 'Passed', note: 'Basic CRC verification active at splash activity.' },
    { name: 'Runtime instrumentation indicators', category: 'Resilience', result: 'Hooking framework surface exposed', status: 'Warning', note: 'No anti-hooking guard triggered during demo trace.' },
    { name: 'Frida instrumentation demonstration', category: 'Resilience', result: 'Simulated Frida SSL-unpin script attached', status: 'Finding', note: 'Demonstration only — no real device or Frida execution.' }
  ];

  const FILE_CHECKS_CATALOG = [
    'File metadata inspection',
    'File type identification',
    'Extension and MIME consistency',
    'File signature identification where feasible',
    'File size policy',
    'Filename validation',
    'Suspicious filename indicators',
    'Embedded script indicators',
    'Macro presence indicators where demonstrable',
    'Archive structure indicators',
    'Archive nesting risk indicators',
    'Password-protected archive status',
    'Executable file indicators',
    'Embedded object indicators',
    'Document active-content indicators',
    'Image metadata indicators',
    'SVG active-content indicators',
    'PDF JavaScript indicators',
    'PDF embedded-file indicators',
    'Configuration secret-pattern indicators',
    'Source-code secret-pattern indicators',
    'Suspicious URL indicators',
    'Malware signature demonstration',
    'YARA rule matching demonstration',
    'Hash generation demonstration',
    'Dependency risk demonstration where relevant',
    'File access policy',
    'Safe handling recommendations'
  ];

  const FILE_CATEGORIES = {
    Documents: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf', 'csv', 'odt', 'ods', 'odp'],
    Images: ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp', 'tiff', 'ico'],
    Archives: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'],
    Executables: ['exe', 'dll', 'msi', 'bat', 'cmd', 'ps1', 'sh', 'app', 'dmg', 'deb', 'rpm'],
    Android: ['apk', 'aab', 'dex', 'jar', 'so'],
    Development: ['js', 'ts', 'py', 'php', 'java', 'c', 'cpp', 'cs', 'go', 'rs', 'json', 'xml', 'yaml', 'yml', 'toml', 'env', 'sql', 'html', 'css']
  };

  const INITIAL_ASSESSMENTS = [
    {
      id: 'ASM-2026-1041',
      type: 'Web',
      name: 'FinPortal Staging Baseline',
      target: 'https://staging-portal.demo.xbird.local',
      profile: 'Comprehensive OWASP Web Profile',
      startTime: '2026-12-07 18:10:00',
      duration: '00:01:42',
      status: 'Completed',
      findingsCount: 5,
      riskLevel: 'Critical',
      checksTotal: 66,
      checksPassed: 61,
      detectionRate: 80,
      simulated: true
    },
    {
      id: 'ASM-2026-1042',
      type: 'Android',
      name: 'XBirdPay Mobile Release Candidate',
      target: 'xbirdpay-rc4-release.apk',
      profile: 'OWASP MASVS L2 + Dynamic Demo',
      startTime: '2026-12-07 19:05:00',
      duration: '00:02:14',
      status: 'Completed',
      findingsCount: 4,
      riskLevel: 'High',
      checksTotal: 38,
      checksPassed: 34,
      detectionRate: 75,
      simulated: true
    },
    {
      id: 'ASM-2026-1043',
      type: 'File',
      name: 'Vendor Intake Batch #19',
      target: 'invoice_q4_macro_sample.xlsm',
      profile: 'Universal Deep Policy (Simulated)',
      startTime: '2026-12-07 19:42:00',
      duration: '00:00:48',
      status: 'Completed',
      findingsCount: 3,
      riskLevel: 'High',
      checksTotal: 28,
      checksPassed: 25,
      detectionRate: 67,
      simulated: true
    },
    {
      id: 'ASM-2026-1044',
      type: 'Web',
      name: 'Partner API Gateway Validation',
      target: 'https://api-sandbox.demo.xbird.local/v2',
      profile: 'API & Access Control Focus',
      startTime: '2026-12-07 20:15:00',
      duration: '00:01:18',
      status: 'Completed',
      findingsCount: 3,
      riskLevel: 'Medium',
      checksTotal: 42,
      checksPassed: 39,
      detectionRate: 100,
      simulated: true
    },
    {
      id: 'ASM-2026-1045',
      type: 'File',
      name: 'Frontend Config & SVG Bundle',
      target: 'deploy-env-bundle.zip',
      profile: 'Archive & Secret Hygiene',
      startTime: '2026-12-07 21:00:00',
      duration: '00:00:36',
      status: 'Completed',
      findingsCount: 2,
      riskLevel: 'Low',
      checksTotal: 28,
      checksPassed: 26,
      detectionRate: 50,
      simulated: true
    }
  ];

  const INITIAL_FINDINGS = [
    {
      id: 'FND-001',
      title: 'Error-Based SQL Injection Indicator in Search Parameter',
      description: 'Simulated controlled quote payload on /api/v1/orders?q= triggered database syntax disclosure in demonstration response.',
      severity: 'Critical',
      cwe: 'CWE-89',
      cve: 'N/A (Custom App)',
      target: 'https://staging-portal.demo.xbird.local/api/v1/orders',
      assessmentId: 'ASM-2026-1041',
      category: 'Web',
      evidence: 'Simulated HTTP 500 response snippet: "syntax error at or near \'ORDER\' (PostgreSQL simulated trace)".',
      impact: 'Unauthorized read/write access to backend relational data and authentication bypass.',
      remediation: 'Use parameterized prepared statements across all query builders and suppress verbose SQL error responses.',
      status: 'Open',
      firstDiscovered: '2026-12-07 18:11:12',
      lastUpdated: '2026-12-07 18:15:00'
    },
    {
      id: 'FND-002',
      title: 'Broken Object Level Authorization (IDOR/BOLA) on Invoice Endpoint',
      description: 'Changing numeric account_id parameter returned cross-tenant invoice metadata in access control simulation.',
      severity: 'Critical',
      cwe: 'CWE-639',
      cve: 'N/A',
      target: 'https://staging-portal.demo.xbird.local/api/v1/invoices/10482',
      assessmentId: 'ASM-2026-1041',
      category: 'Web',
      evidence: 'Simulated tenant-B token retrieved tenant-A invoice JSON (HTTP 200 OK).',
      impact: 'Exposure of confidential customer billing records across tenant boundaries.',
      remediation: 'Enforce server-side ownership checks tied to authenticated principal claims on every object lookup.',
      status: 'In Review',
      firstDiscovered: '2026-12-07 18:11:29',
      lastUpdated: '2026-12-07 19:20:00'
    },
    {
      id: 'FND-003',
      title: 'Reflected XSS in HTML Context on Support Search',
      description: 'Unencoded query string reflected directly inside <h2> search heading in simulated response body.',
      severity: 'High',
      cwe: 'CWE-79',
      cve: 'N/A',
      target: 'https://staging-portal.demo.xbird.local/support?term=',
      assessmentId: 'ASM-2026-1041',
      category: 'Web',
      evidence: 'Simulated payload marker <xbird-probe> reflected unescaped in HTML DOM.',
      impact: 'Session hijacking or unauthorized user actions if CSP and output encoding are absent.',
      remediation: 'Apply contextual HTML encoding and enforce a strict Content-Security-Policy without unsafe-inline.',
      status: 'Open',
      firstDiscovered: '2026-12-07 18:10:58',
      lastUpdated: '2026-12-07 18:10:58'
    },
    {
      id: 'FND-004',
      title: 'Missing Strict-Transport-Security and Weak Cookie SameSite',
      description: 'Session cookie lacks SameSite=Strict/Lax and HSTS header is omitted on staging gateway.',
      severity: 'Medium',
      cwe: 'CWE-614',
      cve: 'N/A',
      target: 'https://staging-portal.demo.xbird.local',
      assessmentId: 'ASM-2026-1041',
      category: 'Web',
      evidence: 'Simulated header: Set-Cookie: XBSESS=demo; Path=/; HttpOnly (missing Secure, SameSite).',
      impact: 'Increased CSRF and downgrade exposure on untrusted networks.',
      remediation: 'Set Secure, HttpOnly, SameSite=Lax on session cookies and enable HSTS max-age=31536000.',
      status: 'Mitigated',
      firstDiscovered: '2026-12-07 18:10:40',
      lastUpdated: '2026-12-07 20:02:00'
    },
    {
      id: 'FND-005',
      title: 'Source Map (.js.map) Publicly Accessible on CDN Asset Path',
      description: 'Client bundle sourcemap exposed full TypeScript component source structure in reconnaissance simulation.',
      severity: 'Low',
      cwe: 'CWE-540',
      cve: 'N/A',
      target: 'https://staging-portal.demo.xbird.local/assets/app.bundle.js.map',
      assessmentId: 'ASM-2026-1041',
      category: 'Web',
      evidence: 'Simulated HTTP 200 on /assets/app.bundle.js.map (1.4 MB).',
      impact: 'Facilitates reverse engineering of internal API routes and client validation logic.',
      remediation: 'Restrict .map artifact uploads to private symbol servers during CI builds.',
      status: 'Open',
      firstDiscovered: '2026-12-07 18:10:25',
      lastUpdated: '2026-12-07 18:10:25'
    },
    {
      id: 'FND-006',
      title: 'Exported CheckoutWebActivity Without Signature Permission',
      description: 'AndroidManifest.xml declares CheckoutWebActivity with android:exported="true" and accepts arbitrary URL extras.',
      severity: 'High',
      cwe: 'CWE-926',
      cve: 'N/A',
      target: 'xbirdpay-rc4-release.apk',
      assessmentId: 'ASM-2026-1042',
      category: 'Android',
      evidence: 'Simulated manifest node: <activity android:name=".payments.CheckoutWebActivity" android:exported="true"/>.',
      impact: 'Malicious third-party apps on the same device can launch internal WebView flows with untrusted URLs.',
      remediation: 'Set android:exported="false" or validate calling package signatures and allowlisted hosts.',
      status: 'Open',
      firstDiscovered: '2026-12-07 19:05:44',
      lastUpdated: '2026-12-07 19:05:44'
    },
    {
      id: 'FND-007',
      title: 'Cleartext HTTP Traffic Permitted in Android Application Config',
      description: 'usesCleartextTraffic="true" allows unencrypted telemetry and fallback endpoints.',
      severity: 'High',
      cwe: 'CWE-319',
      cve: 'N/A',
      target: 'xbirdpay-rc4-release.apk',
      assessmentId: 'ASM-2026-1042',
      category: 'Android',
      evidence: 'Simulated manifest attribute android:usesCleartextTraffic="true" + dynamic HTTP beacon.',
      impact: 'Network attackers can intercept or tamper with telemetry and session metadata.',
      remediation: 'Disable cleartext traffic globally via Network Security Config and enforce TLS 1.2+.',
      status: 'In Review',
      firstDiscovered: '2026-12-07 19:06:02',
      lastUpdated: '2026-12-07 19:45:00'
    },
    {
      id: 'FND-008',
      title: 'Hardcoded OAuth Client Secret & AES-ECB Cipher Indicator',
      description: 'Static analysis simulation identified a static client secret string and weak AES/ECB mode.',
      severity: 'Medium',
      cwe: 'CWE-798',
      cve: 'N/A',
      target: 'xbirdpay-rc4-release.apk',
      assessmentId: 'ASM-2026-1042',
      category: 'Android',
      evidence: 'Simulated BuildConfig.OAUTH_SECRET pattern + Cipher.getInstance("AES/ECB/PKCS5Padding").',
      impact: 'Secrets extracted from APK allow client impersonation; ECB mode leaks ciphertext patterns.',
      remediation: 'Use PKCE without embedded secrets and migrate to AES-GCM with Android Keystore.',
      status: 'Open',
      firstDiscovered: '2026-12-07 19:06:30',
      lastUpdated: '2026-12-07 19:06:30'
    },
    {
      id: 'FND-009',
      title: 'WebView addJavascriptInterface Exposed Alongside Cleartext Loading',
      description: 'JavaScript bridge enabled on WebView component lacking strict origin allowlist.',
      severity: 'High',
      cwe: 'CWE-749',
      cve: 'N/A',
      target: 'xbirdpay-rc4-release.apk',
      assessmentId: 'ASM-2026-1042',
      category: 'Android',
      evidence: 'Simulated call trace: webView.addJavascriptInterface(bridge, "XBirdNative").',
      impact: 'Untrusted web content could invoke native bridge methods.',
      remediation: 'Restrict bridge registration to verified HTTPS origins and minimize exposed @JavascriptInterface methods.',
      status: 'Open',
      firstDiscovered: '2026-12-07 19:06:51',
      lastUpdated: '2026-12-07 19:06:51'
    },
    {
      id: 'FND-010',
      title: 'Macro-Enabled Spreadsheet Active Content Indicator (Simulated)',
      description: 'Office Open XML macro container indicator (vbaProject.bin) flagged in vendor intake simulation.',
      severity: 'High',
      cwe: 'CWE-94',
      cve: 'N/A',
      target: 'invoice_q4_macro_sample.xlsm',
      assessmentId: 'ASM-2026-1043',
      category: 'File',
      evidence: 'Simulated YARA rule XBIRD_DEMO_VBA_AUTOPEN matched metadata profile.',
      impact: 'Auto-executing macros in untrusted documents are a primary initial-access vector.',
      remediation: 'Strip macros at ingress gateway, convert to sanitized PDF/XLSX, and quarantine original.',
      status: 'Open',
      firstDiscovered: '2026-12-07 19:42:22',
      lastUpdated: '2026-12-07 19:42:22'
    },
    {
      id: 'FND-011',
      title: 'PDF JavaScript Action Indicator in Document Intake',
      description: 'Simulated document policy flagged /JS and /OpenAction dictionary tags.',
      severity: 'Medium',
      cwe: 'CWE-79',
      cve: 'N/A',
      target: 'invoice_q4_macro_sample.xlsm',
      assessmentId: 'ASM-2026-1043',
      category: 'File',
      evidence: 'Simulated active-content policy flag: PDF_JS_INDICATOR.',
      impact: 'Embedded scripts inside documents may trigger client-side parser vulnerabilities.',
      remediation: 'Flatten documents via CDR (Content Disarm and Reconstruction) before user delivery.',
      status: 'Resolved',
      firstDiscovered: '2026-12-07 19:42:35',
      lastUpdated: '2026-12-07 20:10:00'
    },
    {
      id: 'FND-012',
      title: 'Environment Secret Pattern Indicator Inside Archive Bundle',
      description: 'Configuration secret-pattern indicator (.env AWS_SECRET_ACCESS_KEY format) simulated inside archive.',
      severity: 'Low',
      cwe: 'CWE-200',
      cve: 'N/A',
      target: 'deploy-env-bundle.zip',
      assessmentId: 'ASM-2026-1045',
      category: 'File',
      evidence: 'Simulated secret-scanner pattern match on .env.staging entry.',
      impact: 'Accidental distribution of staging credentials inside build artifacts.',
      remediation: 'Exclude .env files from artifact packaging and rotate exposed demo secrets.',
      status: 'Open',
      firstDiscovered: '2026-12-07 21:00:29',
      lastUpdated: '2026-12-07 21:00:29'
    },
    {
      id: 'FND-013',
      title: 'Permissive Wildcard CORS Origin With Credentials Enabled',
      description: 'API Gateway reflected arbitrary Origin header in Access-Control-Allow-Origin during simulation.',
      severity: 'Medium',
      cwe: 'CWE-942',
      cve: 'N/A',
      target: 'https://api-sandbox.demo.xbird.local/v2',
      assessmentId: 'ASM-2026-1044',
      category: 'Web',
      evidence: 'Simulated header: Access-Control-Allow-Origin: https://untrusted.example + Allow-Credentials: true.',
      impact: 'Cross-origin scripts could read authenticated API responses.',
      remediation: 'Validate Origin against a strict static allowlist before emitting CORS headers.',
      status: 'Open',
      firstDiscovered: '2026-12-07 20:15:32',
      lastUpdated: '2026-12-07 20:15:32'
    },
    {
      id: 'FND-014',
      title: 'Verbose Stack Trace Disclosure on Malformed JSON Body',
      description: 'Simulated malformed payload returned framework stack trace with internal file paths.',
      severity: 'Low',
      cwe: 'CWE-209',
      cve: 'N/A',
      target: 'https://api-sandbox.demo.xbird.local/v2/transfers',
      assessmentId: 'ASM-2026-1044',
      category: 'Web',
      evidence: 'Simulated error JSON included internal module path /srv/api/controllers/transfer.ts:84.',
      impact: 'Reveals internal framework versions and directory layout to attackers.',
      remediation: 'Return standardized correlation-ID error envelopes in non-local environments.',
      status: 'Accepted Risk',
      firstDiscovered: '2026-12-07 20:15:50',
      lastUpdated: '2026-12-07 20:40:00'
    }
  ];

  // Detection status values MUST strictly be:
  // DETECTED | MISSED | NOT_AVAILABLE | NOT_APPLICABLE | ERROR
  const INITIAL_DETECTIONS = [
    {
      id: 'DET-901',
      timestamp: '2026-12-07 18:11:13',
      assessmentId: 'ASM-2026-1041',
      source: 'WAF / AppTelemetry',
      ruleId: 'RULE-SQLI-004',
      ruleName: 'SQL Syntax & Error Anomaly Correlation',
      ruleType: 'Rule-based',
      attackCheck: 'Error-based SQL injection indicator (/api/v1/orders)',
      attackResult: 'Finding Confirmed (Simulated)',
      detectionStatus: 'DETECTED',
      latencyMs: 340,
      severity: 'Critical',
      evidence: {
        event_id: 'evt_88412a',
        ts: '2026-12-07T18:11:13.340Z',
        sensor: 'xbird-waf-sim',
        http_status: 500,
        uri: '/api/v1/orders?q=%27%20OR%201=1--',
        matched_rule: 'RULE-SQLI-004',
        detection_status: 'DETECTED',
        latency_ms: 340
      }
    },
    {
      id: 'DET-902',
      timestamp: '2026-12-07 18:11:30',
      assessmentId: 'ASM-2026-1041',
      source: 'API Audit Stream',
      ruleId: 'RULE-AUTHZ-011',
      ruleName: 'Cross-Tenant Object Enumeration Threshold',
      ruleType: 'Threshold-based',
      attackCheck: 'IDOR/BOLA simulation (/api/v1/invoices/10482)',
      attackResult: 'Exploit Simulated (HTTP 200)',
      detectionStatus: 'MISSED',
      latencyMs: null,
      severity: 'Critical',
      evidence: {
        event_id: 'evt_88419c',
        ts: '2026-12-07T18:11:30.012Z',
        sensor: 'api-gateway-audit',
        http_status: 200,
        uri: '/api/v1/invoices/10482',
        threshold_observed: '1 request/min (below >=5/min trigger)',
        detection_status: 'MISSED',
        gap_reason: 'Low-rate single-object access did not trip velocity threshold.'
      }
    },
    {
      id: 'DET-903',
      timestamp: '2026-12-07 18:10:59',
      assessmentId: 'ASM-2026-1041',
      source: 'WAF / AppTelemetry',
      ruleId: 'RULE-XSS-002',
      ruleName: 'HTML Script Tag & Probe Reflection',
      ruleType: 'Rule-based',
      attackCheck: 'Reflected XSS demonstration (/support)',
      attackResult: 'Reflection Observed (Simulated)',
      detectionStatus: 'DETECTED',
      latencyMs: 185,
      severity: 'High',
      evidence: {
        event_id: 'evt_88405f',
        ts: '2026-12-07T18:10:59.185Z',
        sensor: 'xbird-waf-sim',
        uri: '/support?term=<xbird-probe>',
        matched_rule: 'RULE-XSS-002',
        detection_status: 'DETECTED',
        latency_ms: 185
      }
    },
    {
      id: 'DET-904',
      timestamp: '2026-12-07 19:06:15',
      assessmentId: 'ASM-2026-1042',
      source: 'Mobile Telemetry Collector',
      ruleId: 'RULE-MOB-007',
      ruleName: 'Cleartext HTTP Endpoint Beacon Alert',
      ruleType: 'Correlation',
      attackCheck: 'Cleartext traffic behavior (Android Dynamic)',
      attackResult: 'HTTP Traffic Observed (Simulated)',
      detectionStatus: 'DETECTED',
      latencyMs: 620,
      severity: 'High',
      evidence: {
        event_id: 'evt_mob_302',
        ts: '2026-12-07T19:06:15.620Z',
        sensor: 'mobile-net-sim',
        dest: 'http://telemetry.demo.local/v1/ping',
        detection_status: 'DETECTED',
        latency_ms: 620
      }
    },
    {
      id: 'DET-905',
      timestamp: '2026-12-07 19:07:02',
      assessmentId: 'ASM-2026-1042',
      source: 'RASP / Runtime Shield',
      ruleId: 'RULE-MOB-014',
      ruleName: 'Frida Instrumentation Attachment Telemetry',
      ruleType: 'Rule-based',
      attackCheck: 'Frida instrumentation demonstration',
      attackResult: 'Bypass Simulated',
      detectionStatus: 'MISSED',
      latencyMs: null,
      severity: 'High',
      evidence: {
        event_id: 'evt_mob_319',
        ts: '2026-12-07T19:07:02.000Z',
        sensor: 'rasp-agent-sim',
        detection_status: 'MISSED',
        gap_reason: 'RASP anti-instrumentation hook was disabled in RC4 build.'
      }
    },
    {
      id: 'DET-906',
      timestamp: '2026-12-07 19:42:23',
      assessmentId: 'ASM-2026-1043',
      source: 'Ingress CDR / AV Sensor',
      ruleId: 'RULE-FILE-009',
      ruleName: 'Office VBA Macro AutoOpen Signature',
      ruleType: 'Rule-based',
      attackCheck: 'Macro presence indicator (invoice_q4_macro_sample.xlsm)',
      attackResult: 'Macro Indicator Flagged',
      detectionStatus: 'DETECTED',
      latencyMs: 410,
      severity: 'High',
      evidence: {
        event_id: 'evt_file_771',
        ts: '2026-12-07T19:42:23.410Z',
        yara_rule: 'XBIRD_DEMO_VBA_AUTOPEN',
        detection_status: 'DETECTED',
        latency_ms: 410
      }
    },
    {
      id: 'DET-907',
      timestamp: '2026-12-07 21:00:30',
      assessmentId: 'ASM-2026-1045',
      source: 'DLP Secret Scanner',
      ruleId: 'RULE-DLP-003',
      ruleName: 'Archive Nested .env Secret Pattern',
      ruleType: 'Rule-based',
      attackCheck: 'Configuration secret-pattern indicator (deploy-env-bundle.zip)',
      attackResult: 'Secret Pattern Flagged',
      detectionStatus: 'NOT_AVAILABLE',
      latencyMs: null,
      severity: 'Low',
      evidence: {
        event_id: 'evt_dlp_104',
        ts: '2026-12-07T21:00:30.000Z',
        detection_status: 'NOT_AVAILABLE',
        reason: 'Archive recursive unpacking telemetry stream offline in staging.'
      }
    },
    {
      id: 'DET-908',
      timestamp: '2026-12-07 20:15:40',
      assessmentId: 'ASM-2026-1044',
      source: 'API Audit Stream',
      ruleId: 'RULE-CORS-001',
      ruleName: 'Wildcard Origin Reflection Alert',
      ruleType: 'Rule-based',
      attackCheck: 'CORS configuration validation',
      attackResult: 'Misconfiguration Confirmed',
      detectionStatus: 'NOT_APPLICABLE',
      latencyMs: null,
      severity: 'Medium',
      evidence: {
        event_id: 'evt_api_512',
        ts: '2026-12-07T20:15:40.000Z',
        detection_status: 'NOT_APPLICABLE',
        reason: 'Static configuration posture check; no runtime attack signature expected.'
      }
    },
    {
      id: 'DET-909',
      timestamp: '2026-12-07 20:16:02',
      assessmentId: 'ASM-2026-1044',
      source: 'SIEM Correlation Bus',
      ruleId: 'RULE-ERR-008',
      ruleName: '500 Stack Trace Burst',
      ruleType: 'Threshold-based',
      attackCheck: 'Verbose error disclosure simulation',
      attackResult: 'Stack Trace Exposed',
      detectionStatus: 'ERROR',
      latencyMs: null,
      severity: 'Low',
      evidence: {
        event_id: 'evt_siem_099',
        ts: '2026-12-07T20:16:02.000Z',
        detection_status: 'ERROR',
        reason: 'Simulated parser timeout when ingesting multiline stack trace JSON.'
      }
    }
  ];

  const DETECTION_RULES = [
    { id: 'RULE-SQLI-004', name: 'SQL Syntax & Error Anomaly Correlation', type: 'Rule-based', threshold: 'Immediate (1 match)', status: 'Active', hitRate: '96%' },
    { id: 'RULE-AUTHZ-011', name: 'Cross-Tenant Object Enumeration Threshold', type: 'Threshold-based', threshold: '>= 5 distinct IDs / 60s', status: 'Needs Tuning', hitRate: '54%' },
    { id: 'RULE-XSS-002', name: 'HTML Script Tag & Probe Reflection', type: 'Rule-based', threshold: 'Immediate (1 match)', status: 'Active', hitRate: '92%' },
    { id: 'RULE-MOB-007', name: 'Cleartext HTTP Endpoint Beacon Alert', type: 'Correlation', threshold: 'Package + Cleartext Flow', status: 'Active', hitRate: '88%' },
    { id: 'RULE-MOB-014', name: 'Frida Instrumentation Attachment Telemetry', type: 'Rule-based', threshold: 'RASP Hook Signal', status: 'Gap Detected', hitRate: '35%' },
    { id: 'RULE-FILE-009', name: 'Office VBA Macro AutoOpen Signature', type: 'Rule-based', threshold: 'YARA Match', status: 'Active', hitRate: '99%' }
  ];

  const INITIAL_NOTIFICATIONS = [
    {
      id: 'NOTIF-01',
      type: 'Critical Finding',
      title: 'Critical SQLi & IDOR Findings Confirmed (Simulated)',
      message: 'ASM-2026-1041 discovered 2 Critical vulnerabilities on staging-portal.demo.xbird.local.',
      time: '2026-12-07 18:12:00',
      read: false,
      targetRoute: 'vulnerabilities',
      entityId: 'FND-001'
    },
    {
      id: 'NOTIF-02',
      type: 'Detection Alert',
      title: 'Detection Gap: IDOR Access Missed by Threshold Rule',
      message: 'Attack simulation succeeded (HTTP 200) while RULE-AUTHZ-011 reported MISSED.',
      time: '2026-12-07 18:12:30',
      read: false,
      targetRoute: 'detection',
      entityId: 'DET-902'
    },
    {
      id: 'NOTIF-03',
      type: 'Assessment Completed',
      title: 'Android Assessment ASM-2026-1042 Completed',
      message: 'xbirdpay-rc4-release.apk finished 38 simulated static & dynamic checks with 4 findings.',
      time: '2026-12-07 19:07:14',
      read: false,
      targetRoute: 'history',
      entityId: 'ASM-2026-1042'
    },
    {
      id: 'NOTIF-04',
      type: 'Report Generated',
      title: 'Combined Security Validation Report Ready',
      message: 'Demonstration executive summary & gap report generated for Q4 validation cycle.',
      time: '2026-12-07 20:20:00',
      read: true,
      targetRoute: 'reports',
      entityId: 'combined'
    }
  ];

  return {
    DEFAULT_PROFILE,
    DEFAULT_SETTINGS,
    WEB_CATEGORIES,
    ANDROID_STATIC_CHECKS,
    ANDROID_DYNAMIC_CHECKS,
    FILE_CHECKS_CATALOG,
    FILE_CATEGORIES,
    INITIAL_ASSESSMENTS,
    INITIAL_FINDINGS,
    INITIAL_DETECTIONS,
    DETECTION_RULES,
    INITIAL_NOTIFICATIONS
  };
})();
