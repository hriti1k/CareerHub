import test from 'node:test'
import assert from 'node:assert/strict'
import { parseNptelCourses } from '../scripts/nptel-courses.mjs'
import { markArrivals } from '../scripts/discover.mjs'
import { price } from '../src/core.mjs'

const card = (url) => `<li><div class="panel ccard"><h3><a class="course-target" href="/courses/106105191">Java &amp; SQL</a></h3><a href="${url}">Enrol on SWAYAM</a></div></li>`
const url = 'https://onlinecourses.nptel.ac.in/e-learning/preview/noc27_cs49'
test('NPTEL separates the free course from paid exam, and leaves unknown fees unknown', () => {
  const input = card(url) + card(url) + card('https://fake.example/e-learning/preview/noc27_cs49')
  const rows = parseNptelCourses(input, 'Paid certificate', 1000)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].title, 'Java & SQL')
  assert.deepEqual(rows.map(r => r.url), [url, url])
  assert.deepEqual(rows.map(r => price(r, 1000)), ['Free learning', 'Paid certificate'])
  assert.deepEqual(rows.map(r => price(r, 1000 + 49 * 3600000)), ['Check fee', 'Check fee'])
  assert.deepEqual(parseNptelCourses(input, '', 1000).map(r => price(r, 1000)), ['Check fee', 'Check fee'])
  assert.throws(() => parseNptelCourses('Suspicious page', 'Paid certificate', 1000))
})
test('dated opportunities track new appearances without marking static directories as new', () => {
  const rows = ['jobs', 'scholarships', 'hackathons'].map(kind => ({ kind, id: kind }))
  const directory = { id: 'nsp', kind: 'scholarships', portal: true }
  const tracked = markArrivals([...rows, directory], [{ id: 'unrelated' }], 1000)
  assert.deepEqual(tracked.map(r => r.firstSeen), [1000, 1000, 1000, undefined])
  const next = markArrivals(rows.map(r => ({ kind: r.kind, id: r.id })), tracked, 2000)
  assert.deepEqual(next.map(r => r.firstSeen), [1000, 1000, 1000])
})
