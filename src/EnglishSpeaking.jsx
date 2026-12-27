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
import { preferredVoice, stopTracks } from './speakingMedia.mjs'

import { SPEAKING_RETRY_KEY as RETRY_KEY } from './workspaceStorage.mjs'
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
  const [dictationConsent, setDictationConsent] = useState(false)
  const [showDictationConsent, setShowDictationConsent] = useState(false)
  const [mic, setMic] = useState('')
  const [voiceSpeed, setVoiceSpeed] = useState('natural')
  const [notice, setNotice] = useState('')
  const [cloudAvailable, setCloudAvailable] = useState(false)
  const [cloudConsent, setCloudConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const alive = useRef(false),
    cameraStream = useRef(null),
    video = useRef(null),
    cameraTicket = useRef(0)
  const recognizer = useRef(null)
  const reviewRequest = useRef(null)
  const reviewPanel = useRef(null)
  const speakingId = useRef(0),
    speakingTimeout = useRef(null)
  const stopVoice = () => {
    ++speakingId.current
    clearTimeout(speakingTimeout.current)
    window.speechSynthesis?.cancel()
    if (alive.current) setTalking(false)
  }
  function clearMic() {
    const r = recognizer.current
    if (r) {
      recognizer.current = null
      r.onend = r.onerror = r.onresult = null
      try {
        r.abort()
      } catch {}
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
  function cancelReview() {
    reviewRequest.current?.abort()
    reviewRequest.current = null
    if (alive.current) setBusy(false)
  }
  function closeMedia() {
    cancelReview()
    clearMic()
    stopCamera()
    stopVoice()
  }
  useEffect(() => {
    alive.current = true
    const availability = new AbortController()
    fetch('/api/speaking-text', { signal: availability.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (alive.current && !availability.signal.aborted) setCloudAvailable(data?.available === true)
      })
      .catch(() => {})
    const synth = window.speechSynthesis
    const update = () =>
      setVoices(synth?.getVoices().filter((v) => v.localService && /^en/i.test(v.lang)) || [])
    update()
    synth?.addEventListener('voiceschanged', update)
    const onStorage = (event) => {
      if (event.storageArea === window.localStorage && (event.key === RETRY_KEY || event.key === null)) {
        setRetry(readList())
        setWarmup(null)
      }
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('pagehide', closeMedia)
    return () => {
      alive.current = false
      availability.abort()
      closeMedia()
      synth?.removeEventListener('voiceschanged', update)
      window.removeEventListener('storage', onStorage)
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
    utterance.rate = voiceSpeed === 'slow' ? 0.72 : 0.91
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
  function dictate(allow = dictationConsent) {
    if (reviewRequest.current) return
    if (mic === 'dictation') {
      recognizer.current?.stop()
      return
    }
    if (!Speech) {
      setNotice('Dictation is not supported here. Try your phone keyboard’s mic or type your answer.')
      return
    }
    if (!allow) {
      setShowDictationConsent(true)
      return
    }
    stopVoice()
    const r = new Speech()
    r.lang = 'en-IN'
    let heard = false
    r.interimResults = false
    r.continuous = false
    r.onresult = (e) => {
      if (recognizer.current !== r) return
      const line = Array.from(e.results)
        .filter((x) => x.isFinal)
        .map((x) => x[0]?.transcript || '')
        .join(' ')
        .trim()
      if (line) {
        heard = true
        setDraft((prev) => (prev ? prev + ' ' + line : line).slice(0, 2000))
        setNotice('Dictation added. Check or edit the transcript before getting feedback.')
      }
    }
    r.onerror = (e) => {
      if (recognizer.current === r && e.error !== 'aborted') {
        heard = true
        setNotice(
          e.error === 'no-speech'
            ? 'No speech detected. Try again or type.'
            : 'Dictation could not start. Check mic permissions or type.',
        )
      }
    }
    r.onend = () => {
      if (recognizer.current === r) {
        recognizer.current = null
        setMic('')
        if (!heard) setNotice('Nothing was transcribed. Try dictation again or type your answer.')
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
  function newSession(nextTopic = topic, index = startIndex) {
    cancelReview()
    clearMic()
    stopVoice()
    setWarmup(null)
    setShowDictationConsent(false)
    setTopic(nextTopic)
    setStartIndex(index)
    setPrompt('')
    setDraft('')
    setTarget('')
    setHistory([])
    setLatest(null)
    setRecap(false)
    setNotice('')
  }
  function repeat(text, warmupIndex = null) {
    cancelReview()
    clearMic()
    stopVoice()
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
    setShowDictationConsent(false)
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
    [...result.corrections.flatMap((c) => ['Try saying: ' + c.better + '.', c.why]), result.tip]
      .filter(Boolean)
      .join(' ')
  function nextPrompt(preferred) {
    const seen = new Set([question, ...history.map((turn) => turn.question)])
    if (preferred && !seen.has(preferred)) return preferred
    for (let offset = 1; offset <= opening.length; offset++) {
      const candidate = opening[(startIndex + history.length + offset) % opening.length]
      if (!seen.has(candidate)) return candidate
    }
    return opening[(startIndex + history.length + 1) % opening.length]
  }
  async function submit() {
    const text = draft.trim(),
      isRetry = !!target
    if (mic || busy || reviewRequest.current || !text || !question) return
    setNotice('')
    stopVoice()
    let review = localReview(text, topic, language)
    let source = 'Browser grammar check'
    if (!isRetry && cloudAvailable && cloudConsent) {
      const controller = new AbortController()
      reviewRequest.current = controller
      setBusy(true)
      const timeout = setTimeout(() => controller.abort(), 14500)
      try {
        const r = await fetch('/api/speaking-text', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json', 'X-CareerHub': '1' },
          body: JSON.stringify({ consent: true, answer: text, question, language }),
        })
        if (!r.ok) throw Error('AI unavailable')
        const result = await r.json()
        if (!Array.isArray(result?.corrections) || !result.tip || !result.followup)
          throw Error('AI unavailable')
        review = result
        source = 'AI text feedback'
      } catch {
        if (alive.current && reviewRequest.current === controller)
          setNotice('AI text feedback unavailable. Using browser feedback for this answer.')
      } finally {
        clearTimeout(timeout)
      }
      if (!alive.current || reviewRequest.current !== controller) return
      reviewRequest.current = null
      setBusy(false)
    }
    const turn = { ...review, text, question, source }
    if (isRetry) {
      const same = normalize(text) === normalize(target)
      turn.tip =
        (same
          ? language === 'hi'
            ? 'Text practice line se match karta hai. '
            : 'The text matches the practice line. '
          : (language === 'hi'
              ? 'Is practice line se apna text compare karo: '
              : 'Compare your text with the practice line: ') +
            target +
            '. ') + (turn.tip || '')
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
      const next = nextPrompt(turn.followup)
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
    const next = nextPrompt(latest?.followup)
    setLatest(null)
    setTarget('')
    setPrompt(next)
    setDraft('')
    if (voiceOn) speak(next)
  }
  useEffect(() => {
    if ((latest || recap) && tab === 'coach') reviewPanel.current?.focus()
  }, [latest, recap, tab])
  const recapLines = [
    ...new Set(
      history.flatMap((r) =>
        [...(r.corrections || []).map((c) => c.better + '. ' + c.why), r.tip].filter(Boolean),
      ),
    ),
  ].slice(0, 3)
  return (
    <>
      <Intro
        title="English Speaking Practice"
        sub="Listen, speak or type, then revise your answer. No account or API key needed."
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
              <Select
                label="Playback speed"
                value={voiceSpeed}
                options={[
                  ['natural', 'Normal playback'],
                  ['slow', 'Slow playback'],
                ]}
                onChange={setVoiceSpeed}
              />
              <p className="note">
                Basic grammar feedback runs in this browser. Dictation is optional and may use your
                browser’s speech service. CareerHub does not upload or save your voice or camera.
              </p>
              {dictationConsent && (
                <button
                  className="btn secondary"
                  onClick={() => {
                    clearMic()
                    setDictationConsent(false)
                  }}
                >
                  Turn off dictation
                </button>
              )}
            </details>
          </section>
          {recap && !target ? (
            <section ref={reviewPanel} tabIndex={-1} className="panel padded speaking-stack">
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
                .flatMap((x) => [...(x.corrections || []).map((c) => c.better)])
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
                  disabled={busy || !!mic}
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
                disabled={!!mic || busy}
              />
              {!target &&
                (cloudAvailable ? (
                  <label className="speaking-check">
                    <input
                      type="checkbox"
                      checked={cloudConsent}
                      disabled={busy || !!mic}
                      onChange={(e) => setCloudConsent(e.target.checked)}
                    />
                    Use AI text feedback. Submit sends the question and edited answer to OpenRouter and
                    its model provider. No mic audio or video is sent by CareerHub. Avoid private
                    details.
                  </label>
                ) : (
                  <p className="note">
                    AI text feedback is unavailable. Browser feedback still works without a key.
                  </p>
                ))}
              <div className="speaking-actions">
                <button className="btn secondary" disabled={busy} onClick={() => dictate()}>
                  {mic ? <Square size={15} /> : <Mic size={16} />}
                  {mic ? 'Stop dictation' : 'Dictate answer'}
                </button>
                <button className="btn" onClick={submit} disabled={busy || !!mic || !draft.trim()}>
                  {busy
                    ? 'Checking text…'
                    : mode === 'interview' && !target
                      ? 'Submit answer'
                      : 'Get feedback'}
                  <ArrowRight size={16} />
                </button>
              </div>
              {showDictationConsent && (
                <div className="speaking-correction">
                  <p>
                    Dictation turns speech into editable text. Your browser may send speech to its
                    recognition service. CareerHub checks only the final text, not pronunciation.
                  </p>
                  <div className="speaking-actions">
                    <button
                      className="btn"
                      onClick={() => {
                        setDictationConsent(true)
                        setShowDictationConsent(false)
                        dictate(true)
                      }}
                    >
                      Allow and start
                    </button>
                    <button className="btn secondary" onClick={() => setShowDictationConsent(false)}>
                      Keep typing
                    </button>
                  </div>
                </div>
              )}
              {mic && (
                <p className="note" role="status">
                  Listening for dictation…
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
            <section
              ref={reviewPanel}
              tabIndex={-1}
              className="panel padded speaking-stack"
              aria-live="polite"
            >
              <div className="speaking-question">
                <div>
                  <small>{latest.source}</small>
                  <h2>Asha’s feedback</h2>
                </div>
                <button
                  className="btn secondary"
                  disabled={busy || !!mic}
                  onClick={() => speak(correctionSpeech(latest), language === 'hi' ? 'hi-IN' : 'en-IN')}
                >
                  <Volume2 size={16} />
                  Read feedback
                </button>
              </div>
              <p className="note">
                Your answer:
                {latest.text}
              </p>
              {latest.corrections?.map((c, i) => (
                <div className="speaking-correction" key={i}>
                  <span>
                    {c.original} → <strong>{c.better}</strong>
                  </span>
                  <p>{c.why}</p>
                  <div className="speaking-actions">
                    <button className="btn secondary" disabled={!!mic} onClick={() => speak(c.better)}>
                      Listen
                    </button>
                    <button className="btn secondary" onClick={() => saveRetry(c.better)}>
                      Save to retry list
                    </button>
                  </div>
                </div>
              ))}
              <p className="note">Feedback is based on your text, not pronunciation.</p>
              <p>{latest.tip}</p>
              <div className="speaking-actions">
                <button
                  className="btn secondary"
                  disabled={busy || !!mic}
                  onClick={() =>
                    repeat(
                      latest.corrections?.[0]?.better || target || latest.text.slice(0, 180),
                      warmup,
                    )
                  }
                >
                  Try again
                </button>
                {warmup !== null && warmup + 1 < retry.length ? (
                  <button
                    className="btn"
                    disabled={!!mic}
                    onClick={() => repeat(retry[warmup + 1], warmup + 1)}
                  >
                    Next saved item <ArrowRight size={16} />
                  </button>
                ) : warmup !== null ? (
                  <button
                    className="btn"
                    disabled={!!mic}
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
                  <button className="btn" disabled={!!mic} onClick={advance}>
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
