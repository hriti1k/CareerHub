import test from 'node:test'
import assert from 'node:assert/strict'
import { webQuiz } from '../public/quiz-web-bank.js'

test('web quiz supplies 52 distinct original items with balanced answer positions', () => {
  assert.equal(webQuiz.length, 52)
  assert.equal(new Set(webQuiz.map(({ id }) => id)).size, 52)
  assert.equal(new Set(webQuiz.map(({ question }) => question)).size, 52)
  const counts = new Map()
  const positions = [0, 0, 0, 0]
  for (const { id, topic, question, options, answer, explanation } of webQuiz) {
    assert.match(id, /^web-[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(question.trim().length > 24)
    assert.ok(explanation.trim().length > 24)
    assert.equal(options.length, 4)
    assert.ok(options.every((value) => typeof value === 'string' && value.trim()))
    assert.equal(new Set(options.map((value) => value.trim().toLowerCase())).size, 4)
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer <= 3)
    positions[answer]++
    counts.set(topic, (counts.get(topic) ?? 0) + 1)
  }
  assert.deepEqual(
    [...counts],
    [
      ['Frontend & JavaScript', 26],
      ['Backend & APIs', 26],
    ],
  )
  assert.deepEqual(positions, [13, 13, 13, 13])
})

const keyed = (id) => {
  const item = webQuiz.find((row) => row.id === 'web-' + id)
  assert.ok(item, id)
  return item.options[item.answer]
}

test('executable snippets agree with JavaScript answer keys', async () => {
  const zeroResult = 0 ?? 10
  assert.equal(zeroResult, 0)
  assert.equal(null ?? 10, 10)
  assert.equal(keyed('nullish-default'), 'value ?? 10')
  const numeric = [12, 2, 30, 4]
  assert.equal(
    numeric.sort((a, b) => a - b),
    numeric,
  )
  assert.deepEqual(numeric, [2, 4, 12, 30])
  assert.equal(keyed('sort-numbers'), 'values.sort((a, b) => a - b)')
  let logs = ['A']
  const done = Promise.resolve().then(() => logs.push('B'))
  logs.push('C')
  await done
  assert.equal(keyed('queued-promise'), logs.join(', '))
  assert.equal(keyed('object-identity'), String({ score: 5 } === { score: 5 }))
  const functions = []
  for (let i = 0; i < 3; i++) functions.push(() => i)
  assert.equal(keyed('block-scoped-loop'), '[' + functions.map((fn) => fn()).join(', ') + ']')
  assert.equal(Number('12') + 3, 15)
  assert.equal(keyed('parse-query-number'), 'Number(value) + 3')
  const response = new Response('{}', { status: 404 })
  assert.equal(response.ok, false)
  assert.equal(keyed('fetch-status'), 'Check response.ok or inspect the HTTP status')
})

test('HTTP status keys describe separate cases rather than overlapping outcomes', () => {
  const statuses = {
    'created-location': 201,
    'missing-owned-record': 404,
    'no-content': 204,
    'state-conflict': 409,
    'temporary-unavailable': 503,
    'rate-limit': 429,
    'conditional-read': 304,
  }
  for (const [id, expected] of Object.entries(statuses))
    assert.equal(Number(keyed(id).slice(0, 3)), expected)
  assert.equal(keyed('no-store'), 'Cache-Control: no-store')
  assert.equal(keyed('fetch-resource'), 'GET')
  assert.equal(keyed('partial-change'), 'PATCH')
})
