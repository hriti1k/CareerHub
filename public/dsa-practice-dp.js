const mod = 1000000007

function random(seed) {
  let state = seed >>> 0
  return (low, high) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return low + Math.floor((state / 4294967296) * (high - low + 1))
  }
}
const samples = (n, make) => Array.from({ length: n }, (_, i) => make(i))
const encode = (values, solve) => [values.length + '\n' + values.join(' '), String(solve(values))]

function parcelTrips([limit, ...weights]) {
  let trips = 1
  let load = 0
  for (const weight of weights) {
    if (load + weight > limit) {
      trips++
      load = 0
    }
    load += weight
  }
  return trips
}

function kitMatches([gap, mentors, , ...a]) {
  const left = a.slice(0, mentors).sort((x, y) => x - y)
  const right = a.slice(mentors).sort((x, y) => x - y)
  let i = 0, j = 0, matched = 0
  while (i < left.length && j < right.length) {
    if (left[i] < right[j] - gap) i++
    else if (right[j] < left[i] - gap) j++
    else { i++; j++; matched++ }
  }
  return matched
}

function evenStations(values) {
  let even = 1, odd = 0
  for (let i = 0; i < values.length; i += 2) {
    const countOdd = (Math.abs(values[i]) % 2) + (Math.abs(values[i + 1]) % 2)
    const countEven = 2 - countOdd
    ;[even, odd] = [(even * countEven + odd * countOdd) % mod, (odd * countEven + even * countOdd) % mod]
  }
  return even
}

function alternatingCredit([k, ...values]) {
  const best = Array(k + 1).fill(-Infinity)
  best[0] = 0
  for (const value of values) {
    for (let count = k; count >= 1; count--) {
      best[count] = Math.max(best[count], best[count - 1] + (count % 2 ? value : -value))
    }
  }
  return best[k]
}

function panelWindows([p, q, ...values]) {
  const prefix = [0]
  for (const x of values) prefix.push(prefix.at(-1) + x)
  function earlierThenLater(a, b) {
    let earlyBest = -Infinity
    let result = -Infinity
    for (let start = a; start + b <= values.length; start++) {
      earlyBest = Math.max(earlyBest, prefix[start] - prefix[start - a])
      result = Math.max(result, earlyBest + prefix[start + b] - prefix[start])
    }
    return result
  }
  return Math.max(earlierThenLater(p, q), earlierThenLater(q, p))
}

