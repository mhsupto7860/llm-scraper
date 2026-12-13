# LLM Scraper — AI-Ready Web Extractor

Turn public web pages into clean Markdown, structured JSON, or plain text for use with ChatGPT and other LLMs. No AI API key required.

**By SupTo** · MIT License · Free and open source

## Features

- Extract readable article content from public web pages.
- Export Markdown, JSON, or plain text.
- Preserve headings, links, lists, tables, and code blocks where possible.
- Copy output or download it as a file.
- Show title, description, author, publication date, word count, and estimated token count.
- Responsive dark interface.
- No AI API key or analytics tracker required. The configured Worker receives the URL and fetches the public page; deployers should review the privacy and logging behavior of their own Worker instance.

## Architecture

- `/docs`: static frontend, deployable with GitHub Pages.
- `/worker`: Cloudflare Worker API for server-side fetching and extraction.
- Sample HTML mode works without deploying the API.

## Publish the frontend with GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/docs`, then save.
4. Wait for GitHub Pages to publish the site.

## Deploy the API

Requirements: Node.js 22.19+ (Node.js 24 recommended) and a Cloudflare account.

```bash
cd worker
npm install
npx wrangler login
npx wrangler deploy
```

Copy the deployed Worker URL and paste it into **Settings → API endpoint** in the app. Avoid running `npm audit fix` blindly; review dependency updates, then run `npm audit` and `npm test` before deploying. The default allowed frontend origin is `https://mhsupto7860.github.io`. Update `ALLOWED_ORIGINS` in `worker/wrangler.toml` if you use a custom domain. For local testing, set it to your local frontend origin as needed.

### Local development

```bash
cd worker
npm install
npm run dev
```

Wrangler prints the local API URL (normally `http://localhost:8787`).

## API

### `GET /health`

Returns service status.

### `POST /api/extract`

Request:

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

## Security and responsible use

Use this tool only for public pages you are allowed to access. The API:
- accepts only HTTP and HTTPS URLs and rejects URL credentials;
- rejects localhost, local hostnames, and all IP-literal destinations;
- disables automatic redirects and validates every redirect destination;
- limits redirect count, response size, content type, and fetch duration;
- does not execute page JavaScript or bypass logins, CAPTCHAs, or paywalls;
- restricts browser origins using the `ALLOWED_ORIGINS` setting.

**Important deployment hardening:** application-level hostname checks alone cannot guarantee protection against DNS rebinding or every infrastructure-level SSRF technique. This starter does not include a built-in persistent rate limiter. Before exposing a public API, configure Cloudflare rate limiting/WAF rules, monitor usage, and apply appropriate network egress controls. Do not treat this starter as a guarantee against every SSRF technique.

## Limitations

- JavaScript-rendered pages may not expose their full content.
- Login-protected, CAPTCHA-protected, and paywalled pages are not supported.
- Extraction quality depends on source HTML and page structure.
- Token count is an estimate, not a model-specific tokenizer result.

## License

MIT. See [LICENSE](LICENSE).
