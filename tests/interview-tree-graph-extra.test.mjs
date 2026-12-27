import assert from 'node:assert/strict'
import test from 'node:test'
import { treeGraphExtra } from '../public/interview-tree-graph-extra.js'
const S = -1000000000
const decode = (a) => {
  if (!a.length || a[0] === S) return null
  const root = { value: a[0], links: [] }
  const q = [root]
  let i = 1
  for (const parent of q)
    for (const side of ['left', 'right']) {
      if (i >= a.length) break
      const value = a[i++]
      if (value === S) continue
      const child = { value, links: [parent] }
      parent[side] = child
      parent.links.push(child)
      q.push(child)
    }
  assert.equal(i, a.length, 'all tokens decode')
  return root
}
const nodes = (r) => (r ? [r, ...nodes(r.left), ...nodes(r.right)] : [])
const inorder = (r) => (r ? [...inorder(r.left), r.value, ...inorder(r.right)] : [])
const paths = (r, prev = []) => {
  if (!r) return []
  const p = [...prev, r]
  return r.left || r.right ? [...paths(r.left, p), ...paths(r.right, p)] : [p]
}
const shape = (r, flipped = false) =>
  !r
    ? null
    : [r.value, shape(flipped ? r.right : r.left, flipped), shape(flipped ? r.left : r.right, flipped)]
const distances = (n, neighbors, start) => {
  const dis = Array(n).fill(Infinity)
  if (start < 0) return dis
  const queue = [start]
  dis[start] = 0
  for (const u of queue)
    for (const v of neighbors(u))
      if (dis[v] === Infinity) {
        queue.push(v)
        dis[v] = dis[u] + 1
      }
  return dis
}
const unpack = (a, width) => {
  const [n, m, ...raw] = a
  assert.equal(raw.length % width, 0)
  assert.equal(m, raw.length / width)
  const edges = Array.from({ length: m }, (_, i) => raw.slice(i * width, (i + 1) * width))
  assert.ok(edges.every(([u, v]) => 0 <= u && u < n && 0 <= v && v < n && u !== v))
  return [n, edges]
}
const links = (edges) => (u) => edges.flatMap(([s, t]) => (s === u ? [t] : t === u ? [s] : []))
const directed = (edges) => (u) => edges.flatMap(([s, t]) => (s === u ? [t] : []))
const groups = (n, edges) =>
  Array.from({ length: n }, (_, i) => i).filter((i) =>
    distances(n, links(edges), i)
      .slice(0, i)
      .every((d) => d === Infinity),
  ).length
