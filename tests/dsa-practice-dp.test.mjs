import test from 'node:test'
import assert from 'node:assert/strict'
import { dpPractice } from '../public/dsa-practice-dp.js'

function parcelReference([capacity, ...a]) {
  assert.ok(capacity >= 1 && capacity <= 1000 && a.length > 0)
  assert.ok(a.every((w) => w >= 1 && w <= capacity))
  const best = [0, ...Array(a.length).fill(Infinity)]
  for (let start = 0; start < a.length; start++) {
    let load = 0
    for (let end = start; end < a.length && load + a[end] <= capacity; end++) {
      load += a[end]
      best[end + 1] = Math.min(best[end + 1], best[start] + 1)
    }
  }
  return best.at(-1)
}

function matchesReference([gap, l, r, ...a]) {
  assert.ok(gap >= 0 && gap <= 1000)
  assert.ok(l >= 0 && r >= 0 && l + r === a.length)
  assert.ok(a.every((rating) => Math.abs(rating) <= 1000))
  const partner = Array(r).fill(-1)
  function assign(person, seen) {
    for (let kit = 0; kit < r; kit++) {
      if (seen.has(kit) || Math.abs(a[person] - a[l + kit]) > gap) continue
      seen.add(kit)
      if (partner[kit] === -1 || assign(partner[kit], seen)) {
        partner[kit] = person
        return true
      }
    }
    return false
  }
  let total = 0
  for (let person = 0; person < l; person++) if (assign(person, new Set())) total++
  return total
}

function stationsReference(a) {
  assert.ok(a.length % 2 === 0 && a.every((value) => Math.abs(value) <= 1000))
  // The signed difference of even and odd totals multiplies across stations.
  let delta = 1n
  for (let i = 0; i < a.length; i += 2) {
    const sign = (value) => value % 2 === 0 ? 1n : -1n
    delta *= sign(a[i]) + sign(a[i + 1])
  }
  return Number(((2n ** BigInt(a.length / 2) + delta) / 2n) % 1000000007n)
}

function alternationReference([k, ...a]) {
  assert.ok(k >= 1 && k <= a.length && a.every((x) => Math.abs(x) <= 1000000))
  let best = -Infinity
  function enumerate(start, depth, score) {
    if (depth === k) {
      best = Math.max(best, score)
      return
    }
    for (let i = start; i <= a.length - (k - depth); i++) {
      enumerate(i + 1, depth + 1, score + (depth % 2 === 0 ? a[i] : -a[i]))
    }
  }
  enumerate(0, 0, 0)
  return best
}

function windowsReference([p, q, ...a]) {
  assert.ok(p >= 1 && q >= 1 && p + q <= a.length && a.every((x) => Math.abs(x) <= 1000000))
  const sum = (from, to) => a.slice(from, to).reduce((total, value) => total + value, 0)
  let best = -Infinity
  for (let i = 0; i + p <= a.length; i++) {
    for (let j = 0; j + q <= a.length; j++) {
      if (i + p <= j || j + q <= i) best = Math.max(best, sum(i, i + p) + sum(j, j + q))
    }
  }
  return best
}

const references = [parcelReference, matchesReference, stationsReference, alternationReference, windowsReference]

test('250 distinct practice sets contain 1250 independently checked cases', () => {
  assert.equal(dpPractice.length, 250)
  assert.deepEqual(dpPractice.map((item) => item.id), Array.from({ length: 250 }, (_, index) => index + 3750))
  assert.equal(new Set(dpPractice.map((item) => item.title)).size, 250)
  const lists = new Set()
  for (const { id, title, topic, level, task, format, hint, cases } of dpPractice) {
    assert.ok(title && topic && task && format && hint)
    assert.ok(['Easy', 'Medium', 'Hard'].includes(level))
    assert.equal(cases.length, 5)
    assert.equal(new Set(cases.map(([input]) => input)).size, 5)
    const set = cases.map(([input]) => input).join(';')
    assert.ok(!lists.has(set))
    lists.add(set)
    for (const [input, output] of cases) {
      const tokens = input.trim().split(/\s+/)
      assert.ok(tokens.every((token) => /^-?\d+$/.test(token)))
      const [n, ...values] = tokens.map(Number)
      assert.ok(n >= 1 && n <= 256 && values.length === n, title)
      assert.match(output, /^-?(0|[1-9]\d*)$/)
      const reference = references[Math.floor((id - 3750) / 50)]
      assert.equal(Number(output), reference(values), title + ': ' + input)
    }
  }
})
