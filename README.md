# The Ethical Dick Pic Guide

The Ethical Dick Pic Guide is a Heartfirst project: a dependency-free, static guide for consenting adults to plan, light, protect and optionally turn a wanted intimate photo into an e-card. Photos are processed locally in the browser and are never uploaded by the app.

The guided flow includes an on-device photo-intention assistant, plain-language room-by-room setup steps, an optional fine-tuning panel, a local live light check, consent pause, privacy layers and an e-card reveal before download or sharing.

## Architecture

```text
dist/
├── index.html              App shell and accessible workflow
├── fair-use.html           Fair-use and responsible-use policy
├── styles.css              Responsive visual system
├── app.js                  Workflow, camera and editor controller
├── js/
│   ├── light-plan.js       Lighting presets and preview state
│   ├── privacy-tools.js    Blur, pixel and emoji canvas rendering
│   └── card-renderer.js    Optional finished e-card renderer
├── manifest.webmanifest    Installable web-app metadata
├── sw.js                   Offline asset cache
└── icon.svg                App icon
```

The app intentionally has no build step, package manager, third-party runtime library, analytics or remote image service.

## Local use

Serve the repository root with any static HTTP server and open `dist/index.html`. Camera access requires HTTPS or a trusted localhost origin.

## Security and privacy

- Photos remain in browser memory and are rendered with the Canvas API.
- Sharing only starts after an explicit user action.
- A Content Security Policy blocks remote scripts, network connections, plugins and form submissions.
- User-provided names and messages are written with `textContent` or Canvas text APIs, never interpreted as HTML.
- See [SECURITY.md](SECURITY.md) for the audit scope and reporting guidance.

## Deployment

GitHub Pages publishes the contents of `dist/` through the repository workflow.
