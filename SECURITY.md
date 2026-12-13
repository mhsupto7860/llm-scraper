# Security Policy

## Supported use
LLM Scraper is intended for public web pages that you are authorized to access. It does not bypass authentication, paywalls, CAPTCHAs, or other access controls.

## Reporting a vulnerability
Please do not disclose exploitable vulnerabilities in public issues. Use GitHub's private vulnerability reporting for this repository when available, or contact the maintainer privately through the GitHub profile.

## Deployment warning
The Worker makes outbound requests to user-supplied URLs. Hostname and IP-literal checks reduce risk but are not a complete SSRF defense: DNS rebinding, provider routing behavior, and infrastructure-level egress risks require additional controls. Before running a public instance, use Cloudflare WAF/rate-limiting rules and suitable network egress restrictions. Keep the allowed-origin list narrow, monitor usage, and do not expose internal services to the Worker.
