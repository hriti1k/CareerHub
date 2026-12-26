# CareerHub

Student career workspace with 15 tools. Open `START-HERE.txt` for Windows instructions in Hinglish. This folder includes editable React source, the compiled interface, two server options, tests, sample configuration and an optional public-data database schema.

## Run the packaged version

Use Node.js 24 LTS, or a recent Node 22 release (22.13+). Extract the archive and open the folder that contains `package.json` in VS Code. No dependency installation is required to use the bundled build.

```sh
node server/start.mjs
```

Alternatively run `npm start`, press F5 with the bundled VS Code launch configuration, or double-click `START-WINDOWS.bat`. Open http://localhost:3000 in a current desktop browser. If the port is busy, use the URL printed in the terminal. Stop with Ctrl+C. The quick server only listens on this computer. Consistently use the same host, port and browser profile to see saved data.

Keep the whole folder together. Loading `dist/index.html` through a file URL or using Live Server bypasses the expected server. If a Windows terminal blocks npm.ps1, use `npm.cmd` or run the Node command above.

## What works locally

| Tool | Things to try |
| --- | --- |
| Certificate finder | Separate free credentials, free learning, paid exams and unconfirmed fees. Filter by provider, level or assessment. |
| Internship finder | Filter by location, region, work mode or provider and open the original posting. |
| Job finder | Find early-career jobs and explore employer boards. Verify location and eligibility on the source. |
| Resume analyser | Extract selectable text from PDF, DOCX or TXT, review eight checks and inspect recognised skills. |
| ATS checker | Paste one job description for an explainable overlap estimate with missing skill suggestions. |
| Resume builder | Edit a single-column resume, choose Modern or Classic, save a local draft, download a selectable A4 PDF directly, export text or use system printing for other scripts. |
| Career roadmap | Select one of eight role-based checklists. Follow resources, mark completed milestones and download the plan. |
| Placement prep | Answer 20 original questions with explanations, subject filters, saved progress and a daily question. |
| Scholarship finder | Browse Indian government and private scheme directories by education level and sector. Latest requirements belong to the issuing body. |
| Course finder | Browse learning resources and selected Microsoft Learn paths. Some optional labs or exams can cost money. |
| Career assistant | Ask for topic-based local tips in English, Hindi or Hinglish. The newest reply appears above the composer. Enter sends a local question, Shift + Enter adds a line. Only the last 10 turns are kept while on this screen. Optional cloud mode handles broader questions. |
| Application tracker | Record status, notes, source and follow-up date. Export CSV and import an ICS file into your calendar for reminders. |
| Mock interview | HR, Java/backend, frontend and data practice. Use typed answers or supported speech services. Compare with the rubric. |
| Hackathon finder | Browse event portals and upcoming Codeforces programming contests. The contest time is the scheduled start. |
| Project ideas | Tailor six project briefs to a stack and level. Export the brief or ask the optional AI to expand it. |

Use Ctrl+K (Cmd+K on macOS) for global search. Click a resource title to see details, bookmark, share or track it. A separate arrow opens the source directly. External providers may require their own accounts.

## Editing and testing

```sh
npm ci
npm run dev
```

The dev command rebuilds on changes to `src`, `public` and `data`. Refresh the browser when the terminal prints Ready. If dependencies are absent the dev command serves the prebuilt version. Run the commands below after editing the source.

```sh
npm run build
npm test
npm run guard
npm audit
npm outdated
```

The build requires npm dependencies. The included tests, local server, public feed refresh and release guard use Node built-ins. `npm outdated` can exit nonzero when updates exist. Review upgrades before applying them.

- `src/main.jsx` holds navigation and local state. `Discover.jsx` contains search and the dashboard. `Learn.jsx` and `study.js` contain learning tools and practice material.
- `src/Resume.jsx` and `files.js` handle resume production and import. `core.mjs` is shared local logic. `Personal.jsx` holds the tracker and preferences.
- `src/styles.css` holds both colour modes and print styling, with Tailwind utilities. The hero illustration and icon are bundled. No remote font request is needed.
- `dist` is replaceable build output. `dist/THIRD-PARTY.txt` and files next to the bundles contain third-party notices.

## Public catalogue and freshness

```sh
npm run refresh
npm run check:links
```

The shipped snapshot was collected on 22 December 2026. It has 307 entries including course and certificate views of the same programmes. An entry can be a provider directory, training path, advertised role or contest. It is not a count of open jobs. The initial collection includes 186 job entries, 31 internship entries, 19 certificate resources, 53 course resources, 6 scholarship directories and 12 contest or hackathon resources. Counts will change.

