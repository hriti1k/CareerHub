import test from 'node:test'
import assert from 'node:assert/strict'
import { qualityQuiz } from '../public/quiz-quality-bank.js'

const keys = {
  'age-boundary': /^17, 18, 65, 66$/,
  partitions: /^0, 10, 21$/,
  'membership-rules': /^Both true, only membership true, only subtotal true$/,
  'cancel-transition': /^Hold, cancel, try to confirm/,
  'retest-regression': /^Re-run the double tap; then test a regular payment and refund$/,
  'release-smoke': /^Run a small suite covering sign-in, a key read, and a key write$/,
  'unit-clock': /^Inject a clock/,
  'transaction-test': /^Run both requests against a test database/,
  'contract-change': /^Validate provider responses against the consumer's expected field type$/,
  'service-timeout': /^Use a controlled test double/,
  'flaky-list': /^Wait for the intended row to be present and actionable$/,
  'selector-stability': /^Find the button by its accessible role and Save name$/,
  'reproduce-defect': /^Minimal steps, exact fixture values, expected and actual totals/,
  'two-late-writes': /^Control response order so the older request finishes last/,
  'isolation-seed': /^Seed an isolated known dataset/,
  'accessibility-modal': /^Confirm focus enters the dialog, stays there while open, and returns/,
  'mobile-viewport': /^Use a mobile viewport and keyboard/,
  'p95-performance': /^The measured p95 under that traffic and test duration$/,
  'load-vs-stress': /^Measure at 300 first, then increase beyond it/,
  'coverage-limit': /^Assertions for actual fee amounts at bracket boundaries$/,
  'test-priority': /^Exercise critical payment paths and failure recovery/,
  'negative-result': /^No stored object or metadata is created/,
  'rounding-decimal': /^Use a basket where rounding line items separately changes the final total$/,
  'test-oracle': /^Expected results for a small hand-calculated dataset/,
  'property-based-sort': /^Output is nondecreasing and preserves the input multiset$/,
  'exploratory-charter': /^Explore interrupted payments and checkout recovery/,
  'least-privilege': /^Read those views and nothing else/,
  'server-authorization': /^Check the caller's approval permission on the server/,
  'tenant-check': /^The authenticated user has access to the document's owning workspace$/,
  'default-deny': /^Deny access except for explicitly granted permissions$/,
  offboarding: /^Revoke login and VPN access, revoke or rotate the token/,
  'mfa-admin': /^Require a phishing-resistant security key or passkey/,
  'credential-storage': /^In an approved secret store/,
  'exposed-token': /^Revoke or rotate the token and assess its use$/,
  'secret-in-logs': /^Log selected diagnostic fields and redact secrets and personal data/,
  'audit-records': /^Timestamp, authorized actor ID, action, affected record ID, decision and reason$/,
  'backup-restore': /^Restore a recent backup into an isolated environment and verify/,
  'backup-objectives': /^Restored data is at most one hour old and recovery completes within four hours$/,
  'isolated-backups': /^Use separately controlled, immutable backups/,
  'patch-priority': /^Prioritize the exposed service using tested rollout or temporary mitigation/,
  'test-data': /^Generate synthetic records/,
  'storage-default': /^Block public access and grant only scoped access/,
  'network-segmentation': /^Keep the database private and allow traffic only from the application tier$/,
  'connection-validation': /^Verify and correct service identity or trust configuration/,
  'verification-release': /^Verify its signed provenance/,
  'dependency-review': /^Necessity, maintenance, advisories, permission needs and approved sourcing$/,
  'session-invalidation': /^Invalidate the affected sessions/,
  'incident-first': /^Contain the affected workstation under its response plan and preserve useful evidence$/,
  'alert-triage': /^Preserve the alert evidence and verify affected identity, timing and resource scope$/,
  'suspicious-request': /^Verify with the requester through a known trusted channel/,
  'retention-policy': /^Enforce an approved retention and deletion schedule/,
  'config-review': /^Disable it by default in production and test the production configuration$/,
}

test('52 distinct scenario questions have valid, balanced answers and explanations', () => {
  assert.equal(qualityQuiz.length, 52)
  assert.equal(new Set(qualityQuiz.map((item) => item.id)).size, 52)
  assert.equal(new Set(qualityQuiz.map((item) => item.question)).size, 52)
  for (const topic of ['Testing & QA', 'Security Fundamentals']) {
    const items = qualityQuiz.filter((item) => item.topic === topic)
    assert.equal(items.length, 26)
    for (let position = 0; position < 4; position += 1) {
      assert.ok(items.filter((item) => item.answer === position).length >= 5)
    }
    for (const { id, question, options, answer, explanation } of items) {
      assert.match(id, /^quality-[a-z0-9-]+$/)
      assert.equal(options.length, 4)
      assert.equal(new Set(options).size, 4)
      assert.ok(question.endsWith('?'), id)
      assert.ok(explanation.length > 35, id)
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4, id)
      const intended = keys[id.slice('quality-'.length)]
      assert.ok(intended, id)
      assert.deepEqual(options.filter((option) => intended.test(option)), [options[answer]], id)
    }
  }
  assert.equal(Object.keys(keys).length, qualityQuiz.length)
})
