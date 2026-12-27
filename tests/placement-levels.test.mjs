import test from 'node:test'
import assert from 'node:assert/strict'
import { backupData, emptyData } from '../src/core.mjs'
import {
  PLACEMENT_ALL,
  PLACEMENT_LEVELS,
  PLACEMENT_SIZE,
  placementSubjects,
  placementLevel,
  placementStats,
  placementAnswerKey,
  placementProgress,
  normalizePlacementUnlocks,
} from '../src/placementLevels.mjs'

test('all placement tracks provide 50 sets of 30 valid questions', () => {
  assert.deepEqual(placementSubjects.slice(0, 7), [
    'All subjects',
    'DSA',
    'Java',
    'SQL',
    'Aptitude',
    'Reasoning',
    'Web',
  ])
  assert.ok(placementSubjects.includes('DBMS'))
  for (const subject of placementSubjects) {
    const questionsSeen = new Set()
    for (let level = 1; level <= PLACEMENT_LEVELS; level++) {
      const questions = placementLevel(subject, level)
      assert.equal(questions.length, PLACEMENT_SIZE, subject + ' ' + level)
      for (const q of questions) {
        assert.ok(q.question && q.explanation)
        assert.ok(!questionsSeen.has(q.id), q.id)
        questionsSeen.add(q.id)
        assert.equal(q.options.length, 4)
        assert.equal(new Set(q.options).size, 4)
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)
        if (subject !== PLACEMENT_ALL) assert.equal(q.subject, subject)
      }
      if (subject === PLACEMENT_ALL && level > 1)
        assert.equal(new Set(questions.map((q) => q.subject)).size, placementSubjects.length - 1)
    }
  }
  assert.deepEqual(placementLevel('Other', 1), [])
  assert.deepEqual(placementLevel('DSA', 51), [])
})

test('old attempts migrate and stay separate by subject, including in backups', () => {
  const { placementAnswers, placementUnlocks, interviewProgress, ...old } = emptyData()
  old.answers = { 0: 1, 3: 0 }
  const migrated = backupData(old)
  assert.equal(
    migrated.placementAnswers[placementAnswerKey(PLACEMENT_ALL, placementLevel(PLACEMENT_ALL, 1)[0])],
    1,
  )
  assert.equal(migrated.placementAnswers[placementAnswerKey('DSA', placementLevel('DSA', 1)[0])], 1)
  const reset = backupData({ ...migrated, placementAnswers: {} })
  assert.deepEqual(reset.placementAnswers, {})
  const restore = backupData(JSON.parse(JSON.stringify(migrated)))
  assert.deepEqual(restore.placementAnswers, migrated.placementAnswers)
})

test('any set can be completed first, with separate subject recommendations and reset', () => {
  const qs = placementLevel('DSA', 1)
  const answers = Object.fromEntries(
    qs.slice(0, -1).map((q) => [placementAnswerKey('DSA', q), q.answer]),
  )
  assert.deepEqual(placementProgress('DSA', answers), { completed: [], recommended: 1 })
  assert.deepEqual(placementStats(qs, 'DSA', answers), {
    attempted: 29,
    correct: 29,
    firstPending: 29,
    complete: false,
  })
  const high = placementLevel('DSA', 50)
  for (const q of high) answers[placementAnswerKey('DSA', q)] = q.answer
  assert.deepEqual(placementProgress('DSA', answers), { completed: [50], recommended: 1 })
  const last = qs.at(-1)
  answers[placementAnswerKey('DSA', last)] = (last.answer + 1) % 4
  assert.deepEqual(placementProgress('DSA', answers), { completed: [1, 50], recommended: 2 })
  assert.deepEqual(placementProgress('Java', answers), { completed: [], recommended: 1 })
  delete answers[placementAnswerKey('DSA', last)]
  assert.deepEqual(placementProgress('DSA', answers), { completed: [50], recommended: 1 })
  assert.deepEqual(normalizePlacementUnlocks({ DSA: 999, Java: 2, Unknown: 5 }), { Java: 2 })
})
