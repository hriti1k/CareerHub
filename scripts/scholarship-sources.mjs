// Vidyasaarathi publishes the same open scholarship data in an embedded JSON
// array used by its anonymous "Browse available Schemes" page. Never execute
// vendor scripts or copy the larger payload into the public CareerHub snapshot.
export const scholarshipSource = 'vidyasaarathi-open'
const base = 'https://www.vidyasaarathi.co.in/Vidyasaarathi/'
const listingUrl = base + 'scholarship'
const maxMarkup = 5_500_000
const maxRows = 20
const day = 86_400_000
const ist = 330 * 60_000
const degreeLevels = new Map([
  ['4:Under Graduate', 'Undergraduate'],
  ['5:Post Graduate/PG Diploma', 'Postgraduate'],
  ['3:Diploma', 'Diploma'],
  ['6:Professional Certificate', 'Professional Certificate'],
])

function listingArray(html) {
  if (typeof html !== 'string' || html.length > maxMarkup) throw Error('Scholarship listing unavailable')
  // Anchor to the specific literal assigned to the public open-schemes widget,
  // not the separately fetched closed scheme data or similarly named values.
  const open = /\bvar\s+a\s*=\s*(\[\s*(?:\{|\]))/.exec(html)
  if (!open) throw Error('Vidyasaarathi open scholarship array unavailable')
  const start = open.index + open[0].indexOf('[')
  let square = 0
  let quoted = false
  let escaped = false
  for (let i = start; i < html.length; i++) {
    const ch = html[i]
    if (quoted) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') quoted = false
      continue
    }
    if (ch === '"') quoted = true
    else if (ch === '[') square++
    else if (ch === ']' && --square === 0) {
      const tail = html.slice(i + 1)
      if (
        !/^\s*;\s*var\s+lg\s*=/.test(tail) ||
        !/\bgetOpenSchemes\(\s*a\s*,\s*lg\s*,\s*['"]openSchemeData['"]\s*\)/.test(tail)
      )
        break
      const rows = JSON.parse(html.slice(start, i + 1))
      if (
        !Array.isArray(rows) ||
        rows.length > 1000 ||
        (rows.length &&
          !rows.some((row) => row && 'smSchemeId' in Object(row) && 'smScholarshipName' in Object(row)))
      )
        break
      return rows
    }
  }
  throw Error('Vidyasaarathi open scholarship array unavailable')
}

function dateStart(raw) {
  const m = typeof raw === 'string' && /^(\d{2})\/(\d{2})\/(20\d{2})$/.exec(raw)
  if (!m) return null
  const [, d, mon, y] = m
  const iso = `${y}-${mon}-${d}`
  const utc = Date.parse(iso + 'T00:00:00Z')
  if (!Number.isFinite(utc) || new Date(utc).toISOString().slice(0, 10) !== iso) return null
  return utc - ist
}

function scholarshipFor(row, now) {
  if (
    !row ||
    row.smSchemePublishedFlag !== 'Y' ||
    row.smSchemeClosed !== 'N' ||
    row.smSchemeAccess != null ||
    row.smParentSchemeReferenceId != null
  )
    return null
  const rawId = row.smSchemeId
  const entity = row.smEntityName
  const rawTitle = row.smScholarshipName
  if (
    typeof rawId !== 'string' ||
    !/^[1-9]\d{0,11}$/.test(rawId) ||
    typeof entity !== 'string' ||
    !/^[A-Za-z0-9][A-Za-z0-9 -]{0,94}[A-Za-z0-9]$/.test(entity) ||
    typeof rawTitle !== 'string' ||
    /[<>\p{C}]/u.test(rawTitle)
  )
    return null
  const title = rawTitle.trim().replace(/\s+/g, ' ')
  if (!title || title.length > 180 || /\brenew(?:al|ing)\b/i.test(title)) return null

  const open = dateStart(row.smSchemeStartDate)
  const close = dateStart(row.smSchemeEndDate)
  const deadline = close == null ? null : close + day - 1
  if (
    open == null ||
    deadline == null ||
    open > now ||
    close < open ||
    deadline <= now ||
    deadline > now + 366 * day
  )
    return null
  let level
  try {
    const details =
      typeof row.smCourseDetails === 'string' && row.smCourseDetails.length <= 150_000
        ? JSON.parse(row.smCourseDetails)?.LevelDetails
        : null
    if (details) level = degreeLevels.get(`${details.LevelId}:${details.LevelName}`)
  } catch {
    // Unknown degree type is not inferred from the title.
  }
  const csr =
    typeof row.smTermsAndConditions === 'string' &&
    /\bunder their CSR (?:expenditure|initiative)\b/i.test(row.smTermsAndConditions)
  const tags = [...(csr ? ['Private'] : []), ...(level ? [level] : []), 'Check eligibility']
  const schoolYear =
    typeof row.smFinancialYear === 'string' && /^20\d{2}-20\d{2}$/.test(row.smFinancialYear)
      ? '-' + row.smFinancialYear
      : ''
  const url = base + 'registration/' + rawId + '/' + entity.replaceAll(' ', '-')
  return {
    id: 'vidyasaarathi-' + rawId + schoolYear,
    kind: 'scholarships',
    source: scholarshipSource,
    org: entity.replace(/\s+/g, ' '),
    at: now,
    title,
    url,
    deadline,
    ...(level ? { level } : {}),
    tags,
    about:
      'Application deadline on the Vidyasaarathi listing (India time). Opens the portal registration page; check the scheme’s eligibility and application requirements on the official site.',
  }
}

export async function loadScholarships(read, now = Date.now()) {
  const rows = listingArray(await read(listingUrl, scholarshipSource))
    .map((row) => scholarshipFor(row, now))
    .filter(Boolean)
    .sort((a, b) => a.deadline - b.deadline || a.id.localeCompare(b.id))
  const seen = new Set()
  return rows
    .filter((row) => {
      if (seen.has(row.id)) return false
      seen.add(row.id)
      return true
    })
    .slice(0, maxRows)
}
