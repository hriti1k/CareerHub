import test from 'node:test'
import assert from 'node:assert/strict'
import { analyse, inspectResume } from '../src/core.mjs'

const jd =
  'Build Java and SQL features for a student services team and write unit testing plans for every release.'
const resume = `Sample Student
sample@example.test · 9000000000

Education
B.Tech in Computer Science, Example College, 2028

Skills
Java, SQL and unit testing

Projects
Course Registration Service | Sample project
- Built a Java course registration service that accepted and validated 120 synthetic student records across two test sessions.
- Improved SQL queries for enrollment reports and measured a reduction of 20% in response time with sample data.
- Implemented unit testing for duplicate and incomplete registrations, including fixtures for historical records and invalid date formats.
- Documented local setup, sample constraints and known edge cases so a reviewer could reproduce the demo without signing in. The walkthrough explains tradeoffs between clarity, query performance and error reporting for the included sample workloads.
`
test('strong evidence scores above keyword stuffing without a perfect result', () => {
  const strong = analyse(resume, jd)
  const weak = analyse(
    `Sample Student
sample@example.test · 9000000000
Skills
Java SQL unit testing
${'Java SQL unit testing skills available on request.\n'.repeat(12)}`,
    jd,
  )
  assert.deepEqual(strong.evidenced, ['Java', 'SQL', 'Unit testing'])
  assert.equal(strong.overlap, 100)
  assert.equal(strong.score, 95)
  assert.equal(weak.overlap, 100)
  assert.equal(weak.evidence, 0)
  assert.ok(weak.repeatedLines > 0)
  assert.ok(weak.score < strong.score - 20)
})
test('does not score garbled input, short inputs, or an absent/short job description', () => {
  assert.equal(analyse('Java SQL', jd).score, null)
  assert.equal(analyse(resume, 'Java SQL').score, null)
  assert.equal(analyse(resume).score, null)
  assert.match(inspectResume('x '.repeat(120)).error, /garbled/)
  assert.match(inspectResume(resume + '\uFFFD'.repeat(12)).error, /garbled/)
})
test('score drops for missing terms and unsupported declarations', () => {
  const report = analyse(resume.replaceAll(/\bSQL\b/g, 'a database'), jd)
  assert.deepEqual(report.missing, ['SQL'])
  assert.ok(report.score < 80)
  const learning = analyse(resume.replace('Built a Java', 'Still learning Java and built a'), jd)
  assert.ok(learning.mentioned.includes('Java'))
})
