# Contributing

Thanks for helping improve LLM Scraper.

## Development
- Frontend: static files in `docs/`.
- API: Cloudflare Worker in `worker/` (Node.js 20+).
- Install dependencies: `cd worker && npm install`.
- Run the API locally: `npm run dev`.
- Run tests: `npm test`.

## Pull requests
- Keep changes focused and document behavior changes.
- Add tests for security-sensitive URL validation and extraction behavior.
- Never add API tokens, credentials, private URLs, or personal data.
- Do not add login, paywall, CAPTCHA, or robots-policy bypass features.
- Include manual mobile and desktop test notes when UI behavior changes.
