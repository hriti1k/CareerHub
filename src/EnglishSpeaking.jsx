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
import { localReview, spokenReviewSegments, topics } from './speakingCoach.mjs'
import { SpeakingGames } from './SpeakingGames.jsx'
import { speechPlan, stopTracks } from './speakingMedia.mjs'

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
  const [voiceSpeed, setVoiceSpeed] = useState('clear')
  const [notice, setNotice] = useState('')
  const [cloudAvailable, setCloudAvailable] = useState(false)
  const [cloudConsent, setCloudConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [handsConsent, setHandsConsent] = useState(false)
  const [askingHandsConsent, setAskingHandsConsent] = useState(false)
  const [handsPhase, setHandsPhase] = useState('')
  const handsActive = !!handsPhase
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const alive = useRef(false),
    cameraStream = useRef(null),
    video = useRef(null),
    cameraTicket = useRef(0)
  const recognizer = useRef(null)
  const reviewRequest = useRef(null)
  const handsRun = useRef(0)
  const handsSequence = useRef(0)
  const handsTimer = useRef(null)
  const submitLatest = useRef(null)
  const dictateLatest = useRef(null)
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
  function pauseHandsFree(message = '') {
    handsRun.current = 0
    clearTimeout(handsTimer.current)
    if (alive.current) setHandsPhase('')
    cancelReview()
    clearMic()
    stopVoice()
    if (message && alive.current) setNotice(message)
  }
  function closeMedia() {
    pauseHandsFree()
    stopCamera()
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
      setVoices(
        synth?.getVoices().filter((v) => v.localService === true && /^en(?:[-_]|$)/i.test(v.lang)) || [],
      )
    update()
    synth?.addEventListener('voiceschanged', update)
    const onStorage = (event) => {
      if (event.storageArea === window.localStorage && (event.key === RETRY_KEY || event.key === null)) {
        setRetry(readList())
        setWarmup(null)
      }
    }
    window.addEventListener('storage', onStorage)
    const onVisibility = () => {
      if (document.hidden && handsRun.current) {
        pauseHandsFree('Hands-free paused when you left the page.')
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', closeMedia)
    return () => {
      alive.current = false
      availability.abort()
      closeMedia()
      synth?.removeEventListener('voiceschanged', update)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', closeMedia)
    }
  }, [])
  useEffect(() => {
    if (camera && video.current) {
      video.current.srcObject = cameraStream.current
      video.current.play().catch(() => {})
    }
  }, [camera])
  const speak = (text, lang = 'en-IN', onComplete) => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setNotice('Voice playback is unavailable in this browser. You can still read Asha’s replies.')
      onComplete?.(false)
      return
    }
    stopVoice()
    const plan = speechPlan(text, window.speechSynthesis.getVoices(), {
      lang,
      choice: voiceChoice,
      speed: voiceSpeed,
    })
    if (!plan.length) {
      setNotice('No on-device voice is available for this reply. You can read the text below.')
      onComplete?.(false)
      return
    }
    const id = ++speakingId.current
    const current = () => alive.current && speakingId.current === id
    const complete = (ok) => {
      if (!current()) return
      ++speakingId.current
      clearTimeout(speakingTimeout.current)
      setTalking(false)
      if (!ok) {
        window.speechSynthesis.cancel()
        setNotice('Voice playback did not finish. Read the text or tap Listen again.')
      }
      onComplete?.(ok)
    }
    const play = (index) => {
      if (!current()) return
      const segment = plan[index]
      const utterance = new SpeechSynthesisUtterance(segment.text)
      utterance.lang = segment.voice.lang
      utterance.voice = segment.voice
      utterance.rate = segment.rate
      let ended = false
      utterance.onstart = () => {
        if (current()) setTalking(true)
      }
      utterance.onend = () => {
        if (!current() || ended) return
        ended = true
        clearTimeout(speakingTimeout.current)
        if (index + 1 === plan.length) complete(true)
        else speakingTimeout.current = setTimeout(() => play(index + 1), segment.pause)
      }
      utterance.onerror = () => {
        if (!ended) complete(false)
      }
      speakingTimeout.current = setTimeout(() => complete(false), 30000)
      try {
        window.speechSynthesis.speak(utterance)
      } catch {
        complete(false)
      }
    }
    play(0)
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
  function dictate(allow = dictationConsent, run = 0) {
    if (reviewRequest.current || (run && handsRun.current !== run)) return
    if (recognizer.current) {
      if (!run) recognizer.current.stop()
      return
    }
    if (!Speech) {
      const notice =
        'Dictation is not supported here. Try your phone keyboard’s mic or type your answer.'
      if (run) pauseHandsFree(notice)
      else setNotice(notice)
      return
    }
    if (!allow) {
      setShowDictationConsent(true)
      return
    }
    stopVoice()
    let line = '',
      error = ''
    let r
    try {
      r = new Speech()
      r.lang = 'en-IN'
      r.interimResults = false
      r.continuous = false
      r.onresult = (event) => {
        if (recognizer.current !== r || (run && handsRun.current !== run)) return
        line = Array.from(event.results)
          .filter((x) => x.isFinal)
          .map((x) => x[0]?.transcript || '')
          .join(' ')
          .trim()
          .slice(0, 2000)
        if (!line) return
        if (run) setDraft(line)
        else setDraft([draft.trim(), line].filter(Boolean).join(' ').slice(0, 2000))
      }
      r.onerror = (event) => {
        if (recognizer.current !== r || event.error === 'aborted') return
        error =
          event.error === 'no-speech'
            ? 'No speech detected. Start again, use Dictate answer, or type.'
            : 'Mic could not start. Check browser permission, or use Dictate answer or typing.'
        if (run) pauseHandsFree(error)
        else setNotice(error)
      }
      r.onend = () => {
        if (recognizer.current !== r) return
        recognizer.current = null
        setMic('')
        if (run && handsRun.current === run) {
          if (!line)
            return pauseHandsFree('No answer heard. Hands-free paused; you can start again or type.')
          submitLatest.current?.(line, run)
        } else if (!run && !error && line) {
          setNotice('Dictation added. Check or edit the transcript before getting feedback.')
        } else if (!run && !error) {
          setNotice('Nothing was transcribed. Try dictation again or type your answer.')
        }
      }
      recognizer.current = r
      setNotice('')
      setMic('dictation')
      if (run) setHandsPhase('listening')
      r.start()
    } catch {
      clearMic()
      if (run)
        pauseHandsFree('This browser could not start the mic automatically. Use Dictate answer or type.')
      else setNotice('Could not start dictation. You can type instead.')
    }
  }
  function newSession(nextTopic = topic, index = startIndex) {
    pauseHandsFree()
    setWarmup(null)
    setShowDictationConsent(false)
    setAskingHandsConsent(false)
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
    pauseHandsFree()
    setAskingHandsConsent(false)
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
    setAskingHandsConsent(false)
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
  const feedbackLocale = language === 'hi' ? 'hi-IN' : 'en-IN'
  const correctionSpeech = (result, max) => spokenReviewSegments(result, language, max)
  function afterVoiceTurn(run, ok, next) {
    if (handsRun.current !== run) return
    if (!ok) {
      pauseHandsFree('Asha’s voice is unavailable. Hands-free paused; use Dictate answer or type.')
      return
    }
    handsTimer.current = setTimeout(() => {
      if (handsRun.current === run && alive.current) next()
    }, 220)
  }
  function askAloud(text, run) {
    if (handsRun.current !== run) return
    setHandsPhase('question')
    speak(text, 'en-IN', (ok) => afterVoiceTurn(run, ok, () => dictateLatest.current?.(true, run)))
  }
  function startHandsFree(allowed = handsConsent) {
    if (handsRun.current || mode !== 'learn' || mic || busy || draft.trim()) return
    if (!Speech) {
      setNotice('Hands-free needs browser dictation. Try Chrome, your keyboard mic, or typing.')
      return
    }
    if (!allowed) {
      setShowDictationConsent(false)
      setAskingHandsConsent(true)
      return
    }
    setAskingHandsConsent(false)
    setDictationConsent(true)
    setVoiceOn(true)
    setNotice('')
    const run = ++handsSequence.current
    handsRun.current = run
    const start = latest ? nextPrompt(latest.followup) : question
    setPrompt(start)
    askAloud(start, run)
  }
  function nextPrompt(preferred) {
    const seen = new Set([question, ...history.map((turn) => turn.question)])
    if (preferred && !seen.has(preferred)) return preferred
    for (let offset = 1; offset <= opening.length; offset++) {
      const candidate = opening[(startIndex + history.length + offset) % opening.length]
      if (!seen.has(candidate)) return candidate
    }
    return opening[(startIndex + history.length + 1) % opening.length]
  }
  async function submit(override, run = 0) {
    const text = (override ?? draft).trim(),
      isRetry = !!target
    if (
      (!run && (mic || handsRun.current)) ||
      (run && run !== handsRun.current) ||
      busy ||
      reviewRequest.current ||
      !text ||
      !question
    )
      return
    setNotice('')
    if (run) setHandsPhase('checking')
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
    if (run && handsRun.current !== run) return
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
    if (run) {
      const next = nextPrompt(turn.followup)
      setHandsPhase('feedback')
      speak(correctionSpeech(turn, 1), feedbackLocale, (ok) =>
        afterVoiceTurn(run, ok, () => {
          setPrompt(next)
          askAloud(next, run)
        }),
      )
      return
    }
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
        [
          ...correctionSpeech(turn),
          {
            text:
              language === 'hi'
                ? 'Ab phir se bolo, ya agla sawaal kholo.'
                : 'Now try saying it again, or move to the next question.',
            lang: feedbackLocale,
          },
        ],
        feedbackLocale,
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
    submitLatest.current = submit
    dictateLatest.current = dictate
  })
  useEffect(() => {
    if ((latest || recap) && tab === 'coach' && !handsRun.current) reviewPanel.current?.focus()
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
                  disabled={handsActive}
                  onChange={(e) => {
                    setVoiceOn(e.target.checked)
                    if (!e.target.checked) stopVoice()
                  }}
                />{' '}
                Asha reads replies aloud
              </label>
              {talking && !handsActive && (
                <button className="btn secondary" onClick={stopVoice}>
                  Stop voice
                </button>
              )}
            </div>
            <details className="speaking-settings">
              <summary>Voice and privacy</summary>
              <p className="note">
                Video is never uploaded. Asha prefers a clearer on-device voice when available. English
                examples use an English voice, even with Hinglish explanations.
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
                  ['clear', 'Clear playback (default)'],
                  ['slow', 'Slower playback'],
                  ['normal', 'Normal playback'],
                ]}
                onChange={setVoiceSpeed}
              />
              <button
                className="btn secondary"
                disabled={handsActive || busy || !!mic}
                onClick={() =>
                  speak('Hello. I built a Java app. Let’s practise one sentence at a time.')
                }
              >
                <Volume2 size={16} /> Preview voice
              </button>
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
                  disabled={handsActive || busy || !!mic}
                  onClick={() => speak(target || question)}
                >
                  <Volume2 size={16} />
                  Listen
                </button>
              </div>
              {mode === 'learn' && !target && (
                <div className="speaking-correction">
                  <strong>Hands-free conversation</strong>
                  <p className="note">
                    Asha asks, the mic listens after she stops, and then Asha gives a spoken correction
                    or tip before the next question.
                  </p>
                  <div className="speaking-actions">
                    {handsActive ? (
                      <>
                        <button
                          className="btn secondary"
                          onClick={() => pauseHandsFree('Hands-free paused.')}
                        >
                          Pause hands-free
                        </button>
                        {handsPhase === 'listening' && (
                          <button className="btn secondary" onClick={() => recognizer.current?.stop()}>
                            Finish answer
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        className="btn secondary"
                        disabled={busy || !!mic || !!draft.trim()}
                        onClick={() => startHandsFree()}
                      >
                        <Mic size={16} /> Start hands-free
                      </button>
                    )}
                  </div>
                  {askingHandsConsent && !handsActive && (
                    <>
                      <p className="note">
                        The browser may send speech to its recognition service. Hands-free submits when
                        you stop speaking. If AI text feedback is on, the transcript and question go to
                        OpenRouter and its model provider. CareerHub never sends the audio or video.
                      </p>
                      <div className="speaking-actions">
                        <button
                          className="btn"
                          onClick={() => {
                            setHandsConsent(true)
                            startHandsFree(true)
                          }}
                        >
                          Allow mic and start
                        </button>
                        <button className="btn secondary" onClick={() => setAskingHandsConsent(false)}>
                          Keep manual
                        </button>
                      </div>
                    </>
                  )}
                  {handsActive && (
                    <p className="note" role="status">
                      {
                        {
                          question: 'Asha is asking. The mic is off.',
                          listening: 'Your turn. The mic is listening.',
                          checking: 'Checking your transcript. The mic is off.',
                          feedback: 'Asha is giving feedback. The mic is off.',
                        }[handsPhase]
                      }
                    </p>
                  )}
                </div>
              )}
              <Field
                label="Your answer"
                area
                rows={3}
                maxLength={2000}
                value={draft}
                placeholder="Use the mic or type in English."
                onChange={setDraft}
                disabled={handsActive || !!mic || busy}
              />
              {!target &&
                (cloudAvailable ? (
                  <label className="speaking-check">
                    <input
                      type="checkbox"
                      checked={cloudConsent}
                      disabled={handsActive || busy || !!mic}
                      onChange={(e) => setCloudConsent(e.target.checked)}
                    />
                    Use AI text feedback. Each submitted answer, including hands-free answers, and its
                    question go to OpenRouter and its model provider. No mic audio or video is sent by
                    CareerHub. Avoid private details.
                  </label>
                ) : (
                  <p className="note">
                    AI text feedback is unavailable. Browser feedback still works without a key.
                  </p>
                ))}
              <div className="speaking-actions">
                <button
                  className="btn secondary"
                  disabled={handsActive || busy}
                  onClick={() => dictate()}
                >
                  {mic ? <Square size={15} /> : <Mic size={16} />}
                  {mic ? 'Stop dictation' : 'Dictate answer'}
                </button>
                <button
                  className="btn"
                  onClick={() => submit()}
                  disabled={handsActive || busy || !!mic || !draft.trim()}
                >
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
              {mic && !handsActive && (
                <p className="note" role="status">
                  Listening for dictation…
                </p>
              )}
              {target && (
                <button
                  className="btn secondary"
                  disabled={handsActive || busy || !!mic}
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
                  disabled={handsActive || busy || !!mic}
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
                  disabled={handsActive || busy || !!mic}
                  onClick={() => speak(correctionSpeech(latest), feedbackLocale)}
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
                    <button
                      className="btn secondary"
                      disabled={handsActive || busy || !!mic}
                      onClick={() => speak([{ text: c.better, lang: 'en-IN', model: true }])}
                    >
                      Listen
                    </button>
                    <button className="btn secondary" onClick={() => saveRetry(c.better)}>
                      Save to retry list
                    </button>
                  </div>
                </div>
              ))}
              {handsActive && <p className="note">For: {latest.question}</p>}
              <p className="note">Feedback is based on your text, not pronunciation.</p>
              <p>{latest.tip}</p>
              <div className="speaking-actions">
                <button
                  className="btn secondary"
                  disabled={handsActive || busy || !!mic}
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
