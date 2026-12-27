import assert from 'node:assert/strict'
import test from 'node:test'
import { stringsExtra } from '../public/interview-strings-extra.js'

function windows(a) {
  return a.flatMap((_, start) => a.slice(start).map((_, end) => a.slice(start, start + end + 1)))
}
function equal(a, b) {
  return a.length === b.length && a.every((x, i) => x === b[i])
}
function counts(a) {
  return [...new Set(a)].map((x) => a.filter((v) => v === x).length)
}
function split(a) {
  return [a.slice(1, a[0] + 1), a.slice(a[0] + 1)]
}
function rotate(a, i) {
  return a.slice(i).concat(a.slice(0, i))
}
function lexical(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}
function mismatch(a, b) {
  return a.reduce((s, x, i) => s + +(x !== b[i]), 0)
}
function palindromePairs(a) {
  return mismatch(a, [...a].reverse()) / 2
}
function edits(a, b) {
  if (!a.length || !b.length) return a.length + b.length
  return Math.min(
    1 + edits(a.slice(1), b),
    1 + edits(a, b.slice(1)),
    +(a[0] !== b[0]) + edits(a.slice(1), b.slice(1)),
  )
}
function subsequence(candidate, a) {
  let i = 0
  for (const x of a) if (x === candidate[i]) i++
  return i === candidate.length
}
const oracle = [
  (a) =>
    Math.max(
      ...windows(a)
        .filter((t) => counts(t).every((c) => c === 1))
        .map((w) => w.length),
    ),
  (a) =>
    Math.min(
      ...windows(a)
        .filter((t) => new Set(t).size === new Set(a).size)
        .map((w) => w.length),
    ),
  ([k, ...a]) => windows(a).filter((t) => new Set(t).size === k).length,
  ([w, ...a]) => windows(a).filter((t) => t.length === w && counts(t).every((c) => c === 2)).length,
  (a) =>
    1 + a.slice(1).filter((_, i) => !a.slice(0, i + 1).some((v) => a.slice(i + 1).includes(v))).length,
  (a) => {
    const [p, t] = split(a)
    return windows(t).filter((w) => equal(w, p)).length
  },
  (a) =>
    Math.max(
      0,
      ...a
        .slice(1)
        .map((_, i) => i + 1)
        .filter((n) => equal(a.slice(0, n), a.slice(-n))),
    ),
  (a) => a.findIndex((_, i) => a.length % (i + 1) === 0 && a.every((x, j) => x === a[j % (i + 1)])) + 1,
  (a) => {
    const n = a.length / 2,
      x = a.slice(0, n),
      y = a.slice(n)
    return Math.min(...y.map((_, i) => mismatch(x, rotate(y, i))))
  },
  (a) => a.map((_, i) => i).sort((i, j) => lexical(rotate(a, i), rotate(a, j)) || i - j)[0],
  (a) => {
    const [x, y] = split(a)
    return Math.max(
      0,
      ...windows(x)
        .filter((w) => windows(y).some((v) => equal(w, v)))
        .map((w) => w.length),
    )
  },
  (a) => edits(...split(a)),
  (a) => a.findIndex((_, i) => !palindromePairs(a.slice(i))),
  (a) => windows(a).filter((t) => counts(t).filter((c) => c % 2).length <= 1).length,
  (a) =>
    Math.max(
      0,
      ...a.flatMap((_, i) =>
        a.slice(i + 1).flatMap((_, j) => {
          const k = i + j + 1
          return a
            .slice(i, k)
            .map((_, l) => l + 1)
            .filter((n) => equal(a.slice(i, i + n), a.slice(k, k + n)))
        }),
      ),
    ),
  ([m, ...a]) => {
    const marker = a.flatMap((v, i) => (v === m ? [i] : []))
    return Math.min(
      ...Array.from({ length: a.length - marker.length + 1 }, (_, start) =>
        marker.reduce((cost, x, i) => cost + Math.abs(x - (start + i)), 0),
      ),
    )
  },
  (a) =>
    Math.max(
      ...windows(a)
        .filter((w) => palindromePairs(w) <= 1)
        .map((w) => w.length),
    ),
  (a) => {
    for (let n = 1; n <= a.length + 1; n++) {
      for (let i = 0; i < 2 ** n; i++) {
        const bits = [...i.toString(2).padStart(n, '0')].map(Number)
        if (!subsequence(bits, a)) return n
      }
    }
  },
  (a) => {
    const survive = []
    for (const x of a) x ? survive.push(x) : survive.pop()
    return new Set(survive).size
  },
  (a) =>
    Math.max(
      0,
      ...windows(a)
        .filter((w) => w.reduce((s, x) => s + (x || -1), 0) === 0)
        .map((w) => w.length),
    ),
]

test('20 original vector challenges use consecutive IDs and exactly 100 verified fixtures', () => {
  assert.equal(stringsExtra.length, 20)
  assert.equal(new Set(stringsExtra.map((p) => p.title)).size, 20)
  stringsExtra.forEach((p, i) => {
    assert.equal(p.id, 4200 + i)
    assert.equal(p.cases.length, 5)
    assert.match(p.format, /N ≤ 256/)
    assert.equal(new Set(p.cases.map(([input]) => input)).size, 5)
    for (const [input, output] of p.cases) {
      assert.match(input, /^\d+(?:\s+-?\d+)+$/)
      assert.match(output, /^-?\d+$/)
      const [n, ...a] = input.split(/\s+/).map(Number)
      assert.equal(n, a.length)
      assert.ok(n >= 1 && n <= 256)
      assert.equal(String(oracle[i](a)), output, p.title + ': ' + input)
    }
  })
})
