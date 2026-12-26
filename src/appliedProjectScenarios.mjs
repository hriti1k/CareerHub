// Scenario, then one independently scoped brief per skill level.
// Each brief includes the outcome to build and a concrete acceptance check.
export const appliedScenarios = [
  [
    'Study-room bookings',
    [
      'Slot finder',
      'List study rooms by capacity, equipment and free time',
      'A room that ends a booking at 14:00 appears free from 14:00, not earlier',
    ],
    [
      'Waitlist allocator',
      'Offer cancelled slots by queue order and expire unanswered holds',
      'One cancellation with two waiting groups produces one active offer',
    ],
    [
      'Booking policy simulator',
      'Compare fixed-length slots with usage-based limits and measure unserved requests',
      'Replay peak exam week and report how many small groups are displaced under each rule',
    ],
  ],
  [
    'Lost and found',
    [
      'Item claim register',
      'Search synthetic item reports without displaying private identifying details',
      'A wallet is discoverable by date and venue while its unique markings stay hidden',
    ],
    [
      'Claim review workflow',
      'Use private verification fields and one-way status transitions to approve or reject claims',
      'Two competing approvals cannot mark the same item collected twice',
    ],
    [
      'Matching quality bench',
      'Compare rule-based and similarity-based ranking of synthetic lost and found records',
      'Measure top-five recall on intentionally ambiguous pairs and explain a false match',
    ],
  ],
  [
    'Peer tutoring',
    [
      'Tutor availability board',
      'Find mentors by subject, language and free slot',
      'A learner can filter out mentors whose availability overlaps their class',
    ],
    [
      'Session matching workflow',
      'Match requests, manage cancellations and track subject-specific no-shows',
      'A cancelled tutor slot frees up the matching learner without duplicating the request',
    ],
    [
      'Tutor matching simulator',
      'Compare first-come allocation with a policy balancing tutor workload and wait time',
      'Use the same synthetic request stream and report median wait and worst-served subject',
    ],
  ],
  [
    'Campus shuttle',
    [
      'Departure board',
      'Show fictional departures and flag missing timetable entries',
      'An overnight trip stays on the correct service day',
    ],
    [
      'Capacity and transfer desk',
      'Track expected passengers and flag transfers that cannot be made',
      'A five-minute incoming delay invalidates a two-minute transfer buffer',
    ],
    [
      'Shuttle timetable lab',
      'Compare two departure timetables using missed transfers, load and waiting time',
      'Report a case where better average waiting time still creates an overcrowded departure',
    ],
  ],
  [
    'Lab equipment checkout',
    [
      'Calibration register',
      'Track expiry dates and equipment availability from fictional records',
      'An expired instrument cannot be offered as calibrated',
    ],
    [
      'Sample equipment workflow',
      'Reserve calibrated equipment, record returns and document missing attachments',
      'A broken item stays blocked until an inspection closes the return',
    ],
    [
      'Instrument utilization study',
      'Replay checkout events and evaluate shared versus dedicated instrument pools',
      'Measure booking failures after a simulated instrument goes offline',
    ],
  ],
  [
    'Debate club',
    [
      'Practice motion organizer',
      'Tag discussion topics and record time limits for each format',
      'An impromptu motion remains discoverable without a prep-time value',
    ],
    [
      'Round scorekeeper',
      'Collect independent scores, surface discrepancies and show tie-break rules',
      'A corrected ballot recomputes standings without counting the original twice',
    ],
    [
      'Debate pairing experiment',
      'Compare random and score-based pairing on speaker balance and repeated opponents',
      'Use fixed seeding to show whether accounting for previous opponents reduces rematches',
    ],
  ],
  [
    'Student societies',
    [
      'Volunteer calendar',
      'List fictional shift openings by date and required skills',
      'A signup cannot be assigned to a team member marked unavailable',
    ],
    [
      'Event rota planner',
      'Handle swaps and check whether a shift still meets coverage requirements',
      'A rejected swap leaves the original assignment in place',
    ],
    [
      'Volunteer coverage simulator',
      'Compare scheduling policies under synthetic absences and conflicting preferences',
      'Show coverage and workload dispersion before and after a simulated absence',
    ],
  ],
  [
    'Internship applications',
    [
      'Application deadline board',
      'Track public posting deadlines and user-defined reminders in local data',
      'An expired application appears in history rather than the upcoming queue',
    ],
    [
      'Interview status ledger',
      'Model rescheduled interviews, follow-ups and applications with multiple stages',
      'Changing a stage date preserves the earlier date in history',
    ],
    [
      'Application funnel analysis',
      'Analyze synthetic candidate pipelines without using personal application data',
      'Separate time-to-response from pending cases and explain why the naive average misleads',
    ],
  ],
  [
    'Course prerequisites',
    [
      'Degree progress checklist',
      'Flag completed and pending requirements from a fictional course catalogue',
      'One elective can count towards one requirement without being double-counted',
    ],
    [
      'Registration dependency planner',
      'Validate completed or concurrent prerequisites and detect circular definitions',
      'A course with one missing prerequisite cannot be recommended as eligible',
    ],
    [
      'Semester load optimizer',
      'Compare study plans that satisfy graduation rules under credit caps',
      'Produce two valid schedules and explain the trade-off between work peaks and completion time',
    ],
  ],
  [
    'Scholarship budgeting',
    [
      'Eligible expense log',
      'Tag synthetic expenses by approved category and compare them with a fictional budget',
      'A duplicate receipt identifier is flagged before totals change',
    ],
    [
      'Award disbursement planner',
      'Track installments and reconcile them against simulated paid expenses',
      'A partial payment stays outstanding after reconciliation',
    ],
    [
      'Funding uncertainty dashboard',
      'Stress-test cash flow against delayed installments and unexpected costs',
      'Identify the first shortfall month under two delay scenarios without making funding claims',
    ],
  ],
  [
    'Accessible document publishing',
    [
      'Publication checklist',
      'Record heading structure and alt text status in sample documents',
      'An image marked decorative is not counted as missing a description',
    ],
    [
      'Document quality queue',
      'Import accessibility audit results and route issues to the correct editor',
      'The same reported issue is not duplicated on re-import',
    ],
    [
      'Remediation prioritizer',
      'Compare issue backlogs using severity, reading volume and repair effort',
      'Show how a priority order changes when estimated reach is uncertain',
    ],
  ],
  [
    'Bus stop signage',
    [
      'Stop sign inventory',
      'List fictional stop signs by route, language and inspection state',
      'A stop served by two routes is shown once in the inventory',
    ],
    [
      'Signage change workflow',
      'Generate updates when a fictional route changes and track installed replacements',
      'A withdrawn route does not leave an obsolete sign in the ready-to-install queue',
    ],
    [
      'Signage rollout planner',
      'Simulate update batches with travel costs and work windows',
      'Compare how long riders see outdated information across two rollout plans',
    ],
  ],
  [
    'Community garden beds',
    [
      'Garden bed diary',
      'Log sample plantings and show beds by shade and soil type',
      'A new planting record does not overwrite the previous season',
    ],
    [
      'Bed assignment board',
      'Track rotations, accessibility preferences and shared resource limits',
      'A bed reserved for one seasonal crop is not allocated to a conflicting crop',
    ],
    [
      'Growing-space allocation lab',
      'Compare bed assignment policies under fictional demand and garden constraints',
      'Report how each policy handles newcomers versus returning growers',
    ],
  ],
  [
    'Community orchestra',
    [
      'Rehearsal availability list',
      'Record part, availability and practice-room capacity for synthetic musicians',
      'A section rehearsal is flagged if the room capacity is exceeded',
    ],
    [
      'Rehearsal conflict checker',
      'Build a practice timetable around overlapping section memberships',
      'One player in two sections cannot be assigned simultaneous rehearsals',
    ],
    [
      'Rehearsal plan evaluator',
      'Compare schedules by attendance, room changes and contiguous practice time',
      'Show how the preferred schedule changes when one room becomes unavailable',
    ],
  ],
  [
    'Public-domain reading club',
    [
      'Reading session planner',
      'Divide a public-domain text into meetings using page ranges and reading pace',
      'A short last chapter stays in the final meeting without being split unnecessarily',
    ],
    [
      'Reading club attendance board',
      'Track sessions, meeting notes and reading progress from synthetic member records',
      'A delayed meeting does not double-count attendance after rescheduling',
    ],
    [
      'Reading schedule experiment',
      'Compare equal-page and equal-time schedules using synthetic reading speeds',
      'Report which scheduling policy creates fewer overloaded weeks across two reading-speed groups',
    ],
  ],
  [
    'Board game borrowing',
    [
      'Game condition catalogue',
      'Track components, editions and lending status with synthetic records',
      'A copy missing a required component is excluded from available copies',
    ],
    [
      'Board game reservation workflow',
      'Handle reservations, late returns and swaps between copies',
      'If the reserved copy is late, one compatible substitute can be offered only once',
    ],
    [
      'Collection purchase evaluator',
      'Model costs, utilization and unmet reservations across future lending scenarios',
      'Compare one expensive title with several smaller purchases against the same budget',
    ],
  ],
  [
    'Public dataset cataloguing',
    [
      'Dataset metadata checklist',
      'Record owner, license and refresh date for sample data files',
      'A missing license appears as unresolved rather than public domain',
    ],
    [
      'Dataset version comparison',
      'Track schema changes and display added, removed and renamed fields',
      'A breaking change remains visible even when the filename stays identical',
    ],
    [
      'Dataset quality monitoring lab',
      'Compare detection rules for delayed, duplicate and incomplete fictional releases',
      'Measure alert precision on known injected drift and document an unflagged failure',
    ],
  ],
  [
    'Static site content review',
    [
      'Page freshness log',
      'List planned reviews by page type and original publish date',
      'Expired pages remain visible to editors but not on the upcoming list',
    ],
    [
      'Content review workbench',
      'Track evidence links, draft changes and approvals without touching a live site',
      'Reviewing a draft must not change the published snapshot',
    ],
    [
      'Content maintenance policy lab',
      'Compare periodic versus change-triggered review using synthetic editor backlogs',
      'Measure obsolete-page days and the number of reviews required under the same capacity',
    ],
  ],
  [
    'Open-source translation',
    [
      'Translation glossary',
      'Store approved interface terms and list untranslated strings in sample files',
      'A placeholder token remains intact in the translated example',
    ],
    [
      'Locale completeness validator',
      'Compare locales and flag missing message keys and placeholder mismatches',
      'Moving a key to another section is distinguished from translating its text',
    ],
    [
      'Localization release gate',
      'Compare the effects of blocking releases versus partial locale fallbacks',
      'Replay a fictional release queue and report missing translations and delay by locale',
    ],
  ],
  [
    'Document redaction training',
    [
      'Synthetic field marking tool',
      'Highlight fictional identifiers in sample documents without storing or transmitting files',
      'Confirm visually similar non-identifiers are not changed in the selected sample',
    ],
    [
      'Redaction review workspace',
      'Review proposed masks and export a redacted plain-text copy of synthetic records',
      'The exported text contains no hidden copies of deliberately removed fields',
    ],
    [
      'Redaction evaluation benchmark',
      'Compare simple detection rules on labeled synthetic text and report errors',
      'Hold out an identifier format to measure false negatives and document limitations',
    ],
  ],
  [
    'Apartment repair requests',
    [
      'Maintenance request log',
      'Track fictional requests by area and status without personal tenant data',
      'A reopened request preserves the original reported date',
    ],
    [
      'Maintenance appointment desk',
      'Assign time slots by service type and prevent technician overlap',
      'Rescheduling one repair releases its old slot without affecting another booking',
    ],
    [
      'Maintenance response-policy lab',
      'Compare FIFO and severity-aware dispatch on fictional request logs',
      'Report repeat incidents and urgent wait time rather than optimizing a single average',
    ],
  ],
  [
    'Shared groceries',
    [
      'Pantry purchase list',
      'Group items by shopping category and combine quantities only in matching units',
      'Two entries in grams combine while grams and packs remain separate',
    ],
    [
      'Household expense splitter',
      'Split fictional expenses by eligible participants and handle rounding to cents',
      'A three-way split of a non-divisible amount sums to the original exactly',
    ],
    [
      'Shared purchase demand planner',
      'Compare order sizes using synthetic consumption and spoilage costs',
      'Choose a reorder rule and show whether it survives a two-week demand shock',
    ],
  ],
  [
    'Water refill stations',
    [
      'Refill station directory',
      'List sample stations by opening hours and bottle access',
      'At closing time, an unavailable station disappears from the open-now results',
    ],
    [
      'Station service board',
      'Manage visit logs and prioritize repeat outages for simulated stations',
      'Two reports about the same outage create one service ticket',
    ],
    [
      'Refill reliability study',
      'Compare preventive schedules and parts inventory under fictional outages',
      'Report outage duration, coverage and the cost of an extra service round',
    ],
  ],
  [
    'Library study guides',
    [
      'Subject resource index',
      'Tag example study guides by course and topic',
      'An archived resource stays out of the current recommendations',
    ],
    [
      'Reading-list versioning',
      'Show what changed between two faculty reading-list revisions',
      'A renamed resource retains its cross-reference while a deleted item is marked obsolete',
    ],
    [
      'Study-guide retrieval benchmark',
      'Compare guide ranking methods on instructor-labeled fictional queries',
      'Report the first correct result position on queries with abbreviations and typos',
    ],
  ],
  [
    'Textile alteration shop',
    [
      'Alteration measurements log',
      'Record fictional alteration sizes and promised dates',
      'A measurement unit mismatch is rejected before a work ticket is saved',
    ],
    [
      'Fitting appointment queue',
      'Handle fittings, pickups and turnaround constraints in one schedule',
      'A garment waiting on a fitting cannot be marked ready for pickup',
    ],
    [
      'Alterations capacity study',
      'Model fitting and finishing stations with synthetic demand spikes',
      'Compare scheduling rules for turnaround and overdue specialty jobs',
    ],
  ],
  [
    'Bike-share docks',
    [
      'Dock availability snapshot',
      'Summarize sample bike and dock availability by station',
      'An inconsistent count above capacity is flagged rather than plotted as valid',
    ],
    [
      'Bike return reconciliation',
      'Reconstruct checkout and return totals from an event stream',
      'A duplicate return event does not inflate availability',
    ],
    [
      'Dock rebalance simulation',
      'Compare relocation strategies against shortage minutes and simulated vehicle distance',
      'Use identical peak-hour demand and explain the worst-served station',
    ],
  ],
  [
    'Street lighting maintenance',
    [
      'Streetlight inventory',
      'Record lamp type and inspection status from fictional blocks',
      'A missing lamp type stays explicitly unknown',
    ],
    [
      'Fault case tracking',
      'Merge duplicate fault reports and group jobs for a simulated service crew',
      'A second report within one outage does not reset the repair timer',
    ],
    [
      'Lighting uptime analysis',
      'Compare inspection timing under fictional failures and crew limits',
      'Show uptime by neighborhood alongside total job cost to expose uneven service',
    ],
  ],
  [
    'Indoor energy monitoring',
    [
      'Room consumption diary',
      'Summarize sample power totals by room and detect gaps',
      'A one-day missing reading is not graphed as zero consumption',
    ],
    [
      'Energy anomaly review desk',
      'Compare normalized meter history by building hours and flag unexpected changes',
      'A holiday schedule no longer triggers a false overtime warning',
    ],
    [
      'Energy intervention analytics',
      'Compare building-level savings under two fictional operating schedules',
      'Use a pre/post baseline and document where changes in occupancy confound the estimate',
    ],
  ],
  [
    'Air-quality data literacy',
    [
      'Sample reading explorer',
      'Plot fictional particulate readings and distinguish missing from invalid values',
      'A field marked unavailable does not appear as clean air',
    ],
    [
      'Sensor coverage comparator',
      'Align synthetic sensor intervals and compare locations without giving exposure advice',
      'Report the effect of one sensor dropping half its readings',
    ],
    [
      'Sensor reliability sandbox',
      'Compare calibration baselines using synthetic drift and reference observations',
      'Measure error before and after a drift event and flag unusable intervals',
    ],
  ],
  [
    'Park amenity inspections',
    [
      'Amenity inspection form',
      'Log sample park equipment condition and checklist completion',
      'An unanswered item appears unknown rather than passed',
    ],
    [
      'Inspection backlog desk',
      'Group related repairs and track closure evidence on sample fixtures',
      'Closing one repair keeps a different unresolved inspection item open',
    ],
    [
      'Inspection cycle evaluator',
      'Compare fixed and priority-based inspection calendars under simulated failure rates',
      'Report both labor hours and discovery delay for recurring issues',
    ],
  ],
  [
    'Neighborhood parcel lockers',
    [
      'Locker size catalogue',
      'Find fictional free lockers that fit package dimensions',
      'An oversized parcel cannot be assigned based on volume alone',
    ],
    [
      'Locker handover workflow',
      'Track holds, occupancy and collection with sample identifiers only',
      'An expired hold releases the locker exactly once',
    ],
    [
      'Locker placement study',
      'Simulate locker demand with unequal parcel sizes and pickup delays',
      'Measure unmet demand and empty-space cost for two slot mixes',
    ],
  ],
  [
    'Small warehouse returns',
    [
      'Returned item intake',
      'Classify synthetic returns by reason and condition',
      'An unidentified return stays pending without being added to available stock',
    ],
    [
      'Disposition routing board',
      'Route inspected items to restock, repair or reuse queues',
      'A rejected inspection cannot silently restore stock',
    ],
    [
      'Returns processing simulation',
      'Compare inspection capacity and queue policies during a synthetic surge',
      'Report processing time and restock quality under the same seeded return stream',
    ],
  ],
  [
    'Digital photo archive',
    [
      'Photo metadata explorer',
      'Search an archive of fictional image records by date and tags',
      'An unknown capture date is not replaced with upload time',
    ],
    [
      'Archive deduplication review',
      'Group hashes for exact duplicates and keep dissimilar versions separate',
      'A rotated copy can be reviewed without automatically deleting either original',
    ],
    [
      'Album retrieval evaluation',
      'Compare metadata and caption-based retrieval on a synthetic image catalogue',
      'Use labeled queries to report recall when captions are incomplete',
    ],
  ],
  [
    'Music practice logs',
    [
      'Practice session diary',
      'Track instrument drills and short goals without using recorded music',
      'A paused timer stores only completed practice time',
    ],
    [
      'Practice rotation planner',
      'Build a weekly rehearsal plan from difficulty and available minutes',
      'A missed session is rescheduled without doubling the weekly goal',
    ],
    [
      'Practice progress analysis',
      'Compare simulated learning curves and identify measurement bias in self-reported logs',
      'Show the effect of skipping difficult sessions on an apparent improvement trend',
    ],
  ],
  [
    'Kitchen equipment bookings',
    [
      'Kitchen workstation map',
      'Show sample stations and eligible appliance combinations',
      'A session requesting an unavailable appliance cannot reserve an incompatible station',
    ],
    [
      'Shared kitchen changeover',
      'Schedule nonoverlapping bookings and required reset time',
      'A late session shifts the next start without dropping cleaning time',
    ],
    [
      'Kitchen utilization experiment',
      'Simulate station availability across different booking and reset patterns',
      'Report peak rejection and utilization by workstation with the same arrivals',
    ],
  ],
  [
    'Fictional delivery packaging',
    [
      'Box fit calculator',
      'Match synthetic parcel dimensions to box sizes including rotations',
      'A rectangular parcel fits only when a valid orientation exists',
    ],
    [
      'Packing station worksheet',
      'Group orders under box and handling constraints and show unused capacity',
      'A fragile item stays separate when the fixture requires it',
    ],
    [
      'Packing measurement benchmark',
      'Compare simple packing approaches by waste and runtime on sample orders',
      'Demonstrate a case where greedy packing uses more boxes despite equal total volume',
    ],
  ],
  [
    'Sewing pattern archive',
    [
      'Pattern filter',
      'Index original sample pattern metadata by size range and material requirements',
      'An unknown size range is not treated as universally fitting',
    ],
    [
      'Pattern revision tracker',
      'Record measurement changes and maintain labels across editions',
      'Updating a revision does not alter a previously exported measurement sheet',
    ],
    [
      'Fabric layout evaluator',
      'Compare material use for synthetic shape templates under orientation constraints',
      'Quantify waste before and after permitting rotation for a compatible fabric',
    ],
  ],
  [
    'Local pronunciation practice',
    [
      'Word drill catalogue',
      'Organize invented practice terms and track self-rated drills',
      'A skipped word remains ungraded rather than incorrect',
    ],
    [
      'Practice progression queue',
      'Schedule reviews from self-ratings while allowing a manual reset',
      'Correcting a rating recalculates the next review without duplicating the entry',
    ],
    [
      'Recall scheduling lab',
      'Compare fixed and adaptive review using simulated results',
      'Report review effort and delayed recall, separating never-practiced items',
    ],
  ],
  [
    'Support desk knowledge',
    [
      'Synthetic FAQ organizer',
      'Organize example support answers by product area and status',
      'Retired answers remain visible to editors but not to visitors',
    ],
    [
      'Support answer review queue',
      'Link fictional tickets to documented answers and track unresolved categories',
      'Two reworded tickets can reference the same answer without duplicate edits',
    ],
    [
      'Answer coverage analysis',
      'Find recurring unsupported requests and compare candidate documentation priorities',
      'Evaluate whether new sample answers cover a held-out contact week',
    ],
  ],
  [
    'Digital accessibility testing',
    [
      'UI keyboard checklist',
      'Record keyboard and focus behavior for a self-contained demo page',
      'A control that is reachable but unusable is marked separately from a skipped control',
    ],
    [
      'Interaction regression dashboard',
      'Group test results by component and distinguish new failures from known issues',
      'A repeated failed run does not generate a second regression record',
    ],
    [
      'Accessibility triage simulator',
      'Compare issue prioritization using simulated impact and repair effort',
      'Show which user journeys remain blocked after one sprint under each policy',
    ],
  ],
  [
    'Toy manufacturing QA',
    [
      'Batch inspection log',
      'Record dimensions and pass status in a synthetic product fixture',
      'A missing inspection reading cannot be treated as passed',
    ],
    [
      'Defect tracking workstation',
      'Trace a defect to batch and production step and manage reinspection',
      'Rechecking failed units cannot inflate the inspected-unit total',
    ],
    [
      'Sampling policy comparison',
      'Compare inspection sample sizes with synthetic process variation',
      'Measure missed defects and inspection effort over repeated seeded batches',
    ],
  ],
]
