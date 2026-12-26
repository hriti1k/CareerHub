// Public provider directories only. Never request account data or infer a fee.
export const certificateSources = {
  hackerrank: 'https://www.hackerrank.com/skills-verification',
  'ibm-skillsbuild': 'https://skillsbuild.org/digital-credentials',
  'infosys-swayam': 'https://swayamplus.education.gov.in/partners/infosys-springboard',
}
const entities = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
function plain(html) {
  return String(html ?? '')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[\da-f]{1,6}|#\d{1,7}|amp|quot|apos|lt|gt|nbsp);/gi, (entity, token) => {
      if (token[0] !== '#') return entities[token.toLowerCase()] ?? entity
      const n = token[1]?.toLowerCase() === 'x' ? parseInt(token.slice(2), 16) : Number(token.slice(1))
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' '
    })
    .replace(/\s+/g, ' ')
    .trim()
}
function attr(tag, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`\\s${escaped}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)?.[1] ?? ''
}
const distinct = (rows) => [...new Map(rows.map((r) => [r.id, r])).values()]
const levels = (title) =>
  /\badvanced\b/i.test(title)
    ? 'Advanced'
    : /\bintermediate\b/i.test(title)
      ? 'Intermediate'
      : /\b(?:basic|fundamentals|foundation|foundations|introduction|introductory)\b/i.test(title)
        ? 'Beginner'
        : undefined
const entry = (fields) => ({ kind: 'certificates', portal: false, ...fields })
function tags(title, provider) {
  const rows = [provider]
  for (const [regex, label] of [
    [/\bjava\b/i, 'Java'],
    [/javascript|react|angular|node\.js|node\s*\(/i, 'JavaScript'],
    [/python/i, 'Python'],
    [/\bsql\b|database|mongodb/i, 'SQL'],
    [/\bai\b|machine learning|artificial intelligence/i, 'AI'],
    [/analytics|data science|\bdata\b/i, 'Data science'],
    [/web|html|css|front.end/i, 'Web development'],
    [/problem solving|algorithm/i, 'DSA'],
    [/security|cyber/i, 'Cybersecurity'],
  ])
    if (regex.test(title)) rows.push(label)
  return rows
}
export function parseHackerRankCertificates(html, now) {
  const rows = []
  for (const m of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    const open = m[0].slice(0, m[0].indexOf('>') + 1)
    if (!attr(open, 'class').split(/\s+/).includes('verifiable-skill-card')) continue
    const path = attr(open, 'href')
    const slug = /^\/skills-verification\/([a-z0-9_]{3,80})$/.exec(path)?.[1]
    const title = plain(
      m[1].match(/<span\b[^>]*class=["'][^"']*\bskill-title\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1],
    )
    if (!slug || !title || title.length > 100) continue
    rows.push(
      entry({
        id: 'hr-' + slug,
        source: 'hackerrank',
        org: 'HackerRank',
        title,
        url: 'https://www.hackerrank.com' + path,
        evidence: certificateSources.hackerrank,
        about:
          'A listed HackerRank skill assessment. Check the issuer’s current requirements, attempt rules and any fee before starting.',
        level: levels(title),
        exam: 'Test',
        tags: tags(title, 'Assessment'),
        at: now,
      }),
    )
  }
  return distinct(rows)
}
function ibmLink(link) {
  try {
    const u = new URL(link)
    if (
      u.protocol === 'https:' &&
      ['ibm.biz', 'skills.yourlearning.ibm.com', 'skillsbuild.org', 'www.skillsbuild.org'].includes(
        u.hostname,
      ) &&
      !u.port &&
      !u.username &&
      !u.password
    )
      return u.href
  } catch {}
  return certificateSources['ibm-skillsbuild']
}
export function parseIbmCredentials(html, now) {
  const data = html.match(/<script\b[^>]*\bid=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i)?.[1]
  if (!data) return []
  const groups =
    JSON.parse(data)?.props?.pageProps?.pageData?.digitalCredentialsPage?.digitalCredentialsSection
      ?.credentials
  if (!Array.isArray(groups)) return []
  const rows = []
  for (const group of groups) {
    for (const [key, value] of Object.entries(group ?? {})) {
      if (!key.endsWith('Credentials') || !Array.isArray(value?.nodes)) continue
      for (const badge of value.nodes) {
        const fields = badge?.badgeFields
        if (
          badge?.__typename !== 'JobSeekerBadge' ||
          !fields ||
          typeof badge.id !== 'string' ||
          !/^[A-Za-z0-9+/=]{6,90}$/.test(badge.id)
        )
          continue
        const stable = /^post:(\d+)$/.exec(Buffer.from(badge.id, 'base64').toString('utf8'))?.[1]
        const title = plain(badge.title),
          audience = plain(fields.audience)
        if (
          !stable ||
          !title ||
          title.length > 110 ||
          !/^(?:all learners|(?:college|university) students)$/i.test(audience)
        )
          continue
        const duration = plain(fields.duration)
        rows.push(
          entry({
            id: 'ibm-skillsbuild-' + stable,
            source: 'ibm-skillsbuild',
            org: 'IBM SkillsBuild',
            title,
            url: ibmLink(fields.link),
            evidence: certificateSources['ibm-skillsbuild'],
            about: `IBM digital credential listed for ${audience.toLowerCase()}.${duration && duration.length < 40 ? ' Listed duration: ' + duration + '.' : ''} Check the official badge requirements before starting.`,
            level: levels(title),
            exam: 'Digital badge',
            tags: tags(title, 'Digital credential'),
            at: now,
          }),
        )
      }
    }
  }
  return distinct(rows)
}
const swayamOrigin = 'https://swayamplus.education.gov.in'
export function infosysCoursePaths(html) {
  const matches = new Set()
  if (!/Infosys\s+Springboard/i.test(plain(html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0]))) return []
  for (const match of html.matchAll(/<a\b[^>]*\bhref=["'](\/courses\/[a-z0-9-]{1,100})["'][^>]*>/gi))
    matches.add(match[1])
  return [...matches].slice(0, 40)
}
function field(html, label) {
  const safe = label.replace(/[^a-z ]/gi, '')
  return plain(
    html.match(
      new RegExp(`<span\\b[^>]*>\\s*${safe}\\s*<\\/span>\\s*<span\\b[^>]*>([\\s\\S]*?)<\\/span>`, 'i'),
    )?.[1],
  )
}
export function parseInfosysCredential(path, html, now) {
  const slug = /^\/courses\/([a-z0-9-]{1,100})$/.exec(path)?.[1]
  const title = plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1])
  if (
    !slug ||
    !title ||
    title.length > 110 ||
    !/^Infosys\s+Springboard$/i.test(field(html, 'Certificate provider'))
  )
    return null
  return entry({
    id: 'infosys-swayam-' + slug,
    source: 'infosys-swayam',
    org: 'Infosys Springboard',
    title,
    url: swayamOrigin + path,
    evidence: swayamOrigin + path,
    level: levels(title),
    about:
      'This public SWAYAM Plus course names Infosys Springboard as the certificate provider. Confirm enrolment, assessment and certificate terms on the course page.',
    exam: 'Coursework',
    tags: tags(title, 'SWAYAM Plus'),
    at: now,
  })
}
export async function loadCertificateSource(key, read, now) {
  const index = await read(certificateSources[key], key)
  if (key === 'hackerrank' || key === 'ibm-skillsbuild') {
    const rows =
      key === 'hackerrank' ? parseHackerRankCertificates(index, now) : parseIbmCredentials(index, now)
    if (rows.length < 3) throw Error('Certificate catalogue unavailable')
    return { rows, partial: false, failedIds: [] }
  }
  if (key !== 'infosys-swayam') throw Error('Unknown source')
  const paths = infosysCoursePaths(index)
  if (!paths.length) throw Error('Public Springboard partner catalogue unavailable')
  const rows = [],
    failedIds = []
  for (let i = 0; i < paths.length; i += 4) {
    await Promise.all(
      paths.slice(i, i + 4).map(async (path) => {
        try {
          const detail = await read(swayamOrigin + path, key)
          const row = parseInfosysCredential(path, detail, now)
          if (row) rows.push(row)
        } catch {
          failedIds.push('infosys-swayam-' + path.split('/').at(-1))
        }
      }),
    )
  }
  return {
    rows: distinct(rows).sort((a, b) => a.title.localeCompare(b.title)),
    partial: failedIds.length > 0,
    failedIds,
  }
}
