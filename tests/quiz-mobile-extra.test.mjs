import assert from 'node:assert/strict'
import test from 'node:test'
import { mobileQuizExtra } from '../public/quiz-mobile-extra.js'
import { mobileQuiz } from '../public/quiz-mobile-bank.js'

test('mobile expansion adds 30 new Android & Kotlin and 30 Python items', () => {
  assert.equal(mobileQuizExtra.length, 60)
  const previous = new Set(mobileQuiz.map(({ question }) => question.trim().toLowerCase()))
  const ids = new Set()
  const prompts = new Set()
  const counts = { 'Android & Kotlin': 0, Python: 0 }
  const positions = { 'Android & Kotlin': [0, 0, 0, 0], Python: [0, 0, 0, 0] }
  for (const { id, topic, question, options, answer, explanation } of mobileQuizExtra) {
    assert.match(id, /^mobile-extra-[a-z]+(?:-[a-z]+)*$/)
    assert.ok(!ids.has(id))
    ids.add(id)
    const key = question.trim().toLowerCase()
    assert.ok(!previous.has(key) && !prompts.has(key))
    prompts.add(key)
    assert.ok(Object.hasOwn(counts, topic))
    counts[topic]++
    assert.equal(options.length, 4)
    assert.equal(new Set(options).size, 4)
    assert.ok(options.every((option) => typeof option === 'string' && option.trim()))
    assert.ok(Number.isInteger(answer) && answer >= 0 && answer < options.length)
    positions[topic][answer]++
    assert.ok(question.length > 35 && explanation.length > 55)
  }
  assert.deepEqual(counts, { 'Android & Kotlin': 30, Python: 30 })
  for (const spread of Object.values(positions)) {
    assert.ok(
      spread.every((count) => count === 7 || count === 8),
      JSON.stringify(spread),
    )
  }
})

test('trace and scenario keys remain aligned with shuffled options', () => {
  const key = Object.fromEntries(mobileQuizExtra.map(({ id, options, answer }) => [id, options[answer]]))
  assert.equal(key['mobile-extra-kotlin-ranges'], '[2, 3, 4]')
  assert.equal(key['mobile-extra-kotlin-map-nulls'], '[8, 3]')
  assert.equal(key['mobile-extra-room-cascade'], 'They are deleted automatically')
  assert.equal(key['mobile-extra-py-default'], '[1, 2]')
  assert.equal(key['mobile-extra-py-generator'], '[1, 4]')
  assert.equal(key['mobile-extra-py-sort'], 'b, a, c')
  assert.equal(key['mobile-extra-py-floor'], '-4')
})
