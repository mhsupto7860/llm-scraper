# LLM Scraper

<p align="center">
  <strong>Turn public web pages into clean, AI-ready content.</strong><br>
  Extract readable content as Markdown, structured JSON, or plain text — without an AI API key.
</p>

<p align="center">
  <a href="https://mhsupto7860.github.io/llm-scraper/">Live Demo</a> ·
  <a href="https://github.com/mhsupto7860/llm-scraper/issues">Report a bug</a> ·
  <a href="https://github.com/mhsupto7860/llm-scraper">Source code</a>
</p>

<p align="center">
  <img alt="MIT License" src="https://img.shields.io/badge/License-MIT-8ce2c4.svg">
  <img alt="No AI API key required" src="https://img.shields.io/badge/AI%20API%20key-Not%20required-64748b.svg">
  <img alt="GitHub Pages frontend" src="https://img.shields.io/badge/Frontend-GitHub%20Pages-222222.svg">
  <img alt="Cloudflare Workers API" src="https://img.shields.io/badge/API-Cloudflare%20Workers-f38020.svg">
</p>

**LLM Scraper** is a free, open-source web extraction utility by **SupTo**. It turns supported public webpages into clean content for ChatGPT and other AI or research workflows.

> This project extracts webpage content. It does not use an AI model to summarize, interpret, or generate answers.

## Features

- Extract readable article content from supported public webpages.
- Export as **Markdown**, **JSON**, or **plain text**.
- Preserve common document structure, including headings, links, lists, tables, and code blocks where possible.
- View page metadata and content statistics, including word count and estimated tokens.
- Copy results or download them as a file.
- Convert pasted HTML locally in the browser.
- Try the sample workspace without calling the extraction API.
- Responsive dark interface for desktop and mobile.
- No AI API key, paid model, or analytics tracker is required by the frontend.

## Live application

**[Open LLM Scraper](https://mhsupto7860.github.io/llm-scraper/)**

The hosted frontend uses the configured Cloudflare Worker API. The frontend and API can also be run independently.

## Architecture

```text
Browser → Cloudflare Worker API → URL validation and HTML extraction
       → Markdown / JSON / plain text → Preview, copy, or download
```

- `/docs` — static frontend published with GitHub Pages.
- `/worker` — Cloudflare Worker API for server-side fetching and extraction.
- Sample HTML and pasted-HTML conversion run locally in the browser.

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/mhsupto7860/llm-scraper.git
cd llm-scraper
```

### 2. Start the API

Requirements: **Node.js 22.19 or newer** (Node.js 24 recommended) and a Cloudflare account.

```bash
cd worker
npm install
npm run dev
```

Wrangler prints the local Worker URL, normally `http://localhost:8787`.

### 3. Configure the frontend

Open `docs/index.html` through a local static server. In LLM Scraper, open **Settings → API endpoint**, enter the base URL printed by Wrangler (or your deployed Worker URL), and save.

## Deployment

### Frontend — GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/docs`.
4. Save and wait for deployment.

### API — Cloudflare Workers

```bash
cd worker
npm install
npx wrangler login
npx wrangler deploy
```

Copy the deployed Worker base URL into **Settings → API endpoint** in the frontend.

The default allowed frontend origin is `https://mhsupto7860.github.io`. If you use a custom domain, update `ALLOWED_ORIGINS` in `worker/wrangler.toml` to include that exact origin. Configure your local frontend origin when developing locally.

## API reference

### `GET /health`

Returns a JSON response indicating that the Worker is responding.

### `POST /api/extract`

Request body:

```json
{
  "url": "https://example.com/article"
}
```

A successful response contains a `data` object with the source URL, title, description, author, publication date, readable content, Markdown, word count, and estimated token count.

## Security and responsible use

Use this tool only with public webpages you are allowed to access. The Worker:

- accepts HTTP and HTTPS URLs and rejects URL credentials;
- rejects localhost, local hostnames, and IP-literal destinations;
- disables automatic redirects and validates every redirect destination;
- limits redirect count, response size, content type, and fetch duration;
- does not execute webpage JavaScript or bypass logins, CAPTCHAs, or paywalls;
- restricts browser origins using the `ALLOWED_ORIGINS` setting.

**Deployment hardening matters.** Application-level hostname checks alone cannot guarantee protection against DNS rebinding or every infrastructure-level SSRF technique. This project does not include a built-in persistent rate limiter. Before exposing a public API, configure Cloudflare rate limiting and WAF rules, monitor usage, and apply suitable network egress controls. This starter is not a guarantee against every SSRF technique.

## Limitations

- JavaScript-rendered pages may not expose their full content.
- Login-protected, CAPTCHA-protected, and paywalled pages are not supported.
- Extraction quality depends on source HTML and page structure.
- Token count is an estimate, not a model-specific tokenizer result.
- The configured Worker receives the submitted URL and fetches the public page. Operators should review their own hosting, logging, and privacy configuration.

## Development checks

From the `worker` directory:

```bash
npm test
npm audit
```

Review dependency updates before applying them. Avoid running `npm audit fix` blindly; test changes before deployment.

## Contributing

Bug reports and focused improvements are welcome. Include clear reproduction steps, expected behavior, and actual behavior when opening an issue. Keep changes scoped and avoid introducing paid services or unnecessary AI dependencies.

## License

Released under the [MIT License](LICENSE).

---

<p align="center">Made with care by <strong>SupTo</strong> · Free and open source</p>
