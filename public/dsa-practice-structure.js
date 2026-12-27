// Original practice variants: each concept has 50 reproducible fixture sets.
// N is the number of following tokens, including any per-problem parameters.
const common = 'Input: N followed by exactly N whitespace-separated signed integers (1 ≤ N ≤ 256).'
const format = (extra) => common + ' ' + extra + ' Print one integer.'

function fixtureRng(seed) {
  let state = seed >>> 0
  return (min, max) => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return min + ((state >>> 0) % (max - min + 1))
  }
}

const seq = (length, f) => Array.from({ length }, (_, i) => f(i))
const minSigned = -10000
const maxSigned = 10000
const pickSigned = (rng) => rng(minSigned, maxSigned)
const nonzero = (rng) => pickSigned(rng) || 1
const pairFixture = (pairs) => pairs.flat()

const concepts = [
  {
    title: 'Compress adjacent shipment labels',
    topic: 'Linked Lists',
    level: 'Easy',
    task: 'Build a singly linked list from the shipment labels. Replace every maximal run of equal adjacent labels by its first node. Report the number of remaining nodes. Nonadjacent equal labels must not be merged.',
    format: format('All N integers are labels from −10000 to 10000.'),
    hint: 'Keep the previous distinct node. When the next label matches it, bypass the matching node.',
    scenarios(rng, variant) {
      const label = pickSigned(rng)
      const other = label === 10000 ? 9999 : label + 1
      const run = [label, other, label, -label]
      return [
        [label],
        seq(3 + variant, () => label),
        seq(10 + variant, (i) => (i % 2 === 0 ? label : other)),
        run.flatMap((value) => seq(rng(1, 5), () => value)),
        seq(71 + variant, () => rng(-4, 4)),
      ]
    },
    answer(values) {
      return values.reduce((sum, value, i) => sum + Number(i === 0 || values[i - 1] !== value), 0)
    },
  },
  {
    title: 'Undo dock inventory adjustments',
    topic: 'Stacks/Queues',
    level: 'Easy',
    task: 'Process adjustments from left to right. A nonzero integer adds a signed adjustment to an active history. A zero undoes the most recent still-active adjustment, or has no effect if the history is empty. Report the sum of adjustments still active at the end.',
    format: format(
      'All N integers are between −10000 and 10000. A zero is an undo instruction, never an adjustment.',
    ),
    hint: 'Record the most recent active adjustment on top of a stack so zero can remove the correct value.',
    scenarios(rng, variant) {
      return [
        [nonzero(rng)],
        [0, 0, nonzero(rng), 0, 0, -variant, 0],
        [9, -7, -variant, 0, 0, -3, 4, 0],
        seq(16 + variant, (i) => (i % 3 === 2 ? 0 : nonzero(rng))),
        seq(90 + variant, () => (rng(0, 4) < 2 ? 0 : nonzero(rng))),
      ]
    },
    answer(values) {
      const stack = []
      for (const value of values) {
        if (value === 0) stack.pop()
        else stack.push(value)
      }
      return stack.reduce((sum, value) => sum + value, 0)
    },
  },
  {
    title: 'Count conflicting studio reservations',
    topic: 'Intervals',
    level: 'Medium',
    task: 'Count unordered pairs of distinct reservations whose half-open time intervals overlap for positive duration. Treat duplicate reservations as separate entries. Reservations that only touch at an endpoint do not count.',
    format: format(
      'N is even and at least 2. Each consecutive pair is [start, end) with −10000 ≤ start < end ≤ 10000. Reservations may arrive in any order.',
    ),
    hint: 'Sweep starts from earliest to latest. Before counting a new start, expire every earlier interval whose end is at or before that start.',
    scenarios(rng, variant) {
      const shift = variant * 11 - 240
      const noisy = seq(18 + variant, () => {
        const start = rng(-200, 200)
        return [start, start + rng(1, 45)]
      })
      return [
        [[shift, shift + 1]],
        [
          [shift + 5, shift + 7],
          [shift, shift + 5],
          [shift + 7, shift + 9],
        ],
        [
          [shift, shift + 8],
          [shift + 2, shift + 7],
          [shift, shift + 8],
          [shift + 4, shift + 6],
        ],
        [
          [shift + 15, shift + 21],
          [shift - 8, shift + 1],
          [shift, shift + 8],
          [shift + 3, shift + 16],
          [shift + 13, shift + 15],
        ],
        noisy,
      ].map(pairFixture)
    },
    answer(values) {
      const pairs = seq(values.length / 2, (i) => [values[2 * i], values[2 * i + 1]])
      const starts = pairs.map(([start]) => start).sort((a, b) => a - b)
      const ends = pairs.map(([, end]) => end).sort((a, b) => a - b)
      let expired = 0
      let total = 0
      starts.forEach((start, i) => {
        while (ends[expired] <= start) expired++
        total += i - expired
      })
      return total
    },
  },
  {
    title: 'Measure repair bench waiting time',
    topic: 'Heaps',
    level: 'Medium',
    task: 'A single bench starts at time 0 and never interrupts a repair. Whenever it is free, choose the shortest-duration repair whose arrival time is at or before the current time. Break ties by earlier input position. If none is ready, jump to the next arrival. Report the sum of waiting times (start time minus arrival time).',
    format: format(
      'N is even and at least 2. Each consecutive pair is an arrival from 0 to 1000 and a duration from 1 to 100. Pair order determines tie-breaks; arrival times need not be sorted.',
    ),
    hint: 'Sort the arrivals separately. At each bench-free event, push all newly ready jobs into a min-heap ordered by duration, then input position.',
    scenarios(rng, variant) {
      const shift = variant * 3
      const noise = seq(20 + variant, () => [rng(0, 85), rng(1, 23)])
      return [
        [[shift + 2, rng(1, 100)]],
        [
          [shift, 6],
          [shift, 2],
          [shift, 4],
          [shift, 2],
        ],
        [
          [shift + 4, 9],
          [shift, 4],
          [shift + 2, 2],
          [shift + 6, 1],
          [shift + 4, 2],
        ],
        [
          [shift + 30, 2],
          [shift + 15, 4],
          [shift, 4],
          [shift + 1, 3],
          [shift + 16, 2],
          [shift + 34, 5],
        ],
        noise,
      ].map(pairFixture)
    },
    answer(values) {
      const jobs = seq(values.length / 2, (i) => [values[2 * i], values[2 * i + 1], i])
      jobs.sort((a, b) => a[0] - b[0])
      const waiting = []
      let i = 0
      let clock = 0
      let total = 0
      while (i < jobs.length || waiting.length) {
        if (!waiting.length) clock = Math.max(clock, jobs[i][0])
        while (i < jobs.length && jobs[i][0] <= clock) waiting.push(jobs[i++])
        waiting.sort((a, b) => b[1] - a[1] || b[2] - a[2])
        const [arrival, duration] = waiting.pop()
        total += clock - arrival
        clock += duration
      }
      return total
    },
  },
  {
    title: 'Sum changing-window lower medians',
    topic: 'Heaps',
    level: 'Hard',
    task: 'Slide a window of length k through the readings one position at a time. Add the lower median from every complete window. For even k use the smaller of the two middle values; for odd k use the single middle value. Count equal values separately and report the final sum.',
    format: format(
      'N ≥ 2. The first integer is k (1 ≤ k < N). The remaining N−1 integers are readings from −10000 to 10000.',
    ),
    hint: 'Maintain the lower and upper halves separately. When a reading leaves, remove one occurrence from the correct half and rebalance.',
    scenarios(rng, variant) {
      const offset = variant - 25
      const length = 28 + variant
      return [
        [1, ...seq(6, () => pickSigned(rng))],
        [
          4,
          offset + 8,
          offset + 3,
          offset - 2,
          offset + 6,
          offset - 2,
          offset + 9,
          offset - 7,
          offset + 1,
        ],
        [3, ...seq(9 + variant, (i) => offset + (i % 2 ? 7 : -2))],
        [5, offset - 3, offset - 4, offset + 4, offset + 1, offset + 2],
        [rng(2, length - 1), ...seq(length, () => rng(-30, 30))],
      ]
    },
    answer([k, ...values]) {
      let sum = 0
      for (let i = 0; i + k <= values.length; i++) {
        const sorted = values.slice(i, i + k).sort((a, b) => a - b)
        sum += sorted[Math.floor((k - 1) / 2)]
      }
      return sum
    },
  },
]

export const structurePractice = concepts.flatMap((concept, i) =>
  seq(50, (index) => {
    const id = 3500 + i * 50 + index
    const variant = index + 1
    const rng = fixtureRng(id * 15371 + 917)
    const { title, topic, level, task, format, hint } = concept
    return {
      id,
      title: `${title} · Variant ${variant} of 50`,
      topic,
      level,
      task,
      format,
      hint,
      cases: concept
        .scenarios(rng, variant)
        .map((values) => [[values.length, ...values].join(' '), String(concept.answer(values))]),
    }
  }),
)
