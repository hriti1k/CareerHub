import assert from 'node:assert/strict'
import test from 'node:test'
import { queuesExtra } from '../public/interview-queues-extra.js'
import { structurePatterns } from '../public/interview-structure-patterns.js'
import { structurePractice } from '../public/dsa-practice-structure.js'

function pairs(values) {
  assert.equal(values.length % 2, 0)
  return Array.from({ length: values.length / 2 }, (_, i) => [values[2 * i], values[2 * i + 1]])
}

const oracles = {
  4500: (values) => Number(values.join(',') === [...values].reverse().join(',')),
  4501: ([k, ...labels]) =>
    [...labels.filter((_, i) => i % 2 === 0), ...labels.filter((_, i) => i % 2 !== 0)][k - 1],
  4502: ([first, second, ...next]) => {
    const route = (head) => {
      const path = []
      while (head !== 0) {
        assert.ok(head >= 1 && head <= next.length && !path.includes(head))
        path.push(head)
        head = next[head - 1]
      }
      return path
    }
    const other = new Set(route(second))
    return route(first).find((id) => other.has(id)) ?? 0
  },
  4503: ([k, ...labels]) =>
    labels
      .filter((_, i) => i !== labels.length - k)
      .reduce((sum, v, i) => sum + (i % 2 === 0 ? v : 0), 0),
  4504: ([a, ...digits]) => {
    const asBigInt = (digits) => BigInt([...digits].reverse().join(''))
    return [...String(asBigInt(digits.slice(0, a)) + asBigInt(digits.slice(a)))].reduce(
      (sum, d) => sum + Number(d),
      0,
    )
  },
  4505: (ops) => {
    let max = 0
    let current = [...ops]
    while (current.length) {
      const remove = current.findIndex((op, i) => op > 0 && current[i + 1] === -op)
      if (remove < 0) return -1
      current.splice(remove, 2)
    }
    let depth = 0
    for (const op of ops) max = Math.max(max, (depth += Math.sign(op)))
    return max
  },
  4506: (ops) => {
    let i = ops.length - 1
    const parse = () => {
      const op = ops[i--]
      if (op <= 1000) return op
      const right = parse()
      const left = parse()
      return op === 1001 ? left + right : op === 1002 ? left - right : left * right
    }
    const output = parse()
    assert.equal(i, -1)
    return output
  },
  4507: (values) => {
    const live = values.map((v, i) => ({ mass: Math.abs(v), speed: Math.sign(v), x: i + 1 }))
    while (true) {
      let firstTime = Infinity
      let collision
      for (let i = 0; i < live.length - 1; i++) {
        const [a, b] = live.slice(i, i + 2)
        if (a.speed === 1 && b.speed === -1 && b.x - a.x < firstTime) {
          firstTime = b.x - a.x
          collision = i
        }
      }
      if (collision === undefined) return live.length
      const [a, b] = live.slice(collision, collision + 2)
      live.splice(collision, 2, ...(a.mass === b.mass ? [] : [a.mass > b.mass ? a : b]))
    }
  },
  4508: (values) => {
    let best = 0
    for (let i = 0; i < values.length; i++) {
      for (let j = i + 1; j <= values.length; j++)
        best = Math.max(best, (j - i) * Math.min(...values.slice(i, j)))
    }
    return best
  },
  4509: (values) =>
    values.reduce((sum, _, i) => {
      const prefix = values.slice(0, i + 1)
      return sum + (prefix.find((v) => prefix.indexOf(v) === prefix.lastIndexOf(v)) ?? 0)
    }, 0),
  4510: ([c, k, ...looks]) => {
    const explore = (capital, remaining, upgrades) => {
      if (!upgrades) return capital
      return Math.max(
        capital,
        ...remaining.map(([needed, profit], i) =>
          needed > capital
            ? capital
            : explore(
                capital + profit,
                remaining.filter((_, j) => i !== j),
                upgrades - 1,
              ),
        ),
      )
    }
    return explore(c, pairs(looks), k)
  },
  4511: ([target, initial, ...raw]) => {
    const stations = pairs(raw)
    for (let k = 0; k <= stations.length; k++) {
      for (let mask = 0; mask < 2 ** stations.length; mask++) {
        const selected = stations.filter((_, i) => mask & (2 ** i))
        if (selected.length !== k) continue
        let reach = initial
        let possible = true
        for (const [x, refill] of selected) {
          if (reach < x) {
            possible = false
            break
          }
          reach += refill
        }
        if (possible && reach >= target) return k
      }
    }
    return -1
  },
  4512: ([gap, ...values]) => {
    // Exhaustive memoized ordering with cooldown counters for each label.
    const labels = [...new Set(values)]
    const counts = labels.map((label) => values.filter((v) => v === label).length)
    const memo = new Map()
    const solve = (remaining, waits) => {
      if (remaining.every((c) => c === 0)) return 0
      const key = remaining.join(',') + ':' + waits.join(',')
      if (memo.has(key)) return memo.get(key)
      const candidates = remaining.map((c, i) => (c && waits[i] === 0 ? i : -1)).filter((i) => i >= 0)
      const next = waits.map((w) => Math.max(0, w - 1))
      const result = !candidates.length
        ? 1 + solve(remaining, next)
        : 1 +
          Math.min(
            ...candidates.map((i) => {
              const counts = [...remaining]
              const waits = [...next]
              counts[i]--
              waits[i] = gap
              return solve(counts, waits)
            }),
          )
      memo.set(key, result)
      return result
    }
    return solve(
      counts,
      labels.map(() => 0),
    )
  },
  4513: ([k, ...labels]) =>
    [...new Set(labels)].sort(
      (a, b) => labels.filter((v) => v === b).length - labels.filter((v) => v === a).length || a - b,
    )[k - 1] ?? -10001,
  4514: ([a, b, ...readings]) =>
    Math.min(
      ...readings
        .slice(0, a)
        .flatMap((x) =>
          readings
            .slice(a, a + b)
            .flatMap((y) => readings.slice(a + b).map((z) => Math.max(x, y, z) - Math.min(x, y, z))),
        ),
    ),
  4515: (values) => {
    const unique = [...new Map(pairs(values).map((pair) => [pair.join(','), pair])).values()]
    return unique.filter(([a, b], i) => !unique.some(([c, d], j) => i !== j && c <= a && d >= b)).length
  },
  4516: (values) => {
    const intervals = pairs(values)
    const solve = (remaining) =>
      !remaining.length
        ? 0
        : 1 +
          Math.min(
            ...Array.from(
              { length: remaining[0][1] - remaining[0][0] + 1 },
              (_, i) => remaining[0][0] + i,
            ).map((point) => solve(remaining.filter(([a, b]) => point < a || point > b))),
          )
    return solve(intervals)
  },
  4517: ([a, ...values]) => {
    const left = pairs(values.slice(0, 2 * a)),
      right = pairs(values.slice(2 * a))
    let count = 0
    for (let point = -1000; point < 1000; point++) {
      if (
        left.some(([s, e]) => s <= point && point < e) &&
        right.some(([s, e]) => s <= point && point < e)
      )
        count++
    }
    return count
  },
  4518: ([l, r, k, ...values]) => {
    const intervals = pairs(values)
    for (let start = l; start + k <= r; start++)
      if (intervals.every(([a, b]) => start + k <= a || start >= b)) return start
    return -1
  },
  4519: ([a, ...values]) => {
    const intervals = pairs(values.slice(0, 2 * a))
    return values.slice(2 * a).reduce((sum, q) => {
      const lengths = intervals.filter(([x, y]) => x <= q && q < y).map(([x, y]) => y - x)
      return sum + (lengths.length ? Math.min(...lengths) : -1)
    }, 0)
  },
}

test('20 new tasks have distinct IDs, wording and format', () => {
  assert.equal(queuesExtra.length, 20)
  const existing = [...structurePatterns, ...structurePractice]
  const seen = new Set(existing.map(({ title }) => title))
  for (const [i, item] of queuesExtra.entries()) {
    assert.equal(item.id, 4500 + i)
    assert.ok(!seen.has(item.title))
    seen.add(item.title)
    assert.ok(existing.every((other) => other.task !== item.task))
    assert.ok(item.topic && item.task && item.hint && item.format)
    assert.ok(['Easy', 'Medium', 'Hard'].includes(item.level))
    assert.equal(item.cases.length, 5)
    assert.equal(new Set(item.cases.map(([input]) => input)).size, 5)
  }
})

test('all expected answers match independent oracles', () => {
  for (const { id, cases } of queuesExtra) {
    for (const [input, output] of cases) {
      assert.match(input, /^\d+(?: -?\d+)+$/)
      assert.match(output, /^-?\d+$/)
      const [n, ...values] = input.split(' ').map(Number)
      assert.equal(n, values.length)
      assert.ok(n >= 1 && n <= 256)
      assert.equal(output, String(oracles[id](values)), `${id}: ${input}`)
    }
  }
})
