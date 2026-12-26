import assert from 'node:assert/strict'
import test from 'node:test'
import {
  certificateSources,
  infosysCoursePaths,
  parseHackerRankCertificates,
  parseIbmCredentials,
  parseInfosysCredential,
} from '../scripts/certificate-sources.mjs'
import { refreshCertificatesOnly } from '../scripts/refresh.mjs'

const hr =
  Array.from(
    { length: 3 },
    (_, i) =>
      `<a href="/skills-verification/java_${i}" class="verifiable-skill-card"><h3><span class="skill-title">Java &amp; SQL (Basic) ${i}</span></h3><span>Get Certified</span></a>`,
  ).join('') +
  '<a class="verifiable-skill-card" href="https://example.com/skills-verification/foo"><span class="skill-title">Wrong host</span></a>'
const makeBadge = (n, audience, link) => ({
  __typename: 'JobSeekerBadge',
  id: Buffer.from('post:' + n).toString('base64'),
  title: 'Badge ' + n,
  badgeFields: { audience, link, duration: '3 hours' },
})
const ibm =
  '<script id="__NEXT_DATA__" type="application/json">' +
  JSON.stringify({
    props: {
      pageProps: {
        pageData: {
          digitalCredentialsPage: {
            digitalCredentialsSection: {
              credentials: [
                {
                  adultLearnersCredentials: {
                    nodes: [
                      makeBadge(1, 'All Learners', 'https://ibm.biz/example'),
                      makeBadge(2, 'University students', 'https://example.com/unsafe'),
                      makeBadge(3, 'All learners', null),
                      makeBadge(4, 'Learners working with an NPO', null),
                    ],
                  },
                },
              ],
            },
          },
        },
      },
    },
  }) +
  '</script>'
const org =
  '<h1>Infosys  Springboard</h1><a href="/courses/html5">HTML5</a><a href="/courses/css3">CSS3</a><a href="https://example.com">Ignore</a>'
const course =
  '<h1><svg><text>FREE</text></svg>HTML5</h1><div><span>Certificate provider</span><span>Infosys Springboard</span></div>'
const fakeRead = async (url, key) => {
  if (key === 'hackerrank') return hr
  if (key === 'ibm-skillsbuild') return ibm
  if (url === certificateSources['infosys-swayam']) return org
  if (url.endsWith('/html5')) return course
  return '<h1>CSS3</h1><span>Assessment provider</span><span>Infosys Springboard</span>'
}

test('extracts only listed certificate cards, open-audience badges and Infosys certificate details', () => {
  const ranked = parseHackerRankCertificates(hr, 1)
  assert.equal(ranked.length, 3)
  assert.equal(ranked[0].title, 'Java & SQL (Basic) 0')
  assert.equal(ranked[0].fee, undefined)
  const badges = parseIbmCredentials(ibm, 1)
  assert.equal(badges.length, 3)
  assert.equal(badges[1].url, certificateSources['ibm-skillsbuild'])
  assert.deepEqual(infosysCoursePaths(org), ['/courses/html5', '/courses/css3'])
  assert.deepEqual(infosysCoursePaths(org.replace('Infosys  Springboard', 'Another provider')), [])
  assert.equal(parseInfosysCredential('/courses/html5', course, 1).title, 'HTML5')
  assert.equal(
    parseInfosysCredential(
      '/courses/html5',
      course.replace('Certificate provider', 'Assessment provider'),
      1,
    ),
    null,
  )
})
test('merges without duplicates, preserves feed state and falls back safely on failed sources', async () => {
  const now = Date.UTC(2026, 11, 26)
  const old = {
    updated: now - 100,
    issues: ['Other sources unchanged'],
    items: [
      { id: 'hr-java_0', kind: 'certificates', about: 'Curated notes' },
      { id: 'other-feed', kind: 'jobs', at: 5 },
    ],
  }
  const seeded = await refreshCertificatesOnly(old, fakeRead, now)
  assert.equal(seeded.items.filter((x) => x.id === 'hr-java_0').length, 1)
  assert.equal(seeded.items.find((x) => x.id === 'hr-java_0').about, 'Curated notes')
  assert.equal(seeded.items.find((x) => x.id === 'infosys-swayam-html5').firstSeen, now)
  assert.equal(seeded.items.find((x) => x.id === 'other-feed').at, 5)
  const fail = (url, key) =>
    key === 'hackerrank' || url.endsWith('/html5')
      ? Promise.reject(Error('fixture outage'))
      : fakeRead(url, key)
  const after = await refreshCertificatesOnly(seeded, fail, now + 86400000)
  assert.ok(after.issues.some((s) => s.includes('hackerrank')))
  assert.ok(after.items.some((x) => x.id === 'hr-java_1'))
  assert.equal(after.items.find((x) => x.id === 'infosys-swayam-html5').firstSeen, now)
})
