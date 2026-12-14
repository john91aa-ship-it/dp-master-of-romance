# Security policy

## Current security model

The Ethical Dick Pic Guide is a static, dependency-free Heartfirst web application. The repository has no `package.json`, lockfile, server runtime, database, upload endpoint, third-party JavaScript or CDN asset. As a result, there is currently no application dependency version to match against a published CVE.

The security review performed on 2026-12-14 covered:

- external scripts, styles, fonts and network calls;
- dynamic HTML and DOM injection sinks;
- camera and local-file handling;
- Canvas export, download and Web Share flows;
- service-worker caching;
- Content Security Policy and referrer behavior.

Photos are kept in browser memory. The app does not transmit them to an application server. The browser or a user-selected share target may still handle a photo after the user explicitly chooses to share or download it.

## Reporting a vulnerability

Do not include real intimate images, credentials or other sensitive personal data in a report. Provide a minimal reproduction using synthetic test content and describe the affected browser, URL and steps.

Security-sensitive changes should preserve the dependency-free architecture and the restrictive Content Security Policy unless a documented review justifies an exception.
