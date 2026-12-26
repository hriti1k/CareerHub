import test from 'node:test'
import assert from 'node:assert/strict'
import {
  projectIdeaCount,
  projectScenarioLabels,
  projectTechnologies,
  skillTracksForStack,
  projectIdeasFor,
  projectTrackLabels,
  searchProjectIdeas,
} from '../src/projectIdeas.mjs'
import { ideas, stacks, scopes } from '../src/study.js'

test('all stack and level combinations have distinct, complete projects', () => {
  const all = []
  for (const stack of Object.keys(projectTechnologies)) {
    for (const level of Object.keys(scopes)) {
      const group = projectIdeasFor(stack, level)
      assert.ok(group.length >= 2005, `${stack} ${level}`)
      for (const row of group) {
        assert.equal(row.length, 4)
        assert.ok(row.every((part) => typeof part === 'string' && part.trim()))
        assert.ok(row[2].split('|').length >= 3)
        all.push(row)
      }
    }
  }
  assert.equal(new Set(all.map(([title]) => title)).size, 135807)
  assert.equal(all.length, 135807)
  assert.ok(ideas.every((idea) => all.includes(idea)))
  assert.equal(projectIdeasFor('Java', 'Beginner')[0][0], 'Campus book exchange')
})

test('search matches multiple words across titles and project details', () => {
  const base = projectIdeasFor('Java', 'Beginner')
  assert.equal(projectIdeaCount, 135807)
  assert.equal(
    searchProjectIdeas(base, '  REPAIR cafe  ')[0][0],
    'Repair café: repair intake (Java CLI)',
  )
  assert.ok(searchProjectIdeas(base, 'JUnit empty').length >= 36)
  assert.equal(searchProjectIdeas(base, 'zzzz nonexistent').length, 0)
  assert.equal(searchProjectIdeas(base, '').length, base.length)
})

test('new applied briefs have distinct outcomes by level and match their stack', () => {
  const examples = [
    ['Beginner', 'Slot finder', '14:00'],
    ['Intermediate', 'Waitlist allocator', 'one active offer'],
    ['Advanced', 'Booking policy simulator', 'displaced'],
  ]
  for (const [level, title, check] of examples) {
    const selected = [
      ['Java', level === 'Intermediate' ? 'Spring Boot' : 'Java'],
      ['JavaScript', level === 'Advanced' ? 'dashboard' : 'React'],
      ['Python', level === 'Intermediate' ? 'FastAPI' : 'Python'],
      [
        'Data science',
        level === 'Beginner' ? 'pandas' : level === 'Intermediate' ? 'Streamlit' : 'baseline',
      ],
    ]
    for (const [stack, technology] of selected) {
      const [brief] = searchProjectIdeas(projectIdeasFor(stack, level), `Study-room ${title}`)
      assert.ok(brief, `${stack}: ${title}`)
      assert.ok(brief.slice(0, 3).join(' ').includes(technology), `${stack}: expected ${technology}`)
      assert.ok(brief[3].includes(check))
    }
  }
})

test('each skill track has a focused deliverable and concrete demo for each scenario', () => {
  assert.equal(projectTrackLabels.length, 25)
  assert.equal(projectIdeasFor('Java', 'Beginner', 'Original briefs').length >= 84, true)
  for (const stack of Object.keys(stacks)) {
    for (const level of Object.keys(scopes)) {
      for (const track of projectTrackLabels) {
        const results = projectIdeasFor(stack, level, track)
        assert.equal(results.length, 167)
        assert.ok(results.every((row) => row[1].startsWith(track + ' lab.')))
      }
    }
  }
  const states = ['Beginner', 'Intermediate', 'Advanced'].map(
    (level) => searchProjectIdeas(projectIdeasFor('Java', level, 'Data import'), 'study room')[0],
  )
  assert.match(states[0][3], /malformed row/)
  assert.match(states[1][3], /exactly one changed record/)
  assert.match(states[2][3], /uninterrupted run/)
  assert.deepEqual(projectIdeasFor('Java', 'Beginner', 'unknown'), [])
})

test('scenario and skill filters combine without counting duplicates', () => {
  assert.equal(new Set(projectScenarioLabels).size, 167)
  const scoped = projectIdeasFor('Java', 'Beginner', 'API design', 'Campus dining')
  assert.equal(scoped.length, 1)
  assert.match(scoped[0][0], /Campus dining: Read-only API contract/)
  assert.match(scoped[0][1], /sample ingredients/)
  assert.match(scoped[0][3], /missing ID/)
  assert.equal(projectIdeasFor('Python', 'Advanced', '', 'Language class placement').length, 25)
  assert.deepEqual(projectIdeasFor('Java', 'Beginner', 'API design', 'unknown'), [])
})

test('new languages have three starter briefs, real tooling and appropriate skill tracks', () => {
  assert.equal(Object.keys(projectTechnologies).length, 12)
  const tool = {
    C: 'C17',
    'C++': 'C++20',
    'C#': '.NET',
    TypeScript: 'TypeScript',
    Go: 'Go',
    Kotlin: 'Kotlin',
    Rust: 'Rust',
    SQL: 'SQLite',
  }
  for (const [language, technology] of Object.entries(tool)) {
    for (const level of Object.keys(scopes)) {
      assert.equal(projectIdeasFor(language, level, 'Original briefs').length, 1)
      assert.equal(projectIdeasFor(language, level, 'Data modeling').length, 167)
    }
    const [lab] = projectIdeasFor(language, 'Beginner', 'Data modeling', 'Campus dining')
    assert.ok(lab[2].includes(technology), language)
  }
  assert.ok(skillTracksForStack('Go').includes('API design'))
  assert.ok(!skillTracksForStack('SQL').includes('API design'))
  assert.deepEqual(projectIdeasFor('SQL', 'Intermediate', 'API design'), [])
})
