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
  Video,
  VideoOff,
} from 'lucide-react'
import { Field, Intro, Select } from './ui.jsx'
import { localReview, mergeTranscriptReview, spokenReviewSegments, topics } from './speakingCoach.mjs'
import { SpeakingGames } from './SpeakingGames.jsx'
import { speechPlan, speechTranscript, stopTracks } from './speakingMedia.mjs'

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
    [showAsha, setShowAsha] = useState(false),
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
  const [manualOpen, setManualOpen] = useState(false)
  const handsActive = !!handsPhase
  const showManual = !handsActive && (manualOpen || mode === 'interview' || !!target)
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
  const alive = useRef(false),
    cameraStream = useRef(null),
    video = useRef(null),
    cameraTicket = useRef(0)
  const recognizer = useRef(null)
  const recognitionCleanup = useRef(null)
  const finishMicrophone = useRef(null)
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
    recognitionCleanup.current?.()
    recognitionCleanup.current = null
    finishMicrophone.current = null
    const r = recognizer.current
    if (r) {
      recognizer.current = null
      r.onend = r.onerror = r.onresult = r.onspeechend = r.onspeechstart = null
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
    const handsPause = (notice, editable = false) => {
      pauseHandsFree(notice)
      if (editable) setManualOpen(true)
    }
    if (!Speech) {
      const notice = 'Dictation is not supported here. Try your keyboard mic or type your answer.'
      if (run) handsPause(notice, true)
      else setNotice(notice)
      return
    }
    if (!allow) {
      setShowDictationConsent(true)
      return
    }
    stopVoice()
    let line = '',
      preview = '',
      error = ''
    let pendingWords = false
    let r, settle, watchdog, endGrace
    let stopping = false
    const clearTimers = () => {
      clearTimeout(settle)
      clearTimeout(watchdog)
      clearTimeout(endGrace)
    }
    const current = () => recognizer.current === r && (!run || handsRun.current === run)
    const finish = (forced = false) => {
      if (!current()) return
      clearTimers()
      recognitionCleanup.current = null
      finishMicrophone.current = null
      recognizer.current = null
      r.onend = r.onerror = r.onresult = r.onspeechend = r.onspeechstart = null
      if (forced) {
        try {
          r.abort()
        } catch {}
      }
      setMic('')
      if (run) {
        if (!line || pendingWords) {
          handsPause(
            preview
              ? 'I only caught part of that. Edit the transcript, then tap Get feedback.'
              : 'I didn’t catch that. Try the mic again or type.',
            true,
          )
          return
        }
        if (forced) {
          handsTimer.current = setTimeout(() => {
            if (handsRun.current === run) submitLatest.current?.(line, run)
          }, 240)
        } else submitLatest.current?.(line, run)
      } else if (!error) {
        setNotice(
          line || preview
            ? 'Check the transcript, then tap Get feedback.'
            : 'I didn’t catch that. Try dictation again or type.',
        )
      }
    }
    const requestStop = () => {
      if (!current() || stopping) return
      stopping = true
      // Some mobile engines deliver a final result without firing onend.
      endGrace = setTimeout(() => finish(true), 1800)
      try {
        r.stop()
      } catch {
        finish(true)
      }
    }
    const settleAfter = (ms) => {
      clearTimeout(settle)
      settle = setTimeout(requestStop, ms)
    }
    try {
      r = new Speech()
      r.lang = 'en-IN'
      r.interimResults = !!run
      r.continuous = false
      r.onresult = (event) => {
        if (!current()) return
        const result = speechTranscript(event.results)
        line = result.final
        preview = result.draft
        pendingWords = result.pending
        if (preview)
          setDraft(run ? preview : [draft.trim(), preview].filter(Boolean).join(' ').slice(0, 2000))
        if (run && !stopping) {
          if (line && !result.pending) settleAfter(1000)
          else clearTimeout(settle)
        }
      }
      r.onspeechstart = () => clearTimeout(settle)
      r.onspeechend = () => {
        if (run && !stopping) settleAfter(600)
      }
      r.onerror = (event) => {
        if (!current() || event.error === 'aborted') return
        error =
          event.error === 'no-speech'
            ? 'I didn’t hear an answer. Try the mic again or type.'
            : 'Mic could not start. Check browser permission, then tap Dictate answer or type.'
        if (run) handsPause(error, true)
        else {
          clearMic()
          setNotice(error)
        }
      }
      r.onend = () => finish(false)
      recognizer.current = r
      recognitionCleanup.current = clearTimers
      if (run) finishMicrophone.current = requestStop
      setNotice('')
      setMic('dictation')
      if (run) {
        setHandsPhase('listening')
        watchdog = setTimeout(requestStop, 25000)
      }
      r.start()
    } catch {
      clearMic()
      if (run)
        handsPause(
          'This browser could not start the mic automatically. Tap Dictate answer or type.',
          true,
        )
      else setNotice('Could not start dictation. You can type instead.')
    }
  }
  function newSession(nextTopic = topic, index = startIndex) {
    pauseHandsFree()
    setWarmup(null)
    setShowDictationConsent(false)
    setAskingHandsConsent(false)
    setTopic(nextTopic)
    setManualOpen(false)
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
    setManualOpen(true)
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
      setManualOpen(true)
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
    setManualOpen(false)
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
        review = mergeTranscriptReview(review, result)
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
        <div className="speaking-stack talk-conversation">
          <div className="talk-top">
            <div className="talk-avatar">
              <img src="/asha.webp" alt="" width={46} height={46} />
              <div>
                <strong>Asha</strong>
                <p className="note">
                  {cloudConsent && cloudAvailable ? 'AI text feedback on' : 'Browser feedback'}
                </p>
              </div>
            </div>
            <div className="speaking-actions talk-video-controls">
              <button
                className="btn secondary"
                aria-expanded={showAsha}
                onClick={() => setShowAsha((shown) => !shown)}
              >
                {showAsha ? <VideoOff size={16} /> : <Video size={16} />}
                {showAsha ? 'Hide Asha' : 'Show Asha'}
              </button>
              <button className="btn secondary" aria-expanded={camera} onClick={toggleCamera}>
                {camera ? <CameraOff size={16} /> : <Camera size={16} />}
                {camera ? 'Turn camera off' : 'Turn camera on'}
              </button>
            </div>
            <details className="speaking-settings talk-settings">
              <summary>Conversation settings</summary>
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
                      ['learn', 'After each answer'],
                      ['interview', 'After three answers'],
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
              {cloudAvailable ? (
                <label className="speaking-check">
                  <input
                    type="checkbox"
                    checked={cloudConsent}
                    disabled={handsActive || busy || !!mic}
                    onChange={(e) => setCloudConsent(e.target.checked)}
                  />
                  Use AI text feedback. Submitted transcripts and questions go to OpenRouter and its
                  model provider. No audio or video is sent by CareerHub. Avoid private details.
                </label>
              ) : (
                <p className="note">AI text feedback is unavailable. Browser feedback still works.</p>
              )}
              <label className="speaking-check">
                <input
                  type="checkbox"
                  checked={voiceOn}
                  disabled={handsActive}
                  onChange={(e) => {
                    setVoiceOn(e.target.checked)
                    if (!e.target.checked) stopVoice()
                  }}
                />
                Read replies aloud
              </label>
              <div className="speaking-options">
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
              </div>
              <div className="speaking-actions">
                <button
                  className="btn secondary"
                  disabled={handsActive || busy || !!mic}
                  onClick={() => speak('Hello. Let’s practise one sentence at a time.')}
                >
                  <Volume2 size={16} /> Preview voice
                </button>
                {dictationConsent && (
                  <button
                    className="btn secondary"
                    onClick={() => {
                      pauseHandsFree()
                      setDictationConsent(false)
                      setHandsConsent(false)
                    }}
                  >
                    Turn off dictation
                  </button>
                )}
              </div>
              <p className="note">
                Camera is a private preview. Dictation may use your browser’s speech service.
              </p>
            </details>
          </div>
          {(showAsha || camera) && (
            <div className="talk-video-grid">
              {showAsha && (
                <figure className="speaking-tile">
                  <picture>
                    <source media="(prefers-reduced-motion: reduce)" srcSet="/asha.webp" />
                    <img src={talking ? '/asha-speaking.webp' : '/asha.webp'} alt="" />
                  </picture>
                  <figcaption>
                    Asha <span>Animated avatar · Not a live feed</span>
                  </figcaption>
                </figure>
              )}
              {camera && (
                <figure className="speaking-tile">
                  <video ref={video} muted autoPlay playsInline aria-label="Your camera preview" />
                  <figcaption>
                    You <span>Private camera preview</span>
                  </figcaption>
                </figure>
              )}
            </div>
          )}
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
            <section className="panel padded speaking-stack talk-question-panel">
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
                {!handsActive && (
                  <button
                    className="btn secondary"
                    disabled={busy || !!mic}
                    onClick={() => speak(target || question)}
                  >
                    <Volume2 size={16} /> Listen
                  </button>
                )}
              </div>
              {mode === 'learn' && !target && (
                <>
                  <div className="speaking-actions">
                    {handsActive ? (
                      <>
                        <button
                          className="btn secondary"
                          onClick={() => {
                            pauseHandsFree('Hands-free paused.')
                            if (draft.trim()) setManualOpen(true)
                          }}
                        >
                          Pause hands-free
                        </button>
                        {handsPhase === 'listening' && (
                          <button className="btn secondary" onClick={() => finishMicrophone.current?.()}>
                            Finish answer
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          className="btn"
                          disabled={busy || !!mic || !!draft.trim()}
                          onClick={() => startHandsFree()}
                        >
                          <Mic size={16} /> Start hands-free
                        </button>
                        {!showManual && (
                          <button
                            className="btn secondary"
                            disabled={busy}
                            onClick={() => {
                              setAskingHandsConsent(false)
                              setManualOpen(true)
                            }}
                          >
                            Type or use mic
                          </button>
                        )}
                      </>
                    )}
                  </div>
                  {handsActive ? (
                    <div className="talk-status">
                      <strong role="status">
                        {
                          {
                            question: 'Asha is asking',
                            listening: 'Your turn: speak now',
                            checking: 'Checking your answer',
                            feedback: 'Asha is explaining',
                          }[handsPhase]
                        }
                      </strong>
                      {draft && (
                        <p>
                          <strong>Heard:</strong> {draft}
                        </p>
                      )}
                      {handsPhase === 'listening' && !draft && (
                        <p className="note">Speak one or two sentences, then pause.</p>
                      )}
                    </div>
                  ) : (
                    !showManual &&
                    !askingHandsConsent && (
                      <p className="note">
                        Listen to Asha, speak your answer, then hear a correction and the next question.
                      </p>
                    )
                  )}
                  {askingHandsConsent && !handsActive && (
                    <div className="speaking-correction">
                      <p>
                        Hands-free submits your transcript when you stop speaking. The browser may use
                        its speech service. If AI is on, CareerHub sends only the question and
                        transcript, never audio or video.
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
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              {showManual && (
                <>
                  <Field
                    label="Your answer"
                    area
                    rows={3}
                    maxLength={2000}
                    value={draft}
                    placeholder="Type or dictate your answer in English."
                    onChange={setDraft}
                    disabled={!!mic || busy}
                  />
                  <div className="speaking-actions">
                    <button className="btn secondary" disabled={busy} onClick={() => dictate()}>
                      {mic ? <Square size={15} /> : <Mic size={16} />}
                      {mic ? 'Stop dictation' : 'Dictate answer'}
                    </button>
                    <button
                      className="btn"
                      onClick={() => submit()}
                      disabled={busy || !!mic || !draft.trim()}
                    >
                      {busy
                        ? 'Checking text…'
                        : mode === 'interview' && !target
                          ? 'Submit answer'
                          : 'Get feedback'}
                    </button>
                    {draft.trim() && (
                      <button
                        className="btn secondary"
                        disabled={busy || !!mic}
                        onClick={() => setDraft('')}
                      >
                        Clear draft
                      </button>
                    )}
                  </div>
                  {mic && (
                    <p className="note" role="status">
                      Listening for dictation…
                    </p>
                  )}
                  {showDictationConsent && (
                    <div className="speaking-correction">
                      <p>
                        Browser dictation puts your speech into editable text. Your browser may use its
                        speech service.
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
                </>
              )}
              {talking && !handsActive && (
                <button className="btn secondary" onClick={stopVoice}>
                  Stop voice
                </button>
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
                    setManualOpen(false)
                  }}
                >
                  Back to conversation
                </button>
              )}
              {!target && !handsActive && !latest && mode === 'learn' && showManual && (
                <button
                  className="btn secondary"
                  disabled={busy || !!mic || !!draft.trim()}
                  onClick={() => newSession(topic, startIndex + 1)}
                >
                  Different question
                </button>
              )}
            </section>
          )}
          {latest && !recap && (
            <section
              ref={reviewPanel}
              tabIndex={-1}
              className="panel padded speaking-stack talk-feedback"
              aria-live="polite"
            >
              <div className="speaking-question">
                <div>
                  <small>{latest.source}</small>
                  <h2>Asha’s feedback</h2>
                </div>
                {!handsActive && (
                  <button
                    className="btn secondary"
                    disabled={busy || !!mic}
                    onClick={() => speak(correctionSpeech(latest), feedbackLocale)}
                  >
                    <Volume2 size={16} /> Read feedback
                  </button>
                )}
              </div>
              <p className="talk-heard">
                <strong>{handsActive ? 'Last answer heard:' : 'Your answer:'}</strong> {latest.text}
              </p>
              {latest.corrections.length > 0 ? (
                latest.corrections.map((c, i) => (
                  <div className="speaking-correction" key={i}>
                    <strong>Try saying: {c.better}</strong>
                    <p className="note">Instead of: {c.original}</p>
                    <p>{c.why}</p>
                    {!handsActive && (
                      <div className="speaking-actions">
                        <button
                          className="btn secondary"
                          disabled={busy || !!mic}
                          onClick={() => speak([{ text: c.better, lang: 'en-IN', model: true }])}
                        >
                          Listen
                        </button>
                        <button className="btn secondary" onClick={() => saveRetry(c.better)}>
                          Save to retry list
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="talk-verdict">
                  <strong>No clear grammar problem in the transcript.</strong>
                </p>
              )}
              {!handsActive && latest.tip && <p>{latest.tip}</p>}
              {!handsActive && (
                <>
                  <p className="note">
                    This checks the transcript, not pronunciation. You can edit it in manual mode.
                  </p>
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
                      <button className="btn" disabled={!!mic || busy} onClick={advance}>
                        Next question <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      )}
    </>
  )
}
