import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Camera,
  CameraOff,
  Gamepad2,
  Headphones,
  Mic,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'
import { Field, Intro, Select } from './ui.jsx'
import { localReview, topics } from './speakingCoach.mjs'
import { SpeakingGames } from './SpeakingGames.jsx'
import { clipToWav, preferredVoice, stopTracks } from './speakingMedia.mjs'

const RETRY_KEY = 'careerhub.speaking.retry.v1'
const limit = 3
const readList = () => {
  try {
    const rows = JSON.parse(localStorage.getItem(RETRY_KEY) || '[]')
    if (Array.isArray(rows))
      return rows.filter((x) => typeof x === 'string' && x.trim() && x.length <= 180).slice(0, 15)
  } catch {}
  return []
}
const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
const errorText = (err) =>
  err?.name === 'NotAllowedError'
    ? 'Permission was not granted. You can still type your answer.'
    : 'Device unavailable. Check browser permissions or try the text option.'
const readCoach = async (payload, signal) => {
  const response = await fetch('/api/speaking', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-careerhub': '1' },
    body: JSON.stringify({ ...payload, consent: true }),
  })
  if (!response.ok) throw new Error('Coach unavailable')
  return response.json()
}

export function EnglishSpeaking() {
  const [tab, setTab] = useState('coach')
  const [warmup, setWarmup] = useState(null)
  const [topic, setTopic] = useState('daily'),
    [mode, setMode] = useState('learn'),
    [language, setLanguage] = useState('en')
  const opening = topics.find((t) => t.id === topic)?.prompts || topics[0].prompts
  const [startIndex, setStartIndex] = useState(0)
  const [prompt, setPrompt] = useState(''),
    [draft, setDraft] = useState(''),
    [target, setTarget] = useState('')
  const [history, setHistory] = useState([]),
    [latest, setLatest] = useState(null)
  const [recap, setRecap] = useState(false),
    [retry, setRetry] = useState(readList)
  const [camera, setCamera] = useState(false),
    [talking, setTalking] = useState(false),
    [voiceOn, setVoiceOn] = useState(true)
  const [voiceChoice, setVoiceChoice] = useState(''),
    [voices, setVoices] = useState([])
  const [cloud, setCloud] = useState(false),
    [cloudConsent, setCloudConsent] = useState(false),
    [dictationConsent, setDictationConsent] = useState(false)
  const [mic, setMic] = useState(''),
    [busy, setBusy] = useState(false),
    [audio, setAudio] = useState(''),
    [notice, setNotice] = useState('')
  const alive = useRef(false),
    cameraStream = useRef(null),
    video = useRef(null),
    cameraTicket = useRef(0)
  const recognizer = useRef(null),
    recordState = useRef(null),
    micTicket = useRef(0),
    coachRequest = useRef(null)
  const speakingId = useRef(0),
    speakingTimeout = useRef(null)
  const stopVoice = () => {
    ++speakingId.current
    clearTimeout(speakingTimeout.current)
    window.speechSynthesis?.cancel()
    if (alive.current) setTalking(false)
  }
  function clearMic() {
    ++micTicket.current
    const r = recognizer.current
    if (r) {
      recognizer.current = null
      r.onend = r.onerror = r.onresult = null
      try {
        r.abort()
      } catch {}
    }
    const rec = recordState.current
    if (rec) {
      recordState.current = null
      clearTimeout(rec.timer)
      rec.recorder.onstop = rec.recorder.ondataavailable = rec.recorder.onerror = null
      try {
        if (rec.recorder.state !== 'inactive') rec.recorder.stop()
      } catch {}
      stopTracks(rec.stream)
    }
    if (alive.current) setMic('')
  }
  function stopCamera() {
    ++cameraTicket.current
    stopTracks(cameraStream.current)
    cameraStream.current = null
    if (video.current) video.current.srcObject = null
    if (alive.current) setCamera(false)
  }
  function stopRequest() {
    coachRequest.current?.abort()
    coachRequest.current = null
    if (alive.current) setBusy(false)
  }
  function closeMedia() {
    clearMic()
    stopCamera()
    stopVoice()
    stopRequest()
    if (alive.current) setAudio('')
  }
  useEffect(() => {
    alive.current = true
    const availability = new AbortController()
    fetch('/api/speaking', { signal: availability.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((x) => {
        if (alive.current && !availability.signal.aborted) setCloud(x?.cloud === true)
      })
      .catch(() => {})
    const synth = window.speechSynthesis
    const update = () =>
      setVoices(synth?.getVoices().filter((v) => v.localService && /^en/i.test(v.lang)) || [])
    update()
    synth?.addEventListener('voiceschanged', update)
    window.addEventListener('pagehide', closeMedia)
    return () => {
      alive.current = false
      availability.abort()
      closeMedia()
      synth?.removeEventListener('voiceschanged', update)
      window.removeEventListener('pagehide', closeMedia)
    }
  }, [])
  useEffect(() => {
    if (camera && video.current) {
      video.current.srcObject = cameraStream.current
      video.current.play().catch(() => {})
    }
  }, [camera])
  const speak = (text, lang = 'en-IN') => {
    if (!text || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setNotice('Voice playback is unavailable in this browser. You can still read Asha’s replies.')
      return
    }
    stopVoice()
    const available = window.speechSynthesis.getVoices()
    const fallback = preferredVoice(available, lang)
    const v =
      (lang.startsWith('en') && available.find((x) => x.localService && x.voiceURI === voiceChoice)) ||
      fallback ||
      preferredVoice(available, 'en-IN')
    if (!v) {
      setNotice(
        'No on-device speech voice found. Add a voice in your device settings or read the prompt below.',
      )
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    const id = ++speakingId.current
    utterance.lang = v.lang
    utterance.voice = v
    utterance.rate = 0.91
    const done = () => {
      if (alive.current && speakingId.current === id) {
        clearTimeout(speakingTimeout.current)
        setTalking(false)
      }
    }
    utterance.onstart = () => {
      if (alive.current && speakingId.current === id) setTalking(true)
    }
    utterance.onend = done
    utterance.onerror = () => {
      if (alive.current && speakingId.current === id) {
        done()
        setNotice('Voice playback did not start. Read the text or tap Listen again.')
      }
    }
    speakingTimeout.current = setTimeout(done, 30000)
    window.speechSynthesis.speak(utterance)
  }
  async function toggleCamera() {
    if (camera) {
      stopCamera()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setNotice('Camera preview needs browser camera support and HTTPS.')
      return
    }
    const ticket = ++cameraTicket.current
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 } },
        audio: false,
      })
      if (!alive.current || ticket !== cameraTicket.current) {
        stopTracks(stream)
        return
      }
      stopTracks(cameraStream.current)
      cameraStream.current = stream
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (cameraStream.current === stream) stopCamera()
      })
      setNotice('')
      setCamera(true)
    } catch (err) {
      if (alive.current && ticket === cameraTicket.current) setNotice(errorText(err))
    }
  }
  function dictate() {
    if (mic === 'dictation') {
      recognizer.current?.stop()
      return
    }
    if (!dictationConsent || busy || audio || mic) return
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      setNotice('Browser dictation is unavailable. Try the audio coach if enabled, or type your answer.')
      return
    }
    stopVoice()
    const r = new Speech()
    r.lang = 'en-IN'
    r.interimResults = false
    r.continuous = false
    r.onresult = (e) => {
      if (recognizer.current !== r) return
      const line = Array.from(e.results)
        .filter((x) => x.isFinal)
        .map((x) => x[0]?.transcript || '')
        .join(' ')
        .trim()
      if (line) setDraft((prev) => (prev ? prev + ' ' + line : line).slice(0, 2000))
    }
    r.onerror = (e) => {
      if (recognizer.current === r && e.error !== 'aborted')
        setNotice(
          e.error === 'no-speech'
            ? 'No speech detected. Try again or type.'
            : 'Dictation could not start. Check mic permissions or type.',
        )
    }
    r.onend = () => {
      if (recognizer.current === r) {
        recognizer.current = null
        setMic('')
      }
    }
    try {
      recognizer.current = r
      r.start()
      setNotice('')
      setMic('dictation')
    } catch {
      recognizer.current = null
      setMic('')
      setNotice('Could not start dictation. You can type instead.')
    }
  }
  async function recordClip() {
    if (mic === 'record') {
      const rec = recordState.current
      if (rec?.recorder.state === 'recording') {
        rec.recorder.stop()
        stopTracks(rec.stream)
      }
      return
    }
    if (
      mic ||
      busy ||
      !cloudConsent ||
      !cloud ||
      !navigator.mediaDevices?.getUserMedia ||
      !window.MediaRecorder
    )
      return
    stopVoice()
    setNotice('')
    setAudio('')
    const ticket = ++micTicket.current
    setMic('starting')
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, channelCount: 1 },
        video: false,
      })
      if (!alive.current || micTicket.current !== ticket) {
        stopTracks(stream)
        return
      }
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 64000 })
      const chunks = []
      const rec = { recorder, stream, timer: null }
      recordState.current = rec
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      recorder.onerror = () => {
        if (recordState.current === rec) {
          clearMic()
          setNotice('Could not capture audio. Try dictation or type.')
        }
      }
      recorder.onstop = async () => {
        clearTimeout(rec.timer)
        stopTracks(stream)
        if (recordState.current !== rec || !alive.current) return
        recordState.current = null
        setMic('processing')
        try {
          const clip = await clipToWav(new Blob(chunks, { type: recorder.mimeType }))
          if (alive.current && micTicket.current === ticket) {
            setAudio(clip)
            setNotice('Clip ready. Tap Send audio to let the coach listen, or discard it.')
          }
        } catch {
          if (alive.current && micTicket.current === ticket)
            setNotice('Could not prepare this clip. Try again or use dictation.')
        } finally {
          if (alive.current && micTicket.current === ticket) setMic('')
        }
      }
      recorder.start()
      setMic('record')
      rec.timer = setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop()
          stopTracks(stream)
        }
      }, 18000)
    } catch (err) {
      stopTracks(stream)
      if (alive.current && ticket === micTicket.current) {
        clearMic()
        setNotice(errorText(err))
      }
    }
  }
  function newSession(nextTopic = topic, index = startIndex) {
    clearMic()
    stopRequest()
    stopVoice()
    setWarmup(null)
    setTopic(nextTopic)
    setStartIndex(index)
    setPrompt('')
    setDraft('')
    setTarget('')
    setHistory([])
    setLatest(null)
    setRecap(false)
    setNotice('')
    setAudio('')
  }
  function repeat(text, warmupIndex = null) {
    clearMic()
    stopRequest()
    stopVoice()
    setAudio('')
    setDraft('')
    setTab('coach')
    setRecap(false)
    setTarget(text)
    setWarmup(warmupIndex)
    setNotice('Listen, then say it aloud or use your mic.')
    speak(text)
  }
  function switchTab(next) {
    closeMedia()
    setTab(next)
    setNotice('')
    setWarmup(null)
  }
  function saveRetry(text) {
    const clean = text?.trim().slice(0, 180)
    if (!clean) return
    const next = [clean, ...retry.filter((x) => normalize(x) !== normalize(clean))].slice(0, 15)
    setRetry(next)
    try {
      localStorage.setItem(RETRY_KEY, JSON.stringify(next))
    } catch {
      setNotice('Could not save the list on this device.')
    }
  }
  function removeRetry(text) {
    const next = retry.filter((x) => x !== text)
    setRetry(next)
    try {
      localStorage.setItem(RETRY_KEY, JSON.stringify(next))
    } catch {
      setNotice('Could not update saved practice items on this device.')
    }
  }
  const question = target ? 'Say: ' + target : prompt || opening[startIndex % opening.length]
  const correctionSpeech = (result) =>
    [
      ...(result.corrections || []).flatMap((c) => ['Try saying: ' + c.better + '.', c.why]),
      ...(result.pronunciation
        ? ['Practise ' + result.pronunciation.word + '. ' + result.pronunciation.cue]
        : []),
      result.tip,
    ]
      .filter(Boolean)
      .join(' ')
  async function submit() {
    if (busy || mic || (!draft.trim() && !audio) || !question) return
    const typed = draft.trim(),
      clip = audio,
      isRetry = !!target
    setNotice('')
    stopVoice()
    setBusy(true)
    const controller = new AbortController()
    coachRequest.current?.abort()
    coachRequest.current = controller
    let report = null,
      source = 'Practice guide'
    if (cloud && cloudConsent) {
      try {
        const payload = { prompt: question, answer: typed, language, target }
        if (clip) payload.audio = clip
        report = await readCoach(payload, controller.signal)
        source = clip ? 'Audio review' : 'AI text review'
      } catch {}
    }
    if (coachRequest.current !== controller || !alive.current || controller.signal.aborted) return
    coachRequest.current = null
    setBusy(false)
    setAudio('')
    if (!report && !typed) {
      setNotice(
        'The audio coach could not review that clip. No score was given. Try a short clip again, or use dictation for text feedback.',
      )
      return
    }
    if (!report && cloudConsent && cloud)
      setNotice('AI coach unavailable. Showing local text feedback instead.')
    const text = report?.transcript || typed
    report ||= localReview(text, topic, language)
    const turn = { ...report, source, text, question, clipReviewed: source === 'Audio review' }
    if (isRetry) {
      const same = normalize(text) === normalize(target)
      turn.tip =
        (same
          ? 'The text matches the practice line. '
          : 'Compare these words with the practice line: ' + target + '. ') + (turn.tip || '')
    }
    setDraft('')
    setLatest(turn)
    if (!isRetry) setHistory((prev) => [...prev, turn].slice(-limit))
    if (mode === 'interview' && !isRetry) {
      if (history.length + 1 >= limit) {
        setRecap(true)
        if (voiceOn) speak('Practice complete. Let’s review three things to work on.')
        return
      }
      const next = report.followup || opening[(startIndex + history.length + 1) % opening.length]
      setPrompt(next)
      setLatest(null)
      if (voiceOn) speak(next)
      return
    }
    if (voiceOn)
      speak(
        [correctionSpeech(turn), 'Now try saying it again, or move to the next question.']
          .filter(Boolean)
          .join(' '),
        language === 'hi' ? 'hi-IN' : 'en-IN',
      )
  }
  function advance() {
    const next = latest?.followup || opening[(startIndex + history.length) % opening.length]
    setLatest(null)
    setTarget('')
    setPrompt(next)
    setDraft('')
    setAudio('')
    if (voiceOn) speak(next)
  }
  const recapLines = [
    ...new Set(
      history.flatMap((r) =>
        [
          ...(r.corrections || []).map((c) => c.better + '. ' + c.why),
          ...(r.pronunciation ? [r.pronunciation.word + ': ' + r.pronunciation.cue] : []),
          r.tip,
        ].filter(Boolean),
      ),
    ),
  ].slice(0, 3)
  return (
    <>
      <Intro
        title="English Speaking Practice"
        sub="Talk with Asha, practise clearer answers, and build confidence one turn at a time."
      />
      <nav className="speaking-tools" aria-label="Speaking tools">
        {[
          ['coach', 'Conversation', Headphones],
          ['games', 'Word & Sentence Games', Gamepad2],
          ['retry', 'Retry List', RotateCcw],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            className={'btn ' + (tab === id ? '' : 'secondary')}
            aria-pressed={tab === id}
            onClick={() => switchTab(id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
      {notice && (
        <p className="speaking-notice" role="status">
          {notice}
        </p>
      )}
      {tab === 'games' && <SpeakingGames speak={speak} onRepeat={repeat} />}
      {tab === 'retry' && (
        <section className="panel padded speaking-stack">
          <h2>Two-minute warm-up</h2>
          <p className="note">
            Review the words and sentences you saved. This list stays in this browser; camera and audio
            aren’t saved here.
          </p>
          {!retry.length && (
            <p>No practice items yet. Save a correction or a tricky word from a conversation.</p>
          )}
          {retry.length > 0 && (
            <button className="btn" onClick={() => repeat(retry[0], 0)}>
              Start warm-up
            </button>
          )}
          {retry.map((text) => (
            <div className="speaking-retry" key={text}>
              <strong>{text}</strong>
              <div className="speaking-actions">
                <button className="btn secondary" onClick={() => speak(text)}>
                  Listen
                </button>
                <button className="btn secondary" onClick={() => repeat(text)}>
                  Repeat
                </button>
                <button className="btn secondary" onClick={() => removeRetry(text)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
      {tab === 'coach' && (
        <div className="speaking-stack">
          <section className="panel padded speaking-stack">
            <div className="speaking-options">
              <label>
                Topic
                <Select
                  label="Conversation topic"
                  value={topic}
                  options={topics.map((t) => [t.id, t.label])}
                  onChange={(id) => newSession(id, 0)}
                />
              </label>
              <label>
                Feedback timing
                <Select
                  label="Feedback timing"
                  value={mode}
                  options={[
                    ['learn', 'Learning mode: each answer'],
                    ['interview', 'Interview mode: after three answers'],
                  ]}
                  onChange={(value) => {
                    newSession()
                    setMode(value)
                  }}
                />
              </label>
              <label>
                Explanation
                <Select
                  label="Explanation language"
                  value={language}
                  options={[
                    ['en', 'English'],
                    ['hi', 'Hinglish'],
                  ]}
                  onChange={setLanguage}
                />
              </label>
            </div>
            <div className="speaking-stage">
              <figure className="speaking-tile">
                <img
                  src={talking ? '/asha-speaking.webp' : '/asha.webp'}
                  alt="Asha, the speaking practice avatar"
                />
                <figcaption>
                  Asha <span>{talking ? 'Speaking' : 'Speaking coach'}</span>
                </figcaption>
              </figure>
              <figure className="speaking-tile speaking-preview">
                {camera ? (
                  <video ref={video} muted autoPlay playsInline aria-label="Your camera preview" />
                ) : (
                  <div>
                    <Camera size={28} aria-hidden="true" />
                    <span>Camera is off</span>
                  </div>
                )}
                <figcaption>
                  You <span>Private preview</span>
                </figcaption>
              </figure>
            </div>
            <div className="speaking-actions">
              <button className="btn secondary" onClick={toggleCamera}>
                {camera ? <CameraOff size={16} /> : <Camera size={16} />}{' '}
                {camera ? 'Turn camera off' : 'Turn camera on'}
              </button>
              <label className="speaking-check">
                <input
                  type="checkbox"
                  checked={voiceOn}
                  onChange={(e) => {
                    setVoiceOn(e.target.checked)
                    if (!e.target.checked) stopVoice()
                  }}
                />{' '}
                Asha reads replies aloud
              </label>
              {talking && (
                <button className="btn secondary" onClick={stopVoice}>
                  Stop voice
                </button>
              )}
            </div>
            <details className="speaking-settings">
              <summary>Voice and privacy</summary>
              <p className="note">
                Video is preview-only and never uploaded. Browser voices vary by device. The app prefers
                an on-device female voice when it recognizes one.
              </p>
              {voices.length > 0 && (
                <Select
                  label="Asha's voice"
                  value={voiceChoice}
                  options={[['', 'Automatic voice'], ...voices.map((v) => [v.voiceURI, v.name])]}
                  onChange={setVoiceChoice}
                />
              )}
              <label className="speaking-check">
                <input
                  type="checkbox"
                  checked={dictationConsent}
                  onChange={(e) => {
                    clearMic()
                    setDictationConsent(e.target.checked)
                  }}
                />{' '}
                Allow browser dictation. Your browser may use its speech service.
              </label>
              {cloud ? (
                <label className="speaking-check">
                  <input
                    type="checkbox"
                    checked={cloudConsent}
                    onChange={(e) => {
                      clearMic()
                      stopRequest()
                      setAudio('')
                      setCloudConsent(e.target.checked)
                    }}
                  />{' '}
                  Enable AI feedback. Send only the text or short audio clip you submit to OpenRouter and
                  its model provider. Don’t share personal information.
                </label>
              ) : (
                <p className="note">
                  Cloud audio analysis is unavailable here. The practice guide can review typed or
                  dictated text, not pronunciation.
                </p>
              )}
              <p className="note">
                CareerHub doesn’t save your recording. A pronunciation cue is a suggestion about clarity,
                not an accent grade.
              </p>
            </details>
          </section>
          {recap && !target ? (
            <section className="panel padded speaking-stack">
              <h2>Interview recap</h2>
              <p>Three answers complete. Here’s what to practise next:</p>
              <ol>
                {recapLines.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
              <div className="speaking-actions">
                <button
                  className="btn secondary"
                  onClick={() => speak(recapLines.join('. '), language === 'hi' ? 'hi-IN' : 'en-IN')}
                >
                  Listen to recap
                </button>
                <button className="btn" onClick={() => newSession(topic, startIndex + 1)}>
                  New interview
                </button>
              </div>
              {history
                .flatMap((x) => [
                  ...(x.corrections || []).map((c) => c.better),
                  ...(x.pronunciation ? [x.pronunciation.word] : []),
                ])
                .filter((x, i, a) => a.indexOf(x) === i)
                .slice(0, 5)
                .map((x) => (
                  <div className="speaking-retry" key={x}>
                    <span>{x}</span>
                    <button className="btn secondary" onClick={() => saveRetry(x)}>
                      Save to retry list
                    </button>
                  </div>
                ))}
            </section>
          ) : (
            <section className="panel padded speaking-stack">
              <div className="speaking-question">
                <div>
                  <small>
                    {target
                      ? 'REPEAT ALOUD'
                      : mode === 'interview'
                        ? 'INTERVIEW TURN ' + (history.length + 1) + ' OF ' + limit
                        : 'ASHA ASKS'}
                  </small>
                  <h2>{question}</h2>
                </div>
                <button
                  className="btn secondary"
                  disabled={!!mic || busy}
                  onClick={() => speak(target || question)}
                >
                  <Volume2 size={16} />
                  Listen
                </button>
              </div>
              <Field
                label="Your answer"
                area
                rows={3}
                maxLength={2000}
                value={draft}
                placeholder="Use the mic or type in English."
                onChange={setDraft}
                disabled={busy || !!audio}
              />
              <div className="speaking-actions">
                {dictationConsent && !audio && (
                  <button
                    className="btn secondary"
                    disabled={busy || (!!mic && mic !== 'dictation')}
                    onClick={dictate}
                  >
                    {mic === 'dictation' ? <Square size={15} /> : <Mic size={16} />}{' '}
                    {mic === 'dictation' ? 'Stop dictation' : 'Dictate answer'}
                  </button>
                )}
                {cloud && cloudConsent && !audio && (
                  <button
                    className="btn secondary"
                    disabled={busy || (!!mic && mic !== 'record')}
                    onClick={recordClip}
                  >
                    {mic === 'record' ? <Square size={15} /> : <Mic size={16} />}{' '}
                    {mic === 'record' ? 'Stop recording' : 'Record audio for feedback'}
                  </button>
                )}
                {audio && (
                  <button
                    className="btn secondary"
                    disabled={busy}
                    onClick={() => {
                      setAudio('')
                      setNotice('Clip discarded.')
                    }}
                  >
                    Discard clip
                  </button>
                )}
                <button
                  className="btn"
                  onClick={submit}
                  disabled={busy || !!mic || (!audio && !draft.trim())}
                >
                  {busy
                    ? 'Checking…'
                    : audio
                      ? 'Send audio'
                      : mode === 'interview' && !target
                        ? 'Submit answer'
                        : 'Get feedback'}
                  <ArrowRight size={16} />
                </button>
                {!dictationConsent && (
                  <button
                    className="btn secondary"
                    onClick={() => {
                      const settings = document.querySelector('.speaking-settings')
                      if (settings) {
                        settings.open = true
                        settings.querySelector('summary')?.focus()
                      }
                    }}
                  >
                    Mic settings
                  </button>
                )}
              </div>
              {mic && (
                <p className="note" role="status">
                  {mic === 'record'
                    ? 'Recording a short clip…'
                    : mic === 'dictation'
                      ? 'Listening for dictation…'
                      : 'Preparing microphone audio…'}
                </p>
              )}
              {target && (
                <button
                  className="btn secondary"
                  disabled={busy || !!mic}
                  onClick={() => {
                    setWarmup(null)
                    setTarget('')
                    setLatest(null)
                    setAudio('')
                    setDraft('')
                  }}
                >
                  Back to conversation
                </button>
              )}
              {!target && !latest && mode === 'learn' && (
                <button
                  className="btn secondary"
                  disabled={busy || !!mic}
                  onClick={() => {
                    newSession(topic, startIndex + 1)
                    if (voiceOn) speak(opening[(startIndex + 1) % opening.length])
                  }}
                >
                  Different warm-up question
                </button>
              )}
            </section>
          )}
          {latest && !recap && (
            <section className="panel padded speaking-stack" aria-live="polite">
              <div className="speaking-question">
                <div>
                  <small>{latest.source}</small>
                  <h2>Asha’s feedback</h2>
                </div>
                <button
                  className="btn secondary"
                  disabled={!!mic || busy}
                  onClick={() => speak(correctionSpeech(latest), language === 'hi' ? 'hi-IN' : 'en-IN')}
                >
                  <Volume2 size={16} />
                  Read feedback
                </button>
              </div>
              <p className="note">
                {latest.clipReviewed ? 'Heard: ' : 'Your answer: '}
                {latest.text}
              </p>
              {latest.corrections?.map((c, i) => (
                <div className="speaking-correction" key={i}>
                  <span>
                    {c.original} → <strong>{c.better}</strong>
                  </span>
                  <p>{c.why}</p>
                  <div className="speaking-actions">
                    <button
                      className="btn secondary"
                      disabled={!!mic || busy}
                      onClick={() => speak(c.better)}
                    >
                      Listen
                    </button>
                    <button className="btn secondary" onClick={() => saveRetry(c.better)}>
                      Save to retry list
                    </button>
                  </div>
                </div>
              ))}
              {latest.pronunciation ? (
                <div className="speaking-correction">
                  <strong>Pronunciation: {latest.pronunciation.word}</strong>
                  <p>{latest.pronunciation.cue}</p>
                  <div className="speaking-actions">
                    <button
                      className="btn secondary"
                      disabled={!!mic || busy}
                      onClick={() => speak(latest.pronunciation.word)}
                    >
                      Listen to word
                    </button>
                    <button
                      className="btn secondary"
                      onClick={() => saveRetry(latest.pronunciation.word)}
                    >
                      Save word
                    </button>
                  </div>
                </div>
              ) : (
                <p className="note">
                  {latest.clipReviewed
                    ? 'No clear pronunciation issue was identified in this clip.'
                    : 'Text review does not assess pronunciation.'}
                </p>
              )}
              <p>{latest.tip}</p>
              <div className="speaking-actions">
                <button
                  className="btn secondary"
                  disabled={!!mic || busy}
                  onClick={() =>
                    repeat(
                      latest.corrections?.[0]?.better ||
                        latest.pronunciation?.word ||
                        target ||
                        latest.text.slice(0, 180),
                      warmup,
                    )
                  }
                >
                  Try again
                </button>
                {warmup !== null && warmup + 1 < retry.length ? (
                  <button
                    className="btn"
                    disabled={!!mic || busy}
                    onClick={() => repeat(retry[warmup + 1], warmup + 1)}
                  >
                    Next saved item <ArrowRight size={16} />
                  </button>
                ) : warmup !== null ? (
                  <button
                    className="btn"
                    disabled={!!mic || busy}
                    onClick={() => {
                      switchTab('retry')
                      setTarget('')
                      setLatest(null)
                      setNotice('Warm-up complete.')
                    }}
                  >
                    Finish warm-up
                  </button>
                ) : (
                  <button className="btn" disabled={!!mic || busy} onClick={advance}>
                    Next question <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  )
}
