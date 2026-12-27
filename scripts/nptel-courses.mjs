export const nptelCourseSource = 'nptel-semester'
const index = 'https://nptel.ac.in/courses'
const feeEvidence = 'https://nptel.ac.in/'
const decode = (text) => text
  .replace(/<[^>]*>/g, ' ')
  .replace(/&(amp|quot|apos|nbsp|#39);/g, (_, entity) =>
    ({ amp: '&', quot: '"', apos: "'", nbsp: ' ', '#39': "'" })[entity])
  .replace(/\s+/g, ' ').trim()

export function parseNptelCourses(html, fee, now) {
  if (typeof html !== 'string' || !html.includes('class="panel ccard"'))
    throw Error('NPTEL public course cards unavailable')
  const seen = new Set()
  const rows = []
  for (const [card] of html.matchAll(/<li>\s*<div class="panel ccard">[\s\S]*?<\/li>/gi)) {
    const link = card.match(/href="(https:\/\/onlinecourses\.nptel\.ac\.in\/e-learning\/preview\/(noc\d{2}_[a-z]{2}\d{1,4}))"/i)
    const title = decode(card.match(/<h3>\s*<a\b[^>]*\bclass="course-target"[^>]*>([^<]{1,240})<\/a>/i)?.[1] || '')
    if (!link || !title || seen.has(link[2])) continue
    seen.add(link[2])
    const base = {
      org: 'NPTEL / SWAYAM',
      source: nptelCourseSource,
      at: now,
      title,
      url: link[1],
      tags: ['NPTEL', 'India', 'Online'],
      mode: 'Online',
      rule: 'nptel-semester',
      evidence: feeEvidence,
    }
    rows.push({
      ...base,
      id: 'nptel-learn-' + link[2],
      kind: 'courses',
      fee: fee === 'Paid certificate' ? 'Free learning' : undefined,
      about: 'Course linked from the current NPTEL catalogue. Check the official page for enrolment windows and assessment rules.',
    })
    rows.push({
      ...base,
      id: 'nptel-cert-' + link[2],
      kind: 'certificates',
      fee: fee === 'Paid certificate' ? fee : undefined,
      exam: 'Test',
      about: 'Check the official page for exam registration dates, current fee and passing requirements. Course access and certification are separate.',
    })
    if (seen.size >= 40) break
  }
  if (!seen.size && /enrolments? for.{0,55} are live/i.test(html))
    throw Error('Could not read listed NPTEL course links')
  return rows
}

export async function loadNptelCourses(read, feeFor, now) {
  const [html, fees] = await Promise.all([
    read(index, nptelCourseSource),
    read(feeEvidence, nptelCourseSource).catch(() => ''),
  ])
  const fee = feeFor('nptel', fees)
  return { rows: parseNptelCourses(html, fee, now), issue: fee ? null : 'NPTEL course certificate fees need review' }
}
