import assert from 'node:assert/strict'
import test from 'node:test'
import { runSpeaking, speakingFailureCode, speakingRequest, speakingResult } from '../server/speaking.mjs'

function sample() {
  const wav = Buffer.alloc(3244)
  wav.write('RIFF')
  wav.writeUInt32LE(3236, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(16000, 24)
  wav.writeUInt32LE(32000, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(3200, 40)
  return wav.toString('base64')
}

test('coach only accepts consented text or limited mono PCM WAV clips', () => {
  const core = { prompt: 'What do you enjoy building?', language: 'en', consent: true }
  assert.equal(speakingRequest({ ...core, answer: 'Java apps', consent: false }), null)
  assert.equal(speakingRequest({ ...core, audio: 'a'.repeat(860000) }), null)
  assert.equal(speakingRequest({ ...core, audio: 'ZmFrZQ==' }), null)
  assert.equal(speakingRequest({ ...core, answer: 'Java apps' }).answer, 'Java apps')
  assert.equal(speakingRequest({ ...core, audio: sample() }).audio, sample())
})
test('pronunciation only available with audio and confidence', () => {
  const report = {
    transcript: 'A test',
    followup: 'Why?',
    tip: 'Try again.',
    pronunciation: { confident: true, word: 'test', cue: 'Make the ending clear.' },
  }
  assert.equal(speakingResult(JSON.stringify(report), false).pronunciation, null)
  assert.equal(speakingResult(JSON.stringify({ ...report, transcript: '' }), true), null)
  assert.equal(
    speakingResult(
      JSON.stringify({ ...report, pronunciation: { ...report.pronunciation, confident: false } }),
      true,
    ).pronunciation,
    null,
  )
  assert.equal(speakingResult(JSON.stringify(report), true).pronunciation.word, 'test')
})
test('audio is sent to the audio-capable free model and not to the text path', async () => {
  const review = { transcript: 'A test', tip: 'Good practice.' }
  for (const audio of ['', sample()]) {
    const response = await runSpeaking(
      { prompt: 'Say a test', answer: 'A test', audio, language: 'en' },
      'not-a-secret',
      async (url, options) => {
        assert.equal(url, 'https://openrouter.ai/api/v1/chat/completions')
        const request = JSON.parse(options.body)
        if (audio) {
          assert.match(request.model, /:free$/)
          assert.equal(request.messages[1].content[1].input_audio.data, audio)
        } else {
          assert.equal(request.model, 'openrouter/free')
          assert.equal(request.messages[1].content.length, 1)
        }
        return Response.json({ choices: [{ message: { content: JSON.stringify(review) } }] })
      },
    )
    assert.equal(response.transcript, audio ? 'A test' : '')
  }
})

test('failures expose only fixed codes, never provider messages or submitted content', async () => {
  const data = { prompt: 'Practice prompt', answer: 'Private sample', audio: '', language: 'en' }
  const privateMessage = 'placeholder key and private practice data'
  const cases = [
    [async () => new Response(privateMessage, { status: 401 }), 'provider_http_401'],
    [async () => new Response(privateMessage, { status: 429 }), 'provider_http_429'],
    [async () => Response.json({ error: { code: 402, message: privateMessage } }), 'provider_http_402'],
    [async () => Response.json({ error: { code: privateMessage } }), 'provider_error'],
    [async () => new Response(privateMessage), 'provider_invalid_response'],
    [async () => Response.json({ choices: [{ message: { content: privateMessage } }] }), 'coach_response_unclear'],
    [async () => { throw new DOMException(privateMessage, 'TimeoutError') }, 'provider_timeout'],
    [async () => { throw new Error(privateMessage) }, 'provider_network'],
  ]
  for (const [request, code] of cases) {
    await assert.rejects(runSpeaking(data, 'not-a-secret', request), (error) => {
      assert.equal(speakingFailureCode(error), code)
      assert.equal(error.message, 'Coach unavailable')
      return true
    })
  }
  assert.equal(speakingFailureCode({ code: privateMessage }), 'coach_unavailable')
})
