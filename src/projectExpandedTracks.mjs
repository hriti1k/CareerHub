export const expandedTracks = {
  'API design': [
    [
      'Read-only API contract',
      'Define a list and detail response, then document typical and missing-record examples',
      'Request an existing ID and a missing ID; verify different statuses and consistent response shapes',
    ],
    [
      'Validated write API',
      'Add create and update operations with input validation, conflict responses and contract tests',
      'Send an invalid update followed by a valid one; show that only the valid update changes persisted data',
    ],
    [
      'Versioned API compatibility lab',
      'Introduce a versioned contract change, support the old client and measure compatibility with contract fixtures',
      'Exercise the same scenario through old and new clients; show a breaking change fails the automated gate',
    ],
  ],
  'Data modeling': [
    [
      'Record relationship model',
      'Define entities, identifiers and one-to-many relationships before creating fixture records',
      'Attempt to reference a missing parent and show how the model handles it without creating an orphan',
    ],
    [
      'Constraint-backed record store',
      'Model two entities and a join table, enforce integrity in storage and expose a query for a practical workflow',
      'Exercise duplicate and dangling relationship examples; verify both are rejected consistently',
    ],
    [
      'Model trade-off lab',
      'Compare a normalized model with a precomputed read model for one workflow, and measure freshness as well as speed',
      'Change a source record while rebuilding the read model; report exactly when readers see each value',
    ],
  ],
  'Version migrations': [
    [
      'Local file format migration',
      'Introduce a format version and a small converter for renamed or missing fields',
      'Open an older fixture, show its migrated version, and confirm that the original file is unchanged',
    ],
    [
      'Backfilled schema update',
      'Add a field without disrupting existing records, backfill incrementally and require validation before enforcing it',
      'Run the migration on mixed old and new records; verify rerunning the backfill makes no extra changes',
    ],
    [
      'Rolling change compatibility',
      'Simulate old and new versions of a reader and a writer sharing storage, and define a rollback cutoff',
      'Test all supported reader-writer combinations before, during and after migration; report the unsupported combination',
    ],
  ],
  'Privacy by design': [
    [
      'Data minimization prototype',
      'Use fictional records to identify fields needed for a task and omit optional personal fields from the public view',
      'Fill in a fake private field; independently inspect the exported view to verify it is absent',
    ],
    [
      'Retention and consent simulator',
      'Record consent and retention metadata for fixtures and make deletion or withdrawal visible across the mock workflow',
      'Roll the test clock forward and verify expired records no longer appear in query results or local exports',
    ],
    [
      'Privacy review and deletion audit',
      'Map synthetic data across views and caches, test deletion propagation, and audit outputs without logging deleted values',
      'Delete a fixture record and verify it cannot be retrieved from the main view, history export or cached search',
    ],
  ],
  Localization: [
    [
      'Two-locale display',
      'Separate screen text from logic and render dates, amounts or counts using two locale settings',
      'Display the same date and numeric value in two locales and show the data itself is not changed',
    ],
    [
      'Translation coverage workflow',
      'Validate message keys, plural forms and placeholders, and provide a documented fallback locale',
      'Remove a key and a required placeholder from a test locale; show different checks catch each defect',
    ],
    [
      'Locale regression lab',
      'Test long labels, right-to-left layout and time-zone boundary fixtures in a reproducible workflow',
      'Verify a deadline remains the same instant in two zones, and a translated long label does not hide its action',
    ],
  ],
  'Data visualization': [
    [
      'Chart and accessible table',
      'Choose one trustworthy chart, label its axes and provide the underlying accessible table',
      'Use a fixture with a missing observation and confirm it is not displayed as zero',
    ],
    [
      'Interactive chart investigation',
      'Add a filter, linked detail view and explicit units to support one practical comparison',
      'Select a filtered subgroup and reconcile two chart points against the displayed table',
    ],
    [
      'Visualization interpretation study',
      'Compare chart types on the same tasks and preserve uncertainty, scale and missing-data handling',
      'Show a case where scale or aggregation changes an apparent conclusion; justify the chosen visual using task outcomes',
    ],
  ],
  'Exports & interoperability': [
    [
      'Downloadable CSV exporter',
      'Create a deterministic CSV download with a documented schema and valid quoting',
      'Export commas, quotes and a blank field; re-import with an independent parser and verify all cells',
    ],
    [
      'Structured exchange toolkit',
      'Provide CSV and JSON exports with preserved types, machine-readable schema and safe handling of invalid imports',
      'Round-trip one fixture through both formats and explain any explicitly unsupported data',
    ],
    [
      'Versioned data exchange benchmark',
      'Support two export versions, map schema changes and verify compatibility against old fixture readers',
      'Round-trip a large dataset and compare record counts, checksums and timing across the two formats',
    ],
  ],
  'Algorithms & data structures': [
    [
      'Lookup structure comparison',
      'Implement a small linear scan and a map-based lookup on the same sample records',
      'Test duplicate keys and missing keys, then show what changes in lookup cost as inputs grow',
    ],
    [
      'Priority queue workbench',
      'Define priority and stable tie-breaking; compare sorting a batch with maintaining a priority queue',
      'Insert a high-priority record mid-run and verify order, ties and duplicates with the same fixture',
    ],
    [
      'Algorithm selection benchmark',
      'Choose two justified data structures or algorithms and compare time and memory under several seeded input distributions',
      'Include a duplicate-heavy case and a skewed case; report a measured crossover, not just a Big-O claim',
    ],
  ],
  Observability: [
    [
      'Local task event log',
      'Log start, success and failure events with durations and simple correlation using fictional records',
      'Trigger a known failure and trace its start and finish without logging the full record',
    ],
    [
      'Service health metrics kit',
      'Define useful success, error and latency indicators and expose a demo dashboard using synthetic traffic',
      'Replay a batch of known successes and failures; verify the dashboard matches the fixture counts',
    ],
    [
      'Service incident replay lab',
      'Instrument a simulated multi-stage process, define alert thresholds and test them against labeled local failure windows',
      'Report alert delay and false positives; trace one anomaly across components from a synthetic correlation ID',
    ],
  ],
  'Offline workflows': [
    [
      'Offline draft notebook',
      'Save a draft locally and restore it after disconnecting or refreshing',
      'Refresh with network disabled and confirm existing draft data remains available and editable',
    ],
    [
      'Delayed sync workspace',
      'Queue edits locally and replay with documented ordering when the simulated network recovers',
      'Perform two edits offline, reconnect, and confirm each edit is applied once and in the documented order',
    ],
    [
      'Offline conflict resolution lab',
      'Simulate two offline clients, version records and implement an explicit conflict strategy',
      'Apply concurrent offline changes to the same record and show identical final state regardless of replay order or an explicit unresolved conflict',
    ],
  ],
  'Data quality': [
    [
      'Quality rules checklist tool',
      'Check required fields, allowed values and realistic ranges; summarize failures by type',
      'Test missing, invalid and legitimate zero values; report the right category for each',
    ],
    [
      'Data profiling and repair preview',
      'Compare distributions, identify likely duplicates and preview fixes without altering original records',
      'Use a deliberately biased sample and show which proposed changes would reduce quality rather than improve it',
    ],
    [
      'Data drift regression gate',
      'Compare incoming data to a versioned baseline and evaluate false alarms across several known drift conditions',
      'Test subtle drift, an obvious schema failure and a harmless seasonal change; justify which require action',
    ],
  ],
  'Packaging & delivery': [
    [
      'One-command sample release',
      'Package a small runnable demo with a documented start command and original fixture data',
      'Start from a clean directory and follow the instructions without manual changes or private credentials',
    ],
    [
      'Automated release verification',
      'Create a repeatable build, verify required artifacts and run a smoke test in a clean environment',
      'Remove one required artifact in a test run and demonstrate the check blocks an incomplete release',
    ],
    [
      'Reproducible release rehearsal',
      'Compare builds from two clean environments, document dependency pins and test restoring a previous known-good package',
      'Verify build output parity or document meaningful differences, then rehearse rollback using a local fixture',
    ],
  ],
  'Design for maintainability': [
    [
      'Small modular prototype',
      'Separate data handling from presentation and identify one reusable function with clear tests',
      'Change the output format without changing the core data transformation',
    ],
    [
      'Adapter-based refactor',
      'Define a storage or data-provider interface and support two implementations without duplicating core logic',
      'Run the same contract suite against both adapters and show one implementation-specific failure is isolated',
    ],
    [
      'Architecture comparison harness',
      'Compare two module boundaries using a documented change scenario and measure changes, tests and runtime effects',
      'Implement one extension in both variants and report what became easier, what became more complex and why',
    ],
  ],
}
