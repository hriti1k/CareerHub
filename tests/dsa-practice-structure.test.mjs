import assert from 'node:assert/strict'
import test from 'node:test'
import { structurePractice } from '../public/dsa-practice-structure.js'

const consecutivePairs = (values) => {
  assert.equal(values.length % 2, 0)
  assert.ok(values.length >= 2)
  const pairs = []
  for (let i = 0; i < values.length; i += 2) pairs.push([values[i], values[i + 1]])
  return pairs
}

function compressLinkedList(values) {
  assert.ok(values.every((label) => label >= -10000 && label <= 10000))
  const head = values.reduceRight((next, label) => ({ label, next }), null)
  let nodes = 0
  for (let node = head; node; node = node.next) {
    while (node.next && node.next.label === node.label) node.next = node.next.next
    nodes++
  }
  return nodes
}

function undoFromEnd(ops) {
  assert.ok(ops.every((value) => value >= -10000 && value <= 10000))
  let cancelled = 0
  let sum = 0
  for (const op of [...ops].reverse()) {
    if (op === 0) cancelled++
    else if (cancelled === 0) sum += op
    else cancelled--
  }
  return sum
}

function pairwiseConflicts(values) {
  const pairs = consecutivePairs(values)
  assert.ok(pairs.every(([a, b]) => a >= -10000 && b <= 10000 && a < b))
  let total = 0
  pairs.forEach(([a, b], i) => {
    for (let j = 0; j < i; j++) {
      const [c, d] = pairs[j]
      if (Math.max(a, c) < Math.min(b, d)) total++
    }
  })
  return total
}

function tickRepairSimulation(values) {
  const pairs = consecutivePairs(values)
  assert.ok(pairs.every(([a, d]) => a >= 0 && a <= 1000 && d >= 1 && d <= 100))
  const jobs = pairs.map(([arrival, duration]) => ({ arrival, duration, started: false }))
  let done = 0
  let durationLeft = 0
  let sumWaiting = 0
  for (let tick = 0; done < jobs.length; tick++) {
    if (durationLeft === 0) {
      let candidate
      for (const job of jobs) {
        if (job.started || job.arrival > tick) continue
        if (!candidate || job.duration < candidate.duration) candidate = job
      }
      if (candidate) {
        candidate.started = true
        durationLeft = candidate.duration
        sumWaiting += tick - candidate.arrival
      }
    }
    if (durationLeft > 0 && --durationLeft === 0) done++
  }
  return sumWaiting
}

function rankByCounts([k, ...values]) {
  assert.ok(k >= 1 && k <= values.length)
  assert.ok(values.every((v) => v >= -10000 && v <= 10000))
  const mid = Math.floor((k - 1) / 2)
  let sum = 0
  for (let first = 0; first + k <= values.length; first++) {
    const sample = values.slice(first, first + k)
    const median = sample.find((candidate) => {
      const less = sample.filter((v) => v < candidate).length
      const equal = sample.filter((v) => v === candidate).length
      return less <= mid && mid < less + equal
    })
    assert.notEqual(median, undefined)
    sum += median
  }
  return sum
}

const oracles = [compressLinkedList, undoFromEnd, pairwiseConflicts, tickRepairSimulation, rankByCounts]

test('250 distinct documented variants preserve the ID span, difficulty balance and five canonical fixtures', () => {
  assert.equal(structurePractice.length, 250)
  assert.equal(new Set(structurePractice.map((problem) => problem.title)).size, 250)
  assert.equal(new Set(structurePractice.map((problem) => JSON.stringify(problem.cases))).size, 250)
  const levels = { Easy: 0, Medium: 0, Hard: 0 }
  for (const [index, problem] of structurePractice.entries()) {
    assert.equal(problem.id, 3500 + index)
    assert.ok(Object.hasOwn(levels, problem.level))
    levels[problem.level]++
    assert.ok(problem.topic && problem.format && problem.hint && problem.task)
    assert.match(problem.title, new RegExp(`Variant ${(index % 50) + 1} of 50$`))
    assert.equal(problem.cases.length, 5)
    assert.equal(new Set(problem.cases.map(([input]) => input)).size, 5)
    for (const [input, answer] of problem.cases) {
      assert.match(input, /^\d+(?: -?\d+)+$/)
      assert.match(answer, /^-?\d+$/)
      const [n, ...tokens] = input.split(' ').map(Number)
      assert.equal(n, tokens.length)
      assert.ok(n >= 1 && n <= 256)
      assert.ok(tokens.every(Number.isSafeInteger))
    }
  }
  assert.deepEqual(levels, { Easy: 100, Medium: 100, Hard: 50 })
})

test('all 1,250 expected answers match independent oracles and task-specific bounds', () => {
  for (const { id, cases } of structurePractice) {
    const oracle = oracles[Math.floor((id - 3500) / 50)]
    for (const [input, output] of cases) {
      const values = input.split(' ').slice(1).map(Number)
      assert.equal(output, String(oracle(values)), `problem ${id} on ${input}`)
    }
  }
})

test('corner-case oracles cover run boundaries, empty undo, half-open endpoints and median ties', () => {
  assert.equal(compressLinkedList([2, 2, 5, 2, 2]), 3)
  assert.equal(undoFromEnd([0, 1, 0, 0, -4, 6, 0]), -4)
  assert.equal(pairwiseConflicts([0, 2, 2, 3, 2, 3]), 1)
  assert.equal(tickRepairSimulation([4, 3, 4, 1, 0, 4]), 1)
  assert.equal(rankByCounts([4, 6, -2, -2, 4, 1]), -4)
})
