import { interviews } from './study.js'

export const INTERVIEW_LEVEL_COUNT = 50
export const INTERVIEW_LEVEL_SIZE = 20

const HR = 'HR'
const JAVA = 'Java & backend'
const WEB = 'Frontend'
const DATA = 'Data & ML'

// title, scenario, central decision, reasonable alternative, visible failure, evidence
const syllabus = [
  [
    HR,
    'Your first interview',
    'Introduce yourself for a campus software internship without relying on grades alone',
    'choose one project that demonstrates your contribution',
    'lead with a relevant course or club',
    'a generic introduction with no evidence',
    'a demo, test, or result you can show',
  ],
  [
    HR,
    'Project ownership',
    'A teammate and you built a campus service and your work is hard to separate',
    'describe the individual decision you made',
    'describe the team outcome before your part',
    'claiming shared work as your own',
    'a PR, design note, or handoff',
  ],
  [
    JAVA,
    'Java collections',
    'A job tracker must preserve application IDs while looking up each company quickly',
    'choose a map keyed by a stable ID',
    'keep a list and scan it',
    'duplicate company names overwrite records',
    'lookups with duplicate names and missing IDs',
  ],
  [
    WEB,
    'Accessible forms',
    'A student needs to complete a resume form entirely with the keyboard',
    'use labeled native controls and visible focus',
    'start with reusable custom widgets',
    'submission errors are announced only by color',
    'a keyboard-only run and an accessible name check',
  ],
  [
    DATA,
    'Train and test',
    'A campus placement classifier must estimate how it performs on a new graduation cohort',
    'split by time or cohort before preprocessing',
    'split individual rows randomly',
    'records from one student appear on both sides',
    'overlap checks and held-out metrics',
  ],
  [
    HR,
    'Receiving feedback',
    'A mentor says your project setup instructions are too hard to follow',
    'ask for a concrete failure point and reproduce it',
    'rewrite the entire README from scratch',
    'giving a defensive response and missing the actual blocker',
    'a teammate following the new setup unaided',
  ],
  [
    JAVA,
    'Nulls and exceptions',
    'A student record import receives malformed dates and missing required fields',
    'return actionable validation errors before persistence',
    'reject the entire import on the first bad row',
    'partial records appear without an explanation',
    'a mixed-validity file and a row-numbered error report',
  ],
  [
    WEB,
    'Async UI states',
    'An internship list fetch is slow on mobile and sometimes fails',
    'show loading, empty, failure, and retry states separately',
    'keep the last successful list visible while refreshing',
    'a failed request looks like there are no internships',
    'slow-network and offline browser checks',
  ],
  [
    DATA,
    'Missing data',
    'An internship dataset contains deliberately optional stipend fields and accidental gaps',
    'separate unknown values from actual zero amounts',
    'fit a documented imputation rule on training data',
    'zero-filled blanks bias the low-stipend segment',
    'missingness counts and slice-level error',
  ],
  [
    HR,
    'Prioritizing a deadline',
    'Three project tasks are due on the same day but only one enables the demo',
    'prioritize the demo dependency and communicate the remaining scope',
    'divide time equally across tasks',
    'the demo cannot run despite several nearly finished features',
    'a revised milestone and a usable minimum demo',
  ],
  [
    JAVA,
    'REST conventions',
    'An application tracker needs endpoints to create, read, and update a saved job',
    'match methods and status codes to resource behavior',
    'use a single action endpoint',
    'clients cannot distinguish absence from invalid input',
    'request examples covering success and common errors',
  ],
  [
    WEB,
    'React component state',
    'Two React components show different copies of the same filter selection',
    'move selection to a single shared owner',
    'sync local state copies with effects',
    'a saved filter and visible list disagree',
    'a filter-change test observing both controls',
  ],
  [
    DATA,
    'Choosing metrics',
    'A model flags a small number of low-quality listings in a mostly valid catalogue',
    'choose a metric tied to missed flags and false alarms',
    'report accuracy alone',
    'predicting only the majority class looks excellent',
    'a confusion matrix and class counts',
  ],
  [
    HR,
    'Learning a new tool',
    'You have one weekend to learn a framework needed for a project',
    'build a thin working feature and record what remains unknown',
    'complete a whole course first',
    'you know definitions but cannot make the feature work',
    'a small reproducible implementation',
  ],
  [
    JAVA,
    'SQL modeling',
    'A placement portal tracks students, companies, roles, and applications',
    'model relationships with foreign keys and a candidate uniqueness rule',
    'store all application data in one table',
    'repeated company details diverge across rows',
    'sample joins and constraints rejecting invalid records',
  ],
  [
    WEB,
    'Responsive layouts',
    'A project catalogue overflows when cards contain long titles on a phone',
    'let the layout wrap and preserve readable control sizes',
    'hide overflow on the page',
    'important controls are clipped below 400px',
    '320px and 390px checks with long sample content',
  ],
  [
    DATA,
    'A defensible baseline',
    'A resume relevance model needs a convincing starting point',
    'compare against a transparent keyword or majority baseline',
    'report the new model without reference results',
    'a complex model underperforms the simplest rule',
    'the same held-out examples scored by both methods',
  ],
  [
    HR,
    'A production mistake',
    'You pushed an update that broke navigation before a public demo',
    'contain the failure, inform the team, and describe what you learned',
    'keep debugging in production until it works',
    'people continue hitting a broken page while you investigate',
    'a timeline and a regression check',
  ],
  [
    JAVA,
    'Transactions and integrity',
    'Accepting an offer must update the application and close an interview slot together',
    'make the related changes atomic',
    'issue two independent writes',
    'a slot closes even though the offer was not recorded',
    'a test that fails between the two updates',
  ],
  [
    WEB,
    'Debugging network requests',
    'A React page receives valid JSON but renders an empty list after a refactor',
    'inspect status, payload shape, and rendering assumptions',
    'add console logs to every component',
    'errors become invisible when the list fallback runs',
    'a minimal failing test and the browser network trace',
  ],
  [
    DATA,
    'Feature leakage',
    'A job-offer model includes a field set only after the final decision',
    'remove information unavailable at prediction time',
    'keep the field because it improves validation',
    'great offline results collapse at deployment',
    'an availability timeline and a clean re-evaluation',
  ],
  [
    HR,
    'Handling disagreement',
    'You and a teammate disagree about implementing an optional feature before exams',
    'compare options against shared outcome and capacity',
    'take a vote without discussing constraints',
    'a decision leaves critical work without an owner',
    'a written decision with a next check-in',
  ],
  [
    JAVA,
    'Retries and duplicate writes',
    'A submit request succeeds on the server but the browser times out and retries',
    'design an idempotent write with a stable request identity',
    'disable the submit button after the first click',
    'the same application is created twice',
    'concurrent replay with one persisted record',
  ],
  [
    WEB,
    'Rendering performance',
    'A portfolio has thousands of project rows and typing in the filter feels sluggish',
    'profile typing and reduce work on the hot path',
    'memoize every component immediately',
    'a fix speeds one interaction but slows initial load',
    'before-and-after interaction measurements',
  ],
  [
    DATA,
    'Thresholds and costs',
    'A placement team must choose how many borderline CV matches to review',
    'pick a threshold using review capacity and measured error cost',
    'reuse the default 0.5 threshold',
    'reviewers receive more items than they can handle',
    'precision-recall and expected review counts',
  ],
  [
    HR,
    'Explaining a trade-off',
    'A recruiter asks why you chose a simpler local-first design over an account system',
    'describe what the simple design makes easier and what it gives up',
    'only list the advantages of your choice',
    'the interviewer thinks you did not consider synchronization or privacy',
    'a decision note or consequence you can demonstrate',
  ],
  [
    JAVA,
    'Pagination under changes',
    'Users scroll applications while other tabs add rows at the top',
    'use stable ordering with a unique tie-breaker and cursor',
    'use offset pages with a fixed page size',
    'rows are skipped or shown twice after inserts',
    'a multi-page test with inserts between fetches',
  ],
  [
    WEB,
    'Stale search responses',
    'A slow search for an old term finishes after a faster search for a new term',
    'ignore or cancel stale requests',
    'always display whichever request finishes last',
    'the UI shows results for a previous input',
    'a deterministic out-of-order response test',
  ],
  [
    DATA,
    'Temporal validation',
    'Internship applications show strong seasonality across semesters',
    'validate on later windows that resemble forecast usage',
    'shuffle all observations before splitting',
    'training sees patterns that were not yet available',
    'scores by semester and cutoff date',
  ],
  [
    HR,
    'Giving feedback',
    'A junior teammate submits work that passes the demo but is difficult to maintain',
    'give specific behavior and one actionable next step',
    'request a full rewrite without examples',
    'the teammate cannot tell what good looks like',
    'a clear review comment and a follow-up revision',
  ],
  [
    JAVA,
    'Concurrent capacity limits',
    'Two candidates attempt to claim the final interview slot simultaneously',
    'enforce capacity atomically at the database boundary',
    'check slot count only in the application layer',
    'both requests observe availability and overbook',
    'a two-client test that confirms one successful reservation',
  ],
  [
    WEB,
    'Complex keyboard interactions',
    'A modal opens from a list item and can close after removing that item',
    'restore focus to a sensible remaining control',
    'always return focus to the original trigger',
    'focus disappears when the trigger is removed',
    'keyboard traversal and a modal-close check',
  ],
  [
    DATA,
    'Drift and monitoring',
    'A classifier trained on student profiles sees new hiring practices next semester',
    'monitor data and performance slices and plan a response to drift',
    'retrain on a fixed calendar only',
    'overall accuracy hides a shift in one department',
    'time-window and slice metrics tied to intervention thresholds',
  ],
  [
    HR,
    'Communicating uncertainty',
    'A manager asks whether a demo can ship today before tests finish',
    'state confidence, blockers, and a decision deadline',
    'promise the release to avoid disappointing the manager',
    'risk is disclosed too late to adjust the demo',
    'a concise status note with named checks',
  ],
  [
    JAVA,
    'Service failure recovery',
    'An external catalogue feed becomes slow but cached opportunities are still useful',
    'time-bound the remote call and serve marked cached data if appropriate',
    'block the entire response until the feed returns',
    'one slow dependency makes the whole feature unavailable',
    'dependency timeout and stale-data behavior tests',
  ],
  [
    WEB,
    'Optimistic updates',
    'A user bookmarks a listing while offline and refreshes before reconnecting',
    'model pending, confirmed, and failed state explicitly',
    'immediately show success without tracking a pending write',
    'the bookmark vanishes or appears twice on reconnect',
    'offline/reconnect tests and a clear recovery message',
  ],
  [
    DATA,
    'Fair and useful slices',
    'A model works well overall while underperforming for applicants from a small department',
    'measure slice errors with uncertainty and practical consequences',
    'exclude low-volume slices from the report',
    'aggregate metrics hide harm to an affected group',
    'sample counts and per-slice error estimates',
  ],
  [
    HR,
    'Raising a privacy concern',
    'A demo accidentally includes personal student information',
    'remove or replace the data, tell the owner, and verify the public artifact',
    'blur screenshots while leaving the data source public',
    'private details remain visible through a separate route',
    'a synthetic-demo check and an inventory of replaced artifacts',
  ],
  [
    JAVA,
    'Schema evolution',
    'A new app version adds a required field while old clients keep sending the old format',
    'roll out a backwards-compatible expansion and then enforce the new invariant',
    'deploy a database constraint and client update simultaneously',
    'old clients fail or write unusable records',
    'a version-skew test and an observed migration plan',
  ],
  [
    WEB,
    'Large offline drafts',
    'A resume editor must preserve a working draft across tabs without losing a user’s changes',
    'define explicit conflict behavior and data ownership',
    'overwrite the saved draft on every keystroke in every tab',
    'one tab silently replaces a newer draft',
    'a two-tab edit and export/restore test',
  ],
  [
    DATA,
    'Experiment interpretation',
    'A study-assistant test shows faster completion but worse learning retention',
    'pick a primary metric in advance and inspect guardrails',
    'ship based on whichever result looks most positive',
    'speed improves while the core learning outcome degrades',
    'effect sizes, uncertainty, and a guardrail decision',
  ],
  [
    HR,
    'Operating under changing scope',
    'A showcase suddenly requires a mobile screen that is not ready',
    're-plan around the most valuable demonstration and communicate changes',
    'keep the old scope and hope to finish both versions',
    'both desktop and mobile demos become incomplete',
    'a clearly revised demo plan and fallback',
  ],
  [
    JAVA,
    'Authorization in a multi-user app',
    'An application tracker stores each student’s separate records',
    'check object ownership on every server-side operation',
    'trust the user ID provided by the UI',
    'one account sees or edits another account’s records',
    'negative tests with two separate synthetic users',
  ],
  [
    WEB,
    'Accessible data displays',
    'A progress dashboard relies on animated charts and color-coded categories',
    'provide text alternatives and respect reduced-motion preferences',
    'serve only the animation because labels clutter the display',
    'people cannot interpret data without colors or motion',
    'reduced-motion, zoom, and non-color readings',
  ],
  [
    DATA,
    'Reproducible model decisions',
    'A teammate cannot reproduce the score quoted in a project README',
    'version the data split, code, metric, and configuration',
    'record only the final trained model',
    'the same model gets different scores on an undocumented split',
    'a repeatable evaluation command and stable data manifest',
  ],
  [
    HR,
    'A panel follow-up',
    'A panel challenges the accuracy of a number on your resume',
    'distinguish measurements, estimates, and unsupported claims',
    'defend the number even if you cannot reproduce it',
    'an otherwise good project loses credibility',
    'a reproducible measurement or a corrected claim',
  ],
  [
    JAVA,
    'Backend system design',
    'A campus service must handle a sudden sign-up rush without losing confirmed registrations',
    'protect writes with enforceable invariants and plan for degraded reads',
    'scale every process while leaving consistency undefined',
    'requests fail partially as traffic rises and no one can reconcile outcomes',
    'a load scenario, latency budget, and data-integrity check',
  ],
  [
    WEB,
    'Frontend release readiness',
    'Two frontend releases and one browser cache version overlap during rollout',
    'keep asset and API contracts compatible and monitor errors',
    'invalidate every cache without testing mixed versions',
    'older tabs fail when they load a missing entry point',
    'a version-skew browser test and rollback criteria',
  ],
  [
    DATA,
    'Human review and delivery',
    'A recommendation tool is about to make suggestions for real students for the first time',
    'start with bounded use, human review, and clear uncertainty',
    'automate every recommendation from the first day',
    'erroneous suggestions are presented as guarantees',
    'an offline evaluation, shadow pilot, and human override check',
  ],
  [
    HR,
    'Final interview: defend your work',
    'A panel asks you to walk through one project from user problem to trade-offs and next steps',
    'tell one coherent evidence-backed story and acknowledge limits',
    'describe every tool without explaining your decisions',
    'the panel cannot tell what you did or why it mattered',
    'a short demo, one failure, one measurable outcome, and a realistic next step',
  ],
]

