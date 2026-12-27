// Maintainer task only. Provider addresses never come from visitors.
import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import {courseRoots, verifiedCourse, markArrivals} from './discover.mjs'
import { hackathonSource, loadHackathons } from './hackathon-sources.mjs'
import { scholarshipSource, loadScholarships } from './scholarship-sources.mjs'
import { nptelCourseSource, loadNptelCourses } from './nptel-courses.mjs'
import resources from '../data/resources.mjs'
import { certificateSources, loadCertificateSource } from './certificate-sources.mjs'
export const day = 86400000
const boards = {
  razorpay: ['Razorpay', 'razorpaysoftwareprivatelimited'],
  stripe: ['Stripe', 'stripe'],
  databricks: ['Databricks', 'databricks'],
  gitlab: ['GitLab', 'gitlab'],
  jobs: ['Canonical', 'canonical'],
}
const urls = Object.fromEntries(
  Object.entries(boards).map(([k, [, id]]) => [
    k,
    'https://boards-api.greenhouse.io/v1/boards/' + id + '/jobs',
  ]),
)
Object.assign(urls, {
  cf: 'https://codeforces.com/api/contest.list?gym=false',
  learn: 'https://learn.microsoft.com/api/catalog/?locale=en-us&type=learningPaths',
})
const verifiedDomain = (url, hosts) => {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && !u.username && !u.password && hosts.includes(u.hostname)
  } catch {
    return false
  }
}
export async function fetchText(url, key, hops=0) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(35000),
    redirect: 'manual',
    headers: { 'User-Agent': 'CareerHub/1.0 (educational catalogue refresh)' },
  })
  if ([301,302,303,307,308].includes(r.status) && hops<3 && r.headers.has('location')) {
    const next = new URL(r.headers.get('location'),url)
    if(next.origin===new URL(url).origin && !next.username && !next.password)
      return fetchText(next.href,key,hops+1)
  }
  if (!r.ok) throw Error('Status ' + r.status)
  const chunks = []
  let bytes = 0
  for await (const chunk of r.body) {
    bytes += chunk.length
    if (bytes > (key === 'learn' ? 20000000 : 5500000)) throw Error('Size limit')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString()
}
export function feeFor(rule, html) {
  const plain = html
    .replace(/<script\b[^>]*>[^]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
  if (
    /no longer (?:offer|provide|free|available)|cannot (?:get|earn|download|receive) (?:a |your )?free|not eligible for (?:a )?free|discontinued free|free certificates? (?:is|are) (?:no longer|not)/i.test(
      plain,
    )
  )
    return
  if (rule === 'hp' && /get a free certificate of completion/i.test(plain)) return 'Free certificate'
  if (
    rule === 'cs50' &&
    /we offer verified certificates for a fee and a free certificate|download your free certificate|(?:earn|receive|get|obtain|download|eligible for) (?:a |your )?free CS50 certificate/i.test(
      plain,
    )
  )
    return 'Free certificate'
  if (
    rule === 'nptel' &&
    /learning is free/i.test(plain) &&
    /pay only if you want the certificate|proctored exam.{0,50}costs/i.test(plain)
  )
    return 'Paid certificate'
  if (rule === 'java' && /free.{0,45}course|course.{0,30}free/i.test(plain)) return 'Free learning'
}
function rowForJob(j, k, now) {
  const title = j.title?.trim(),
    place = j.location?.name || 'See employer'
  if (
    !title ||
    !verifiedDomain(j.absolute_url, [
      'job-boards.greenhouse.io',
      'boards.greenhouse.io',
      'stripe.com',
      'www.stripe.com',
      'databricks.com',
      'www.databricks.com',
      'canonical.com',
      'www.databricks.com',
    ])
  )
    return
  const intern = /\binterns?\b|internship|co-op|apprentice/i.test(title)
  const region =
    /india|bengaluru|bangalore|gurugram|delhi|noida|hyderabad|pune|mumbai|chennai|apac|worldwide|global/i.test(
      place,
    ) || k === 'razorpay'
  const fresher = /graduate|entry.level|engineer i\b|junior|early career|new grad|university/i.test(
    title,
  )
  if (!region && !intern && !fresher) return
  const mode = /remote|home based|work from home/i.test(place)
    ? 'Remote'
    : /hybrid/i.test(place)
      ? 'Hybrid'
      : undefined
  return {
    kind: intern ? 'internships' : 'jobs',
    org: boards[k][0],
    id: k + '-' + j.id,
    source: k,
    at: now,
    title,
    url: j.absolute_url,
    place,
    mode,
    priority:
      (region ? 4 : 0) +
      (fresher ? 2 : 0) +
      (/engineering|developer|software|data |technical/i.test(title) ? 1 : 0),
    tags: [
      ...(fresher ? ['Early career'] : []),
      ...(k === 'razorpay' || /india|bangalore|bengaluru/i.test(place) ? ['India'] : []),
    ],
    about:
      'Listed on the employer’s hiring board. Confirm work authorisation, qualifications, compensation and closing date on the original posting.',
  }
}
export function parseFeed(k, v, at) {
  if (boards[k])
    return v.jobs
      .map((j) => rowForJob(j, k, at))
      .filter(Boolean)
      .sort((a, b) => (b.kind === 'internships') - (a.kind === 'internships') || b.priority - a.priority)
      .filter((r,i)=>r.kind==='internships'||i<55)
  if (k === 'cf')
    return v.result
      .filter((j) => j.phase === 'BEFORE' && Number.isInteger(j.id))
      .slice(0, 20)
      .map((j) => ({
        kind: 'hackathons',
        org: 'Codeforces',
        id: 'cf-' + j.id,
        source: k,
        at,
        title: j.name,
        deadline: j.startTimeSeconds * 1000,
        mode: 'Online',
        tags: ['Coding contest', 'DSA'],
        url: 'https://codeforces.com/contest/' + j.id,
        about:
          'Coding contest • ' +
          Math.round(j.durationSeconds / 60) +
          ' minutes. Check registration and division eligibility. The time shown is the contest start.',
      }))
  if (k === 'learn')
    return v.learningPaths
      .filter(
        (j) =>
          verifiedDomain(j.url, ['learn.microsoft.com']) &&
          /python|javascript|java\b|azure|generative ai|machine learning|github|sql|data science|c#|security|power bi/i.test(
            j.title,
          ),
      )
      .sort((a,b)=>(Date.parse(b.last_modified)||0)-(Date.parse(a.last_modified)||0) || (b.popularity||0)-(a.popularity||0))
      .slice(0, 100)
      .map((j) => ({
        kind: 'courses',
        id: 'ms-' + j.uid,
        org: 'Microsoft Learn',
        source: k,
        title: j.title,
        at,
        level: j.levels?.[0]?.[0].toUpperCase() + j.levels?.[0]?.slice(1),
        tags: (j.products || []).slice(0, 3),
        url: j.url.split('?')[0],
        minutes: j.duration_in_minutes,
        fee: 'Free learning',
        about:
          'Self-paced learning path. Some labs may need an Azure subscription. Certification exams are separate.',
      }))
  throw Error('Unknown provider')
}
async function fetchCertificateRows(key, read, previous, now) {
  const recent = previous.filter((row) =>
    row.source === key && row.kind === 'certificates' && Number.isFinite(row.at) && now - row.at < 7 * day
  )
  try {
    const { rows, partial, failedIds } = await loadCertificateSource(key, read, now)
    return {
      rows: [...rows, ...recent.filter((row) => failedIds.includes(row.id))],
      issue: partial ? key + ' certificate details partially unavailable' : null,
    }
  } catch {
    return { rows: recent, issue: key + ' certificate catalogue unavailable' }
  }
}
function mergeCertificateRows(items, rows) {
  for (const row of rows) {
    const index = items.findIndex((item) => item.id === row.id)
    if (index < 0) items.push(row)
    else {
      const curated = items[index]
      items[index] = {
        ...curated,
        ...row,
        title: curated.title || row.title,
        about: curated.about || row.about,
        tags: [...new Set([...(curated.tags || []), ...row.tags])],
      }
    }
  }
}

