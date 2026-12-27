import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  ChevronDown,
  Lightbulb,
  Mic,
  Puzzle,
  RotateCcw,
  Undo2,
  Volume2,
} from 'lucide-react'
import {
  correctArrangement,
  gameChallenges,
  gameModeTotal,
  gameTiles,
  resolvedGameAnswer,
  speakingGameLevels,
  speakingGameModes,
} from './speakingGames.mjs'

import { nextUnsolved, readGameProgress, writeGameProgress } from './speakingGameProgress.mjs'
import { SPEAKING_GAME_KEY } from './workspaceStorage.mjs'

const EMPTY = { selected: [], hinted: false, verdict: '', accepted: '' }

export function SpeakingGames({ speak, onRepeat }) {
  const uid = useId()
  const promptRef = useRef(null)
  const checkRef = useRef(null)
  const tileRefs = useRef(new Map())
  const [initial] = useState(readGameProgress)
  const [mode, setMode] = useState(initial.mode)
  const [level, setLevel] = useState(initial.level)
  const [solved, setSolved] = useState(initial.solved)
  const [saveFailed, setSaveFailed] = useState(false)
  const [index, setIndex] = useState(() =>
    Math.max(0, nextUnsolved(gameChallenges(initial.mode, initial.level), initial.solved)),
  )
  const [jump, setJump] = useState('')
  const [jumpError, setJumpError] = useState('')
  const [round, setRound] = useState(EMPTY)
  useEffect(() => {
    const sync = (event) => {
      if (
        event.storageArea === window.localStorage &&
        (event.key === SPEAKING_GAME_KEY || event.key === null)
      ) {
        setSolved(readGameProgress().solved)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  const challenges = gameChallenges(mode, level)
  const challenge = challenges[index]
  const completed = challenges.reduce((count, item) => count + Number(solved.has(item.id)), 0)
  const nextIndex = nextUnsolved(challenges, solved, index)
  const allSolved = completed === challenges.length
  const tiles = gameTiles(mode, challenge)
  const selected = round.selected.map((id) => tiles.find((tile) => tile.id === id)?.text)
  const isWord = mode === 'word'
  const unit = isWord ? 'letter' : 'word'
  const finished = round.verdict === 'correct' || round.verdict === 'shown'
  const ready = selected.length === tiles.length && !finished
  const practice = round.accepted || challenge.answer
  const progress = selected.length + '/' + tiles.length
  const candidate = selected.join(isWord ? '' : ' ')
  const feedback =
    round.verdict === 'wrong'
      ? 'Not quite. Undo a tile, or reset and try another order.'
      : round.verdict === 'correct'
        ? 'Correct! Now give it a try out loud.'
        : round.verdict === 'shown'
          ? 'Answer shown. Listen and try saying it yourself.'
          : ''

  const saveProgress = (nextMode, nextLevel, solvedId) => {
    try {
      const updated = writeGameProgress(window.localStorage, nextMode, nextLevel, solvedId)
      setSolved(updated)
      setSaveFailed(false)
      return updated
    } catch {
      const updated = solvedId ? new Set([...solved, solvedId]) : solved
      setSolved(updated)
      setSaveFailed(true)
      return updated
    }
  }
  const changeSet = (nextMode, nextLevel) => {
    if (mode === nextMode && level === nextLevel) return
    const updated = saveProgress(nextMode, nextLevel)
    setMode(nextMode)
    setLevel(nextLevel)
    setIndex(Math.max(0, nextUnsolved(gameChallenges(nextMode, nextLevel), updated)))
    setJump('')
    setJumpError('')
    setRound(EMPTY)
  }
  const goTo = (position) => {
    if (position === index) {
      setJump('')
      setJumpError('')
      return
    }
    setIndex(position)
    setJump('')
    setJumpError('')
    setRound(EMPTY)
    requestAnimationFrame(() => promptRef.current?.focus())
  }
  const submitJump = (event) => {
    event.preventDefault()
    const value = Number(jump)
    if (!/^\d+$/.test(jump.trim()) || value < 1 || value > challenges.length) {
      setJumpError('Enter a puzzle number from 1 to ' + challenges.length + '.')
      return
    }
    goTo(value - 1)
  }
  const add = (tile, event) => {
    if (finished || round.selected.includes(tile.id)) return
    const next = [...round.selected, tile.id]
    setRound({ ...round, selected: next, verdict: '' })
    if (event.detail === 0) {
      const available = tiles.find((option) => !next.includes(option.id))
      requestAnimationFrame(() => {
        if (available) tileRefs.current.get(available.id)?.focus()
        else checkRef.current?.focus()
      })
    }
  }
  const undo = () => {
    if (!round.selected.length || finished) return
    setRound({ ...round, selected: round.selected.slice(0, -1), verdict: '' })
  }
  const check = () => {
    if (!ready) return
    const verified = correctArrangement(mode, challenge, selected)
    if (verified) saveProgress(mode, level, challenge.id)
    setRound({
      ...round,
      verdict: verified ? 'correct' : 'wrong',
      accepted: verified ? resolvedGameAnswer(mode, challenge, selected) : '',
    })
  }

  return (
    <section className="panel speaking-games" aria-labelledby={uid + '-title'}>
      <div className="speaking-game-header">
        <span className="toolicon">
          <Puzzle size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 id={uid + '-title'}>Speaking games</h2>
          <p>Build the answer, hear it, then say it yourself.</p>
          <p className="note">
            {gameModeTotal('word') + gameModeTotal('sentence')} puzzles total · {gameModeTotal(mode)} in{' '}
            {isWord ? 'Word Builder' : 'Sentence Builder'}
          </p>
          <p className="note">
            {completed}/{challenges.length} solved at this difficulty
            {allSolved && ' · Level complete! You can replay any puzzle.'}
          </p>
          {saveFailed && <p className="note">Progress could not be saved in this browser.</p>}
        </div>
      </div>
      <div className="speaking-game-controls">
        <div className="tabs flex speaking-game-modes" role="group" aria-label="Speaking game">
          {speakingGameModes.map(([value, label]) => (
            <button
              className={value === mode ? 'current' : ''}
              key={value}
              type="button"
              aria-pressed={value === mode}
              onClick={() => changeSet(value, level)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="select">
          <select
            aria-label="Speaking games difficulty"
            value={level}
            onChange={(event) => changeSet(mode, event.target.value)}
          >
            {speakingGameLevels.map(([value, label]) => (
              <option key={value} value={value}>
                {label} ({gameChallenges(mode, value).length})
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </div>
      </div>

      <form className="speaking-game-jump" onSubmit={submitJump}>
        <label htmlFor={uid + '-jump'}>Jump to puzzle</label>
        <input
          id={uid + '-jump'}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={jump}
          onChange={(e) => {
            setJump(e.target.value)
            setJumpError('')
          }}
          aria-describedby={jumpError ? uid + '-error' : undefined}
          aria-invalid={!!jumpError}
          placeholder={'1–' + challenges.length}
        />
        <button className="btn secondary" type="submit">
          Go
        </button>
        {jumpError && (
          <small id={uid + '-error'} role="status">
            {jumpError}
          </small>
        )}
      </form>
      <div className="speaking-game-board">
        <div className="speaking-game-prompt">
          <span className="speaking-game-eyebrow">
            {isWord ? 'Word' : 'Sentence'} {index + 1} of {challenges.length}
            {solved.has(challenge.id) && ' · Solved'}
          </span>
          <h3 tabIndex={-1} ref={promptRef}>
            {challenge.clue}
          </h3>
          <p>Choose {unit}s in order.</p>
        </div>
        <div className="speaking-game-answer" aria-label="Your arrangement">
          <span className="speaking-game-eyebrow">Your arrangement · {progress}</span>
          <p className="speaking-game-attempt">
            {finished
              ? isWord
                ? practice.toUpperCase()
                : practice
              : candidate || 'Your answer goes here'}
          </p>
        </div>
        <div
          className="speaking-game-bank"
          role="group"
          aria-label={isWord ? 'Letter tiles' : 'Word tiles'}
        >
          {tiles.map((tile) => (
            <button
              type="button"
              className="btn secondary speaking-game-tile"
              key={tile.id}
              ref={(node) => {
                if (node) tileRefs.current.set(tile.id, node)
                else tileRefs.current.delete(tile.id)
              }}
              disabled={finished || round.selected.includes(tile.id)}
              onClick={(event) => add(tile, event)}
            >
              {tile.text}
            </button>
          ))}
        </div>
        <div className="speaking-game-actions">
          <button className="btn" type="button" ref={checkRef} disabled={!ready} onClick={check}>
            Check answer
          </button>
          <button
            className="btn secondary"
            type="button"
            disabled={!round.selected.length || finished}
            onClick={undo}
          >
            <Undo2 size={15} aria-hidden="true" /> Undo
          </button>
          <button
            className="btn secondary"
            type="button"
            disabled={!round.selected.length && !round.hinted && !round.verdict}
            onClick={() => setRound(EMPTY)}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
          {!round.hinted && !finished && (
            <button
              className="btn secondary"
              type="button"
              onClick={() => setRound({ ...round, hinted: true })}
            >
              <Lightbulb size={15} aria-hidden="true" /> Hint
            </button>
          )}
          {round.hinted && !finished && (
            <button
              className="btn secondary"
              type="button"
              onClick={() => setRound({ ...round, verdict: 'shown' })}
            >
              Show answer
            </button>
          )}
          <button
            className="btn secondary"
            type="button"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            <ArrowLeft size={15} aria-hidden="true" /> Previous
          </button>
          <button
            className="btn secondary"
            type="button"
            disabled={!allSolved && nextIndex === index}
            onClick={() => goTo(allSolved ? (index + 1) % challenges.length : nextIndex)}
          >
            {allSolved ? 'Next to review' : isWord ? 'Next unsolved word' : 'Next unsolved sentence'}{' '}
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="speaking-game-feedback" role="status" aria-atomic="true">
          {round.hinted && !finished && (
            <p>
              <strong>Hint:</strong> {challenge.hint}
            </p>
          )}
          {feedback && <p>{feedback}</p>}
          {finished && (
            <p>
              <strong>{round.verdict === 'shown' ? 'Answer:' : 'You built:'}</strong> {practice}
            </p>
          )}
          {finished && practice === challenge.answer && (
            <p>
              <AudioLines size={15} aria-hidden="true" /> Say it in parts: {challenge.rhythm}
            </p>
          )}
        </div>
        {finished && (speak || onRepeat) && (
          <div className="speaking-game-actions">
            {speak && (
              <button className="btn secondary" type="button" onClick={() => speak(practice)}>
                <Volume2 size={15} aria-hidden="true" /> Hear answer
              </button>
            )}
            {onRepeat && (
              <button className="btn" type="button" onClick={() => onRepeat(practice)}>
                <Mic size={15} aria-hidden="true" /> Repeat aloud
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
