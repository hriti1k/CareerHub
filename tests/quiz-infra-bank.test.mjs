import assert from 'node:assert/strict'
import test from 'node:test'
import { infraQuiz } from '../public/quiz-infra-bank.js'

const bySlug = (slug) => infraQuiz.find((row) => row.id === 'infra-' + slug)
const chosen = (slug) => {
  const row = bySlug(slug)
  assert.ok(row, slug)
  return row.options[row.answer]
}

test('infra quiz has 26 original questions per category and balanced correct positions', () => {
  assert.equal(infraQuiz.length, 52)
  assert.equal(new Set(infraQuiz.map(({ id }) => id)).size, 52)
  assert.equal(new Set(infraQuiz.map(({ question }) => question.toLowerCase().trim())).size, 52)
  const topicCounts = { 'OS & Networking': 0, 'Cloud & DevOps': 0 }
  const positionCounts = [0, 0, 0, 0]
  for (const { id, topic, question, options, answer, explanation } of infraQuiz) {
    assert.match(id, /^infra-[a-z0-9-]+$/)
    assert.ok(Object.hasOwn(topicCounts, topic))
    topicCounts[topic]++
    assert.match(question, /\?$/)
    assert.equal(options.length, 4)
    assert.equal(new Set(options.map((option) => option.trim().toLowerCase())).size, 4)
    assert.ok(options.every((option) => option.trim().length > 0))
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length)
    positionCounts[answer]++
    assert.ok(explanation.length >= 40)
  }
  assert.deepEqual(topicCounts, { 'OS & Networking': 26, 'Cloud & DevOps': 26 })
  assert.deepEqual(positionCounts, [13, 13, 13, 13])
})

test('numeric keys follow the stated scheduling, file-read, subnet and throughput premises', () => {
  let time = 0
  let finishedA
  const ready = [
    { name: 'A', remaining: 3 },
    { name: 'B', remaining: 2 },
  ]
  while (ready.length) {
    const job = ready.shift()
    const ran = Math.min(2, job.remaining)
    time += ran
    job.remaining -= ran
    if (job.remaining) ready.push(job)
    else if (job.name === 'A') finishedA = time
  }
  assert.equal(chosen('round-robin'), `At ${finishedA} ms`)
  const bytesReturned = 10
  assert.equal(chosen('file-position'), `At byte offset ${bytesReturned}`)
  assert.equal(Number(chosen('ipv4-prefix')), 2 ** (32 - 26))
  assert.equal(chosen('throughput'), `${50 / 10} seconds`)
})

test('the final option order preserves selected easily confused rule distinctions', () => {
  assert.match(chosen('stream-boundary'), /byte stream/)
  assert.match(chosen('pipe-eof'), /End-of-file/)
  assert.match(chosen('dns-ttl'), /within its TTL/)
  assert.match(chosen('http-no-content'), /^204/)
  assert.equal(chosen('readiness'), 'Readiness check')
  assert.equal(chosen('rpo'), 'Recovery point objective')
  assert.equal(chosen('slo'), 'A service level objective')
  assert.match(chosen('percentile'), /95%.*within 420 ms/)
})
