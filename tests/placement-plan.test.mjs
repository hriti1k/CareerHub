import assert from 'node:assert/strict'
import test from 'node:test'
import { backupData, emptyData } from '../src/core.mjs'
import { placementExport, placementKey, placementPlan, placementTracks } from '../src/placement-plan.mjs'
import { plans, quizzes } from '../src/study.js'

test('four placement weeks cover every role with 12 actionable tasks and unique local keys', () => {
  assert.deepEqual(placementTracks, Object.keys(plans))
  const all = new Set()
  for (const track of placementTracks) {
    const weeks = placementPlan(track)
    assert.equal(weeks.length, 4)
    assert.equal(
      weeks.reduce((n, week) => n + week.tasks.length, 0),
      12,
    )
    for (const week of weeks) {
      for (const item of week.tasks) {
        const key = placementKey(track, week.id, item.id)
        assert.ok(!all.has(key))
        assert.ok(item.minutes > 0 && item.description && item.evidence && item.route)
        all.add(key)
      }
    }
  }
  assert.notEqual(
    placementPlan('Java developer')[0].tasks[1].description,
    placementPlan('Data analyst')[0].tasks[1].description,
  )
  assert.deepEqual(placementPlan('unknown'), placementPlan('Java developer'))
})

test('placement completion is role-specific and survives the existing backup format', () => {
  const track = 'Java developer'
  const data = emptyData()
  data.done = ['Java developer#0', placementKey(track, 'baseline', 'role')]
  const restored = backupData(data)
  assert.deepEqual(restored.done, data.done)
  assert.match(
    placementExport(track, placementPlan(track), restored.done),
    /\[x\] Compare two role descriptions/,
  )
  assert.doesNotMatch(
    placementExport('Full stack developer', placementPlan('Full stack developer'), restored.done),
    /\[x\]/,
  )
})

test('original practice attempts retain their indices and ten more questions have explanations', () => {
  assert.equal(quizzes[0][1], 'Which structure supports first-in, first-out processing?')
  assert.equal(quizzes[19][1], 'Which HTML element associates text with a form control?')
  assert.equal(quizzes.length, 30)
  for (const [, prompt, choices, correct, explanation] of quizzes.slice(20)) {
    assert.ok(prompt && explanation)
    assert.equal(new Set(choices).size, 4)
    assert.ok(choices[correct])
  }
})
