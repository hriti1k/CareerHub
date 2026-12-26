# CareerHub local test report

Build date 22 December 2026. Tested in a Linux workspace with Node 24, npm 11, a headless Chromium browser and a Java 21 runtime.

| Check | Result |
| --- | --- |
| React + Tailwind production build | Passed. Compiled assets and local fonts in dist. |
| Node tests | 14/14 passed. Run `npm test` from the project folder. |
| Release guard | Passed for the packaged files. |
| npm audit | 0 known npm advisories reported for the lockfile at the time of testing. |
| npm outdated | Tailwind 3.4.19 is pinned for the v3 build pipeline. Version 4 is a separate major migration. |
| Catalogue refresh | The live refresh script completed with 307 total resources on the test date. Availability changes. |
| Curated resource links | 43 of 51 resource entries returned HTTP 200. Six returned 403 and two returned 503. These are marked for rechecking. Some entries share a URL. Reachability is separate from course, fee and application verification. |
| Browser navigation | All 15 tools counted. Home, tools, individual features and settings opened at 390px and 1300px widths without document-level horizontal overflow. |
| Browser interactions | Java search, free certificate filter, bookmarks, application creation, status changes, saved theme and roadmap progress checked. |
| Resume workflow | Sample PDF, DOCX and TXT imports yielded expected text. Generated a print PDF with selectable text. Checked keyword matching and draft handoff to ATS. |
| Practice | Completed a quiz item, ran local mock interview feedback, switched project briefs and requested a local assistant tip. |
| Java server | Compiled and packaged with Maven 3.9.11 and the ECJ profile on Java 21. Checked HTTP responses for home, JS, PDF worker, catalogue, font and API status. AI returned unavailable when credentials were omitted. |
| AI provider fallback | Simulated provider responses in a unit test. No real cloud key or personal resume was used. |

The checked pages with restricted or unavailable responses were AWS, Oracle, NITI Aayog, Infosys graduate hiring, TCS, the UP scholarship site, AICTE student schemes and Devpost.

Windows launcher execution, physical mobile devices, live cloud generation, speech recognition, hosted workflows, Supabase, third-party application forms, calendar app notifications and public deployment were not tested. Browser checks used sample data. This report is not a penetration test, assurance of current listings or certification of security.

## Resume and catalogue update (26 December 2026)

The entries above refer to the original release. For this update, 21 Node tests passed, including extraction from both generated PDF styles, score calculation and discovery fixtures. The PDF reader warned about standard font loading under Node but extracted the test text. The local HTTP server served the app, reader, worker and standard font. The release guard passed. Three fixture refreshes verified deduplication, preserved discovery dates and certificate withdrawal. Live provider results, DOCX uploads, the Windows browser UI and a fresh npm rebuild were not verified for this revision. The bundled frontend was updated alongside the source.

## Career assistant follow-up fix
The 21 Node tests and release guard passed again. A separate simulated component check exercised 15 local turns, keyboard input, transcript scroll offsets, delayed cloud callbacks, draft preservation and clearing. Browser and mobile keyboard rendering were not exercised on physical devices.
