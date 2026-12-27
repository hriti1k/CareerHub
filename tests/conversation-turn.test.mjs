import assert from 'node:assert/strict'
import test from 'node:test'
import { speechTranscript } from '../src/speakingMedia.mjs'
import { localReview, mergeTranscriptReview, spokenReview } from '../src/speakingCoach.mjs'

const row = (transcript, isFinal) => Object.assign([{ transcript }], { isFinal })

test('conversation displays interim text but submits only stable browser speech results', () => {
  assert.deepEqual(speechTranscript([row('I', true), row('built an app', false)]), {
    draft: 'I built an app',
    final: 'I',
    pending: true,
  })
  assert.deepEqual(speechTranscript([row('I built an app.', false)]), {
    draft: 'I built an app.',
    final: '',
    pending: true,
  })
  assert.deepEqual(speechTranscript([row('I built an app.', true)]), {
    draft: 'I built an app.',
    final: 'I built an app.',
    pending: false,
  })
  assert.equal(speechTranscript([row('a'.repeat(2200), true)]).final.length, 2000)
})

test('clear transcript grammar error remains visible and spoken even if AI misses it', () => {
  const base = localReview('I builded a Java app.', 'interview', 'en')
  assert.equal(base.corrections[0].better, 'I built')
  const result = mergeTranscriptReview(base, {
    corrections: [],
    tip: 'Give one example.',
    followup: 'Who uses the app?',
  })
  assert.equal(result.followup, 'Who uses the app?')
  assert.match(spokenReview(result), /Try saying: I built\./)
  const ai = {
    corrections: [{ original: 'I builded.', better: 'I built.', why: 'Use the past of build.' }],
    tip: 'Good progress.',
  }
  assert.equal(mergeTranscriptReview(base, ai).corrections.length, 1)
  assert.equal(localReview('I built a Java app.', 'interview').corrections.length, 0)
})
