# XBird — Cybersecurity Validation Platform (Interactive Static Prototype)

> **PROTOTYPE — SIMULATED SECURITY ASSESSMENT**  
> This repository contains a 100% client-side, static frontend product prototype of **XBird — Cybersecurity Validation Platform**.  
> No backend server, no real security scanning, no exploitation, no file execution, and no Android emulator execution are performed.

## Capabilities Demonstrated

1. **Overview Dashboard** — Live KPIs, 5 interactive Chart.js visualizations (severity distribution, activity timeline, engine distribution, detection performance, recent findings), and recent activity table synchronized with simulated assessment runs.
2. **Web Application Security Testing** — Target/profile/scope/authentication demo configuration, 6 OWASP-aligned categories (A. Reconnaissance through F. Web Application Validation), and a 12-stage live simulation console.
3. **Android Application Security Testing** — Drag-and-drop `.apk`/`.aab` intake, client-side Web Crypto SHA-256 calculation, 27 static analysis categories mapped to OWASP MASVS/MASTG, separate Dynamic Analysis tab (including simulated Frida checks), and 12-stage simulation.
4. **Universal File Security Testing** — Unrestricted extension multi-file intake across Documents, Images, Archives, Executables, Android artifacts, Dev/Config files, and unknown binaries; safe browser header/magic-byte & SHA-256 inspection; 28 universal checks clearly labeled `SIMULATED / DEMONSTRATION ONLY`.
5. **Detection Center** — Separates Attack/Testing Results from Detection Telemetry (`DETECTED`, `MISSED`, `NOT_AVAILABLE`, `NOT_APPLICABLE`, `ERROR`), JSON/JSONL event stream viewer, rule & threshold monitoring, latency metrics, and missed-detection gap tracking.
6. **Vulnerability Management** — Search, filter, sort, inspect CWE/evidence/remediation, and update finding workflow statuses persisted in `localStorage`.
7. **Reporting Center** — Web, Android, File, Detection Validation, and Combined Security Report previews with Print, Export JSON, and Export standalone HTML.
8. **Assessment History** — Search/filter past runs, inspect details, compare two assessments side-by-side, and reopen reports.
9. **Notifications & Settings** — Live notification center, Monochrome Black / White / High-Contrast B&W themes, simulation speed controls, and one-click demo data reset.

## Running Locally

Open `index.html` directly in any modern browser, or serve statically:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Project Structure

```text
XbirdPrototype/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   ├── styles.css
    │   ├── components.css
    │   └── responsive.css
    ├── images/
    │   └── logo.svg
    └── js/
        ├── app.js
        ├── navigation.js
        ├── dashboard.js
        ├── simulation-engine.js
        ├── web-testing.js
        ├── android-testing.js
        ├── file-testing.js
        ├── detection.js
        ├── vulnerabilities.js
        ├── reports.js
        ├── history.js
        ├── notifications-settings.js
        ├── storage.js
        └── demo-data.js
```
