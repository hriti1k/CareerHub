import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  analyse,
  feedback,
  briefAnswers,
  safeURL,
  openFor,
  price,
  matches,
  emptyData,
  calendar,
  backupData,
  day,
  kinds,
} from '../src/core.mjs'
import { quizzes, plans, interviews } from '../src/study.js'
import { createApp, validBody, limiter, ask } from '../server/service.mjs'
import { feeFor, parseFeed } from '../scripts/refresh.mjs'

test('No login, local HTTP and self-hosted assets', async (t) => {
  const app = createApp()
  await new Promise((r) => app.listen(0, '127.0.0.1', r))
  t.after(() => app.close())
  const u = 'http://127.0.0.1:' + app.address().port
  for (const path of [
    '/',
    '/catalog.json',
    '/app.js',
    '/doc-reader.js',
    '/pdf.worker.min.mjs',
    '/app.css',
    '/orbit.webp',
    '/api/status',
  ]) {
    const res = await fetch(u + path)
    assert.equal(res.status, 200, path)
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff')
    assert.ok(res.headers.get('Content-Security-Policy').includes("frame-ancestors 'none'"))
    await res.arrayBuffer()
  }
  const info = await (await fetch(u + '/api/status')).json()
  assert.deepEqual(Object.keys(info).sort(), ['ai', 'backend', 'providers'])
  if (!info.ai) {
    const r = await fetch(u + '/api/assist', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: u, 'X-CareerHub': '1' },
      body: JSON.stringify({
        task: 'career',
        text: 'Suggest practice',
        language: 'English',
        consent: true,
      }),
    })
    assert.equal(r.status, 503)
  }
})
test('Catalogue has six distinct categories, official HTTPS destinations and unique IDs', () => {
  const { items } = JSON.parse(fs.readFileSync('data/catalog.json'))
  assert.equal(new Set(items.map((r) => r.id)).size, items.length)
  assert.deepEqual(new Set(items.map((r) => r.kind)), new Set(kinds))
  for (const r of items) {
    assert.ok(safeURL(r.url), r.id)
    assert.ok(r.title && r.org && Array.isArray(r.tags))
  }
})
test('Java query is distinct from JavaScript', () => {
  assert.ok(!matches('Learn JavaScript', 'java'))
  assert.ok(matches('Java (Basic) and C++', 'java c++'))
  assert.ok(matches('SQL analysis · India', 'India sql'))
})
test('Estimates require recognised JD terms and distinguish Java from JS', () => {
  assert.equal(analyse('JavaScript developer', 'Java').overlap, 0)
  assert.equal(analyse('Python', 'unrelated words').score, null)
  const r = analyse('Java, Python, Git', 'Git with Java, SQL and Python')
  assert.equal(r.overlap, 75)
  assert.deepEqual(r.missing, ['SQL'])
})
test('A short skill list is not sufficient evidence for a job description score', () => {
  const s =
    'test@example.org 9000000000\nEducation\nExperience\nSkills: Java SQL\n- Built 50 tests and implemented code. ' +
    'word '.repeat(150)
  const score = analyse(s, 'Java SQL')
  assert.equal(score.score, null)
  assert.match(score.jdIssue, /full job description/)
})
test('Certificate fees and jobs age out independently', () => {
  const r = { rule: 'cs50', fee: 'Free certificate', at: 10 }
  assert.equal(price(r, day), 'Free certificate')
  assert.equal(price(r, day * 3), 'Check fee')
  assert.equal(openFor({ source: 'board', kind: 'jobs', at: 10 }, day * 8), false)
  assert.equal(openFor({ deadline: 4 }, 5), false)
})
test('Fee checks only use explicit evidence', () => {
  assert.equal(feeFor('cs50', '<p>download your free certificate</p>'), 'Free certificate')
  assert.equal(feeFor('cs50', 'Free course with optional certificate'), undefined)
  assert.equal(
    feeFor('nptel', 'Learning is free. Pay only if you want the certificate.'),
    'Paid certificate',
  )
})
test('Feed mapping preserves company and role', () => {
  const [j] = parseFeed(
    'stripe',
    {
      jobs: [
        {
          id: 11,
          title: 'Engineering Intern',
          location: { name: 'Bengaluru' },
          absolute_url: 'https://stripe.com/jobs',
        },
      ],
    },
    1000,
  )
  assert.equal(j.kind, 'internships')
  assert.equal(j.org, 'Stripe')
})
test('Local progress backup validates round trips', () => {
  const d = emptyData()
  d.saved = ['java']
  d.profile = 'ignored'
  const v = backupData(d)
  assert.deepEqual(v.saved, d.saved)
  assert.equal(v.profile, undefined)
  assert.throws(() => backupData({}))
})
test('Calendar line breaks stay in event descriptions', () => {
  const c = calendar({
    id: '1',
    date: '2026-12-22',
    org: 'Example',
    role: 'Student',
    notes: 'One\nTwo',
    url: '',
  })
  assert.ok(c.includes('DTSTART;VALUE=DATE:20261222'))
  assert.ok(c.includes('One\\nTwo'))
})
test('Study exercises have explanations and valid answer keys', () => {
  assert.equal(quizzes.length, 30)
  for (const [topic, q, opts, index, why] of quizzes) assert.ok(topic && q && opts[index] && why)
  assert.ok(Object.keys(plans).length === 8)
  assert.equal(Object.keys(interviews).length, 4)
  assert.equal(briefAnswers('resume feedback', 'Hinglish').link, 'ats')
  assert.equal(feedback('', []).score, 0)
})
test('Server budget is bounded and resets', () => {
  const cap = limiter(2, 50)
  assert.ok(cap('a', 100))
  assert.ok(cap('a', 101))
  assert.ok(!cap('a', 102))
  assert.ok(cap('a', 150))
})
test('Cloud input requires explicit consent and bounded data', () => {
  const ok = { task: 'career', text: 'Java', language: 'English', consent: true }
  assert.ok(validBody(ok))
  assert.ok(!validBody({ ...ok, consent: false }))
  assert.ok(!validBody({ ...ok, text: 'x'.repeat(8001) }))
})
test('Simulated provider fallback uses the free OpenRouter route', async () => {
  const { GEMINI_API_KEY, OPENROUTER_API_KEY } = process.env
  try {
    process.env.GEMINI_API_KEY = 'test'
    process.env.OPENROUTER_API_KEY = 'test'
    let count = 0
    const out = await ask({ task: 'career', text: 'Java', language: 'English' }, async (u, { body }) => {
      count++
      if (u.includes('googleapis.com')) return { ok: false }
      assert.equal(JSON.parse(body).model, 'openrouter/free')
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'Mock response' } }] }) }
    })
    assert.equal(out.provider, 'OpenRouter')
    assert.equal(count, 2)
  } finally {
    if (GEMINI_API_KEY) process.env.GEMINI_API_KEY = GEMINI_API_KEY
    else delete process.env.GEMINI_API_KEY
    if (OPENROUTER_API_KEY) process.env.OPENROUTER_API_KEY = OPENROUTER_API_KEY
    else delete process.env.OPENROUTER_API_KEY
  }
})
