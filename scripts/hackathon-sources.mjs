// Devfolio's public Explore and organizer Schedule pages, fetched without login.
// The embedded JSON describes the same public listing and registration schedule.
// Do not retain participant details, scrape sign-in pages, or follow external
// application links embedded in event settings.
export const hackathonSource = 'devfolio-events'
const exploreUrl = 'https://devfolio.co/explore'
const maximumEvents = 10
const concurrency = 4
const day = 86400000
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const datePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/

function nextPageProps(html) {
  const json = typeof html === 'string' && html.match(
    /<script\b(?=[^>]*\bid\s*=\s*["']__NEXT_DATA__["'])(?=[^>]*\btype\s*=\s*["']application\/json["'])[^>]*>([\s\S]*?)<\/script\s*>/i,
  )?.[1]
  if (!json) throw new Error('Devfolio public listing format unavailable')
  const props = JSON.parse(json)?.props?.pageProps
  if (!props || typeof props !== 'object') throw new Error('Devfolio public listing format unavailable')
  return props
}

function providerTime(raw) {
  if (typeof raw !== 'string' || !datePattern.test(raw)) return null
  // Date.parse normalizes invalid dates (e.g. February 31) on some engines.
  const datePart = raw.slice(0, 10)
  const dayStart = new Date(datePart + 'T00:00:00Z')
  if (!Number.isFinite(+dayStart) || dayStart.toISOString().slice(0, 10) !== datePart ||
      Number(raw.slice(11, 13)) > 23) return null
  const time = Date.parse(raw)
  return Number.isFinite(time) ? time : null
}

function timesFor(event, now) {
  const opened = providerTime(event?.settings?.reg_starts_at)
  const deadline = providerTime(event?.settings?.reg_ends_at)
  const ends = providerTime(event?.ends_at)
  if (opened == null || deadline == null || ends == null ||
      opened > now || opened >= deadline || deadline <= now ||
      deadline > now + 366 * day || ends < deadline) return null
  return { deadline }
}

function validSlug(slug) {
  return typeof slug === 'string' && slug.length <= 63 && slugPattern.test(slug)
}

function listingItems(html) {
  const queries = nextPageProps(html)?.dehydratedState?.queries
  const list = Array.isArray(queries) &&
    queries.map((query) => query?.state?.data?.open_hackathons).find(Array.isArray)
  if (!Array.isArray(list)) throw new Error('Devfolio open hackathons listing unavailable')
  return list
}

async function rowFor(candidate, read, now) {
  const base = 'https://' + candidate.slug + '.devfolio.co'
  const schedule = nextPageProps(await read(base + '/schedule', hackathonSource)).hackathon
  if (!schedule || schedule.slug !== candidate.slug || schedule.uuid !== candidate.uuid ||
      schedule.type !== 'HACKATHON') throw new Error('Devfolio event identity changed')
  const times = timesFor(schedule, now)
  const title = typeof schedule.name === 'string' && schedule.name.trim()
  if (!times || !title || title.length > 160) return null
  return {
    id: 'devfolio-' + candidate.slug,
    kind: 'hackathons',
    source: hackathonSource,
    org: 'Devfolio',
    at: now,
    title,
    url: base + '/',
    deadline: times.deadline,
    tags: ['Hackathon'],
    about: 'Registration deadline shown on the organizer’s Devfolio schedule. Check the official event page for format, participation rules and any fees.',
  }
}

export async function loadHackathons(read, now = Date.now()) {
  const candidates = listingItems(await read(exploreUrl, hackathonSource))
    .filter((event) =>
      event?.type === 'HACKATHON' && validSlug(event.slug) && typeof event.uuid === 'string' &&
      /^[0-9a-f]{32}$/i.test(event.uuid) && timesFor(event, now),
    )
    .sort((a, b) => timesFor(a, now).deadline - timesFor(b, now).deadline)
  const seen = new Set()
  const bounded = candidates.filter((event) => {
    if (seen.has(event.slug)) return false
    seen.add(event.slug)
    return true
  }).slice(0, maximumEvents)

  const rows = []
  let successfulPages = 0
  for (let i = 0; i < bounded.length; i += concurrency) {
    const results = await Promise.allSettled(
      bounded.slice(i, i + concurrency).map((event) => rowFor(event, read, now)),
    )
    for (const result of results) {
      if (result.status === 'fulfilled') {
        successfulPages++
        if (result.value) rows.push(result.value)
      }
    }
  }
  if (bounded.length && !successfulPages) throw new Error('Devfolio schedule pages unavailable')
  return rows.sort((a, b) => a.deadline - b.deadline)
}
