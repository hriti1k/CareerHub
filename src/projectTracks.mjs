import { languageProjects } from './projectLanguageOptions.mjs'
import { expandedCases } from './projectExpandedCases.mjs'
import { skillTracks } from './projectSkillTracks.mjs'
import { appliedScenarios } from './appliedProjectScenarios.mjs'

// Each scenario contains three different deliverables, one per skill level.
const scenarios = [
  [
    'Repair café',
    'repair intake',
    'Categorize sample repairs by issue and queue status',
    'Triage bench',
    'Assign repairs to benches by skill and availability',
    'Repair parts planner',
    'Estimate recurring part demand and validate the estimate against completed repairs',
  ],
  [
    'Tool library',
    'equipment condition log',
    'Record inspections and flag unavailable tools',
    'Tool turnaround board',
    'Separate loan time from time waiting for repair',
    'Loan buffer planner',
    'Compare loan buffer policies against late returns and unmet requests',
  ],
  [
    'Seed exchange',
    'seed variety catalogue',
    'Filter by planting season, crop and available packet size',
    'Seed exchange ledger',
    'Record swaps and keep each batch count consistent',
    'Seasonal seed allocation',
    'Compare fair-share rules when total requests exceed supply',
  ],
  [
    'Community kitchen',
    'meal batch log',
    'Record portions prepared and served by shift',
    'Leftover routing board',
    'Prioritize pickup by remaining shelf life using fictional data',
    'Meal demand planning',
    'Forecast turnout and quantify the cost of excess versus shortages',
  ],
  [
    'Festival accessibility',
    'venue access checklist',
    'List step-free entry, accessible restrooms and quiet areas',
    'Accessible venue finder',
    'Rank venues against a visitor’s selected requirements',
    'Festival routing tradeoffs',
    'Compare distance, elevation and accessibility across simulated routes',
  ],
  [
    'Museum exhibits',
    'exhibit inventory',
    'Filter exhibits by room, era and display status',
    'Exhibit changeover planner',
    'Schedule packing, transfer and installation without overlapping crews',
    'Gallery crowd simulation',
    'Compare timed admission policies using simulated visitor flows',
  ],
  [
    'Craft marketplace',
    'product listing checklist',
    'Validate dimensions, descriptions and material tags',
    'Made-to-order queue',
    'Calculate promised dates from current capacity and order complexity',
    'Maker capacity planner',
    'Compare scheduling policies for short orders versus custom jobs',
  ],
  [
    'Civic meeting archive',
    'meeting minutes directory',
    'Find meeting notes by topic, date and committee',
    'Decision follow-up tracker',
    'Link action items to decisions and surface overdue reviews',
    'Minutes citation index',
    'Rank selected public extracts, then measure whether answers identify the correct source',
  ],
  [
    'Community radio',
    'programme schedule',
    'Mark programmes by genre, day and duration',
    'Radio handover board',
    'Assign hosts and detect overlapping slots and handovers',
    'Audience schedule analysis',
    'Compare schedule changes using simulated listening time and audience coverage',
  ],
  [
    'Sports tournament',
    'fixture list',
    'Find matches by team, venue and start time',
    'Fixture rescheduler',
    'Handle rain delays without making teams play simultaneous matches',
    'Tournament schedule optimizer',
    'Compare rest-time fairness, venue utilization and rescheduling cost',
  ],
  [
    'Hiking trails',
    'trail condition checklist',
    'Compare distance, surface and seasonal closure notices',
    'Trail maintenance queue',
    'Prioritize repairs based on severity and volunteer availability',
    'Trail load simulation',
    'Compare how two circuit designs distribute traffic across shared sections',
  ],
  [
    'Community recycling',
    'sorting guide',
    'Find household items by material and disposal category',
    'Collection route notebook',
    'Track missed pickups and aggregate reports by area',
    'Recycling volume planner',
    'Estimate collection demand and test the plan on an unusually busy month',
  ],
  [
    'Water conservation',
    'water meter diary',
    'Record synthetic meter readings and compute consumption deltas',
    'Meter exception review',
    'Detect resets and missing reading intervals before reporting totals',
    'Water-demand forecast',
    'Compare weekday and weather-aware baselines using fictional meter histories',
  ],
  [
    'Solar production',
    'solar output log',
    'Compare sample production by panel and time of day',
    'Battery usage simulator',
    'Track battery charge and discharge under a fixed household schedule',
    'Solar storage sizing',
    'Compare reliability and cost across simulated battery capacities',
  ],
  [
    'Local weather',
    'rainfall calendar',
    'Summarize observations by month and flag missing days',
    'Weather station comparison',
    'Align readings by timestamp and explain differences in coverage',
    'Rainfall uncertainty dashboard',
    'Compare interval forecasts for wet and dry periods',
  ],
  [
    'Urban trees',
    'tree inventory',
    'Track species, planting year and visible condition',
    'Tree care scheduling',
    'Assign inspection and watering slots by route and urgency',
    'Canopy coverage prioritizer',
    'Compare planting priorities from fictional canopy coverage and pedestrian counts',
  ],
  [
    'Campus printing',
    'print job queue',
    'Estimate sheets, pages and simple print prices',
    'Print station scheduler',
    'Distribute jobs across printers based on size and availability',
    'Print queue stress test',
    'Compare wait times when one printer fails or a batch suddenly arrives',
  ],
  [
    'Student newspaper',
    'article tracker',
    'Find submissions by section and editorial stage',
    'Editorial handoff board',
    'Track reviewer assignments and distinguish revisions from new submissions',
    'Publication workload planning',
    'Compare editing capacity and deadline risk across multiple issues',
  ],
  [
    'Campus makerspace',
    'material stock log',
    'List available stock by size and unit',
    'Material usage ledger',
    'Record project usage and flag inconsistencies before stock runs out',
    'Makerspace demand forecast',
    'Forecast batch orders and compare shortage risk by material',
  ],
  [
    'Language exchange',
    'conversation topic bank',
    'Find prompts by topic and confidence level',
    'Language partner planner',
    'Match preferences and show the reason for each suggested pairing',
    'Matching fairness lab',
    'Compare wider topic coverage with compatibility using synthetic profiles',
  ],
  [
    'Science fair',
    'exhibit registration',
    'Register demo titles and filter by topic and setup needs',
    'Science fair layout planner',
    'Allocate tables based on equipment, space and safe walkway width',
    'Judge assignment simulator',
    'Compare expertise coverage and workload balance under fictional scheduling constraints',
  ],
  [
    'Community theatre',
    'rehearsal checklist',
    'Track rehearsal dates, scenes and missing props',
    'Theatre call-sheet builder',
    'Combine rehearsal slots, costume readiness and cast availability',
    'Production schedule simulator',
    'Compare alternative rehearsal plans under cancellations and limited room availability',
  ],
  [
    'Film club',
    'screening catalogue',
    'Filter a fictional screening list by duration, language and theme',
    'Screening demand board',
    'Balance finite seat counts and a ranked waitlist',
    'Programme diversity audit',
    'Compare scheduling approaches across languages, runtimes and expected turnout',
  ],
  [
    'Local history',
    'photo archive inventory',
    'Tag public-domain or fictional images by place, date and subject',
    'Archive metadata cleanup',
    'Group possible duplicates and surface conflicting dates for review',
    'History search evaluation',
    'Compare tagged retrieval and text retrieval against a small labeled query set',
  ],
  [
    'Mock election education',
    'ballot practice guide',
    'Explain a fictional poll and summarize sample ballots',
    'Voting method comparator',
    'Compare voting methods on the same synthetic ballots',
    'Allocation sensitivity lab',
    'Measure how small vote changes affect seat allocations across fictional districts',
  ],
  [
    'Farmers’ market',
    'produce availability calendar',
    'Filter produce by season and seller in a fictional market',
    'Stall placement planner',
    'Group stalls by equipment needs and shopper flow',
    'Market supply risk dashboard',
    'Compare forecast errors for common versus seasonal products',
  ],
  [
    'Neighborhood pet shelter',
    'supply donation log',
    'Categorize fictional donations and flag low-stock items',
    'Foster availability board',
    'Match generic care needs to volunteer availability with clear reasons',
    'Intake capacity simulation',
    'Compare capacity assumptions and gaps using synthetic animal intake logs',
  ],
  [
    'Local coffee shop',
    'coffee tasting notes',
    'Filter drinks by flavor, origin and preparation method',
    'Coffee batch planner',
    'Plan batch sizes based on stocking rules and pickup times',
    'Café service analytics',
    'Compare wait times and waste between two simulated prep schedules',
  ],
  [
    'Campus pedestrian routes',
    'walking route notebook',
    'Review distance and estimated walk times for sample paths',
    'Campus route explorer',
    'Compare routes by lighting, stairs and walking time from fixtures',
    'Route tradeoff evaluator',
    'Compare ranking stability when users weight stairs, distance and pavement differently',
  ],
  [
    'Community swap day',
    'swap item register',
    'Log items by condition and category',
    'Swap event check-in desk',
    'Record pickups and prevent duplicate claims in a demo',
    'Swap workflow throughput',
    'Compare staffed checkout layouts on synthetic arrival patterns',
  ],
  [
    'Open-source onboarding',
    'starter issue directory',
    'Filter synthetic tasks by required language, label and setup effort',
    'Contribution onboarding flow',
    'Track dependencies and review checkpoints for sample tasks',
    'Onboarding bottleneck analysis',
    'Compare lead times before and after a simulated change to review capacity',
  ],
  [
    'Public transport fares',
    'fare table explorer',
    'Compare fictional ticket prices and transfer conditions',
    'Trip fare calculator',
    'Compute daily caps and discounted transfers over sample journeys',
    'Fare policy impact simulator',
    'Compare costs under different caps for synthetic rider groups',
  ],
  [
    'Community compost',
    'compost batch diary',
    'Track sample batches and log inspections without providing chemical instructions',
    'Collection and batch trace',
    'Connect pickup records to batch histories and flag missing records',
    'Compost operations forecast',
    'Compare collection timing under fictional participation patterns',
  ],
  [
    'Workshop certifications',
    'training progress register',
    'Show completed modules and remaining prerequisites',
    'Training path planner',
    'Detect unmet prerequisites and recommend the next eligible module',
    'Training capacity analysis',
    'Compare cohort schedules across instructor capacity and learner wait time',
  ],
  [
    'Emergency drill logistics',
    'practice checklist',
    'Track fictional drill roles and completed briefings',
    'Exercise logistics board',
    'Assign staff roles and equipment for a tabletop training session',
    'Drill readiness report',
    'Compare checkpoints and resource gaps across simulated exercises without real response instructions',
  ],
  [
    'Neighborhood exhibitions',
    'artwork intake register',
    'Record dimensions, category and display preferences for fictional art',
    'Exhibition wall layout',
    'Assign works within wall dimensions and mark pieces needing special support',
    'Gallery layout evaluation',
    'Compare viewing-space utilization and accessibility metrics across simulated layouts',
  ],
]

