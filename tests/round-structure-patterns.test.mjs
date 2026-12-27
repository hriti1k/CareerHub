import assert from 'node:assert/strict'
import test from 'node:test'
import { structurePatterns } from '../public/interview-structure-patterns.js'

const sorted = (xs) => [...xs].sort((a, b) => a - b)
const toIntervals = (xs) => xs.filter((_, i) => i % 2 === 0).map((begin, i) => [begin, xs[2 * i + 1]])
const coverageCounts = (ranges) => {
  const begin = Math.min(...ranges.map(([a]) => a))
  const end = Math.max(...ranges.map(([, b]) => b))
  return Array.from(
    { length: end - begin },
    (_, i) => ranges.filter(([a, b]) => a <= begin + i && begin + i < b).length,
  )
}
const cheapestMerge = (sizes) => {
  if (sizes.length === 1) return 0
  let best = Infinity
  for (let i = 0; i < sizes.length; i++) {
    for (let j = i + 1; j < sizes.length; j++) {
      const sum = sizes[i] + sizes[j]
      best = Math.min(best, sum + cheapestMerge([...sizes.filter((_, k) => k !== i && k !== j), sum]))
    }
  }
  return best
}
const canAttend = (ranges) =>
  ranges.every(([start, end], i) => ranges.every(([a, b], j) => i >= j || end <= a || b <= start))
const mostBookings = (ranges) =>
  Math.max(
    ...Array.from({ length: 2 ** ranges.length }, (_, mask) => {
      const subset = ranges.filter((_, i) => mask & (2 ** i))
      return canAttend(subset) ? subset.length : -1
    }),
  )

const verify = {
  2300: ([k, ...labels]) => [...labels].reverse()[k - 1],
  2301: ([entry, ...labels]) => {
    let node = 0
    const firstVisits = new Map()
    while (node >= 0 && !firstVisits.has(node)) {
      firstVisits.set(node, firstVisits.size)
      node = node === labels.length - 1 ? entry : node + 1
    }
    return node < 0 ? 0 : firstVisits.size - firstVisits.get(node)
  },
  2302: ([cut, ...labels]) =>
    sorted([...labels.slice(0, cut), ...labels.slice(cut)])[Math.floor((labels.length - 1) / 2)],
  2303: (values) => {
    const last = values.at(-1)
    const boundary = values.findLastIndex((value) => value > last)
    return values.length - 1 - boundary
  },
  2304: ([k, ...values]) =>
    values.filter((_, i) => i + k <= values.length && values.slice(i, i + k).some((v) => v > 0)).length,
  2305: ([k, ...tickets]) =>
    tickets.reduce((time, target, i) => time + Math.min(target, tickets[k] - Number(i > k)), 0),
  2306: cheapestMerge,
  2307: ([k, ...values]) =>
    sorted(values)
      .slice(0, k)
      .reduce((sum, v) => sum + v, 0),
  2308: ([k, ...values]) =>
    values.reduce((sum, _, i) => sum + (i + 1 < k ? 0 : sorted(values.slice(0, i + 1)).at(-k)), 0),
  2309: (values) => coverageCounts(toIntervals(values)).filter(Boolean).length,
  2310: (values) => Math.max(...coverageCounts(toIntervals(values))),
  2311: (values) => mostBookings(toIntervals(values)),
}

test('structure drills have unique IDs and five canonical integer-input cases', () => {
  assert.equal(structurePatterns.length, 12)
  assert.equal(new Set(structurePatterns.map((drill) => drill.title)).size, structurePatterns.length)
  assert.deepEqual(
    structurePatterns.map((drill) => drill.id),
    Object.keys(verify).map(Number),
  )
  assert.deepEqual(
    new Set(structurePatterns.map((drill) => drill.topic)),
    new Set(['Linked Lists', 'Stacks/Queues', 'Heaps', 'Intervals']),
  )
  for (const drill of structurePatterns) {
    assert.ok(['Easy', 'Medium', 'Hard'].includes(drill.level))
    assert.ok(drill.task && drill.format && drill.hint)
    assert.equal(drill.cases.length, 5)
    assert.equal(new Set(drill.cases.map(([input]) => input)).size, 5)
    for (const [input, expected] of drill.cases) {
      assert.match(input, /^\d+(?:\s-?\d+)+$/)
      assert.match(expected, /^-?\d+$/)
      const [length, ...values] = input.split(/\s+/).map(Number)
      assert.equal(values.length, length)
      assert.ok(length >= 1 && length <= 256)
      assert.ok(values.every(Number.isSafeInteger))
      if (drill.topic === 'Intervals')
        assert.ok(length % 2 === 0 && toIntervals(values).every(([a, b]) => a < b))
      assert.equal(String(verify[drill.id](values)), expected, `${drill.title} (${input})`)
    }
  }
})
