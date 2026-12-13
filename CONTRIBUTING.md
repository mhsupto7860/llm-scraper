# Contributing

Thanks for your interest in improving **LLM Scraper**.

The project aims to stay focused, free to use, lightweight, and respectful of website access controls. Small, well-tested improvements are preferred over unrelated features.

## Project structure

- `docs/` — static frontend published with GitHub Pages.
- `worker/` — Cloudflare Worker API and automated tests.
- `.github/` — CI workflows, issue forms, pull request template, and dependency update settings.

## Development requirements

- Node.js **22.19 or newer** (Node.js 24 is recommended).
- npm.
- A Cloudflare account is needed only when deploying the Worker.

## Run locally

```bash
cd worker
npm install
npm run dev
```

Wrangler prints the local API URL, normally `http://localhost:8787`.

Open `docs/index.html` using a local static server and set the API endpoint in the app's Settings.

## Run checks

From the `worker/` directory:

```bash
node --check src/index.js
npm test
npm audit
```

From the repository root, check the frontend JavaScript:

```bash
node --check docs/app.js
```

## Pull request guidelines

- Keep each change focused and explain the user-visible impact.
- Preserve existing working features and avoid unnecessary dependencies.
- Add or update tests for extraction, URL validation, and security-sensitive behavior.
- Include manual desktop and mobile test notes when changing the interface.
- Update the README or security documentation when behavior or setup changes.
- Never commit API tokens, credentials, private URLs, or personal data.
- Do not add login, paywall, CAPTCHA, or access-control bypass functionality.

Use the repository's issue forms for bug reports and feature proposals. Thank you for helping keep the project reliable.