const board = (a) => {
  const [r, c, ...tiles] = a
  assert.equal(tiles.length, r * c)
  return {
    r,
    c,
    tiles,
    border: (i) => i < c || i >= (r - 1) * c || i % c === 0 || i % c === c - 1,
    cells: (i) =>
      [i - c >= 0 && i - c, i + c < r * c && i + c, i % c > 0 && i - 1, i % c < c - 1 && i + 1].filter(
        (x) => x !== false,
      ),
  }
}
const reference = {
  4100: (a) => {
    const t = decode(a)
    return Number(JSON.stringify(shape(t)) === JSON.stringify(shape(t, true)))
  },
  4101: (a) =>
    Math.max(
      0,
      ...paths(decode(a)).map(
        (p) => Math.max(...p.map((x) => x.value)) - Math.min(...p.map((x) => x.value)),
      ),
    ),
  4102: (a) =>
    paths(decode(a)).reduce((total, p) => total + parseInt(p.map((n) => n.value).join(''), 3), 0),
  4103: ([target, k, ...tokens]) => {
    const all = nodes(decode(tokens))
    const d = distances(
      all.length,
      (i) => all[i].links.map((x) => all.indexOf(x)),
      all.findIndex((x) => x.value === target),
    )
    return d.filter((x) => x === k).length
  },
  4104: ([m, ...a]) => {
    const x = decode(a.slice(0, m)),
      y = decode(a.slice(m))
    return Number(!y || nodes(x).some((n) => JSON.stringify(shape(n)) === JSON.stringify(shape(y))))
  },
  4105: (a) => {
    const p = paths(decode(a))
    const max = Math.max(0, ...p.map((x) => x.length))
    const deep = p.filter((x) => x.length === max)
    const first = deep[0] || []
    return first.filter((v, i) => deep.every((x) => x[i] === v)).at(-1)?.value ?? S
  },
  4106: ([l, h, ...a]) =>
    inorder(decode(a))
      .filter((x) => x >= l && x <= h)
      .reduce((s, x) => s + x, 0),
  4107: ([q, ...a]) => inorder(decode(a)).find((x) => x > q) ?? S,
  4108: (a) => {
    const v = inorder(decode(a))
    return v.length < 2
      ? -1
      : Math.min(...v.flatMap((x, i) => v.slice(i + 1).map((y) => Math.abs(y - x))))
  },
  4109: (a) => {
    const v = inorder(decode(a)),
      sorted = [...v].sort((x, y) => x - y),
      changed = v.filter((x, i) => x !== sorted[i])
    assert.ok(changed.length === 0 || changed.length === 2)
    return changed.length === 0 ? S : Math.min(...changed)
  },
  4110: (a) => {
    const [n, e] = unpack(a, 2),
      g = groups(n, e)
    return e.filter(
      (_, i) =>
        groups(
          n,
          e.filter((_, j) => i !== j),
        ) > g,
    ).length
  },
  4111: (a) => {
    const [n, e] = unpack(a, 3)
    if (n === 1) return 0
    let best = Infinity
    const walk = (j, path, cost) => {
      if (path.length === n - 1) {
        if (groups(n, path) === 1) best = Math.min(best, cost)
        return
      }
      for (let k = j; k < e.length; k++) walk(k + 1, [...path, e[k]], cost + e[k][2])
    }
    walk(0, [], 0)
    return Number.isFinite(best) ? best : -1
  },
  4112: (a) => {
    const [n, e] = unpack(a, 2),
      all = Array.from({ length: n }, (_, i) => distances(n, directed(e), i))
    return all.filter((d, i) => d.slice(0, i).every((x, j) => x === Infinity || all[j][i] === Infinity))
      .length
  },
  4113: (a) => {
    const [n, e] = unpack(a, 2)
    let count = 0
    const choose = (p) => {
      if (p.length === n) {
        if (e.every(([u, v]) => p.indexOf(u) < p.indexOf(v))) count++
        return
      }
      for (let i = 0; i < n; i++) if (!p.includes(i)) choose([...p, i])
    }
    choose([])
    return Number(count === 1)
  },
  4114: (a) => {
    const [n, e] = unpack(a, 2)
    const search = (u, used) =>
      used.length === e.length ||
      e.some(
        ([s, t], i) =>
          !used.includes(i) && (u === s || u === t) && search(u === s ? t : s, [...used, i]),
      )
    return Number(Array.from({ length: n }, (_, i) => i).some((i) => search(i, [])))
  },
  4115: ([n, m, start, ...payload]) => {
    const [, e] = unpack([n, m, ...payload], 3),
      d = distances(n, directed(e), start)
    const cycle = (u, root, price, seen) =>
      e.some(
        ([s, t, w]) =>
          s === u &&
          (t === root ? price + w < 0 : !seen.includes(t) && cycle(t, root, price + w, [...seen, t])),
      )
    return Number(d.some((x, i) => x !== Infinity && cycle(i, i, 0, [i])))
  },
  4116: (a) => {
    const { tiles, cells } = board(a)
    let now = [...tiles],
      minutes = 0
    while (now.includes(1)) {
      const next = now.map((v, i) => (v === 1 && cells(i).some((j) => now[j] === 2) ? 2 : v))
      if (next.every((v, i) => v === now[i])) return -1
      minutes++
      now = next
    }
    return minutes
  },
  4117: (a) => {
    const { tiles, cells } = board(a)
    return (
      4 * tiles.filter((v) => v === 1).length -
      tiles.reduce((n, v, i) => n + (v ? cells(i).filter((j) => tiles[j] === 1).length : 0), 0)
    )
  },
  4118: (a) => {
    const { tiles, cells, border } = board(a)
    return tiles.filter(
      (v, i) =>
        v &&
        !distances(tiles.length, (j) => cells(j).filter((k) => tiles[k]), i).some(
          (d, j) => d !== Infinity && border(j),
        ),
    ).length
  },
  4119: (a) => {
    const { r, c, tiles } = board(a)
    let largest = 0
    for (let x = 0; x < r; x++)
      for (let y = 0; y < c; y++)
        for (let s = 1; x + s <= r && y + s <= c; s++) {
          const solid = Array.from({ length: s }, (_, i) =>
            tiles.slice((x + i) * c + y, (x + i) * c + y + s),
          ).every((row) => row.every((v) => v === 1))
          if (solid) largest = Math.max(largest, s * s)
        }
    return largest
  },
}
test('20 original tree, BST, graph and grid drills have 100 independently checked fixtures', () => {
  assert.deepEqual(
    treeGraphExtra.map((x) => x.id),
    Object.keys(reference).map(Number),
  )
  assert.deepEqual([...new Set(treeGraphExtra.map((x) => x.topic))], ['Trees', 'BST', 'Graphs', 'Grid'])
  assert.equal(new Set(treeGraphExtra.map((x) => x.title)).size, 20)
  for (const problem of treeGraphExtra) {
    assert.equal(problem.cases.length, 5)
    assert.equal(new Set(problem.cases.map(([input]) => input)).size, 5)
    assert.ok(['Easy', 'Medium', 'Hard'].includes(problem.level))
    for (const [input, output] of problem.cases) {
      const tokens = input.trim().split(/\s+/)
      assert.ok(tokens.every((x) => /^-?\d+$/.test(x)))
      const [n, ...arg] = tokens.map(Number)
      assert.ok(n >= 0 && n <= 256 && arg.length === n)
      assert.match(output, /^-?\d+$/)
      assert.equal(output, String(reference[problem.id](arg)), problem.title + ': ' + input.trim())
    }
  }
})
