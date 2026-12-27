import assert from 'node:assert/strict'
import test from 'node:test'
import { analyse, resumeReadiness } from '../src/core.mjs'

const base = [
  'Demo Student',
  'demo@example.com',
  'Education',
  'Bachelor of Technology in Computer Science',
  'Skills',
  'Java, Spring Boot, REST APIs, SQL, Git, JUnit',
  'Projects',
]
const evidence = [
  '- Built a Java inventory tracker using Spring Boot and SQL.',
  '- Tested the return workflow with unit tests and rejected invalid records.',
  '- Documented how project teammates can run the service from source.',
]
const full = [...base, ...evidence].join('\n')

test('readiness scores resume text alone and job match still needs a full job description', () => {
  const readiness = resumeReadiness(full)
  assert.equal(readiness.error, '')
  assert.ok(readiness.score > 80 && readiness.score <= 100)
  assert.equal(
    readiness.categories.reduce((n, [, , max]) => n + max, 0),
    100,
  )
  assert.equal(analyse(full, '').score, null)
  assert.equal(analyse(full, 'Java Full Stack Developer').score, null)
  assert.notEqual(
    analyse(
      full,
      'Build Java services using Spring Boot and SQL and maintain REST APIs with automated tests and code reviews.',
    ).score,
    null,
  )
})

test('repeated action lines and keyword lists do not inflate readiness', () => {
  const repeated = [...base, evidence[0], evidence[0], evidence[0]].join('\n')
  const skillDump = [
    ...base,
    'Java Spring Boot SQL Git Java Spring Boot SQL Git',
    'React Java Python JavaScript Java Spring Boot SQL Git',
  ].join('\n')
  assert.ok(resumeReadiness(repeated).score < resumeReadiness(full).score)
  assert.equal(resumeReadiness(repeated).categories[1][1], 15)
  assert.equal(resumeReadiness(skillDump).categories[1][1], 0)
  assert.equal(
    resumeReadiness(full).tips.some((tip) => tip.includes('invent')),
    false,
  )
})
test('missing or corrupted data is not shown as a score of zero', () => {
  for (const text of ['', 'a short extract', full + '\n\ufffd\ufffd\ufffd\ufffd'])
    assert.equal(resumeReadiness(text).score, null)
})
