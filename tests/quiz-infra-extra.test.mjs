import assert from 'node:assert/strict'
import test from 'node:test'
import { infraQuiz } from '../public/quiz-infra-bank.js'
import { infraQuizExtra } from '../public/quiz-infra-extra.js'

const keys = Object.fromEntries(infraQuizExtra.map(({ id, options, answer }) => [id, options[answer]]))
const key = (suffix) => keys['infra-extra-' + suffix]
const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

test('infra extension has 60 nonduplicate questions with balanced options and category coverage', () => {
  assert.equal(infraQuizExtra.length, 60)
  const all = [...infraQuiz, ...infraQuizExtra]
  assert.equal(new Set(all.map(({ id }) => id)).size, all.length)
  assert.equal(new Set(all.map(({ question }) => normalize(question))).size, all.length)
  const counts = { 'OS & Networking': 0, 'Cloud & DevOps': 0 }
  const positions = [0, 0, 0, 0]
  for (const { id, topic, question, options, answer, explanation } of infraQuizExtra) {
    assert.match(id, /^infra-extra-[a-z0-9-]+$/)
    assert.ok(Object.hasOwn(counts, topic))
    counts[topic]++
    assert.match(question, /\?$/)
    assert.equal(options.length, 4)
    assert.equal(new Set(options.map(normalize)).size, 4)
    assert.ok(options.every((option) => option.trim().length))
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4)
    positions[answer]++
    assert.ok(explanation.length >= 40)
  }
  assert.deepEqual(counts, { 'OS & Networking': 30, 'Cloud & DevOps': 30 })
  assert.deepEqual(positions, [15, 15, 15, 15])
})

test('numerical and stateful scenarios match independently calculated keys', () => {
  assert.match(key('buddy-fragment'), /Internal fragmentation/)
  const allocated = 16
  assert.equal(allocated - 13, 3)

  const frames = new Map()
  let evicted
  for (const page of ['A', 'B', 'A', 'C']) {
    if (frames.has(page)) frames.delete(page)
    else if (frames.size === 2) {
      evicted = frames.keys().next().value
      frames.delete(evicted)
    }
    frames.set(page, true)
  }
  assert.equal(key('lru-memory'), 'Page ' + evicted)

  const [best] = ['10.0.0.0/8', '10.24.0.0/16']
    .map((route) => [route, Number(route.split('/')[1])])
    .filter(
      ([route, n]) =>
        route
          .split('.')
          .slice(0, n / 8)
          .join('.') ===
        '10.24.3.5'
          .split('.')
          .slice(0, n / 8)
          .join('.'),
    )
    .sort((a, b) => b[1] - a[1])
  assert.equal(key('longest-prefix'), best[0])
  assert.equal(key('queue-drain'), `${180 / (3 * 20)} minutes`)
  assert.equal(key('error-budget'), String(20000 / 100))
})

test('selected terminology keys keep important distinctions after option ordering', () => {
  assert.equal(key('tlb'), 'The translation lookaside buffer')
  assert.match(key('buffer-flush'), /not necessarily durable/)
  assert.equal(key('arp-local'), 'ARP')
  assert.equal(key('tcp-flow'), 'Its receive window')
  assert.match(key('ethernet-duplex'), /simultaneously/)
  assert.equal(key('liveness'), 'Liveness probe')
  assert.equal(key('immutable-tag'), 'The image digest')
  assert.equal(key('dead-letter'), 'A dead-letter queue')
  assert.equal(key('blue-green'), 'Blue-green deployment')
  assert.equal(key('rolling-update'), 'Rolling update')
})
