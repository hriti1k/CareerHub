import { expandedTracks } from './projectExpandedTracks.mjs'
// Each row describes a separate deliverable, its build path, and a reproducible demo.
// The three rows per skill progress from a local prototype to an evaluated system.
export const skillTracks = {
  'Data import': [
    [
      'CSV import preview',
      'Validate headers and field types; preview good rows and list rejected rows by line number',
      'Import a fixture with a missing column and a malformed row; show useful messages without saving either bad input',
    ],
    [
      'Repeatable import pipeline',
      'Stage records, map legacy fields and upsert by a stable key within an import transaction',
      'Import the same file twice, then import a corrected row; verify no duplicate and exactly one changed record',
    ],
    [
      'Incremental data reconciliation',
      'Store a watermark and per-batch checksums, quarantine invalid batches and support replay from a saved checkpoint',
      'Interrupt a batch halfway and restart; compare final counts and checksums against an uninterrupted run',
    ],
  ],
  'Search & discovery': [
    [
      'Keyword and filter finder',
      'Normalize terms and build keyword search with two meaningful filters and an empty state',
      'Use a case-variant query, an unmatched query and one that only works when both filters are set',
    ],
    [
      'Ranked search workbench',
      'Build a relevance index, rank phrase matches and add facets with pagination',
      'Write eight labeled queries; compare whether an exact title outranks a partial match and whether filters preserve ordering',
    ],
    [
      'Search relevance benchmark',
      'Compare prefix, token and weighted ranking on held-out labeled queries; measure p95 latency and top-five recall',
      'Run all approaches on one fixture; report the best relevance result and one query where the faster model loses',
    ],
  ],
  'Workflow & rules': [
    [
      'Status transition checker',
      'Model four meaningful states, write allowed transitions and explain invalid actions',
      'Attempt to skip a required state; show validation and confirm the record remains unchanged',
    ],
    [
      'Rule-driven approval workflow',
      'Represent rule outcomes explicitly, record decision reasons and expose a dry-run view',
      'Turn an approval into a rejection by changing one fixture value; show which rule caused the change',
    ],
    [
      'Versioned rule replay',
      'Version business rules and replay a synthetic history under each version without modifying the original records',
      'Report old versus new decisions and trace one changed result to the rule version and exact input',
    ],
  ],
  'Reporting & analytics': [
    [
      'Summary report card',
      'Define two counts and one ratio, group by a useful field and export a human-readable summary',
      'Distinguish an empty group from a zero result and verify one subtotal against hand calculations',
    ],
    [
      'Trends and drill-down dashboard',
      'Aggregate by time and category, preserve denominators and let users inspect the records behind one chart',
      'Add a small group with an extreme result; demonstrate why the overall rate is not the average of group rates',
    ],
    [
      'Decision metrics dashboard',
      'Validate reproducible metric definitions, compare a baseline window with a holdout and report uncertainty by segment',
      'Construct a simulated trend reversal after segmenting the data; explain which report would mislead and why',
    ],
  ],
  'Scheduling & capacity': [
    [
      'Time-slot conflict planner',
      'Store start and end times and detect conflicts for one shared resource',
      'A booking ending at 14:00 allows another to start at 14:00; a one-minute overlap is rejected',
    ],
    [
      'Multi-resource allocation planner',
      'Assign jobs to available resources while checking prerequisites, capacity and setup time',
      'Remove the best resource from a fixture and show which reservations move and which remain unresolved',
    ],
    [
      'Capacity policy simulator',
      'Replay identical synthetic demand under two allocation strategies and measure wait time, utilization and unmet demand',
      'Report both average wait and worst-served group after a peak demand spike; explain the trade-off',
    ],
  ],
  'Notifications & automation': [
    [
      'Offline reminder preview',
      'Calculate due dates and draw a local preview of pending notifications from a seeded clock',
      'Advance the test clock one day; an overdue reminder appears once and a future reminder remains queued',
    ],
    [
      'Reminder scheduler and history',
      'Store reminder jobs, apply quiet hours and cancellation, and write deliveries to a local mock inbox',
      'Reschedule a record after its reminder was queued; show that only the new reminder is delivered',
    ],
    [
      'Retry-safe notification queue',
      'Build idempotency keys, bounded retries and a dead-letter view using a local mock sink',
      'Simulate a temporary failure and a permanent failure; verify one delivery for the first and an inspectable dead letter for the second',
    ],
  ],
  'History & collaboration': [
    [
      'Change history viewer',
      'Record field-level changes with fictional author labels and show a before-and-after timeline',
      'Edit the same field twice and verify the original value and both changes are still visible',
    ],
    [
      'Reviewable draft and revision workflow',
      'Keep published snapshots separate from drafts, compare revisions and show review decisions',
      'Reject a draft and demonstrate that the public snapshot remains untouched while the review note survives',
    ],
    [
      'Concurrent record editing lab',
      'Add record versions and model concurrent edits; merge independent fields or flag conflicts for review',
      'Play two parallel edits against one record and demonstrate no lost update; preserve the unresolved conflict when both change the same field',
    ],
  ],
  'Reliability & recovery': [
    [
      'Safe save and restore',
      'Write a local snapshot, validate its version and display a safe error for unreadable files',
      'Damage a copy of the saved fixture; confirm the working data stays untouched and a valid backup still restores',
    ],
    [
      'Resumable job runner',
      'Split a long-running task into checkpoints and keep a run log with restart and failure states',
      'Stop the task after one stage; resume and verify completed work is not repeated',
    ],
    [
      'Failure and recovery benchmark',
      'Inject storage errors and interrupted writes in a local test harness; compare recovery times and data loss for two backup policies',
      'Replay the same failure sequence twice and report recovery time, recovered record count and any partial operations',
    ],
  ],
  'Performance & scale': [
    [
      'Large-list responsiveness check',
      'Generate synthetic fixtures at three sizes; add pagination and time the main operation',
      'Open a tiny fixture and a 5,000-record fixture; compare first-screen response and confirm the last record is reachable',
    ],
    [
      'Read-path optimization benchmark',
      'Measure repeated lookups, then compare a straightforward approach with index or pagination changes',
      'Run fixed queries on the same large fixture and compare p50 and p95 without changing results',
    ],
    [
      'Scalability experiment',
      'Benchmark cold and warm requests, test a change under a fixed workload and record memory along with timing',
      'Disclose fixture size and bottleneck; show a case where the supposedly faster design is worse for a small input',
    ],
  ],
  'Accessibility & usability': [
    [
      'Keyboard-first task prototype',
      'Identify a main user task, provide clear labels and visible feedback, and document keyboard interaction',
      'Complete the task without a mouse and recover from two invalid inputs without losing entered values',
    ],
    [
      'Usable workbench and accessibility checks',
      'Design a task flow with labels, status announcements and error recovery; add repeatable accessibility checks',
      'Use a small viewport and keyboard to finish the task, then demonstrate how a failed action is corrected',
    ],
    [
      'Usability regression evaluation',
      'Compare two interfaces or report formats using reproducible tasks, keyboard-only checks and observable success criteria',
      'Report completion, errors and recovery for each task; include a concrete improvement and one remaining barrier',
    ],
  ],
  'Testing & quality': [
    [
      'Boundary-case test pack',
      'Turn three domain rules into tests and include empty, invalid and legitimate zero cases',
      'Break one domain rule intentionally and show the exact test that catches it',
    ],
    [
      'End-to-end acceptance suite',
      'Use seeded fixtures and exercise a complete workflow across input, logic, storage and output',
      'Show a normal sequence and one failure path; rerun from a clean state to get the same assertions',
    ],
    [
      'Invariant and regression suite',
      'Generate deterministic fixtures, check key invariants and keep a regression case for every discovered inconsistency',
      'Run fixed seeds and show a deliberately seeded bug is reproducible from a minimal example',
    ],
  ],
  'Comparison & experiments': [
    [
      'Two-approach comparison',
      'Pick one measurable output and implement a straightforward baseline plus one alternative',
      'Use the same small fixture for both methods and explain one concrete difference in the output',
    ],
    [
      'Reproducible benchmark notebook',
      'Record assumptions, run multiple deterministic fixtures, and compare quality and effort with a stable baseline',
      'Run a fixture that favors each method and show why there is no universal winner',
    ],
    [
      'Trade-off evaluation lab',
      'Split scenarios into tuning and holdout sets, repeat trials with recorded seeds, and perform a sensitivity analysis',
      'Report the result on untouched fixtures and the assumption that most changes the preferred method',
    ],
  ],
  ...expandedTracks,
}

export const projectTrackLabels = Object.keys(skillTracks)