const levels = ['Beginner', 'Intermediate', 'Advanced']

// Build paths are deliberately different by stack: service, interface, automation or analysis.
const paths = {
  Java: [
    [
      'Java CLI',
      'Model the records with Java classes and store a small local fixture',
      'Add JUnit cases for an invalid record and an empty input',
    ],
    [
      'Spring Boot API',
      'Design REST endpoints and persist records with PostgreSQL',
      'Test an invalid request and one state transition through the API',
    ],
    [
      'Java operations service',
      'Separate domain rules from persistence and run a repeatable simulation',
      'Test concurrent or repeated requests and report integrity and latency',
    ],
  ],
  JavaScript: [
    [
      'React mini app',
      'Build an accessible React form and results view with browser storage',
      'Verify the flow by keyboard and after a reload',
    ],
    [
      'React + Node workspace',
      'Build a React interface over a Node.js API and SQLite data',
      'Exercise the recovery UI when persistence or validation fails',
    ],
    [
      'Interactive systems dashboard',
      'Separate expensive processing from the interactive view and add simulation controls',
      'Measure responsiveness with a large fixture and test a failed run end to end',
    ],
  ],
  Python: [
    [
      'Python automation',
      'Use Python and CSV or JSON fixtures to build a repeatable command-line workflow',
      'Add pytest cases for malformed input and generate a readable report',
    ],
    [
      'FastAPI utility',
      'Build FastAPI input models, a SQLite store and an export endpoint',
      'Test validation and demonstrate a repeatable import or export',
    ],
    [
      'Python processing pipeline',
      'Split processing into validated, restartable stages with structured logs',
      'Replay the same fixture twice and compare output consistency and runtime',
    ],
  ],
  'Data science': [
    [
      'Pandas explorer',
      'Clean a small public or synthetic dataset, record assumptions and summarize it with pandas',
      'Plot the result in Streamlit and show how missing data affects one conclusion',
    ],
    [
      'Data analysis dashboard',
      'Define a baseline, segment the dataset and compare outcomes in a Streamlit dashboard',
      'Hold out a meaningful slice or time window and explain the largest error or discrepancy',
    ],
    [
      'Evaluation and modeling lab',
      'Choose an appropriate split and compare two approaches against a documented baseline',
      'Report metrics by segment and run one sensitivity check before choosing an approach',
    ],
  ],
}