const concepts = [
  {
    title: 'Load the parcel cart in queue order',
    topic: 'Greedy',
    level: 'Easy',
    task: 'Send parcels using as few cart trips as possible. Each trip takes a nonempty contiguous block of parcels in queue order. You must carry every parcel exactly once, and a trip cannot exceed its weight limit. Print the minimum trip count.',
    format: 'Read N, then N integers: limit C, then N-1 parcel weights in queue order. 2 ≤ N ≤ 256, 1 ≤ C ≤ 1000, and every parcel weighs from 1 to C. Output one integer from 1 to 255.',
    hint: 'If a trip can carry one more parcel, can taking it leave a harder remaining queue than stopping early?',
    solve: parcelTrips,
    make(v, r) {
      const c = 20 + v
      return [
        [c, 1 + v],
        [c, c, c - 1, 1, c],
        [c, ...samples(5 + v % 8, () => r(1, c))],
        [c, ...samples(6 + v % 12, (i) => i % 2 ? r(c - 3, c) : r(1, 4))],
        [c, ...samples(18 + v % 23, () => r(1, 9))],
      ]
    },
  },
  {
    title: 'Match demonstrators to display kits',
    topic: 'Greedy',
    level: 'Medium',
    task: 'Match training demonstrators to display kits. Each demonstrator has a preferred size rating and each kit has a size rating. A pair is allowed only if the absolute difference in ratings is at most D. Each position may be used once and order is irrelevant. Print the maximum number of pairs.',
    format: 'Read N, then N integers: D, L, R, then L demonstrator ratings and R kit ratings. 3 ≤ N ≤ 256, L+R = N-3, L and R may be zero, 0 ≤ D ≤ 1000, and ratings range from -1000 to 1000. Output one integer from 0 to 126.',
    hint: 'Sort both lists. Consider whether the smallest remaining rating on one side can match the smallest remaining rating on the other.',
    solve: kitMatches,
    make(v, r) {
      const d = v % 9
      const center = v - 25
      const sizes = (a, b) => [d, a.length, b.length, ...a, ...b]
      return [
        sizes([], [center]),
        sizes([center, center, center + 2 * d + 1], [center - d, center + d, center + 3 * d + 2]),
        sizes(samples(5 + v % 7, () => r(-12, 12)), samples(4 + v % 5, () => r(-12, 12))),
        sizes(samples(5, () => r(-80, -60)), samples(7 + v % 9, () => r(60, 80))),
        sizes(samples(9 + v % 10, () => center + r(-7, 7)), samples(9 + v % 8, () => center + r(-7, 7))),
      ]
    },
  },
  {
    title: 'Finish with an even station total',
    topic: 'Dynamic Programming',
    level: 'Medium',
    task: 'Each activity station offers a choice of exactly one of two badges. Badge positions are distinct even when their points match. Pick one badge at every station. Print the number of ways the sum of badge points is even, modulo 1000000007.',
    format: 'Read N, then N integers grouped into consecutive pairs of badge values. N is even, 2 ≤ N ≤ 256, and values range from -1000 to 1000. Output one integer from 0 to 1000000006.',
    hint: 'Only the parity of a partial total matters. Track how many choices have arrived at an even or odd total.',
    solve: evenStations,
    make(v, r) {
      const n = 3 + v % 14
      return [
        [-2 * v - 2, 2 * v + 4],
        [2 * v + 1, -2 * v - 3, -4, 6],
        samples(2 * n, () => r(-24, 26)),
        [2 * v, -2 * v - 1, ...samples(2 * (5 + v), (i) => (2 * r(-45, 45)) + (i % 3 === 0 ? 1 : 0))],
        samples(2 * (35 + v), () => 2 * r(-400, 400)),
      ]
    },
  },
  {
    title: 'Alternate credits across exactly K visits',
    topic: 'Dynamic Programming',
    level: 'Hard',
    task: 'Choose exactly K visit ratings as a subsequence, preserving their original order. Add the first chosen rating, subtract the second, add the third, and continue alternating signs. Print the greatest achievable total. You may not choose fewer than K visits.',
    format: 'Read N, then N integers: K followed by N-1 visit ratings. 2 ≤ N ≤ 256, 1 ≤ K ≤ N-1, and ratings range from -1000000 to 1000000. Output one integer between -255000000 and 255000000.',
    hint: 'What is the best total after choosing a given number of visits? The sign of the next chosen visit comes from that count.',
    solve: alternatingCredit,
    make(v, r) {
      const n = 7 + v % 9
      return [
        [1, -5 - v, -2 - v, -11 - v],
        [4, v, -v - 4, 10 - v, v + 1],
        [2 + v % (n - 1), ...samples(n, () => r(-60, 60))],
        [4, ...samples(9 + v % 7, (i) => i % 3 ? -v - r(1, 20) : r(1, 49))],
        [7, ...samples(13 + v % 5, (i) => (i % 2 ? -1 : 1) * r(5 + v, 200 + v))],
      ]
    },
  },
  {
    title: 'Book two disjoint highlight windows',
    topic: 'Dynamic Programming',
    level: 'Hard',
    task: 'Choose two nonoverlapping contiguous windows of exactly P and Q scores, respectively. Either window can be earlier, and they may touch but cannot share a position. Print the maximum combined score. You must choose both windows even if the best total is negative.',
    format: 'Read N, then N integers: P, Q, then N-2 scores. 4 ≤ N ≤ 256, P and Q are positive, P+Q ≤ N-2, and scores range from -1000000 to 1000000. Output one integer between -254000000 and 254000000.',
    hint: 'Try each relative order. As the later window slides, keep the best earlier window ending before it begins.',
    solve: panelWindows,
    make(v, r) {
      const p = 2 + v % 5
      const q = 1 + v % 4
      return [
        [1, 1, -v - 3, -v - 1],
        [p, q, ...samples(p + q, () => r(-30, 30))],
        [p, q, ...samples(p + q + 12 + v % 8, () => r(-45, -1))],
        [3, 2, -60 - v, 8, 12 + v, -30, -40, 40 + v, 15, 16, -3],
        [p, q, ...samples(p + q + 17 + v % 10, () => r(-40, 80))],
      ]
    },
  },
]

export const dpPractice = concepts.flatMap(({ solve, make, title, ...details }, concept) =>
  samples(50, (variant) => ({
    ...details,
    id: 3750 + concept * 50 + variant,
    title: title + ' · Set ' + String(variant + 1).padStart(2, '0'),
    cases: make(variant, random(28097 + concept * 38119 + variant * 619)).map((values) => encode(values, solve)),
  })),
)
