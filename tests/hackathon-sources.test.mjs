import assert from 'node:assert/strict'
import test from 'node:test'
import { hackathonSource, loadHackathons } from '../scripts/hackathon-sources.mjs'

const now = Date.parse('2027-01-01T00:00:00Z')
const browse = 'https://devfolio.co/explore'
const html = (pageProps) =>
  `<html><script type="application/json" id="__NEXT_DATA__">${JSON.stringify({ props: { pageProps } })}</script></html>`
const make = (slug, index, overrides = {}) => ({
  name: 'Hackathon ' + slug,
  slug,
  uuid: index.toString(16).padStart(32, '0'),
  type: 'HACKATHON',
  starts_at: '2027-03-01T08:00:00+05:30',
  ends_at: '2027-03-02T08:00:00+05:30',
  settings: {
    reg_starts_at: '2026-12-05T08:00:00+05:30',
    reg_ends_at: '2027-01-06T23:59:00+05:30',
    external_apply_url: 'https://not-an-allowed-host.example/checkout',
  },
  participants_details: [{ privateCopyMustNotBeRetained: 'not used' }],
  ...overrides,
})
const listing = (items) => html({
  dehydratedState: {
    queries: [{ state: { data: { open_hackathons: items, upcoming_hackathons: [make('not-open', 500)] } } }],
  },
})

test('Devfolio source uses the verified schedule deadline; bounds detail fetching and publishes provider links only', async () => {
  const entries = Array.from({ length: 12 }, (_, i) => make('project-' + i, i))
  const onSchedule = '2027-01-07T23:59:00+05:30'
  const bad = [
    make('unsafe.example', 101),
    make('evil@devfolio', 102),
    make('signup-closed', 103, { settings: { reg_starts_at: '2026-11-01T00:00:00Z', reg_ends_at: '2026-12-31T00:00:00Z' } }),
    make('future-open', 104, { settings: { reg_starts_at: '2027-01-02T00:00:00Z', reg_ends_at: '2027-01-05T00:00:00Z' } }),
    make('no-deadline', 105, { settings: {} }),
    make('impossible-date', 106, { settings: { reg_starts_at: '2026-11-01T00:00:00Z', reg_ends_at: '2027-02-31T00:00:00Z' } }),
    make('not-hackathon', 107, { type: 'WORKSHOP' }),
  ]
  const urls = []
  let current = 0
  let peak = 0
  const rows = await loadHackathons(async (url, provider) => {
    assert.equal(provider, hackathonSource)
    urls.push(url)
    if (url === browse) return listing([...bad, ...entries, entries[0]])
    assert.match(url, /^https:\/\/project-\d+\.devfolio\.co\/schedule$/)
    const entry = entries.find((e) => url === 'https://' + e.slug + '.devfolio.co/schedule')
    current++
    peak = Math.max(peak, current)
    await new Promise((r) => setTimeout(r, 3))
    current--
    if (entry.slug === 'project-1') throw new Error('Temporary failure')
    if (entry.slug === 'project-2') return html({ hackathon: make('a-different-event', 201) })
    if (entry.slug === 'project-3') return html({ hackathon: {
      ...entry, settings: { ...entry.settings, reg_ends_at: '2026-12-31T00:00:00Z' },
    } })
    return html({ hackathon: { ...entry, settings: { ...entry.settings, reg_ends_at: onSchedule } } })
  }, now)
  assert.equal(urls.length, 11)
  assert.equal(peak, 4)
  assert.equal(rows.length, 7)
  for (const row of rows) {
    assert.equal(row.source, 'devfolio-events')
    assert.equal(row.kind, 'hackathons')
    assert.equal(row.at, now)
    assert.equal(row.deadline, Date.parse(onSchedule))
    assert.match(row.url, /^https:\/\/project-\d+\.devfolio\.co\/$/)
    assert.ok(!('mode' in row) && !('fee' in row) && !('participants_details' in row))
  }
})

test('Devfolio source does not infer open slots from broken or unrelated pages', async () => {
  await assert.rejects(loadHackathons(async () => '<html>Sign in</html>', now), /format unavailable/)
  await assert.rejects(loadHackathons(async (url) => url === browse ? listing([make('live', 1)]) : '<html>Error</html>', now), /schedule pages unavailable/)
  assert.deepEqual(await loadHackathons(async () => listing([]), now), [])
})
