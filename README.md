# CareerHub

**[Open the live demo](https://careerhub-azure.vercel.app/)** · [Resume builder](https://careerhub-azure.vercel.app/#/builder) · [ATS checker](https://careerhub-azure.vercel.app/#/ats) · [Local setup](#local-development-setup)

CareerHub helps students find internships, tailor a resume to a job description and track applications. The live demo runs in your browser without a sign-up, installation or API key.

## Watch the résumé check in 20 seconds

[![CareerHub demo: upload a sample PDF, see résumé readiness, then compare it with a job description](docs/careerhub-resume-demo.gif)](https://careerhub-azure.vercel.app/#/ats)

**[Try the ATS checker](https://careerhub-azure.vercel.app/#/ats)** · The walkthrough uses a fictional résumé. Readiness checks the résumé on its own; Job Match compares it with a specific job description. Both scores are calculated in the browser and are not employer ATS scores.

## Try it in two minutes

1. Open [Internships](https://careerhub-azure.vercel.app/#/internships), choose a listing and check the original posting for eligibility and deadlines.
2. Select **Track** to record a follow-up date. You can download a calendar reminder from the [application tracker](https://careerhub-azure.vercel.app/#/applications).
3. In **Resume builder**, enter a name and at least one section. Choose Modern or Classic, then select **Download PDF**. For Hindi and other scripts outside Western European text, use **Print / PDF → Save as PDF**.
4. Choose **Check ATS match** or upload an existing resume. Review the extracted text and the **Resume readiness** score. For a separate **Job Match** estimate, paste the full job description and select **Scan resume**. Changes invalidate the previous match result.

### How to read the match score

The estimate considers recognised job skills (up to 50 points), skills linked to specific action lines (up to 30), and resume structure (up to 15). Five points are left unscored because a local text tool cannot assess all employer criteria. A keyword list alone is not evidence of experience. A short, unreadable resume or an incomplete job description can produce feedback without a score.

The score is a local writing aid, not the employer’s ATS score, a verification of claims or a hiring prediction.

## Features

| Goal | Tools |
| --- | --- |
| Find opportunities | Search jobs, internships, scholarships and hackathons. Save listings and open the original source. |
| Choose a course | Filter courses and certificates separately to distinguish free learning from free credentials. |
| Prepare a resume | Preview two layouts, export a text-based PDF and review contact details, structure and measurable results. |
| Practise interviews | Try Interview Practice, daily questions, project ideas and career roadmaps. |
| Get guidance | Ask the [Career assistant](https://careerhub-azure.vercel.app/#/assistant) in English, Hindi or Hinglish. Press Enter for local tips or Shift + Enter for a new line. |

## Tech stack

| Layer | Implementation |
| --- | --- |
| Interface | React, Tailwind CSS, Lucide icons and esbuild |
| Document processing | PDF.js for PDF text, fflate for DOCX and a local PDF exporter |
| Hosting | Vercel serves the static build from `dist/` |
| Catalogue | Node.js refresh scripts, GitHub Actions and an optional Supabase PostgreSQL archive |
| Optional servers | Node.js for local development or Java 21 with Spring Boot for a separate backend |

**Where your data goes.** Saved drafts, bookmarks and applications stay in your browser profile. Use **Settings → Export backup** before moving to another browser or clearing site data. The Supabase archive stores public catalogue data only. The live demo offers local guidance. Cloud feedback requires a separately configured server and explicit consent.

## Local development setup

Use **Node.js 24 LTS** (minimum 22.13). The repository includes a prebuilt interface, so you can start it without installing packages.

```sh
git clone https://github.com/hriti1k/CareerHub.git
cd CareerHub
node server/start.mjs
```

Open [localhost:3000](http://localhost:3000) on the same computer. If that port is busy, use the URL printed in the terminal. Stop the server with **Ctrl+C**. The [hosted demo](https://careerhub-azure.vercel.app/) runs independently of this terminal.

On Windows, double-click `START-WINDOWS.bat` or follow the [Hinglish quick start](START-HERE.txt). Open the project folder in VS Code and start the server before opening the site.

<details>
<summary>All 15 tools and examples</summary>

| Tool | Things to try |
| --- | --- |
| Certificate finder | Separate free credentials, free learning, paid exams and unconfirmed fees. Filter by provider, level or assessment. |
| Internship finder | Filter by location, region, work mode or provider and open the original posting. |
| Job finder | Find early-career jobs and explore employer boards. Verify location and eligibility on the source. |
| Resume analyser | Extract selectable text from PDF, DOCX or TXT, review text-readability checks and inspect recognised skills. |
| ATS checker | Scan readable text against a complete job description and see missing skills, unsupported mentions and evidenced matches. |
| Resume builder | Use five guided steps with helpers for education, projects, experience, certifications and optional spoken languages. Preview or review line edits, then download a selectable A4 PDF or text. Use system printing for other scripts. |
| Career roadmap | Choose one of eight roles and follow its four-week placement plan. Save completed milestones locally and download the checklist. |
| Placement prep | Practice 50 levels of 30 explained questions per track, including DSA, DBMS, Operating Systems and Networking. The mixed track samples from subject banks; banks include deterministic practice variants. All levels are open; recommendations and completion labels use locally saved attempts. |
| Scholarship finder | Browse Indian government and private scheme directories by education level and sector. Latest requirements belong to the issuing body. |
| Course finder | Browse learning resources and selected Microsoft Learn paths. Some optional labs or exams can cost money. |
| Career assistant | Ask for topic-based local tips in English, Hindi or Hinglish. The newest reply appears above the composer. Enter sends a local question, Shift + Enter adds a line. Only the last 10 turns are kept while on this screen. Optional cloud mode handles broader questions. |
| Application tracker | Record status, notes, source and follow-up date. Export CSV and import an ICS file into your calendar for reminders. |
| Interview Practice | Practice 50 levels of 20 prompts spanning HR, Java/backend, frontend, and data. Type or use supported speech services, compare against a practice rubric, and pick any level, with a recommendation for where to practise next. Progress is local. |
| Hackathon finder | Browse official event and coding-contest directories, including NASA Space Apps, MLH, AtCoder and CodeChef. Check each organiser for registration dates, fees and eligibility. |
| Project ideas | Browse 135,807 briefs across 12 technology options and three levels, with targeted paths for Java, JavaScript, Python, data science, C, C++, C#, TypeScript, Go, Kotlin, Rust, and SQL. Includes 1,038 starter and original briefs plus skill labs drawn from 167 scenarios and 25 skill tracks; available tracks depend on the technology. Filter by technology, level, track, scenario and keyword, then page through results or export a brief. |

Use Ctrl+K (Cmd+K on macOS) for global search. Click a resource title to see details, bookmark, share or track it. A separate arrow opens the source directly. External providers may require their own accounts.

</details>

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

The dashboard reads `dist/catalog.json`. Check Settings for the snapshot timestamp and any provider errors.

- The quick server checks the snapshot age at startup and hourly. After 6 hours, it refreshes supported public sources in the background while running. Set `AUTO_REFRESH=0` in a local `.env` file to disable background refresh. No service is installed. Closing the terminal stops the server and its timer.
- Open dashboards read the local catalogue every two minutes. New means first seen here within seven days, not the provider publication date. Selected CS50 course links and known tracks are checked against official FAQ wording. A free certificate label requires matching evidence. Internship listings do not guarantee a stipend or zero fees. Always check the source. This is limited to supported providers and available feeds.
- Certificate refresh also checks HackerRank’s public assessments, IBM SkillsBuild’s public digital badges for general learners, and the Infosys Springboard partner catalogue on SWAYAM Plus. Infosys entries require an explicit certificate-provider field on the individual course page. This does not cover courses behind a login, and these feeds do not infer credential fees. A new badge in CareerHub means first discovered here, not that a provider launched it that day.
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
- Local resume analysis and role matching are heuristics. They do not certify ATS compatibility, judge visual design, verify credentials or contact an employer. The estimate is withheld if the text or job description is insufficient. No scanner result predicts hiring decisions. The mock-interview rubric checks four writing cues, not factual accuracy.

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

Vercel can build the static frontend using `vercel.json`, `npm run build` and `dist`. This mode provides local tools. For cloud AI, serve the packaged Spring app on a Java host with `BIND_ADDRESS`, `PORT`, provider environment variables and `CAREERHUB_ORIGIN` set to the exact public HTTPS origin without a trailing slash. Terminate TLS and add a trusted edge rate limiter. Keep the Node quick server local. Review `SECURITY.md` and `TEST-REPORT.md` before deployment.

### English Speaking Practice

Open **English Speaking Practice** from the dashboard or All Career Tools.
Use Learning mode for feedback after a turn or Interview mode for a three-turn recap.
The optional camera is a local preview only. Read prompts without a microphone,
or opt into browser dictation (which may use the browser's speech service).
The two puzzle builders offer 400 words and 400 sentences across three levels,
with hints, spoken examples, and a jump-to-puzzle control.
Asha's voice uses on-device voices when available. Text practice, the word and
sentence games, and the browser-local retry list do not need an API key.

Use Dictate answer to create an editable transcript, or type. The on-device
review gives feedback on common grammar patterns and lets you retry or save a
correction. Use slow playback to listen and repeat. It doesn't judge your
pronunciation, and CareerHub doesn't upload or store microphone clips.
Browser dictation may use a browser speech service. Round One and Interview
Practice are unchanged.

Optional AI text feedback uses the same server-side OpenRouter key as Round One.
The free model router sees the question and submitted typed or dictated text only,
with explicit opt-in. If unavailable, the site uses browser feedback. No recording,
video or pronunciation score is sent or provided, and the old clip endpoint is retired.

Hands-free conversation is opt-in in Speaking Learning mode. Asha reads the
question, then browser dictation listens to one answer, and submits that
transcript when speech ends. Asha reads one correction or a clarity note before
the next question. Press Pause anytime. The microphone does not stay open
during playback or feedback; losing microphone/voice support, silence or leaving
the visible page pauses the flow. Use manual dictation or typing if the browser
does not allow automatic mic turns.
