import { createElement as h, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Mic, MicOff, Volume2 } from 'lucide-react'
import { AI, Field, Intro, useApp } from './ui.jsx'
import {
  INTERVIEW_LEVEL_COUNT,
  INTERVIEW_LEVEL_SIZE,
  interviewLevels,
  interviewRecommended,
  normalizeInterviewProgress,
} from './interviewLevels.mjs'

export function Interview() {
  const { data, patch, toast } = useApp()
  const progress = normalizeInterviewProgress(data.interviewProgress)
  const recommended = interviewRecommended(progress)
  const { selected } = progress
  const level = interviewLevels[selected - 1]
  const { current, done } = progress.levels[selected] || { current: 0, done: [] }
  const prompt = level.prompts[current]
  const practiced = done.includes(current)
  const finished = done.length === INTERVIEW_LEVEL_SIZE
  const totalFinished = interviewLevels.filter(
    (item) => progress.levels[item.number]?.done.length === INTERVIEW_LEVEL_SIZE,
  ).length
  const [draft, setDraft] = useState({ id: '', text: '', reviewed: false })
  const answer = draft.id === prompt.id ? draft.text : ''
  const reviewed = draft.id === prompt.id && draft.reviewed
  const [mic, setMic] = useState(false)
  const control = useRef(null)
  const heading = useRef(null)
  const recap = useRef(null)
  const focusNext = useRef(false)

  const stopSound = () => {
    const recognition = control.current
    control.current = null
    if (recognition) {
      recognition.onresult = recognition.onend = recognition.onerror = null
      try {
        recognition.abort()
      } catch {}
    }
    window.speechSynthesis?.cancel()
  }
  useEffect(() => () => stopSound(), [])
  useEffect(() => {
    if (focusNext.current) {
      focusNext.current = false
      heading.current?.focus()
    }
  }, [prompt.id])

  const updateDraft = (text, wasReviewed = false) => {
    setDraft({ id: prompt.id, text, reviewed: wasReviewed })
  }
  const go = (number, index) => {
    if (!Number.isInteger(number) || number < 1 || number > INTERVIEW_LEVEL_COUNT) return
    stopSound()
    setMic(false)
    const next = progress.levels[number] || { current: 0, done: [] }
    const nextIndex = index ?? next.current
    if (number !== selected || nextIndex !== current) focusNext.current = true
    setDraft({ id: '', text: '', reviewed: false })
    patch({
      interviewProgress: {
        selected: number,
        levels: { ...progress.levels, [number]: { ...next, current: nextIndex } },
      },
    })
  }

  const finishQuestion = () => {
    if (!reviewed || !answer.trim() || mic || practiced) return
    const completed = [...done, current].sort((a, b) => a - b)
    let next = current
    if (completed.length < INTERVIEW_LEVEL_SIZE) {
      for (let step = 1; step < INTERVIEW_LEVEL_SIZE; step++) {
        const candidate = (current + step) % INTERVIEW_LEVEL_SIZE
        if (!completed.includes(candidate)) {
          next = candidate
          break
        }
      }
    }
    if (next !== current) {
      stopSound()
      setMic(false)
      focusNext.current = true
      setDraft({ id: '', text: '', reviewed: false })
    }
    patch({
      interviewProgress: {
        selected,
        levels: { ...progress.levels, [selected]: { current: next, done: completed } },
      },
    })
    if (completed.length === INTERVIEW_LEVEL_SIZE) {
      requestAnimationFrame(() => recap.current?.focus())
      toast(`Interview level ${selected} complete.`)
    }
  }
  const playQuestion = () => {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return
    window.speechSynthesis.cancel()
    const speech = new SpeechSynthesisUtterance(prompt.question)
    speech.lang = 'en-IN'
    speech.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted')
        toast('Speech playback unavailable.')
    }
    window.speechSynthesis.speak(speech)
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const record = () => {
    if (mic) {
      stopSound()
      setMic(false)
      return
    }
    try {
      const recognition = new Recognition()
      control.current = recognition
      recognition.lang = 'en-IN'
      recognition.onresult = (event) => {
        if (control.current !== recognition) return
        const transcript = Array.from(event.results, (part) => part[0].transcript).join(' ')
        setDraft((previous) => ({
          id: prompt.id,
          text: ((previous.id === prompt.id ? previous.text : '') + ' ' + transcript)
            .trim()
            .slice(0, 4000),
          reviewed: false,
        }))
      }
      recognition.onend = () => {
        if (control.current === recognition) control.current = null
        setMic(false)
      }
      recognition.onerror = () => {
        toast('Voice input unavailable. You can type your answer.')
        setMic(false)
      }
      recognition.start()
      setMic(true)
    } catch {
      control.current = null
      toast('Use text input in this browser.')
    }
  }

  return (
    <>
      <Intro
        title="Interview Practice"
        sub="50 levels, 20 prompts per level. Type or dictate an answer, then compare it with the guide. No camera needed."
      >
        <div className="select max-w-full">
          <select
            aria-label="Interview level"
            value={selected}
            onChange={(event) => go(Number(event.target.value))}
          >
            {interviewLevels.map((item) => {
              const complete = progress.levels[item.number]?.done.length === INTERVIEW_LEVEL_SIZE
              return (
                <option key={item.number} value={item.number}>
                  {item.number} · {item.track} · {item.title}
                  {complete ? ' (Completed)' : item.number === recommended ? ' (Recommended)' : ''}
                </option>
              )
            })}
          </select>
          <ChevronDown size={15} />
        </div>
      </Intro>
      <div className="focus-area panel padded stack">
        <div className="between flex-wrap gap-2">
          <span className="eyebrow">
            Level {selected} of {INTERVIEW_LEVEL_COUNT} · {level.track} · {level.difficulty}
          </span>
          <span className="note">
            {totalFinished} of {INTERVIEW_LEVEL_COUNT} levels complete
            {finished ? ' · Completed' : selected === recommended ? ' · Recommended' : ''}
          </span>
        </div>
        {!finished && recommended !== null && recommended !== selected && (
          <button className="textlink self-start" onClick={() => go(recommended)}>
            Recommended next: Level {recommended} · {interviewLevels[recommended - 1].track}
            <ArrowRight size={16} />
          </button>
        )}
        <div className="stack">
          <p className="note" aria-live="polite">
            {done.length} of {INTERVIEW_LEVEL_SIZE} practised · progress saved on this device
          </p>
          <progress
            max={INTERVIEW_LEVEL_SIZE}
            value={done.length}
            aria-label="Interview level progress"
          />
        </div>
        {finished && (
          <section className="inset stack" aria-label="Level complete" tabIndex={-1} ref={recap}>
            <strong>
              <Check size={17} className="inline" /> Level {selected} complete
            </strong>
            <p className="note">
              {recommended !== null
                ? 'You can review these prompts or continue with the recommended level.'
                : 'You have finished all 50 levels. Revisit a prompt whenever you like.'}
            </p>
            {recommended !== null && (
              <div className="actions">
                <button className="btn" onClick={() => go(recommended)}>
                  Recommended next: Level {recommended} <ArrowRight />
                </button>
              </div>
            )}
          </section>
        )}
        <div className="between flex-wrap gap-2">
          <span className="eyebrow">
            Question {current + 1} of {INTERVIEW_LEVEL_SIZE}
            {practiced ? ' · Practised' : ''}
          </span>
          {window.speechSynthesis && (
            <button className="textlink" onClick={playQuestion}>
              <Volume2 size={16} /> Read aloud
            </button>
          )}
        </div>
        <div className="inset stack">
          <strong>{level.title}</strong>
          <p>{level.context}</p>
        </div>
        <h2 tabIndex={-1} ref={heading}>
          {prompt.question}
        </h2>
        <Field
          area
          rows={6}
          label="Your answer"
          value={answer}
          onChange={(text) => updateDraft(text)}
          maxLength={4000}
          placeholder="Explain your approach with a concrete example…"
        />
        <p className="note">
          Only completion is saved, not the text of your answer.
          {Recognition && ' Optional dictation may send audio to your browser’s speech service.'}
        </p>
        <div className="actions">
          {Recognition && (
            <button className="btn secondary" onClick={record}>
              {mic ? <MicOff /> : <Mic />} {mic ? 'Stop' : 'Dictate'}
            </button>
          )}
          <button
            className="btn"
            disabled={!answer.trim() || mic}
            onClick={() => updateDraft(answer, true)}
          >
            Review answer
          </button>
          <button
            className="btn secondary"
            disabled={current === 0}
            onClick={() => go(selected, current - 1)}
          >
            <ArrowLeft /> Previous question
          </button>
          <button
            className="btn secondary"
            disabled={current === INTERVIEW_LEVEL_SIZE - 1}
            onClick={() => go(selected, current + 1)}
          >
            Next question <ArrowRight />
          </button>
        </div>
        {reviewed && (
          <div className="inset stack" aria-label="Answer review">
            <h3>Compare your answer</h3>
            <p>{prompt.guide}</p>
            <p className="note">
              Self-review only: this guide does not grade your answer or predict an interview result.
            </p>
            <div className="actions">
              {!practiced && (
                <button className="btn" onClick={finishQuestion}>
                  <Check /> Mark practised
                </button>
              )}
            </div>
            <AI
              key={prompt.id}
              task="interview"
              label="Get optional AI feedback"
              text={prompt.question + '\n' + answer}
            />
          </div>
        )}
      </div>
    </>
  )
}