const difficulty = (level) =>
  ['Foundations', 'Applied practice', 'Trade-offs', 'Advanced scenarios', 'Panel rehearsal'][
    Math.min(4, Math.floor((level - 1) / 10))
  ]

function prompts(track, title, context, decision, alternative, risk, evidence) {
  const hr = track === HR
  const angle = hr ? 'interviewer' : 'technical interviewer'
  const topicQuestions = [
    [
      `In “${title}”, what is the main ${hr ? 'challenge in the story' : 'requirement'}, and who is affected?`,
      'State the issue and identify the person, user, or team impacted.',
    ],
    [
      `What would you do first in “${title}”, and why?`,
      `Explain why you would ${decision}. Name the uncertainty you would check first.`,
    ],
    [
      `For “${title}”, compare your first choice with this alternative: ${alternative}. When would the alternative win?`,
      'Name one condition and one disadvantage for each choice; the alternative is not automatically wrong.',
    ],
    [
      `In “${title}”, how would you spot this problem early: ${risk}?`,
      `Identify an observable signal before the outcome becomes costly. Consider ${evidence}.`,
    ],
    [
      `Show how you would demonstrate success for “${title}” without an unsupported claim.`,
      `Use ${evidence}. Say what was measured and what was not.`,
    ],
    [
      `Explain “${title}” in one minute to a nonexpert. What would you leave out?`,
      'Use problem, decision, and outcome. Drop jargon that does not change the decision.',
    ],
    [
      `What assumption is most likely to be wrong in “${title}”? How would you check it?`,
      'Name one assumption, then give a small concrete check and what result would change your plan.',
    ],
    [
      `In “${title}”, describe a fallback if the preferred approach cannot be used.`,
      `Keep the essential goal and account for this failure: ${risk}. State what the fallback cannot promise.`,
    ],
    [
      `Give an example of a tempting but incomplete answer to “${title}”. What does it miss?`,
      `Challenge the shortcut with ${evidence}. Explain the missing assumption or feedback signal.`,
    ],
    [
      `Turn “${title}” into a tiny example with a before and after.`,
      'Use one concrete input or situation. Explain exactly what changes and how you would verify it.',
    ],
    [
      `What constraint would make you change direction in “${title}”?`,
      'Name a real decision boundary, such as time, accuracy, scope, or accessibility. Explain the resulting change.',
    ],
    [
      `For “${title}”, what would a reviewer need to reproduce your conclusion?`,
      `List inputs, steps, and what to observe. Use ${evidence} rather than an adjective like “fast” or “good”.`,
    ],
    [
      `Apply “${title}” to a case where your first attempt fails. What changes next?`,
      `Start by checking for ${risk}. Separate immediate recovery from the prevention plan.`,
    ],
    [
      `A ${angle} disagrees with your approach to “${title}”. Defend it briefly, then identify one valid objection.`,
      `Explain the benefit of choosing to ${decision}. Say where that reasoning might not hold.`,
    ],
    [
      `Which part of “${title}” would you deliberately not solve yet?`,
      'Prioritize the core outcome, state the deferred piece, and name a trigger for returning to it.',
    ],
  ]
  const deeper = {
    [HR]: [
      [
        `Tell a truthful STAR story related to “${title}”. What part was personally yours?`,
        'Separate Situation, Task, Action, and Result. A classroom or volunteer example works if you do not have job experience.',
      ],
      [
        `In the “${title}” scenario, explain how you would speak to one teammate who sees the issue differently.`,
        'Acknowledge the other perspective and ask one question before proposing a decision.',
      ],
      [
        `What would you say in a short status message about “${title}” if the outcome is still uncertain?`,
        'Include current evidence, next action, and when you can give a better answer.',
      ],
      [
        `For “${title}”, give one example of useful feedback and how you would act on it.`,
        'Suggest specific behavior and the next action; do not confuse personal judgment with a useful observation.',
      ],
      [
        `Close a panel answer on “${title}” with one thing you learned and one thing you would do differently.`,
        `Use ${evidence} if available, and be clear when your example is hypothetical.`,
      ],
    ],
    [JAVA]: [
      [
        `Name the Java boundaries for “${title}”. What belongs in the controller, domain, or persistence layer?`,
        'Place request parsing at the edge, business rules in the domain or service, and durable constraints at the appropriate storage boundary.',
      ],
      [
        `For “${title}”, propose one happy-path and one regression test.`,
        `The regression should exercise ${risk}. Name the expected result, not only that a test exists.`,
      ],
      [
        `In “${title}”, what API behavior or data invariant would you document for other developers?`,
        'Describe a concrete contract, an error condition, and whether clients can safely retry or recover.',
      ],
      [
        `For “${title}”, explain one performance or correctness limit of the design when load grows.`,
        'Pick a meaningful bottleneck, say how you would measure it, and name the acceptable trade-off.',
      ],
      [
        `Walk through “${title}” from input to output, including a failure and recovery path.`,
        `Scenario: ${context}. End with ${evidence}.`,
      ],
    ],
    [WEB]: [
      [
        `For “${title}”, describe the browser-visible states before, during, and after the interaction.`,
        'Name what is visible and actionable in normal, loading, failure, and empty states when relevant.',
      ],
      [
        `How would you test “${title}” on a small phone and with no mouse?`,
        'Use a narrow viewport, long content, and a keyboard journey. Check reachable controls and visible focus rather than relying on screenshots alone.',
      ],
      [
        `What state belongs in the component, URL, or data layer in “${title}”?`,
        'Choose a single owner per state; distinguish transient presentation state from durable data and shareable navigation state.',
      ],
      [
        `For “${title}”, which test belongs in a browser rather than a unit test?`,
        `Exercise the interaction that reveals ${risk}. Explain what a pure calculation test can still cover.`,
      ],
      [
        `Give a short release checklist for “${title}”. What stops the release?`,
        `Include ${evidence}, one regression check, and a user-visible issue that blocks shipping.`,
      ],
    ],
    [DATA]: [
      [
        `For “${title}”, what must be available at prediction time?`,
        'Name the unit being predicted and distinguish facts available then from information recorded after the outcome.',
      ],
      [
        `What baseline would you compare against for “${title}”, and on which data?`,
        'Use a simple rule and an untouched representative evaluation set. Use the same outcome definition and metric for both.',
      ],
      [
        `How would you inspect individual errors in “${title}” without overclaiming from a small sample?`,
        'Show a few concrete disagreements, slice counts, and the limits of any pattern you notice.',
      ],
      [
        `What signal would tell you to revisit the model or process for “${title}”?`,
        `Tie monitoring to ${risk}. Specify the action you would take when the signal crosses a limit.`,
      ],
      [
        `For “${title}”, outline a responsible handoff to someone using the results.`,
        `Share ${evidence}, important limitations, and a human check for close or consequential cases.`,
      ],
    ],
  }
  return [...topicQuestions, ...deeper[track]]
}

