import test from 'node:test'
import assert from 'node:assert/strict'
import { projectIdeasFor } from '../src/projectIdeas.mjs'
import { ideas, stacks, scopes } from '../src/study.js'

test('all stack and level combinations have distinct, complete projects', () => {
  const all = []
  for (const stack of Object.keys(stacks)) {
    for (const level of Object.keys(scopes)) {
      const group = projectIdeasFor(stack, level)
      assert.ok(group.length >= 7, `${stack} ${level}`)
      for (const row of group) {
        assert.equal(row.length, 4)
        assert.ok(row.every((part) => typeof part === 'string' && part.trim()))
        assert.ok(row[2].split('|').length >= 3)
        all.push(row)
      }
    }
  }
  assert.equal(new Set(all.map(([title]) => title)).size, 90)
  assert.equal(all.length, 90)
  assert.ok(ideas.every((idea) => all.includes(idea)))
  assert.equal(projectIdeasFor('Java', 'Beginner')[0][0], 'Campus book exchange')
})
