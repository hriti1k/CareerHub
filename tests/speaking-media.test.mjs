import assert from 'node:assert/strict'
import test from 'node:test'
import { spokenReviewSegments } from '../src/speakingCoach.mjs'
import { preferredVoice, speechPlan } from '../src/speakingMedia.mjs'

const local = (name, lang, voiceURI) => ({ name, lang, voiceURI, localService: true })
const plain = local('Phone English', 'en-IN', 'phone-en')
const enhanced = local('English Natural', 'en-IN', 'natural-en')
const hindi = local('Phone Hindi', 'hi-IN', 'phone-hi')
const remote = { name: 'English Premium', lang: 'en-IN', voiceURI: 'network', localService: false }

test('speech selects enhanced local voices by default while respecting the chosen local voice', () => {
  const voices = [remote, plain, enhanced, hindi]
  assert.equal(preferredVoice(voices, 'en-IN'), enhanced)
  assert.equal(preferredVoice(voices, 'en-IN', 'phone-en'), plain)
  assert.equal(preferredVoice(voices, 'en-IN', 'network'), enhanced)
  assert.equal(preferredVoice([remote], 'en-IN'), undefined)
})

test('Hinglish explanations keep English examples in a separate slower English voice', () => {
  const parts = spokenReviewSegments(
    {
      corrections: [
        { original: 'I builded an app', better: 'I built an app', why: 'Past tense built hota hai.' },
      ],
    },
    'hi',
    1,
  )
  const plan = speechPlan(parts, [remote, plain, enhanced, hindi], {
    choice: 'phone-en',
    speed: 'clear',
  })
  const example = plan.find((part) => part.text === 'I built an app.')
  assert.equal(example.voice, plain)
  assert.ok(example.rate < 0.85 && example.pause >= 300)
  assert.equal(plan.find((part) => part.text === 'Past tense built hota hai.').voice, hindi)
  const slow = speechPlan(parts, [plain, hindi], { speed: 'slow' })
  assert.ok(slow.find((part) => part.text === 'I built an app.').rate < example.rate)
  assert.deepEqual(speechPlan(parts, [remote]), [])
})
