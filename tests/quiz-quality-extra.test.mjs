import test from 'node:test'
import assert from 'node:assert/strict'
import { qualityQuiz } from '../public/quiz-quality-bank.js'
import { qualityQuizExtra } from '../public/quiz-quality-extra.js'

const intended = {
  'severity-priority': /^Track severity as impact and priority as scheduling urgency$/,
  'test-level': /^An integration test exercising the checkout and tax service together$/,
  'acceptance-criterion': /^Renew an eligible loan and confirm the patron sees the updated due date$/,
  'static-review': /^Review the requirement with the owner and document an example date and cutoff$/,
  'traceable-coverage': /^Map test cases to requirement IDs and report unmatched requirements$/,
  'environment-parity': /^The failing locale and a representative anonymized query with its expected ordering$/,
  'locale-dates': /^Set each locale explicitly and assert the displayed date matches the same stored calendar date$/,
  'unicode-composition': /^Search with both encodings and compare the matched record IDs$/,
  'pagination-ties': /^Fetch consecutive pages and compare the combined IDs with the expected stable order$/,
  'filter-reset': /^Navigate to a later page, narrow the filter, and check that page one is shown$/,
  'batch-partial-success': /^Import valid records on either side of a malformed row, then check saved records and the error line$/,
  'atomic-change': /^Force the second change to fail, reload, and assert both original settings remain$/,
  'differential-results': /^Recalculate the discrepant fixtures from documented rules before choosing which engine is correct$/,
  'test-data-teardown': /^Use unique run identifiers and restrict cleanup to objects tagged by that run$/,
  'stub-vs-spy': /^A recording replacement for the reminder sender$/,
  'test-pyramid': /^Add fast component or unit tests for the conditional and keep the end-to-end flow for integration$/,
  'duplicate-regression': /^Make the relevant regression test a required check and verify the gate rejects its failure$/,
  'fixture-contract': /^Validate fixtures against the current provider contract and run a periodic representative interaction test$/,
  'stepwise-reproduction': /^The shortest reproducible steps, setup, and failure frequency$/,
  'contrast-status': /^Each state is identifiable from text or another non-color cue$/,
  'announce-validation': /^Verify the field is associated with its error and that the new message is announced$/,
  'visual-diff-text': /^Standardize fonts and rendering conditions, then tune the comparison for stable layout differences$/,
  'cross-browser-layout': /^Include a representative of the failing engine in the supported-browser matrix$/,
  'scheduled-timezone': /^It runs at 09:00 in the specified timezone on dates before and after the offset change$/,
  'migration-sample': /^Run the migration on representative old records, including missing optional fields, and check preserved meanings$/,
  'rollback-readability': /^Apply the migration and representative writes, roll back the application, then check whether old workflows still read safely$/,
  'reliability-soak': /^Run representative sustained traffic and monitor memory and resource recovery over time$/,
  'retry-after-failure': /^After retry, one report exists for the logical request and the job reaches a terminal state$/,
  'unavailable-test-data': /^Mark the affected checks blocked and distinguish them from passed or failed checks$/,
  'branch-coverage': /^Use a premium user and assert the multiplied fee$/,
  'asset-inventory': /^An inventory with asset identity, purpose, owner and maintenance status$/,
  'data-classification': /^Their sensitivity, permitted use and required access$/,
  'collection-minimum': /^Remove the home address field unless an approved need is established$/,
  'consent-scope': /^Keep service notices separate and apply the organization's approved opt-in process for promotion$/,
  'change-approval': /^Require approval from an eligible independent reviewer before the change can proceed$/,
  'break-glass': /^Use a restricted emergency account with monitoring, documented use and post-use review$/,
  'service-identity': /^Use a distinct managed identity for each service with separately assigned permissions$/,
  'joiner-access': /^The new person's approved assignments and the roles actually required$/,
  'temporary-access': /^Time-bound read-only access to the specific logs, with a recorded owner$/,
  'access-review': /^Review and certify account permissions against current roles with accountable owners$/,
  'password-manager': /^A company-managed password manager with individual vault access and recovery controls$/,
  'account-recovery': /^Verify identity through approved recovery controls and log the reset$/,
  'session-timeout': /^An inactivity limit that ends the authenticated session on the server$/,
  'local-device': /^Company-managed full-disk encryption with protected recovery settings$/,
  'device-compliance': /^Use verified device compliance status in the access decision$/,
  'directory-publication': /^Check the intended audience and remove private comments and unnecessary metadata from the publishable copy$/,
  'permission-inheritance': /^Review effective permissions and confirm only the intended HR audience still has access$/,
  'vendor-access': /^A separate vendor role limited to that queue, with an expiry and an accountable sponsor$/,
  'system-boundary': /^What data will be shared, who may access it, and how the vendor handles retention and deletion$/,
  'trust-level': /^Verified service identity and permission for that operation$/,
  'administrative-separation': /^Use scoped elevation for role changes instead of running all ticket work at elevated privilege$/,
  'deployment-account': /^Give deployment credentials only to the approved release stage$/,
  'asset-retirement': /^Retire its subscriptions and service credentials, revoke access, and process retained data under policy$/,
  'protected-monitoring': /^Monitor sensor health or heartbeat separately from the events it reports$/,
  'log-clock': /^Synchronize time to approved sources and use consistent timestamp conventions$/,
  'support-validation': /^Provide a clearly published reporting route that accepts suspected issues and confirms receipt$/,
  'dry-run-contacts': /^Run a tabletop notification exercise, confirm alternate contacts and update the plan$/,
  'security-exception': /^The owner, reason, risk, compensating measures, and an expiration or review date$/,
  'post-incident-learning': /^Track corrective actions with owners and dates, then check that the revised process works$/,
  'security-capacity': /^Apply bounded capacity and fair request limits, then check normal user access under load$/,
}

test('60 new scenario MCQs have validated keys, distinct options and balanced answer positions', () => {
  assert.equal(qualityQuizExtra.length, 60)
  assert.equal(Object.keys(intended).length, 60)
  const combined = [...qualityQuiz, ...qualityQuizExtra]
  assert.equal(new Set(combined.map(({ id }) => id)).size, combined.length)
  const normal = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  assert.equal(new Set(combined.map(({ question }) => normal(question))).size, combined.length)
  for (const topic of ['Testing & QA', 'Security Fundamentals']) {
    const questions = qualityQuizExtra.filter((item) => item.topic === topic)
    assert.equal(questions.length, 30)
    for (let index = 0; index < 4; index += 1) {
      assert.ok(questions.filter((item) => item.answer === index).length >= 6)
    }
    for (const { id, question, options, answer, explanation } of questions) {
      assert.match(id, /^quality-extra-[a-z0-9-]+$/)
      assert.match(question, /\?$/)
      assert.ok(explanation.length >= 40, id)
      assert.equal(options.length, 4, id)
      assert.equal(new Set(options.map(normal)).size, 4, id)
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4, id)
      const key = intended[id.slice('quality-extra-'.length)]
      assert.ok(key, id)
      assert.deepEqual(options.filter((option) => key.test(option)), [options[answer]], id)
    }
  }
})