- The quick server checks the snapshot age at startup and hourly. After 6 hours, it refreshes supported public sources in the background while running. Set `AUTO_REFRESH=0` in a local `.env` file to disable background refresh. No service is installed. Closing the terminal stops the server and its timer.
- Open dashboards read the local catalogue every two minutes. New means first seen here within seven days, not the provider publication date. Selected CS50 course links and known tracks are checked against official FAQ wording. A free certificate label requires matching evidence. Internship listings do not guarantee a stipend or zero fees. Always check the source. This is limited to supported providers and available feeds.
- Employer sources are selected Greenhouse boards for Canonical, Databricks, GitLab, Razorpay and Stripe. The script prioritises India, international early-career roles and internships. Selected paths come from the Microsoft Learn catalogue API. Programming contests come from Codeforces. Titles and work modes may use keyword-based classification.
- `data/resources.mjs` holds curated links. Selected provider pages have narrow fee checks for CS50, HP LIFE, NPTEL and the Helsinki course. A matching phrase is only an aid. Unsupported or changed terms require a provider check. A free CS50 course certificate and a paid identity-verified edX credential are distinct.
- Fee evidence times out after 48 hours. A failed feed can keep earlier results for up to 7 days. Job, internship and contest feed entries older than 7 days are hidden. Known contest start times expire automatically. Provider directories remain accessible. Openings can close sooner.
- The link checker only requests headers for the fixed curated list. Redirects, unavailable pages and hosts that refuse checks need human review. A reachable link says nothing about eligibility, tuition or an opening. No automated fee or scholarship guarantee is provided.
- Review source terms and attribution before public distribution. Check each scholarship and internship at its source. Salary, stipend and dates are not inferred if the feed does not provide them.
- GitHub Actions configuration includes a refreshes at 01:18, 07:18, 13:18 and 19:18 UTC, weekly link checks and build checks. It only runs in a repository with Actions enabled and sufficient branch permissions. Automated pushes require write permission. The local ZIP does not create a repository or deployment.
- Optional Supabase archive: apply `backend/supabase.sql` in your project and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as private environment variables for the refresh process. The service key stays out of the browser. This is a one-way catalogue archive. The UI reads the bundled JSON. Personal records never sync through Supabase.

## Optional AI

Cloud AI starts disabled. The assistant uses local rules until you configure a server key. To enable the Node integration, copy `.env.example` to `.env`, enter a provider key on your own computer and restart the server. Never put secrets in `src`, `public`, `dist`, screenshots or shared ZIPs.

- Gemini uses `GEMINI_API_KEY` and `GEMINI_MODEL`. Set an available text generation model for your account. The example model can become unavailable.
- OpenRouter uses `OPENROUTER_API_KEY` and `openrouter/free`. Configure one provider or both. When both are configured a failed Gemini request can fall back to OpenRouter. Availability, model routing, retention, free quotas and billing are controlled by providers. Leave keys blank for offline guidance and no cloud inference calls.
- Cloud actions show a confirmation and preview. Only send material you can share with the configured providers. The server accepts up to 8,000 characters per request. Responses are displayed as plain text. Check any claim independently.
- Local resume analysis and estimated ATS matching are heuristics. The estimate is 70% recognised skill overlap and 30% checklist coverage. It is withheld if no target skills are recognised. Text extraction cannot judge visual design. No scanner result predicts hiring decisions. The mock-interview rubric checks four writing cues, not factual accuracy.

## Resume and data privacy

- Resume file input is limited to 3 MB and 10 PDF pages. DOCX handling reads the main document only. Scans, password protection, complex layouts, headers, text boxes and unusual fonts may require manual paste. Confirm the extracted text. Use A4 and turn off browser headers and footers for the resume printout.
- Review text, unsaved drafts and conversations stay in the tab. Saving a builder draft creates an unencrypted local copy. Bookmarks, progress, preferences, recent items and applications use browser local storage. Avoid shared profiles. Use Settings to export, import or erase your data. Backup JSON and CSV may include personal information.
- Voice features depend on browser permissions and speech services that may process data outside your device. No voice service is necessary for text mode. Calendar files need to be imported by you.

## Optional Java server

The included Spring Boot project serves the same frontend and AI API. Use a JDK 21+ and Maven 3.9+. From the CareerHub root run

```sh
mvn -f backend/pom.xml clean package
java -jar backend/target/careerhub-1.0.0.jar
```

Open http://localhost:8080. The Maven build embeds the current `dist`. Rebuild the JAR after refreshing the catalogue or changing the frontend. The Java version uses the process environment, not the Node `.env` loader or its timer. The `ecj` Maven profile is an optional Eclipse compiler alternative. The project was packaged and smoke-tested using Java 21 and this profile. No JAR or dependency cache is needed for the Node quick start.

## Deployment boundaries

Use a private repository to keep the source private. Vercel can build the static frontend using `vercel.json`, `npm run build` and `dist`. This mode provides local tools. For cloud AI, serve the packaged Spring app on a Java host with `BIND_ADDRESS`, `PORT`, provider environment variables and `CAREERHUB_ORIGIN` set to the exact public HTTPS origin without a trailing slash. Terminate TLS and add a trusted edge rate limiter. Keep the Node quick server local. Review `SECURITY.md` and `TEST-REPORT.md` before deployment. No hosting account, external provider or paid service has been activated by this archive.
