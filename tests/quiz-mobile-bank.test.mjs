import assert from 'node:assert/strict'
import test from 'node:test'
import { mobileQuiz } from '../public/quiz-mobile-bank.js'

test('mobile quiz supplies 24 distinct, fully keyed questions and balanced answers', () => {
  assert.equal(mobileQuiz.length, 24)
  assert.equal(new Set(mobileQuiz.map((item) => item.id)).size, 24)
  assert.equal(new Set(mobileQuiz.map((item) => item.question)).size, 24)
  const positions = [0, 0, 0, 0]
  for (const item of mobileQuiz) {
    assert.deepEqual(Object.keys(item).sort(), [
      'answer',
      'explanation',
      'id',
      'options',
      'question',
      'topic',
    ])
    assert.match(item.id, /^mobile-[a-z]+(?:-[a-z]+)*$/)
    assert.equal(item.topic, 'Android & Kotlin')
    assert.ok(item.question.length > 55)
    assert.equal(item.options.length, 4)
    assert.equal(new Set(item.options).size, 4)
    assert.ok(item.options.every((option) => typeof option === 'string' && option.trim().length > 0))
    assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4)
    assert.ok(item.explanation.length > 65)
    positions[item.answer]++
  }
  assert.deepEqual(positions, [6, 6, 6, 6])
})

test('the selected keys agree with the concrete Kotlin examples', () => {
  const lookup = Object.fromEntries(mobileQuiz.map((item) => [item.id, item.options[item.answer]]))
  assert.equal(lookup['mobile-nullable-length'], '0')
  assert.equal(lookup['mobile-default-arguments'], 'pageSize(offset = 5)')
  assert.equal(lookup['mobile-list-pipeline'], 'listOf(20, 40)')
  assert.match(lookup['mobile-data-copy'], /share the same list reference/)
})