export function stackProjectTracks(stack, level) {
  const index = levels.indexOf(level)
  const recipe = paths[stack]?.[index]
  if (!recipe) return []
  const [format, foundation, verification] = recipe
  const established = scenarios.map(([domain, ...plans]) => {
    const [title, goal] = plans.slice(index * 2, index * 2 + 2)
    return [
      `${domain}: ${title} (${format})`,
      `${goal}. Start from a small fictional or public dataset and document its limits.`,
      [foundation, goal, verification].join('|'),
      `Demonstrate the ${title} with a normal case and a boundary case. Show the output and explain one tradeoff in how you handled the records.`,
    ]
  })
  const applied = appliedScenarios.map(([domain, ...briefs]) => {
    const [title, goal, check] = briefs[index]
    return [
      `${domain}: ${title} (${format})`,
      `${goal}. Use fictional, synthetic or appropriately licensed public data.`,
      [foundation, goal, verification].join('|'),
      `${check}. Show the result using the ${format} deliverable.`,
    ]
  })
  return [...established, ...applied]
}

// Reuse domain briefs as case studies; every lab adds a different skill, task and demo.
const domains = [
  ...scenarios.map(([domain, ...plans]) => [
    domain,
    [0, 1, 2].map((i) => plans.slice(i * 2, i * 2 + 2)),
  ]),
  ...appliedScenarios,
  ...expandedCases.map(([domain, ...contexts]) => [
    domain,
    contexts.map((context) => [domain, context]),
  ]),
]

