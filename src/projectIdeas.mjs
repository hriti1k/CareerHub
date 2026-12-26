import { languageProjects } from './projectLanguageOptions.mjs'
export { skillTracksForStack } from './projectTracks.mjs'
export { projectScenarioLabels } from './projectTracks.mjs'
import { projectTrackLabels } from './projectSkillTracks.mjs'
export { projectTrackLabels } from './projectSkillTracks.mjs'
import { ideas as originalIdeas, stacks, scopes } from './study.js'
import {
  projectSkillDomainCount,
  skillTracksForStack,
  stackProjectTracks,
  stackSkillLabs,
} from './projectTracks.mjs'

// Each brief contains a title, problem, ordered milestones and demo checkpoint.
const newIdeas = {
  Java: {
    Beginner: [
      [
        'Lab equipment checkout',
        'A lab needs to know which devices are available and who has borrowed them.',
        'Equipment list|Check out and return|JUnit tests for invalid returns',
        'Try to check out the same device twice. Show why the second request is rejected.',
      ],
      [
        'Bus pass registry',
        'A campus transport desk needs a simple way to issue and renew student passes.',
        'Pass records|Expiry and renewal rules|Search by route',
        'Renew an expired sample pass and verify that renewing it twice does not add duplicate records.',
      ],
      [
        'Personal reading queue',
        'Readers need one place to track what to read, what they finished and what they want to revisit.',
        'Book records|Status changes|CSV export',
        'Move a book from queued to completed, then verify the exported fields.',
      ],
      [
        'Canteen order calculator',
        'A small canteen needs consistent bill totals for sample pickup orders.',
        'Menu and quantities|Totals with BigDecimal|Tests for discounts and invalid quantities',
        'Show why decimal arithmetic matters on a three-item order with a discount.',
      ],
      [
        'Club dues register',
        'A campus club needs to track who paid and avoid recording the same receipt twice.',
        'Member records|Payment validation|Balance summary and CSV export',
        'Record one fictional payment twice and verify that the total only changes once.',
      ],
      [
        'Practice tournament scoreboard',
        'Organizers need standings that handle ties consistently.',
        'Match entry|Points and tie-break rules|Sorted standings with JUnit tests',
        'Enter two tied teams and show how the next tie-break rule resolves the order.',
      ],
      [
        'Parking fee kiosk',
        'A parking counter needs to calculate fees for sample stays that cross midnight.',
        'Entry and exit timestamps|Duration and fee rules|Receipt and date-boundary tests',
        'Compare a 20-minute stay with a stay that crosses midnight without counting an extra day.',
      ],
    ],
    Intermediate: [
      [
        'Inventory reservation API',
        'A shop wants to reserve stock without accepting orders it cannot fulfill.',
        'Spring Boot endpoints|PostgreSQL transactions|Reservation release and integration tests',
        'Send two reservations for the last unit and verify that stock never goes below zero.',
      ],
      [
        'Order return workflow',
        'A shop needs returns that follow consistent and auditable steps.',
        'Order and return models|Valid status transitions|Timeline and integration tests',
        'Try to refund an unapproved return and show the rejected transition in a test.',
      ],
      [
        'Exam seat planner',
        'An exam coordinator needs to allocate seats without collisions or overfilled rooms.',
        'Room and roster imports|Capacity-aware allocation|Conflict reporting and CSV export',
        'Plan a session with one duplicate student and too few seats, then inspect the report.',
      ],
      [
        'Equipment maintenance log',
        'A workshop wants to prioritize inspections and view a machine’s service history.',
        'Asset and inspection APIs|Filtered maintenance queue|PostgreSQL reports and integration tests',
        'Mark an inspection overdue, complete it and confirm that the next due date recalculates.',
      ],
      [
        'Museum ticket booking API',
        'A museum needs to sell time slots without admitting more visitors than a room holds.',
        'Spring Boot slot listing|Capacity checks in PostgreSQL|Cancellation and integration tests',
        'Book the last seat, demonstrate a rejected overbooking and confirm a cancellation frees the seat.',
      ],
      [
        'Club membership renewal portal',
        'Club officers need reminders about expired memberships and a record of renewals.',
        'Member and plan APIs|Expiry rules|Renewal history and summary queries',
        'Renew an expired membership and verify both the new expiry and the old history entry.',
      ],
      [
        'Delivery zone pricing service',
        'A local delivery team needs predictable fees for orders across configured neighborhoods.',
        'Zone and order models|Rule-based quotation API|Test boundary postcodes and surcharges',
        'Quote sample orders on either side of a zone boundary and explain the rule that was applied.',
      ],
    ],
    Advanced: [
      [
        'Reliable notification queue',
        'Transient delivery failures should not lose notifications or send them twice.',
        'Database outbox|Retry schedule and idempotent delivery|Metrics and failure tests',
        'Use a local test sender that fails once, then confirm recovery without a duplicate.',
      ],
      [
        'Ledger reconciliation service',
        'An accounts team needs to match internal entries against a statement and flag discrepancies.',
        'BigDecimal imports|Matching and exception queue|Audit history and reconciliation tests',
        'Reconcile synthetic records with one duplicate amount and one missing payment.',
      ],
      [
        'Multi-tenant help desk',
        'Independent clubs need separate workspaces and access to only their own tickets.',
        'Tenant-aware service layer|Role-based Spring Security|Integration tests for tenant isolation',
        'Create two synthetic club accounts and verify neither can open the other’s tickets.',
      ],
      [
        'Room booking waitlist',
        'Members need a fair waitlist when rooms are fully booked.',
        'Transactional booking|Ordered waitlist promotion|Concurrency and cancellation tests',
        'Cancel a booking while two users join the waitlist and verify a single promotion.',
      ],
      [
        'Batch invoice import',
        'An accounts team needs bulk imports that can resume safely after a failed batch.',
        'Spring Batch chunk processing|Row error reports and checkpoints|Idempotent imports and restart tests',
        'Stop a synthetic import after two chunks and verify the resumed job records each invoice once.',
      ],
      [
        'Subscription billing simulator',
        'A subscription team wants to test renewal and proration rules before using real billing.',
        'Subscription state model|Proration with BigDecimal|Idempotency and billing-period tests',
        'Upgrade a fictional subscription halfway through a month and retry the event without double-charging.',
      ],
      [
        'Audit trail for record approvals',
        'An operations team needs to see who approved each record and when it changed.',
        'Append-only approval history|Role checks and transition guards|Audit queries and integration tests',
        'Approve a test request as a reviewer and show that the requester cannot approve their own record.',
      ],
      [
        'Rule-based dispatch simulator',
        'A dispatch desk needs to compare job assignment policies before changing how work is allocated.',
        'Priority queues and simulated clocks|Pluggable assignment strategies|Wait-time metrics and stress tests',
        'Replay the same sample jobs under two policies and compare waiting time for urgent and normal jobs.',
      ],
    ],
  },
  JavaScript: {
    Beginner: [
      [
        'Campus event shortlist',
        'Students want to filter campus events and keep a small list to revisit.',
        'React event cards|Date and category filters|Local saved shortlist',
        'Save two sample events and verify both survive a page reload.',
      ],
      [
        'Recipe portion scaler',
        'A cook needs ingredient quantities for a different number of servings.',
        'Ingredient editor|Portion and unit conversion|Print-friendly view',
        'Scale a three-serving recipe to five and verify fractional quantities remain readable.',
      ],
      [
        'Accessible form playground',
        'A beginner needs a practical example of a form that announces useful errors.',
        'React contact form|Field validation|Keyboard and screen-reader checks',
        'Submit an empty form, correct the first error by keyboard and confirm focus moves predictably.',
      ],
      [
        'Study session board',
        'Students need a simple visual board for upcoming and completed study sessions.',
        'Session cards|Status and subject filters|Local progress summary',
        'Complete a session and verify the subject summary updates and survives reload.',
      ],
      [
        'Campus club directory',
        'New students need a directory of clubs that is easy to browse on their phone.',
        'Responsive club cards|Topic and meeting-day filters|Saved favorites',
        'Find clubs that meet on Friday and verify favorites remain after a refresh.',
      ],
      [
        'Pantry expiry board',
        'Housemates need a quick way to see which ingredients to use first.',
        'Item and expiry form|Sort and group by date|Local persistence',
        'Add one expired item and one due tomorrow, then check the order after reloading.',
      ],
      [
        'Typing practice dashboard',
        'Learners want to compare accuracy across short typing sessions.',
        'Practice prompts and timer|Accuracy calculation|Saved results chart',
        'Type one sample with a correction and explain how the app counts it.',
      ],
    ],
    Intermediate: [
      [
        'Volunteer shift planner',
        'Small events need volunteer signups without assigning someone to overlapping shifts.',
        'React calendar|Node.js signup API|SQLite overlap checks',
        'Try to reserve two conflicting shifts and verify only one is scheduled.',
      ],
      [
        'Community tool lending board',
        'Neighbors need to lend shared equipment and see when it becomes available again.',
        'Searchable equipment list|Borrowing history API|Returns and availability filters',
        'Return a sample tool and verify its availability updates in two views.',
      ],
      [
        'Public feedback board',
        'A project team needs to review suggestions without counting one vote many times.',
        'React idea board|Node.js voting endpoints|SQLite uniqueness and API tests',
        'Vote twice from the same demo account and confirm the count only increases once.',
      ],
      [
        'Workshop registration desk',
        'An organizer needs a registration view that handles capacity and cancellations.',
        'Registration form|Capacity-aware API|Check-in and attendance export',
        'Fill a workshop to capacity, cancel one registration and confirm a new spot opens.',
      ],
      [
        'Community equipment swap map',
        'A community group needs to browse nearby swap events without publishing volunteers’ home addresses.',
        'React map using synthetic venue points|Node.js events API and distance filter|List fallback and accessible controls',
        'Filter sample venues by distance and verify the same results appear in map and list views.',
      ],
      [
        'Team equipment checklist',
        'Event teams need assigned checklists that explain which items are still missing.',
        'React assignment view|Node.js update API|SQLite status queries and export',
        'Assign a missing item to a teammate and verify the next exported list reflects the update.',
      ],
    ],
    Advanced: [
      [
        'Offline field notes',
        'Volunteers with weak connectivity need drafts to survive a loss of internet.',
        'IndexedDB drafts|Queued sync with retry|Conflict and offline browser tests',
        'Edit while offline, reconnect and resolve a conflicting edit without losing either draft.',
      ],
      [
        'Realtime team room',
        'A team needs a shared board that stays consistent across multiple browser tabs.',
        'WebSocket events|Versioned state updates|Reconnection and event-order tests',
        'Disconnect one tab, edit in another and verify the returning tab catches up.',
      ],
      [
        'Collaborative checklist',
        'Multiple people should be able to update one checklist without overwriting each other.',
        'Per-item versioning|Optimistic interface and conflict UI|Contract and end-to-end tests',
        'Edit the same item in two tabs and show both the winning edit and the conflict notice.',
      ],
      [
        'Release health dashboard',
        'A team needs a summary of its own deployment history without exposing credentials.',
        'Signed-in server fetch for owned data|Cached job status and pagination|Synthetic fixture and rate-limit tests',
        'Use mock build results to show pass, pending and fail states during a refresh.',
      ],
      [
        'Frontend performance lab',
        'Developers need to measure whether UI changes improve a page rather than trusting a single run.',
        'Controlled sample pages|Repeatable browser measurements|Compare median metrics and report variation',
        'Run both versions several times with the same fixture and identify one optimization that did not help.',
      ],
      [
        'Versioned form builder',
        'Teams need to change forms without breaking reports for older responses.',
        'Schema-driven React forms|Immutable draft and published versions|Submission validation and export tests',
        'Publish a new required field and verify old response data remains viewable under its original schema.',
      ],
      [
        'Browser-based CSV workspace',
        'Users need to explore big local files without freezing the page or sending them to a server.',
        'Web Worker parser|Virtualized rows and cancellation|Progress updates and large-fixture tests',
        'Load a synthetic large CSV and show that a filter and the cancel button remain responsive.',
      ],
    ],
  },
  Python: {
    Beginner: [
      [
        'Folder report generator',
        'A learner needs to understand which file types use storage in a sample folder.',
        'Pathlib traversal|Extension and size summary|CSV report and fixture tests',
        'Run on a test folder with empty files and nested folders, then compare expected totals.',
      ],
      [
        'Campus marks import checker',
        'A tutor needs a quick check for malformed rows before importing results.',
        'CSV reader|Column and score validation|Clean file and rejected-row report',
        'Process fake results with two bad rows and explain each rejection.',
      ],
      [
        'Flashcard review CLI',
        'A learner wants a small tool that prioritizes cards they keep missing.',
        'Deck import|Answer history and ranking|JSON progress file',
        'Miss two sample cards and verify they rise to the top on the next review.',
      ],
      [
        'Grocery unit price comparator',
        'A shopper wants to compare different package sizes using the same unit.',
        'Sample price input|Quantity conversion|Sorted results and edge tests',
        'Compare three fictional packs and verify the cheapest per 100 grams is identified.',
      ],
      [
        'Personal time audit CLI',
        'A learner wants to see where tracked time goes without sharing their calendar.',
        'CSV time log reader|Overlap and duration checks|Weekly summary by activity',
        'Import a synthetic log with overlapping sessions and show which entries were flagged.',
      ],
      [
        'Course outline exporter',
        'Students need a tidy checklist from syllabus topics written in a plain text file.',
        'Parse unit headers|Normalize and group topics|Export Markdown and test malformed lines',
        'Import a made-up syllabus with a duplicate heading and inspect the resulting checklist.',
      ],
      [
        'Simple habit streak report',
        'Learners want to track consistency without confusing multiple logs on one day with separate days.',
        'Read CSV events|Deduplicate calendar dates|Longest and current streak tests',
        'Add two entries on one date and a gap the next day, then verify both streak values.',
      ],
    ],
    Intermediate: [
      [
        'Document metadata catalogue',
        'A small team needs a searchable inventory of local documents without uploading them.',
        'Metadata extraction|SQLite search index|FastAPI browse and update endpoints',
        'Index a synthetic folder, rename one document and verify the catalogue updates.',
      ],
      [
        'Recipe ingredient planner API',
        'Meal planners need a combined shopping list from several recipes.',
        'FastAPI recipe endpoints|Ingredient normalization|Aggregated shopping list and API tests',
        'Combine two sample recipes using the same ingredient in different units.',
      ],
      [
        'Community garden log',
        'Garden volunteers need to see watering history and identify skipped tasks.',
        'FastAPI task records|SQLite history and date filters|Weekly report and integration tests',
        'Log fictional garden visits and verify the report flags plants missed this week.',
      ],
      [
        'API response change tracker',
        'Developers want to spot accidental breaking changes between saved versions of their own API.',
        'Load local JSON fixtures|Compare fields and value types|Readable diff report and pytest coverage',
        'Remove a field from a sample response and verify it appears as a breaking change.',
      ],
      [
        'Calendar availability merger',
        'An organizer needs overlapping free times across sample schedules.',
        'Read calendars and normalize time zones|Intersect free intervals|Export slots and test edge cases',
        'Compare two sample calendars in different time zones and verify an overlapping slot in local time.',
      ],
      [
        'Volunteer attendance importer',
        'An event team needs to merge attendance sheets with inconsistent names and repeated records.',
        'CSV normalization|Stable matching with review queue|SQLite report and fixture tests',
        'Import two synthetic files with a duplicate and an ambiguous match, then inspect what is flagged.',
      ],
      [
        'Local dataset preview API',
        'An analyst needs to inspect a CSV before loading the full dataset into a notebook.',
        'FastAPI upload and bounded sampling|Column type and missing-value estimates|Preview endpoint and malformed-file tests',
        'Preview a synthetic file with mixed-type columns and show which columns require cleaning.',
      ],
    ],
    Advanced: [
      [
        'Resumable file conversion queue',
        'A team needs batch conversion jobs that can recover from an interruption.',
        'FastAPI jobs API|Worker and persisted checkpoints|Retry policy and restart tests',
        'Interrupt a synthetic batch and verify completed items are not converted twice.',
      ],
      [
        'Sensor data ingestion service',
        'A dashboard needs consistent readings even when reports arrive late or twice.',
        'Validated ingestion endpoint|Deduplication and timestamp normalization|Aggregates and replay tests',
        'Replay synthetic readings out of order and verify the final hourly counts.',
      ],
      [
        'Public dataset snapshot pipeline',
        'A researcher needs reproducible copies of public CSVs with clear change history.',
        'Schema checks and snapshot manifest|Incremental processing|Retry, rollback and summary reports',
        'Introduce a bad column in a sample feed and verify the previous valid snapshot remains readable.',
      ],
      [
        'Document search with citations',
        'Readers need to find relevant passages in their own notes and verify the source.',
        'Local text indexing|Ranked retrieval with file and line citations|Offline relevance evaluation',
        'Ask a question with no supporting notes and confirm the tool reports no evidence.',
      ],
      [
        'Configuration rollout simulator',
        'Teams want to rehearse how feature settings affect sample cohorts before a rollout.',
        'Versioned configuration and validation|Deterministic cohort assignment|Dry-run reports and regression tests',
        'Change one rule and use a dry run to show which fictional users would move cohorts.',
      ],
      [
        'Transcript subtitle organiser',
        'Editors need a way to check imported subtitle files for overlaps and long lines.',
        'Parse SRT and VTT fixtures|Detect timing and length issues|Export corrections with a change report',
        'Import synthetic captions with an overlap and verify that repaired timestamps remain ordered.',
      ],
      [
        'Local data contract validator',
        'Analysts need to catch malformed data early without sending it outside their workspace.',
        'Declarative schemas and rule engine|Batch validation with useful errors|Check versioned contracts against sample fixtures',
        'Change a required column type and show the exact rows and rules that fail.',
      ],
    ],
  },
  'Data science': {
    Beginner: [
      [
        'Electricity usage explorer',
        'Students want to see how consumption patterns differ by day and hour.',
        'Clean sample readings|Group by weekday and hour|Build an interactive Streamlit chart',
        'Show how one missing hour affects an average and label the gap.',
      ],
      [
        'Campus cafeteria demand dashboard',
        'Staff want to see which dishes sell out during different time windows.',
        'Clean sample sales records|Summarize by dish and time|Dashboard with filters',
        'Compare two lunch periods and note why recorded sales can underestimate true demand.',
      ],
      [
        'City air quality explorer',
        'Readers want to compare monthly air-quality trends without assuming missing values mean clean air.',
        'Clean an open or synthetic dataset|Summarize by city and month|Plot missingness and trends',
        'Show one city-month with incomplete readings and keep it flagged in the chart.',
      ],
      [
        'Book borrowing analytics',
        'A library wants to understand which genres and branches have the most activity.',
        'Import synthetic loan records|Aggregate by genre and branch|Build a Streamlit comparison',
        'Compare two branches using loans per member rather than raw loan counts alone.',
      ],
      [
        'Exam practice score explorer',
        'A learner wants to compare their performance across topics without exposing actual student records.',
        'Import fictional attempts|Summarize by topic and item count|Chart scores and display sample size',
        'Show why a topic with only one answer should be interpreted differently from one with twenty.',
      ],
      [
        'Transit ridership dashboard',
        'A student wants to compare passenger counts by route and time without treating missing trips as empty trips.',
        'Clean open or fictional ridership counts|Group by route and hour|Chart missing data and peak periods',
        'Filter two routes and show how incomplete records change the interpretation.',
      ],
      [
        'Library visit seasonality explorer',
        'A library wants to see when demand is highest and how holidays affect visits.',
        'Clean weekly visitor totals|Compare weekdays and event days|Plot differences and flag sparse groups',
        'Compare two fictional branches without assuming that unequal opening hours are equivalent.',
      ],
      [
        'Sports practice workload chart',
        'A club wants a record of how practice time differs by activity.',
        'Clean synthetic duration logs|Aggregate by week and activity|Report sessions with missing duration',
        'Compare two weeks and show how excluding one incomplete entry changes the total.',
      ],
    ],
    Intermediate: [
      [
        'Bike demand forecast',
        'A bike stand needs to estimate hourly demand ahead of busy periods.',
        'Time-based split|Seasonal baseline and regression model|MAE and error analysis',
        'Compare your model with a last-week baseline on an untouched week.',
      ],
      [
        'Customer review topic explorer',
        'A team needs a readable summary of themes across product reviews.',
        'Clean a public or synthetic dataset|Create TF-IDF features and clusters|Compare clusters with human-labeled examples',
        'Show one cluster that mixes topics and explain where the approach breaks down.',
      ],
      [
        'Course recommendation sandbox',
        'A learner needs course suggestions tied to declared goals rather than popularity alone.',
        'Tag synthetic course records|Compare content-based ranking with a popularity baseline|Inspect explanations for three profiles',
        'Create two fake learners who differ in one skill and compare their recommendations.',
      ],
      [
        'Rental price baseline',
        'A researcher needs a transparent estimate of sample rental prices.',
        'Clean listings and prevent leakage|Train baseline and regression models|Compare MAE by neighborhood',
        'Show where the model performs poorly and why a single overall score hides it.',
      ],
      [
        'Support ticket category classifier',
        'A team needs a starting point for sorting incoming support messages into topics.',
        'Prepare synthetic labeled messages|Compare TF-IDF model with majority baseline|Evaluate per-class F1 and inspect mistakes',
        'Test a message from a rare category and explain one plausible reason for misclassification.',
      ],
      [
        'Open-data entity matching lab',
        'A researcher needs to join two public lists that spell organization names differently.',
        'Normalize names and locations|Compare exact and fuzzy matching|Evaluate precision and recall on labeled pairs',
        'Show a false match between similarly named organizations and add a rule to separate them.',
      ],
    ],
    Advanced: [
      [
        'Demand forecasts with uncertainty',
        'A planning team needs a range of likely demand, not just one number.',
        'Build rolling time splits|Compare point and quantile forecasts|Evaluate interval coverage and errors',
        'Show a forecast interval on a busy week and count how many observations it missed.',
      ],
      [
        'Model drift monitor',
        'A team needs to notice when the incoming data stops resembling training data.',
        'Create a baseline feature report|Compare batches and prediction distributions|Replay synthetic shifts and log alerts',
        'Introduce one shifted feature and show the warning without claiming model failure from drift alone.',
      ],
      [
        'Delivery-delay classification',
        'A delivery team needs to prioritize cases where late arrivals are likely.',
        'Prevent post-outcome leakage|Use chronological validation and class-aware metrics|Calibrate probabilities and review threshold tradeoffs',
        'Compare two thresholds using precision and recall on an untouched time period.',
      ],
      [
        'Search ranking evaluation lab',
        'A catalogue team needs to tell whether a ranking change helps users find items faster.',
        'Create labeled query-document pairs|Compare lexical and learned ranking|Measure MRR and review failed queries',
        'Show a ranking change that helps one query type but hurts another.',
      ],
      [
        'Forecast backtesting comparison',
        'An analyst needs to choose a model that stays reliable across multiple time periods.',
        'Rolling-origin backtests|Seasonal baselines and forecast error tables|Segment-level robustness report',
        'Show how the winning model changes when one unusual week is separated from the rest.',
      ],
      [
        'Recommendation diversity audit',
        'A catalogue team wants useful rankings that do not show every user the same items.',
        'Split synthetic interaction data by time|Compare relevance and catalogue coverage|Analyze tradeoffs across user groups',
        'Show when higher relevance comes with lower catalogue coverage and choose a tradeoff.',
      ],
      [
        'Delivery time uncertainty dashboard',
        'A scheduling team wants to understand where delivery estimates are least reliable.',
        'Build chronological holdout sets|Compare quantile forecasts to a simple baseline|Report coverage by distance band',
        'Check whether a nominal 80 percent interval covers about 80 percent of synthetic long-distance orders.',
      ],
    ],
  },
}

