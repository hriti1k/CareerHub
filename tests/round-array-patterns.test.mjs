import assert from 'node:assert/strict'
import test from 'node:test'
import { arrayPatterns } from '../public/interview-array-patterns.js'

const sum = (a) => a.reduce((s, x) => s + x, 0)
function ranges(a) {
  return a.flatMap((_, i) => Array.from({ length: a.length - i }, (_, n) => a.slice(i, i + n + 1)))
}
function bestDisjointPairs(a, target) {
  if (a.length < 2) return 0
  const [first, ...rest] = a
  return Math.max(
    bestDisjointPairs(rest, target),
    ...rest.map((x, i) =>
      x + first === target
        ? 1 +
          bestDisjointPairs(
            rest.filter((_, j) => i !== j),
            target,
          )
        : 0,
    ),
  )
}
function bestMatches(a, b) {
  if (!a.length || !b.length) return 0
  const next = b.indexOf(a[0])
  const without = bestMatches(a.slice(1), b)
  return next < 0
    ? without
    : Math.max(
        without,
        1 +
          bestMatches(
            a.slice(1),
            b.filter((_, i) => i !== next),
          ),
      )
}
function bestCapacity(weights, carts) {
  if (!weights.length) return 0
  if (carts === 1) return sum(weights)
  return Math.min(
    ...weights.map((_, i) =>
      Math.max(sum(weights.slice(0, i + 1)), bestCapacity(weights.slice(i + 1), carts - 1)),
    ),
  )
}
const reference = {
  2200: (a) =>
    Math.max(
      ...ranges(a)
        .filter((r) => r.every((x, i) => !i || x > r[i - 1]))
        .map((r) => r.length),
    ),
  2201: (a) => Math.max(...ranges(a).map(sum)),
  2202: ([t, ...a]) => bestDisjointPairs(a, t),
  2203: (a) => 1 + a.findIndex((x) => a.indexOf(x) === a.lastIndexOf(x)),
  2204: ([m, ...a]) => bestMatches(a.slice(0, m), a.slice(m)),
  2205: ([t, ...a]) => a.reduce((n, x, i) => n + a.slice(i + 1).filter((y) => x + y <= t).length, 0),
  2206: ([w, ...a]) =>
    Math.min(
      ...ranges(a)
        .filter((r) => r.length === w)
        .map(sum),
    ),
  2207: ([b, ...a]) =>
    Math.max(
      0,
      ...ranges(a)
        .filter((r) => sum(r) <= b)
        .map((r) => r.length),
    ),
  2208: (a) => a.slice(1).filter((_, i) => sum(a.slice(0, i + 1)) === sum(a.slice(i + 1))).length,
  2209: ([t, ...a]) => ranges(a).filter((r) => sum(r) === t).length,
  2210: ([t, ...a]) => {
    const i = a.findIndex((x) => x >= t)
    return i < 0 ? -1 : i + 1
  },
  2211: ([c, ...a]) => bestCapacity(a, c),
}
test('array coding patterns have 60 original, independently solved scalar fixtures', () => {
  const topics = [
    'Arrays',
    'Hash Maps',
    'Two Pointers',
    'Sliding Window',
    'Prefix Sums',
    'Binary Search',
  ]
  assert.deepEqual([...new Set(arrayPatterns.map((p) => p.topic))], topics)
  assert.deepEqual(
    arrayPatterns.map((p) => p.id),
    Object.keys(reference).map(Number),
  )
  for (const p of arrayPatterns) {
    assert.ok(p.title && p.task && p.format && p.hint)
    assert.ok(['Easy', 'Medium', 'Hard'].includes(p.level))
    assert.equal(p.cases.length, 5)
    const seen = new Set()
    for (const [input, output] of p.cases) {
      const tokens = input.trim().split(/\s+/)
      assert.ok(tokens.every((t) => /^-?\d+$/.test(t)))
      const [n, ...a] = tokens.map(Number)
      assert.equal(n, a.length)
      assert.ok(n >= 1 && n <= 256)
      assert.ok(a.every((v) => Math.abs(v) <= 1000000))
      const sorted = (xs) => xs.every((v, i) => i === 0 || v >= xs[i - 1])
      if (p.id === 2204)
        assert.ok(
          a[0] >= 0 && a[0] <= n - 1 && sorted(a.slice(1, a[0] + 1)) && sorted(a.slice(a[0] + 1)),
        )
      if (p.id === 2205 || p.id === 2210) assert.ok(sorted(a.slice(1)))
      if (p.id === 2206 || p.id === 2211) assert.ok(a[0] >= 1 && a[0] <= n - 1)
      if (p.id === 2207 || p.id === 2211) assert.ok(a.every((v) => v >= 0))
      assert.ok(/^-?\d+$/.test(output))
      assert.ok(!seen.has(input))
      seen.add(input)
      assert.equal(output, String(reference[p.id](a)), p.title + ': ' + input.replace(/\s+/g, ' '))
    }
  }
})
