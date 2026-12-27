import assert from 'node:assert/strict'
import test from 'node:test'
import { localReview, spokenReview, questionFor, topics } from '../src/speakingCoach.mjs'

test('speaking prompts are relevant, distinct, and wrap reliably', () => {
  assert.deepEqual(
    topics.map(({ id }) => id),
    ['daily', 'intro', 'interview'],
  )
  const prompts = topics.flatMap((topic) => topic.prompts)
  assert.equal(new Set(prompts).size, prompts.length)
  assert.ok(topics.every(({ label, prompts }) => label.length > 3 && prompts.length >= 6))
  assert.equal(questionFor('Job interview', 0), topics[2].prompts[0])
  assert.equal(questionFor(topics[1], -1), topics[1].prompts.at(-1))
  assert.equal(questionFor('unknown', NaN), topics[0].prompts[0])
  assert.equal(questionFor(topics[0], topics[0].prompts.length), topics[0].prompts[0])
})
test('local review identifies precise excerpts, preserves meaning, and explains in Hinglish when requested', () => {
  const review = localReview(
    'I am agree. We didn’t went out. She don’t study on Sundays.',
    'daily',
    'hi-IN',
  )
  assert.deepEqual(
    review.corrections.map(({ original, better }) => [original, better]),
    [
      ['I am agree', 'I agree'],
      ['didn’t went', 'didn’t go'],
      ['She don’t', 'She doesn’t'],
    ],
  )
  assert.match(review.corrections[0].why, /zaroorat/)
  assert.match(review.tip, /Pehle/)
  assert.match(review.followup, /Can you/)
  assert.equal(localReview("I'm not agree.", 'daily').corrections[0].better, 'I do not agree')
  assert.equal(localReview('I have 20 years old.', 'intro').corrections[0].better, 'I am 20 years old')
  assert.equal(
    localReview('I have played since two years.', 'daily').corrections[0].better,
    'for two years',
  )
})
test('no score, invented claims, or unreliable rewrites for clean or empty input', () => {
  for (const answer of [
    'Yes, of course!',
    'I agree. She doesn’t study on Sundays.',
    'I have been here since 2024.',
    'I have been here since two years ago.',
    'They didn’t found a company.',
    'We did not saw the pine boards.',
    'The example says “I am agree”.',
    'The example says "We didn’t went".',
  ]) {
    const result = localReview(answer, 'daily')
    assert.deepEqual(result.corrections, [], answer)
    assert.match(result.tip, /limited grammar check/)
    assert.deepEqual(Object.keys(result).sort(), ['corrections', 'followup', 'tip'])
  }
  assert.deepEqual(localReview(null, 'intro').corrections, [])
  assert.match(localReview('   ', 'intro', 'hi').tip, /pehle ek sentence/)
})
test('follow-ups adapt to the topic and recognizable words without grading', () => {
  assert.match(localReview('I built a project with my classmate.', 'interview').followup, /decision/)
  assert.match(localReview('I study at college.', 'Self-introduction').followup, /studies/)
  assert.match(localReview('I visited the library.', 'daily').followup, /before they go/)
  assert.notEqual(
    localReview('It was good.', 'daily').followup,
    localReview('It was good.', 'interview').followup,
  )
  assert.equal(localReview('I am agree. '.repeat(1000), 'daily').corrections.length, 1)
})

test('local review helps with agreement and articles without changing valid project descriptions', () => {
  assert.deepEqual(
    localReview('We has built a app. I is learning Java.', 'interview').corrections.map((x) => x.better),
    ['We have built', 'an app', 'I am learning'],
  )
  const valid = 'We have built an app. I am learning Java. He has finished an assignment.'
  assert.deepEqual(localReview(valid, 'interview').corrections, [])
  assert.equal(localReview('I am agree.', 'daily', 'hi').corrections[0].better, 'I agree')
  assert.equal(
    localReview('I look forward to meet you.', 'intro').corrections[0].better,
    'look forward to meeting',
  )
})

test('spoken feedback models the correction and never claims to have assessed pronunciation', () => {
  const review = localReview('I am agree.', 'daily', 'en')
  const audioLine = spokenReview(review, 'en', 1)
  assert.match(audioLine, /Here is a correction/)
  assert.match(audioLine, /You said: I am agree\./)
  assert.match(audioLine, /Try saying: I agree\./)
  assert.doesNotMatch(audioLine, /pronunciation|perfect/i)
  const clear = spokenReview({ corrections: [], tip: 'Add an example.' }, 'en')
  assert.match(clear, /no clear grammar error in that transcript/i)
  assert.match(clear, /Add an example/)
  assert.match(spokenReview(review, 'hi'), /Aise bolo: I agree/)
})
