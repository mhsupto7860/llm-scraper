# LLM Scraper — AI-Ready Web Extractor

Turn public web pages into clean Markdown, structured JSON, or plain text for use with ChatGPT and other LLMs. No AI API key required.

**By SupTo** · MIT License · Free and open source

## Features

- Extract readable article content from public web pages.
- Export Markdown, JSON, or plain text.
- Preserve headings, links, lists, tables, and code blocks where possible.
- Copy output or download it as a file.
- Show title, description, canonical URL, word count, and estimated token count.
- Responsive dark interface with accessible controls.
- No account, tracking, or AI API key required.

## Architecture

- `/docs`: static frontend, deployable with GitHub Pages.
- `/worker`: Cloudflare Worker API for server-side fetching and extraction.
- Frontend can also run in demo mode using pasted HTML when no API is configured.

## Quick start

1. Open `docs/index.html` locally or publish the `docs` folder with GitHub Pages.
2. To enable URL extraction, deploy the Worker in `worker/` (instructions below).
3. Set the Worker URL in the frontend's API settings.

### Deploy the API

Requirements: Node.js 20+ and a Cloudflare account.

```bash
cd worker
npm install
npx wrangler login
npx wrangler deploy
```

Copy the deployed Worker URL and paste it into **Settings → API endpoint** in the app.

### Local development

```bash
cd worker
npm install
npm run dev
``

The API listens on the local URL shown by Wrangler (normally `http://localhost:8787`).

## API

### `GET /health`

Returns service status.

### `POST /api/extract`

JSON request:

```json
{ "url": "https://example.com/article" }
```

Success response:

```json
{
  "success": true,
  "data": {
    "url": "https://example.com/article",
    "title": "Example article",
    "description": "",
    "author": "",
    "published": "",
    "content": "Readable article text",
    "markdown": "# Example article\n\nReadable article text",
    "wordCount": 3,
    "estimatedTokens": 4
  }
}
```

## Security notes

This project is intended for public pages you are allowed to access. The API:
- accepts only HTTP and HTTPS URLs;
- rejects localhost, private, link-local, and reserved IP literals;
- disables automatic redirects and validates every redirect destination;
- limits redirects, response size, content type, and request duration;
- does not execute page JavaScript, bypass logins, CAPTCHAs, or paywalls;
- applies basic rate limiting and restrictive CORS configuration.

**Deployment hardening:** hostname DNS rebinding and infrastructure-level abuse controls require edge/network protections beyond application URL checks. Deploy behind Cloudflare controls, configure allowed origins, and monitor usage before exposing a public instance. Do not treat this starter as a guarantee against every SSRF technique.

## Limitations

- JavaScript-rendered pages may not expose their full content.
- Login-protected, CAPTCHA-protected, and paywalled pages are not supported.
- Extraction quality depends on the source HTML.
- Token count is an estimate, not a model-specific tokenizer result.

## License

MIT. See [LICENSE](LICENSE).
