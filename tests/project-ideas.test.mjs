import test from 'node:test'
import assert from 'node:assert/strict'
import { projectIdeaCount, projectIdeasFor, searchProjectIdeas } from '../src/projectIdeas.mjs'
import { ideas, stacks, scopes } from '../src/study.js'

test('all stack and level combinations have distinct, complete projects', () => {
  const all = []
  for (const stack of Object.keys(stacks)) {
    for (const level of Object.keys(scopes)) {
      const group = projectIdeasFor(stack, level)
      assert.ok(group.length >= 43, `${stack} ${level}`)
      for (const row of group) {
        assert.equal(row.length, 4)
        assert.ok(row.every((part) => typeof part === 'string' && part.trim()))
        assert.ok(row[2].split('|').length >= 3)
        all.push(row)
      }
    }
  }
  assert.equal(new Set(all.map(([title]) => title)).size, 522)
  assert.equal(all.length, 522)
  assert.ok(ideas.every((idea) => all.includes(idea)))
  assert.equal(projectIdeasFor('Java', 'Beginner')[0][0], 'Campus book exchange')
})

test('search matches multiple words across titles and project details', () => {
  const base = projectIdeasFor('Java', 'Beginner')
  assert.equal(projectIdeaCount, 522)
  assert.equal(
    searchProjectIdeas(base, '  REPAIR cafe  ')[0][0],
    'Repair café: repair intake (Java CLI)',
  )
  assert.ok(searchProjectIdeas(base, 'JUnit empty').length >= 36)
  assert.equal(searchProjectIdeas(base, 'zzzz nonexistent').length, 0)
  assert.equal(searchProjectIdeas(base, '').length, base.length)
})
