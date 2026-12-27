import test from 'node:test'
import assert from 'node:assert/strict'
import {
  INTERVIEW_LEVEL_COUNT,
  INTERVIEW_LEVEL_SIZE,
  interviewLevels,
  interviewUnlocked,
  normalizeInterviewProgress,
} from '../src/interviewLevels.mjs'

test('mock interview provides 50 levels of 20 unique prompts and guidance', () => {
  assert.equal(interviewLevels.length, INTERVIEW_LEVEL_COUNT)
  const ids = new Set(),
    questions = new Set(),
    titles = new Set()
  for (const [i, level] of interviewLevels.entries()) {
    assert.equal(level.number, i + 1)
    assert.equal(level.prompts.length, INTERVIEW_LEVEL_SIZE)
    assert.ok(level.context && level.title && level.track && level.difficulty)
    titles.add(level.title)
    for (const { id, question, guide } of level.prompts) {
      assert.ok(question.trim().length > 20 && guide.trim().length > 20)
      ids.add(id)
      questions.add(question)
    }
  }
  assert.equal(ids.size, 1000)
  assert.equal(questions.size, 1000)
  assert.equal(titles.size, 50)
  assert.deepEqual(
    [...new Set(interviewLevels.map((l) => l.track))],
    ['HR', 'Java & backend', 'Frontend', 'Data & ML'],
  )
})
test('progress resumes locally, unlocks only contiguous completed levels, and sanitizes imported progress', () => {
  assert.deepEqual(normalizeInterviewProgress(), { selected: 1, levels: {} })
  const partial = normalizeInterviewProgress({
    selected: 50,
    levels: { 1: { current: 4, done: [0, 0, 3, -1, 30, '4'] }, 2: { current: 0, done: [0] } },
  })
  assert.deepEqual(partial, { selected: 1, levels: { 1: { current: 4, done: [0, 3] } } })
  assert.equal(interviewUnlocked(partial), 1)
  const all = Array.from({ length: INTERVIEW_LEVEL_SIZE }, (_, i) => i)
  const next = normalizeInterviewProgress({ selected: 2, levels: { 1: { current: 19, done: all } } })
  assert.equal(interviewUnlocked(next), 2)
  assert.equal(next.selected, 2)
  assert.deepEqual(normalizeInterviewProgress(JSON.parse(JSON.stringify(next))), next)
  const complete = normalizeInterviewProgress({
    selected: 50,
    levels: Object.fromEntries(
      Array.from({ length: 50 }, (_, i) => [i + 1, { current: 19, done: all }]),
    ),
  })
  assert.equal(interviewUnlocked(complete), 50)
  assert.equal(Object.keys(complete.levels).length, 50)
})