const originalGroups = {
  Java: { Beginner: [0], Intermediate: [4] },
  JavaScript: { Beginner: [1], Intermediate: [2] },
  Python: { Beginner: [3] },
  'Data science': { Intermediate: [5] },
}

export const projectTechnologies = {
  ...stacks,
  ...Object.fromEntries(Object.entries(languageProjects).map(([key, spec]) => [key, spec.label])),
}

function existingIdeasFor(stack, level) {
  if (Object.hasOwn(languageProjects, stack)) {
    const starter = languageProjects[stack].starters[Object.keys(scopes).indexOf(level)]
    return starter ? [starter] : []
  }
  const originals = (originalGroups[stack]?.[level] ?? []).map((index) => originalIdeas[index])
  return [...originals, ...(newIdeas[stack]?.[level] ?? []), ...stackProjectTracks(stack, level)]
}

export function projectIdeasFor(stack, level, track = '', scenario = '') {
  if (track === 'Original briefs') return existingIdeasFor(stack, level)
  if (track)
    return projectTrackLabels.includes(track) ? stackSkillLabs(stack, level, track, scenario) : []
  if (scenario) return stackSkillLabs(stack, level, '', scenario)
  return [...existingIdeasFor(stack, level), ...stackSkillLabs(stack, level)]
}

export const projectIdeaCount = Object.keys(projectTechnologies).reduce(
  (total, stack) =>
    total +
    Object.keys(scopes).reduce(
      (subtotal, level) =>
        subtotal +
        existingIdeasFor(stack, level).length +
        skillTracksForStack(stack).length * projectSkillDomainCount,
      0,
    ),
  0,
)

function tokens(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  )
}

const searchIndex = new WeakMap()

export function searchProjectIdeas(ideas, query) {
  const terms = tokens(query)
  if (!terms.length) return ideas
  let index = searchIndex.get(ideas)
  if (!index) {
    index = ideas.map((idea) => tokens(idea.join(' ')))
    searchIndex.set(ideas, index)
  }
  return ideas.filter((_, i) => terms.every((term) => index[i].some((word) => word.startsWith(term))))
}
