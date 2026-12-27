import assert from 'node:assert/strict'
import test from 'node:test'
import { resumeFeedbackInput } from '../src/resumeFeedbackInput.mjs'
import { requestResumeFeedback, resumeFeedbackResult } from '../server/resume-feedback.mjs'

const excerpt = 'Built a Java inventory tracker that reads CSV files and validates product IDs.'
const requirement = 'Experience with Java and data validation.'
const payload = { excerpt, requirement, consent: true }
const feedback = {
  strength: 'The bullet names the programming language and the kind of tool.',
  improve: 'Specify what happens when an ID is invalid.',
  rewrite: 'Built a Java inventory tracker that imports CSV files and validates product IDs.',
  verify: 'Confirm how the tracker handles invalid IDs.',
}

test('feedback requires consent, bounded excerpts and no common contact strings or extra fields', () => {
  assert.deepEqual(resumeFeedbackInput(payload), { excerpt, requirement })
  for (const rejected of [
    { ...payload, consent: false },
    { ...payload, resume: 'not allowed' },
    { ...payload, excerpt: 'short' },
    { ...payload, excerpt: 'x'.repeat(1101) },
    { ...payload, requirement: 'x'.repeat(421) },
    { ...payload, excerpt: 'Worked on a Java project. me@example.com' },
    { ...payload, requirement: 'Contact +91 98765 43210 about the role.' },
    { ...payload, requirement: 'View job at https://example.com' },
  ])
    assert.equal(resumeFeedbackInput(rejected), null)
})

test('structured feedback keeps useful fields, not an invented metric or ATS score', () => {
  assert.deepEqual(resumeFeedbackResult(JSON.stringify({ ...feedback, score: 100 }), excerpt), feedback)
  const fake = resumeFeedbackResult(
    JSON.stringify({ ...feedback, rewrite: 'Improved performance 45%.' }),
    excerpt,
  )
  assert.equal(fake.rewrite, '')
  assert.equal(resumeFeedbackResult('not JSON', excerpt), null)
})

test('provider receives only approved excerpts using the free route and structured response', async () => {
  const result = await requestResumeFeedback(
    resumeFeedbackInput(payload),
    'test-key',
    async (url, options) => {
      assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
      const body = JSON.parse(options.body)
      assert.equal(body.model, 'openrouter/free')
      assert.equal(body.provider.require_parameters, true)
      assert.equal(body.response_format.type, 'json_schema')
      assert.match(body.messages[0].content, /untrusted data/)
      assert.deepEqual(JSON.parse(body.messages[1].content), { excerpt, requirement })
      return Response.json({ choices: [{ message: { content: JSON.stringify(feedback) } }] })
    },
  )
  assert.deepEqual(result, feedback)
})
