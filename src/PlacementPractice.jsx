import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw } from 'lucide-react'
import { Intro, Link, Select, useApp } from './ui.jsx'
import {
  PLACEMENT_ALL,
  PLACEMENT_LEVELS,
  PLACEMENT_SIZE,
  placementSubjects,
  placementLevel,
  placementStats,
  placementAnswerKey,
  placementProgress,
} from './placementLevels.mjs'

const phase = (n) =>
  n <= 10 ? 'Foundations' : n <= 25 ? 'Applied' : n <= 40 ? 'Intermediate' : 'Advanced'
const levelNumbers = Array.from({ length: PLACEMENT_LEVELS }, (_, i) => i + 1)

export function Practice() {
  const { data, patch } = useApp()
  const answers = data.placementAnswers || {}
  const [subject, setSubject] = useState(PLACEMENT_ALL)
  const [selection, setSelection] = useState(null)
  const { completed, recommended } = useMemo(
    () => placementProgress(subject, answers),
    [subject, answers],
  )
  const level = selection?.level ?? recommended ?? PLACEMENT_LEVELS
  const questions = placementLevel(subject, level)
  const { attempted, correct, firstPending, complete } = placementStats(questions, subject, answers)
  const n = Math.min(selection?.question ?? Math.max(0, firstPending), questions.length - 1)
  const firstMistake = complete
    ? questions.findIndex((q) => answers[placementAnswerKey(subject, q)] !== q.answer)
    : -1
  const item = questions[n]
  const key = placementAnswerKey(subject, item)
  const value = answers[key]
  const move = (question) => setSelection({ level, question })
  const open = (tier) => {
    const progress = placementStats(placementLevel(subject, tier), subject, answers)
    setSelection({ level: tier, question: Math.max(0, progress.firstPending) })
  }
  function choose(i) {
    if (value !== undefined) return
    const next = { ...answers, [key]: i }
    // Keep the current question on screen long enough to read its explanation.
    move(n)
    patch({ placementAnswers: next })
  }
  function reset() {
    if (
      !window.confirm(
        'Clear answers for this level only? Other levels and subjects will keep their progress.',
      )
    )
      return
    const next = { ...answers }
    for (const q of questions) delete next[placementAnswerKey(subject, q)]
    patch({ placementAnswers: next })
    move(0)
  }
  return (
    <>
      <Intro
        title="Placement prep"
        sub={
          '50 levels per subject · ' +
          PLACEMENT_SIZE +
          ' questions per level. Start anywhere or follow the recommended level. Progress stays in this browser.'
        }
      >
        <div className="actions">
          <Select
            label="Subject"
            options={placementSubjects}
            value={subject}
            onChange={(next) => {
              setSubject(next)
              setSelection(null)
            }}
          />
          <div className="select">
            <select
              aria-label="Placement level"
              value={level}
              onChange={(e) => open(Number(e.target.value))}
            >
              {levelNumbers.map((i) => (
                <option key={i} value={i}>
                  Level {i} · {phase(i)}
                  {completed.includes(i) ? ' (Completed)' : i === recommended ? ' (Recommended)' : ''}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </div>
        </div>
      </Intro>
      <div className="focus-area">
        <div className="between mb-4">
          <strong aria-live="polite">
            {correct} correct · {attempted} of {questions.length} attempted
          </strong>
          <button className="textlink" disabled={!attempted} onClick={reset}>
            <RotateCcw size={15} /> Reset level
          </button>
        </div>
        <progress max={questions.length} value={attempted} aria-label="Placement questions answered" />
        {!complete && recommended !== null && recommended !== level && (
          <button className="textlink mt-4" onClick={() => open(recommended)}>
            Recommended next: Level {recommended} <ArrowRight size={16} />
          </button>
        )}
        {complete && (
          <div className="panel padded between mt-4" role="status">
            <strong>
              {recommended === null ? 'All 50 levels complete' : 'Level ' + level + ' complete'}
            </strong>
            <div className="actions">
              {firstMistake >= 0 && (
                <button className="btn secondary" onClick={() => move(firstMistake)}>
                  Review first mistake
                </button>
              )}
              {recommended !== null && (
                <button className="btn" onClick={() => open(recommended)}>
                  Recommended next: Level {recommended} <ArrowRight />
                </button>
              )}
            </div>
          </div>
        )}
        <section className="panel padded stack mt-6" aria-label="Placement question">
          <span className="eyebrow">
            {item.subject} · Level {level} of {PLACEMENT_LEVELS} · Question {n + 1} of {questions.length}
          </span>
          <h2 className="whitespace-pre-wrap break-words">{item.question}</h2>
          <div className="optionlist big">
            {item.options.map((choice, i) => (
              <button
                key={i}
                disabled={value !== undefined}
                className={
                  value === undefined ? '' : i === item.answer ? 'right' : value === i ? 'wrong' : ''
                }
                onClick={() => choose(i)}
              >
                <span>{'ABCD'[i]}</span>
                <em className="not-italic whitespace-pre-wrap break-words min-w-0">{choice}</em>
                {value !== undefined && i === item.answer && <Check className="ml-auto" size={17} />}
              </button>
            ))}
          </div>
          {value !== undefined && (
            <div className="inset" role="status">
              <strong>
                {value === item.answer ? 'Correct!' : 'Correct answer: ' + item.options[item.answer]}
              </strong>
              <p className="whitespace-pre-wrap">{item.explanation}</p>
            </div>
          )}
          <div className="between">
            <button className="btn secondary" disabled={n === 0} onClick={() => move(n - 1)}>
              <ArrowLeft /> Previous
            </button>
            {n < questions.length - 1 ? (
              <button className="btn" onClick={() => move(n + 1)}>
                Next question <ArrowRight />
              </button>
            ) : !complete ? (
              <button className="btn" onClick={() => move(firstPending)}>
                First unanswered <ArrowRight />
              </button>
            ) : null}
          </div>
        </section>
        <div className="actions mt-5">
          <Link to="interview" className="textlink">
            Practise a spoken interview <ArrowRight size={16} />
          </Link>
          <Link to="roadmap" className="textlink">
            Open your placement plan <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </>
  )
}
