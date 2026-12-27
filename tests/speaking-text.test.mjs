import assert from 'node:assert/strict'
import test from 'node:test'
import handler from '../api/speaking-text.js'
import { reviewSpeakingText, speakingTextInput, speakingTextResult } from '../server/speaking-text.mjs'

const payload = { consent: true, answer: 'I am agree.', question: 'Do you agree?', language: 'en' }
const example = {
  corrections: [{ original: 'I am agree', better: 'I agree', why: 'Agree is already a verb.' }],
  tip: 'Add one reason.',
  followup: 'What is your main reason?',
}

test('speaking AI accepts consented bounded text only, never clips or objects', () => {
  assert.deepEqual(speakingTextInput(payload), {
    answer: payload.answer,
    question: payload.question,
    language: 'en',
  })
  for (const extras of [
    { consent: false },
    { audio: 'synthetic' },
    { video: 'synthetic' },
    { answer: { text: 'not a string' } },
    { answer: 'a'.repeat(2001) },
    { language: 'xx' },
  ])
    assert.equal(speakingTextInput({ ...payload, ...extras }), null)
})

test('speaking AI calls the free text router and retains only validated, grounded fields', async () => {
  const input = speakingTextInput(payload)
  const clean = await reviewSpeakingText(input, 'placeholder-test-value', async (url, options) => {
    assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
    assert.equal(options.redirect, 'error')
    const target = JSON.parse(options.body)
    assert.equal(target.model, 'openrouter/free')
    assert.deepEqual(JSON.parse(target.messages[1].content), {
      question: payload.question,
      answer: payload.answer,
    })
    return Response.json({
      choices: [
        { message: { content: JSON.stringify({ ...example, pronunciation: 'not supported' }) } },
      ],
    })
  })
  assert.deepEqual(clean, example)
  assert.deepEqual(
    speakingTextResult(
      JSON.stringify({
        ...example,
        corrections: [{ original: 'not in the answer', better: 'Do not add words', why: 'Example' }],
      }),
      payload.answer,
    ).corrections,
    [],
  )
  assert.equal(speakingTextResult('not json', payload.answer), null)
  await assert.rejects(
    reviewSpeakingText(input, 'placeholder-test-value', async () => new Response('', { status: 429 })),
  )
})

test('serverless route with no key advertises unavailable and rejects samples without consent', async () => {
  const before = process.env.OPENROUTER_API_KEY
  delete process.env.OPENROUTER_API_KEY
  try {
    const headers = {
      host: 'example.test',
      origin: 'https://example.test',
      'content-type': 'application/json',
      'x-careerhub': '1',
    }
    async function call(req) {
      let status = 200,
        data
      await handler(req, {
        setHeader() {},
        status(n) {
          status = n
          return this
        },
        end() {},
        json(x) {
          data = x
        },
      })
      return { status, data }
    }
    assert.deepEqual(await call({ method: 'GET', headers }), { status: 200, data: { available: false } })
    assert.equal((await call({ method: 'POST', headers, body: payload })).status, 503)
    assert.equal(
      (await call({ method: 'POST', headers, body: { ...payload, audio: 'sample' } })).status,
      400,
    )
  } finally {
    if (before !== undefined) process.env.OPENROUTER_API_KEY = before
  }
})