export const interviewLevels = Object.freeze(
  syllabus.map(([track, title, context, decision, alternative, risk, evidence], index) => {
    const number = index + 1
    let items = prompts(track, title, context, decision, alternative, risk, evidence)
    const older = { 1: HR, 3: JAVA, 4: WEB, 5: DATA }[number]
    if (older)
      items = [
        ...interviews[older].map(([question, , guide]) => [question, guide]),
        ...items.slice(interviews[older].length),
      ]
    return Object.freeze({
      number,
      track,
      title,
      context: context + '.',
      difficulty: difficulty(number),
      prompts: Object.freeze(
        items.map(([question, guide], i) =>
          Object.freeze({
            id: `interview-${number}-${i + 1}`,
            question,
            guide,
          }),
        ),
      ),
    })
  }),
)

export function normalizeInterviewProgress(value) {
  const rawLevels = value?.levels
  const levels = {}
  let unlocked = 1
  for (let level = 1; level <= unlocked && level <= INTERVIEW_LEVEL_COUNT; level++) {
    const row = rawLevels?.[level]
    const done = Array.isArray(row?.done)
      ? [
          ...new Set(
            row.done
              .slice(0, 100)
              .filter((i) => Number.isInteger(i) && i >= 0 && i < INTERVIEW_LEVEL_SIZE),
          ),
        ].sort((a, b) => a - b)
      : []
    const firstIncomplete = interviewLevels[level - 1].prompts.findIndex((_, i) => !done.includes(i))
    const current =
      Number.isInteger(row?.current) && row.current >= 0 && row.current < INTERVIEW_LEVEL_SIZE
        ? row.current
        : Math.max(0, firstIncomplete)
    if (row || done.length) levels[level] = { current, done }
    if (done.length === INTERVIEW_LEVEL_SIZE && unlocked < INTERVIEW_LEVEL_COUNT) unlocked++
  }
  const selected =
    Number.isInteger(value?.selected) && value.selected >= 1 && value.selected <= unlocked
      ? value.selected
      : 1
  return { selected, levels }
}

export function interviewUnlocked(progress) {
  const start = Array.from({ length: INTERVIEW_LEVEL_COUNT }, (_, i) => i + 1).find(
    (number) => progress?.levels?.[number]?.done?.length !== INTERVIEW_LEVEL_SIZE,
  )
  return start ?? INTERVIEW_LEVEL_COUNT
}