// Seed or recheck the three new sources without redating other feeds.
export async function refreshCertificatesOnly(previous, read = fetchText, now = Date.now()) {
  const keys = Object.keys(certificateSources)
  const items = previous.items.filter((r) => !keys.includes(r.source)).map((r) => ({ ...r }))
  const issues = (previous.issues || []).filter((msg) => !keys.some((key) => msg.startsWith(key + ' certificate')))
  for (const result of await Promise.all(keys.map((key) => fetchCertificateRows(key, read, previous.items, now)))) {
    mergeCertificateRows(items, result.rows)
    if (result.issue) issues.push(result.issue)
  }
  markArrivals(items, previous.items, now)
  items.sort((a, b) => (b.firstSeen || 0) - (a.firstSeen || 0))
  return { ...previous, updated: now, issues: issues.sort(), items }
}

export async function refresh(read = fetchText, now = Date.now()) {
  const path = 'data/catalog.json'
  const old = await fs
    .readFile(path, 'utf8')
    .then(JSON.parse)
    .catch(() => ({ items: [] }))
  const issues = [],
    items = resources.map((r) => ({ ...r }))
  for (const r of items) {
    const prior = old.items.find((b) => b.id === r.id && b.url === r.url)
    if (prior?.link) r.link = prior.link
  }
  const probes = new Map()
  for (const r of items)
    if (r.rule && r.rule !== 'tutorial') {
      const url = r.evidence || r.url
      if (!probes.has(url)) probes.set(url, [])
      probes.get(url).push(r)
    } else if (r.rule === 'tutorial') r.fee = 'Free learning'
  const jobs = Object.entries(urls).map(([key, url]) => async () => {
    try {
      const rows = parseFeed(key, JSON.parse(await read(url, key)), now)
      items.push(...rows)
    } catch (e) {
      issues.push(key + ' unavailable')
      items.push(...old.items.filter((r) => r.source === key && now - r.at < 7 * day))
    }
  })
  for (const key of Object.keys(certificateSources))
    jobs.push(async () => {
      const result = await fetchCertificateRows(key, read, old.items, now)
      mergeCertificateRows(items, result.rows)
      if (result.issue) issues.push(result.issue)
    })
  const scheduledSources = [
    [hackathonSource, async () => ({ rows: await loadHackathons(read, now) })],
    [scholarshipSource, async () => {
      try { return { rows: await loadScholarships(read, now) } }
      catch { return { rows: await loadScholarships(read, now) } }
    }],
    [nptelCourseSource, () => loadNptelCourses(read, feeFor, now)],
  ]
  for (const [key, load] of scheduledSources)
    jobs.push(async () => {
      try {
        const { rows, issue } = await load()
        if (issue) issues.push(issue)
        items.push(...rows)
      } catch {
        issues.push(key + ' unavailable')
        items.push(...old.items.filter(r => r.source === key && now - r.at < 2 * day && (!r.deadline || r.deadline > now)))
      }
    })
  jobs.push(async () => {
    let index=''
    try { index=await read('https://cs50.harvard.edu/','harvard-index') }
    catch { issues.push('CS50 directory unavailable') }
    const slugs=new Set(courseRoots(index))
    for(const row of old.items.filter(r=>r.source==='harvard')){
      const slug=row.url.split('/')[3]
      if(/^[a-z][a-z0-9-]{0,30}$/.test(slug)) slugs.add(slug)
    }
    for(const slug of slugs) jobs.push(async()=>{
      const url='https://cs50.harvard.edu/'+slug+'/'
      try {
        const html=await read(url+'faqs/','harvard-'+slug)
        const found=verifiedCourse(slug,html,now,feeFor)
        if(!found.length) issues.push('CS50 '+slug+' needs fee review')
        items.push(...found)
      } catch {
        issues.push('CS50 '+slug+' unavailable')
        items.push(...old.items.filter(r=>r.source==='harvard'&&r.url===url&&now-r.at<2*day))
      }
    })
  })
  for (const [url, group] of probes)
    jobs.push(async () => {
      try {
        const html = await read(url, group[0].id)
        for (const r of group) {
          r.at = now
          r.fee = feeFor(r.rule, html)
          if (!r.fee) issues.push(r.id + ' needs fee review')
        }
      } catch {
        issues.push(group[0].id + ' unavailable')
      }
    })
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (jobs.length) await jobs.shift()()
    }),
  )
  markArrivals(items,old.items,now)
  const byId = new Set()
  const catalog = {
    updated: now,
    issues: issues.sort(),
    items: items
      .filter((r) => !byId.has(r.id) && byId.add(r.id) && (!r.deadline || r.deadline > now))
      .sort(
        (a, b) =>
          ((b.firstSeen || 0) - (a.firstSeen || 0)) || (b.priority || 0) - (a.priority || 0) || String(a.source || '').localeCompare(b.source || ''),
      ),
  }
  await fs.writeFile(path + '.tmp', JSON.stringify(catalog, null, 2) + '\n')
  await fs.rename(path + '.tmp', path)
  await fs.copyFile(path,'dist/catalog.json.tmp')
  await fs.rename('dist/catalog.json.tmp','dist/catalog.json')
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const url = new URL(process.env.SUPABASE_URL)
    if (
      url.protocol !== 'https:' ||
      !url.hostname.endsWith('.supabase.co') ||
      url.port ||
      url.username ||
      url.password
    )
      throw Error('Invalid Supabase host')
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    const response = await fetch(url.origin + '/rest/v1/career_catalog', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        ...(key.startsWith('sb_secret_') ? {} : { Authorization: 'Bearer ' + key }),
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({ id: 1, payload: catalog }),
    })
    if (!response.ok) throw Error('Catalogue sync failed: ' + response.status)
  }
  console.log('Resources:', catalog.items.length, '\nReview:', catalog.issues)
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await refresh()
