# CareerHub security notes

## Protections in this archive

- The user interface has no public sign-in or administration route. The quick server binds to loopback, checks the Host header and serves an allowlisted set of asset types from `dist`. The Java server defaults to loopback and serves packaged static resources.
- Optional AI provider credentials live on the server. Key material is not included. A same-origin JSON POST with a custom header and an explicit consent flag is required. A browser preview shows the outgoing text before sending. The server restricts task names, language, body size, text length, provider routes, redirects, concurrency and time. Provider errors are kept generic.
- Limits use per-process fixed windows. General requests allow 240 per minute per source address. AI requests allow 5 per minute per source address and 40 per server per 24-hour window, with at most 3 simultaneous requests. Restarting the server resets the counters. A fallback can make a second provider request. These caps reduce accidental consumption, but cannot guarantee a spending limit or identify every bot.
- The interface uses React text rendering with no raw HTML from listings, documents or models. The model cannot run commands or tools. Prompt rules reduce unwanted behaviour but cannot guarantee accurate or safe answers.
- The application and static Vercel configuration include a restrictive Content Security Policy, anti-framing, content sniffing prevention, referrer control and restricted device permissions. The Java filter sets HSTS on secure requests. Localhost runs over HTTP.
- The browser extracts PDF, DOCX and text files locally with extension, type/signature, size and document limits. There is no resume upload endpoint on the server. Sensitive details can still be shared intentionally through the cloud preview, backup export, drafts or voice services. Review private data before proceeding.
- No runtime SQL is built from visitor input. Supabase is optional, with row-level security and no anonymous table privileges. The service role is powerful. Restrict its use to a trusted refresh environment. Never give a service-role key to the client.
- The fetch process uses a maintainer-defined list of sources. Visitors cannot nominate URLs for the server to retrieve. The public app opens source links in separate tabs with HTTPS validation and isolation.
- Production JS bundles are minified, local identifier names are shortened and source maps are disabled. Private service logic stays on the server. Browser-delivered code and visuals are still inspectable and copyable. No obfuscator can prevent this. Keep this full ZIP and the Git repository private.
- `npm run guard` checks build contents, common credential patterns without printing possible values, headers, dependency pins and catalogue parity. `npm audit` checks npm advisories. The workflows add build checks, weekly updates via Dependabot and an optional scheduled public catalogue refresh.

## Before exposing the service publicly

1. Deploy only the intended build assets or a packaged backend. Exclude local files and sample credentials. Use TLS, provider-side quotas and allow only the expected public origin.
2. Set up host-level bot and DDoS controls. Add managed challenges at the edge for abnormal traffic. Use shared rate-limit storage across instances. Configure trusted proxy handling so a forwarded address cannot be spoofed. Current in-memory limits are intended for one process.
3. Enable repository secret protection when available, restrict write rights and review CI permissions. Updating dependencies requires review and a fresh build. CI does not patch live deployments automatically.
4. Review privacy notices, third-party content licences and data source permissions. Provide opt-in consent and a retention policy if you later add account sync.
5. Run the documented checks against your own build before releasing. No external firewall, production monitoring, CAPTCHA, managed bot detection, private repository, deployment or domain is provisioned here.

If credentials are accidentally committed, revoke them at the provider and replace them. Report problems privately and avoid including credentials or real resumes.
