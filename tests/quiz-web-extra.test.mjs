import test from 'node:test'
import assert from 'node:assert/strict'
import { webQuiz } from '../public/quiz-web-bank.js'
import { webQuizExtra } from '../public/quiz-web-extra.js'

const keyed = (slug) => {
  const item = webQuizExtra.find(({ id }) => id === 'web-extra-' + slug)
  assert.ok(item, slug)
  return item.options[item.answer]
}
test('60 new web scenarios extend, but do not repeat, the original bank', () => {
  assert.equal(webQuizExtra.length, 60)
  const seenIds = new Set(webQuiz.map(({ id }) => id))
  const seenQuestions = new Set(webQuiz.map(({ question }) => question.toLowerCase().trim()))
  const positions = [0, 0, 0, 0]
  const topics = new Map()
  for (const { id, topic, question, options, answer, explanation } of webQuizExtra) {
    assert.match(id, /^web-extra-[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.ok(!seenIds.has(id))
    assert.ok(!seenQuestions.has(question.toLowerCase().trim()))
    seenIds.add(id)
    seenQuestions.add(question.toLowerCase().trim())
    assert.ok(question.length > 30 && explanation.length > 30)
    assert.equal(options.length, 4)
    assert.equal(new Set(options.map((value) => value.toLowerCase().trim())).size, 4)
    assert.ok(options.every((value) => value.trim().length > 0))
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer <= 3)
    positions[answer]++
    topics.set(topic, (topics.get(topic) ?? 0) + 1)
  }
  assert.deepEqual(
    [...topics],
    [
      ['Frontend & JavaScript', 30],
      ['Backend & APIs', 30],
    ],
  )
  assert.deepEqual(positions, [15, 15, 15, 15])
})
test('JavaScript traces agree with the printed conclusions', async () => {
  const { a = 7, b = 7 } = { a: null }
  assert.equal(keyed('destructuring-default'), `a is ${a}; b is ${b}`)
  const original = { tags: ['java'] }
  const copy = { ...original }
  copy.tags.push('sql')
  assert.deepEqual(JSON.parse(keyed('shallow-copy')), original.tags)
  assert.equal(
    Number(keyed('reduce-empty')),
    [].reduce((n, cost) => n + cost, 0),
  )
  assert.deepEqual(JSON.parse(keyed('set-order')), [...new Set(['sql', 'java', 'sql', 'web'])])
  const m = new Map().set(7, 'number').set('7', 'text')
  assert.equal(keyed('map-key-type'), `${m.size} and "${m.get(7)}"`)
  const asyncResult = (async () => 12)()
  assert.ok(asyncResult instanceof Promise)
  assert.equal(keyed('async-return'), `A promise that fulfills with ${await asyncResult}`)
  const outcomes = await Promise[keyed('settled-batch').split('.')[1]]([
    Promise.resolve('success'),
    Promise.reject(Error('fixture')),
    Promise.resolve('success'),
  ])
  assert.deepEqual(
    outcomes.map((x) => x.status),
    ['fulfilled', 'rejected', 'fulfilled'],
  )
  assert.throws(() => JSON.parse('{"mode":"basic",}'), SyntaxError)
  assert.equal(keyed('json-trailing-comma'), 'It throws a SyntaxError')
  const params = new URLSearchParams('tag=java&tag=sql')
  assert.deepEqual(params[keyed('multiple-query-values').match(/params\.(\w+)/)[1]]('tag'), [
    'java',
    'sql',
  ])
  const counter = {
    n: 6,
    read() {
      return this.n
    },
  }
  assert.equal(Number(keyed('bound-receiver')), counter.read.bind(counter)())
  assert.equal(keyed('optional-property'), String({ owner: null }.owner?.name))
  assert.equal(keyed('nan-validation'), `The expression is ${Number.isNaN(Number('not a score'))}`)
})
test('HTTP decision keys and scenario arithmetic disambiguate neighboring concepts', () => {
  const expected = {
    'method-not-allowed': 405,
    'malformed-body': 400,
    'unsupported-body-type': 415,
    'authenticated-denied': 403,
    'partial-download': 206,
    'temporary-method-redirect': 307,
    'background-job-response': 202,
    'gateway-timeout': 504,
  }
  for (const [slug, status] of Object.entries(expected))
    assert.equal(Number(keyed(slug).slice(0, 3)), status)
  assert.equal(keyed('head-without-body'), 'HEAD')
  assert.equal(keyed('vary-language'), 'Vary: Accept-Language')
  assert.equal(keyed('response-media-preference'), 'Accept')
  assert.equal(parseInt(keyed('dependency-budget'), 10), 600 - 80)
  assert.equal(Number(keyed('query-count-trace')), 1 + 12)
  const sorted = [12, 18, 20, 21, 430].sort((a, b) => a - b)
  assert.equal(parseInt(keyed('latency-median'), 10), sorted[Math.floor(sorted.length / 2)])
})
