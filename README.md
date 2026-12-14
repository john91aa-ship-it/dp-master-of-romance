# Heartfirst: The Intimate Photo Guide

Heartfirst: The Intimate Photo Guide is a dependency free, static guide for adults to plan, light, protect and optionally turn a wanted intimate photo into a card with specific, ongoing consent. Photos are processed locally in the browser and are never uploaded by the app.

The guided flow includes a local photo intention assistant, clear setup steps for each room, test photo guidance, a deliberate consent decision with six questions, including sender risk and blackmail awareness, a written reflection and a timed pause, privacy layers, a private photo export and an optional card reveal before sharing.

The safety flow explains that no shared image can be made blackmail proof and links to official Offlimits sextortion guidance. A separate aftercare page gives a practical sequence for threats, nonconsensual sharing, account compromise, evidence preservation, removal requests and human support. It also includes a private scenario router, a tab local evidence checklist and a Quick exit control that clears help state before leaving the page.

The complete interface is available in English and Dutch. A single language button switches the site immediately and remembers the choice on the device.

## Architecture

```text
dist/
├── index.html              App shell and accessible workflow
├── partners.html           Partnership, pilot and licensing overview
├── fair-use.html           Fair-use and responsible-use policy
├── help-now.html            Aftercare, evidence and removal guidance
├── styles.css              Responsive visual system
├── app.js                  Workflow, native photo picker and editor controller
├── help.js                 Aftercare router, local checklist and Quick exit
├── js/
│   ├── i18n.js            English and Dutch interface translations
│   ├── light-plan.js       Lighting presets and preview state
│   ├── privacy-tools.js    Blur, pixel and emoji canvas rendering
│   └── card-renderer.js    Optional finished card renderer
├── manifest.webmanifest    Installable web app metadata
├── sw.js                   Offline asset cache
└── icon.svg                App icon
```

The app intentionally has no build step, package manager, external runtime library, analytics or remote image service.

## Local use

Serve the repository root with any static HTTP server and open `dist/index.html`. The site does not request live camera access; the file chooser hands control to the phone's own camera or photo library.

## Security and privacy

- Photos remain in browser memory and are rendered with the Canvas API.
- Sharing only starts after an explicit user action.
- A Content Security Policy blocks remote scripts, network connections, plugins and form submissions.
- Names and messages entered by users are written with `textContent` or Canvas text APIs, never interpreted as HTML.
- See [SECURITY.md](SECURITY.md) for the audit scope and reporting guidance.

## Deployment

GitHub Pages publishes the contents of `dist/` through the repository workflow.
