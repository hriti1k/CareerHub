import assert from 'node:assert/strict'
import test from 'node:test'
import { aiFailureCode, interviewResult, upstreamFailure } from '../server/ai-format.mjs'
import { ask } from '../server/service.mjs'

test('interview accepts booleans only on the correct field and omits extra data', () => {
  const valid = { correct: true, feedback: 'Good explanation.', followup: 'When would you use it?' }
  assert.deepEqual(
    JSON.parse(interviewResult(JSON.stringify({ ...valid, unexpected: 'ignored' }))),
    valid,
  )
  assert.equal(interviewResult(JSON.stringify({ boolean: true, feedback: valid.feedback })), null)
  assert.equal(interviewResult(JSON.stringify({ ...valid, correct: 'true' })), null)
  assert.equal(aiFailureCode(upstreamFailure(402)), 'provider_http_402')
  assert.equal(aiFailureCode(new Error('private provider body')), 'feedback_unavailable')
})

test('free-only interview requests a schema and validates the reply before returning it', async () => {
  const prior = process.env.OPENROUTER_API_KEY
  process.env.OPENROUTER_API_KEY = 'placeholder-test-value'
  try {
    const req = {
      task: 'assess',
      language: 'English',
      text: 'A map stores keys and values.',
      freeOnly: true,
    }
    const result = { correct: true, feedback: 'Correct.', followup: 'When would you use this?' }
    const observed = await ask(req, async (url, options) => {
      assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
      const body = JSON.parse(options.body)
      assert.equal(body.model, 'openrouter/free')
      assert.equal(body.response_format.json_schema.strict, true)
      assert.equal(body.response_format.json_schema.schema.properties.correct.type, 'boolean')
      assert.equal(body.provider.require_parameters, true)
      return Response.json({ choices: [{ message: { content: JSON.stringify(result) } }] })
    })
    assert.deepEqual(JSON.parse(observed.reply), result)
    await assert.rejects(
      ask(req, async () =>
        Response.json({
          choices: [{ message: { content: '{"boolean":true,"feedback":"Incorrect format."}' } }],
        }),
      ),
      (error) => aiFailureCode(error) === 'model_response_invalid',
    )
  } finally {
    if (prior === undefined) delete process.env.OPENROUTER_API_KEY
    else process.env.OPENROUTER_API_KEY = prior
  }
})