const stem = {
  Java: ['Java CLI', 'Spring Boot + JUnit', 'Java service + JUnit'],
  JavaScript: ['JavaScript mini app', 'React + Node.js', 'React + Node.js'],
  Python: ['Python CLI + pytest', 'Python + FastAPI', 'Python + pytest'],
  'Data science': ['pandas notebook', 'pandas + Streamlit', 'Python evaluation notebook'],
}

const method = {
  Java: [
    'Build a Java command-line prototype with domain classes and a small local fixture',
    'Implement the workflow in Spring Boot with separate domain logic and a JUnit integration test',
    'Use a Java service or batch runner with explicit interfaces, repeatable JUnit fixtures and a runnable demo',
  ],
  JavaScript: [
    'Create a keyboard-accessible interface in JavaScript using synthetic data in the browser',
    'Build a React interface over a Node.js API with a small local data store and a visible failed state',
    'Separate the React interface from processing in Node.js and record reproducible benchmark or test results',
  ],
  Python: [
    'Create a Python CLI over a small CSV or JSON fixture and test input boundaries with pytest',
    'Use Python, FastAPI and a local fixture store; add pytest coverage for the workflow',
    'Separate Python processing stages, keep deterministic fixtures and record repeatable pytest output',
  ],
  'Data science': [
    'Use a pandas notebook with an inspectable data table and a short explanation of assumptions',
    'Build a pandas and Streamlit prototype, then demonstrate its outcome on a separately held-out fixture',
    'Use a reproducible Python evaluation notebook with explicit baselines, fixed seeds and inspectable outputs',
  ],
}

export const projectScenarioLabels = domains.map(([domain]) => domain).sort((a, b) => a.localeCompare(b))
export const projectSkillDomainCount = domains.length

export function skillTracksForStack(stack) {
  return Object.keys(skillTracks).filter(
    (track) => languageProjects[stack]?.tracks?.includes(track) ?? true,
  )
}

export function stackSkillLabs(stack, level, selectedTrack, selectedScenario) {
  const index = levels.indexOf(level)
  const profile = languageProjects[stack]
  const technology = (profile?.tools ?? stem[stack])?.[index]
  if (!technology) return []
  const tracks = skillTracksForStack(stack)
    .filter((track) => !selectedTrack || track === selectedTrack)
    .map((track) => [track, skillTracks[track]])
  const casesToUse = selectedScenario
    ? domains.filter(([domain]) => domain === selectedScenario)
    : domains
  return tracks.flatMap(([track, progression]) => {
    if (!progression) return []
    const [title, objective, test] = progression[index]
    return casesToUse.map(([domain, cases]) => {
      const [example, context] = cases[index]
      return [
        `${domain}: ${title} (${technology})`,
        `${track} lab. Use “${example}” as the case study: ${context}. Build only the skill exercise below using synthetic or public sample data.`,
        [
          `Create a small fixture for ${example.toLowerCase()}`,
          (profile?.build ?? method[stack])[index],
          objective,
        ].join('|'),
        `${test}. Show the evidence using the ${domain.toLowerCase()} fixture.`,
      ]
    })
  })
}
