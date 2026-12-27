import test from 'node:test'
import assert from 'node:assert/strict'
import { dynamicPatterns } from '../public/interview-dynamic-patterns.js'

const sum = (list) => list.reduce((total, item) => total + item, 0)
function subsets(list, cb) {
  for (let mask = 0; mask < 2 ** list.length; mask++) {
    cb(list.filter((_, index) => mask & (1 << index)), mask)
  }
}

// Independent enumeration references: small fixtures let us solve each without
// using the recommended interview-time DP, greedy, or trie strategy.
const reference = {
  2400(a) {
    let best = Infinity
    function paint(i, last, cost) {
      if (i === a.length) best = Math.min(best, cost)
      else for (let color = 0; color < 3; color++) {
        if (color !== last) paint(i + 3, color, cost + a[i + color])
      }
    }
    paint(0, -1, 0)
    return best
  },
  2401(a) {
    const paths = [[0, a[0]]]
    let best = Infinity
    while (paths.length) {
      const [at, cost] = paths.pop()
      if (at === a.length - 1) best = Math.min(best, cost)
      for (const jump of [1, 3]) if (at + jump < a.length) paths.push([at + jump, cost + a[at + jump]])
    }
    return best
  },
  2402(a) {
    let best = -Infinity
    subsets(a, (values) => {
      if (values.length && values.slice(1).every((x, i) => x > values[i])) best = Math.max(best, sum(values))
    })
    return best
  },
  2403(a) {
    if (a.every(Boolean)) {
      // Place each number of two-tile hops among the total hops; use exact combinatorics.
      let count = 0n
      for (let twos = 0; twos <= (a.length - 1) / 2; twos++) {
        const hops = a.length - 1 - twos
        let ways = 1n
        for (let k = 1; k <= twos; k++) ways = ways * BigInt(hops - k + 1) / BigInt(k)
        count += ways
      }
      return Number(count % 1000000007n)
    }
    if (!a[0]) return 0
    const paths = [0]
    let count = 0
    while (paths.length) {
      const at = paths.pop()
      if (at === a.length - 1) count++
      if (a[at + 1]) paths.push(at + 1)
      if (a[at + 2]) paths.push(at + 2)
    }
    return count % 1000000007
  },
  2404([k, target, ...a]) {
    let count = 0
    subsets(a, (s) => { if (s.length === k && sum(s) === target) count++ })
    return count
  },
  2405(a) {
    let ordered = 0
    subsets(a, (s) => {
      if (s.length && s.length < a.length && sum(s) * 2 === sum(a)) ordered++
    })
    return ordered / 2
  },
  2406([steps, ...open]) {
    if (!open[0] || !open[15]) return 0
    let paths = [[0]]
    for (let i = 0; i < steps; i++) {
      paths = paths.flatMap((path) => {
        const at = path.at(-1)
        if (at === 15) return []
        return open.flatMap((cell, j) => {
          const distance = Math.abs(Math.floor(at / 4) - Math.floor(j / 4)) + Math.abs(at % 4 - j % 4)
          return cell && distance === 1 && !path.includes(j) ? [[...path, j]] : []
        })
      })
    }
    return paths.filter((path) => path.at(-1) === 15).length
  },
  2407(a) {
    const queue = [[0, 0]]
    const seen = new Set([0])
    for (const [post, distance] of queue) {
      if (post === a.length - 1) return distance
      for (let next = post + 1; next <= post + a[post] && next < a.length; next++) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push([next, distance + 1])
        }
      }
    }
    return -1
  },
  2408(a) {
    const demos = a.filter((_, i) => i % 2 === 0).map((x, i) => [x, a[i * 2 + 1]])
    let best = 0
    subsets(demos, (selected) => {
      const disjoint = selected.every(([start, end], i) =>
        selected.slice(i + 1).every(([s, e]) => end <= s || e <= start),
      )
      if (disjoint) best = Math.max(best, selected.length)
    })
    return best
  },
  2409(a) {
    if (a.length < 2) return 0
    let best = Infinity
    for (let i = 0; i < a.length; i++) {
      for (let j = i + 1; j < a.length; j++) {
        const join = a[i] + a[j]
        const next = [...a.filter((_, position) => position !== i && position !== j), join]
        best = Math.min(best, join + reference[2409](next))
      }
    }
    return best
  },
  2410(a) {
    const ids = a.map(String)
    let best = 0
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        let prefix = 0
        while (prefix < ids[i].length && prefix < ids[j].length && ids[i][prefix] === ids[j][prefix]) prefix++
        best = Math.max(best, prefix)
      }
    }
    return best
  },
}

test('dynamic pattern bank has unique technique-aligned drills and five valid integer cases each', () => {
  assert.equal(dynamicPatterns.length, 11)
  assert.equal(new Set(dynamicPatterns.map(({ id }) => id)).size, dynamicPatterns.length)
  assert.equal(new Set(dynamicPatterns.map(({ title }) => title)).size, dynamicPatterns.length)
  assert.deepEqual(new Set(dynamicPatterns.map(({ topic }) => topic)), new Set(['Dynamic Programming', 'Backtracking', 'Greedy', 'Tries']))
  for (const { id, title, topic, level, task, format, hint, cases } of dynamicPatterns) {
    assert.ok(Number.isInteger(id) && id >= 2400 && reference[id])
    assert.ok(title && topic && task && format && hint)
    assert.ok(['Easy', 'Medium', 'Hard'].includes(level))
    assert.equal(cases.length, 5)
    assert.equal(new Set(cases.map(([input]) => input)).size, 5)
    for (const [input, output] of cases) {
      const label = title + ': ' + input.replace(/\s+/g, ' ')
      const text = input.trim().split(/\s+/)
      assert.ok(text.every((token) => /^-?\d+$/.test(token)), label)
      const [n, ...values] = text.map(Number)
      assert.ok(n >= 1 && n <= 256, label)
      assert.equal(values.length, n, label)
      assert.match(output, /^-?\d+$/, label)
      assert.equal(output, String(reference[id](values)), label)
    }
  }
})
