const drills = {
  'Java developer': {
    practice:
      'Solve a duplicate-aware binary search and one hash-map problem in Java. Dry-run both on edge cases.',
    project:
      'Add one validated Spring Boot endpoint and tests for a valid request, a missing record and invalid input.',
    question:
      'Explain why binary search requires a sorted input and how a test catches an off-by-one error.',
  },
  'Full stack developer': {
    practice:
      'Trace a form request from browser to API and database, then explain what happens if the API returns an error.',
    project:
      'Build a form with keyboard-friendly validation and API loading, success and failure states.',
    question: 'Explain how you avoid duplicating a record when a user clicks Submit twice.',
  },
  'Python developer': {
    practice:
      'Transform a small CSV using a dictionary, then test empty rows, duplicate keys and invalid inputs.',
    project: 'Add a typed CLI or API feature with input validation, fixtures and pytest coverage.',
    question: 'Explain when to stream rows instead of reading a whole file into memory.',
  },
  'Data analyst': {
    practice:
      'Query a synthetic sales table using a join and a window function. Reconcile the total against the raw rows.',
    project:
      'Make a small dashboard with two decisions, one check against source data and one clearly labeled limitation.',
    question:
      'Explain how duplicate join keys could inflate a reported total and how you would catch the error.',
  },
  'Machine learning engineer': {
    practice:
      'Plan a chronological split and pick a baseline plus a metric. Identify one possible source of leakage.',
    project:
      'Train a small baseline, record a held-out result and document a scenario where the model should not be used.',
    question:
      'Explain how you would respond if a model beats the baseline overall but fails for one group.',
  },
  'Cloud engineer': {
    practice:
      'Diagram a service with compute, storage and roles. Explain which permissions a local app actually needs.',
    project:
      'Containerize a sample API locally and write a health check, rollback checklist and cost estimate.',
    question: 'Explain what you would verify before rolling back a release with elevated error rates.',
  },
  'UI/UX designer': {
    practice:
      'Audit a sample flow for label clarity, keyboard access and confusing feedback. Rank the issues by impact.',
    project:
      'Prototype one mobile flow and test it with two volunteers or document an expert walkthrough if nobody is available.',
    question:
      'Explain how one usability finding changed your design and which evidence remains missing.',
  },
  'Cybersecurity analyst': {
    practice:
      'Review synthetic audit events to distinguish normal activity from an alert that merits investigation.',
    project:
      'Create a small dashboard using synthetic logs, then document false positives and data minimization.',
    question:
      'Explain what additional authorized evidence you would request before escalating an alert.',
  },
}

const task = (id, title, minutes, description, evidence, route, action) => ({
  id,
  title,
  minutes,
  description,
  evidence,
  route,
  action,
})

export const placementTracks = Object.keys(drills)

export function placementPlan(track) {
  const d = Object.hasOwn(drills, track) ? drills[track] : drills[placementTracks[0]]
  return [
    {
      id: 'baseline',
      title: 'Week 1 · Find your starting point',
      objective: 'Identify two gaps that matter for your target role.',
      tasks: [
        task(
          'role',
          'Compare two role descriptions',
          35,
          'Find two entry-level descriptions. List their overlapping skills and separate required from preferred qualifications.',
          'A two-column skill list with links to the descriptions.',
          'jobs',
          'Browse roles',
        ),
        task(
          'diagnostic',
          'Run a short technical diagnostic',
          50,
          d.practice,
          'Two things you could explain and two things you need to revisit.',
          'quiz',
          'Start placement practice',
        ),
        task(
          'resume',
          'Build a truthful baseline resume',
          45,
          'Add education, two relevant examples and verifiable links. Keep a local baseline to tailor later.',
          'One readable resume with accurate project and education details.',
          'builder',
          'Open resume builder',
        ),
      ],
    },
    {
      id: 'proof',
      title: 'Week 2 · Build proof of skill',
      objective: 'Finish one project improvement you can demonstrate and explain.',
      tasks: [
        task(
          'build',
          'Ship one portfolio improvement',
          90,
          d.project,
          'A working change with a before-and-after example.',
          'projects',
          'Browse project briefs',
        ),
        task(
          'document',
          'Document and verify the demo',
          45,
          'Write setup instructions and a short walkthrough. Open links while signed out and show one failure case.',
          'A README and a checked demo or reproducible local run.',
          'projects',
          'Review demo checkpoints',
        ),
        task(
          'tailor',
          'Tailor a resume to one role',
          40,
          'Align phrasing with an actual description only where you can demonstrate the skill. Leave unsupported skills out.',
          'A role-specific resume with evidence for its strongest claims.',
          'ats',
          'Compare with a job description',
        ),
      ],
    },
    {
      id: 'interview',
      title: 'Week 3 · Rehearse under time limits',
      objective: 'Explain your technical decisions and improve one weak answer.',
      tasks: [
        task(
          'refocus',
          'Retry a weak topic',
          40,
          'Revisit a topic from week one. Attempt a fresh question without notes, then record the mistake or trade-off.',
          'A short explanation you can give without reading your solution.',
          'quiz',
          'Retry placement practice',
        ),
        task(
          'technical',
          'Rehearse the technical round',
          45,
          d.question,
          'A 90-second answer with an example, an alternative and a limitation.',
          'interview',
          'Practise a technical round',
        ),
        task(
          'behavioral',
          'Prepare two interview stories',
          35,
          'Use situation, task, action and result for a project challenge and a collaboration example. Keep your own role clear.',
          'Two short, factual stories you can explain out loud.',
          'interview',
          'Practise an HR round',
        ),
      ],
    },
    {
      id: 'applications',
      title: 'Week 4 · Apply and iterate',
      objective: 'Send targeted applications and use feedback to plan your next cycle.',
      tasks: [
        task(
          'shortlist',
          'Shortlist three realistic roles',
          40,
          'Verify dates and eligibility at the original posting. Save the source and a next action for each fit.',
          'Three verified opportunities or a note explaining why fewer were suitable.',
          'internships',
          'Browse internships',
        ),
        task(
          'track',
          'Log applications and next steps',
          40,
          'Tailor one application at a time. Mark it submitted only after sending it, then choose a follow-up date if useful.',
          'A tracker with an honest status and next action for each role.',
          'applications',
          'Open application tracker',
        ),
        task(
          'review',
          'Review your four weeks',
          30,
          'Compare your diagnostic, demo and mock interview notes. Keep the strongest evidence and choose the next two gaps.',
          'Two priorities for the next cycle and one finished artifact to show.',
          'roadmap',
          'Review roadmap milestones',
        ),
      ],
    },
  ]
}

export const placementKey = (track, week, taskId) => `placement:v1:${track}:${week}:${taskId}`

export function placementExport(track, weeks, completed) {
  const done = new Set(completed)
  return [
    `${track} | 4-week placement checklist`,
    'Use a flexible schedule. Adjust time estimates to your availability.',
    '',
    ...weeks.flatMap((week) => [
      week.title,
      week.objective,
      ...week.tasks.flatMap((item) => [
        `[${done.has(placementKey(track, week.id, item.id)) ? 'x' : ' '}] ${item.title} (${item.minutes} min)`,
        `  Do: ${item.description}`,
        `  Evidence: ${item.evidence}`,
      ]),
      '',
    ]),
  ].join('\n')
}
