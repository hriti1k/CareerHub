import { quizzes } from './study.js'
import { dsaLevel } from './placementDsaBank.mjs'
import { extraPlacementSubjects, subjectLevel } from './placementSubjectBank.mjs'

export const PLACEMENT_LEVELS = 50
export const PLACEMENT_SIZE = 30
export const PLACEMENT_ALL = 'All subjects'
export const placementSubjects = [
  PLACEMENT_ALL,
  'DSA',
  'Java',
  'SQL',
  'Aptitude',
  'Reasoning',
  'Web',
  ...extraPlacementSubjects,
]
const focusSubjects = placementSubjects.slice(1)
const original = quizzes.map(([subject, question, options, answer, explanation], index) => ({
  id: 'legacy-' + index,
  subject,
  question,
  options,
  answer,
  explanation,
}))
const cache = new Map()
export function placementLevel(subject, level) {
  if (
    !placementSubjects.includes(subject) ||
    !Number.isInteger(level) ||
    level < 1 ||
    level > PLACEMENT_LEVELS
  )
    return []
  const key = subject + ':' + level
  if (cache.has(key)) return cache.get(key)
  let questions
  if (subject === PLACEMENT_ALL) {
    if (level === 1) questions = original
    else {
      // Rotate which subjects get an extra slot so a mixed round stays balanced.
      const groups = focusSubjects
        .map((_, i) => focusSubjects[(i + level - 2) % focusSubjects.length])
        .map((subject) => placementLevel(subject, level))
      questions = Array.from({ length: PLACEMENT_SIZE }, (_, i) => {
        const group = groups[i % groups.length]
        const offset = (level * 7 + Math.floor(i / groups.length)) % group.length
        return group[offset]
      })
    }
  } else {
    const current = subject === 'DSA' ? dsaLevel(level) : subjectLevel(subject, level)
    const legacy = level === 1 ? original.filter((q) => q.subject === subject) : []
    const seen = new Set(legacy.map((q) => q.question))
    questions = [...legacy, ...current.filter((q) => !seen.has(q.question))].slice(0, PLACEMENT_SIZE)
  }
  cache.set(key, questions)
  return questions
}
export const placementAnswerKey = (subject, q) => placementSubjects.indexOf(subject) + ':' + q.id

export function normalizePlacementAnswers(raw, legacy = {}) {
  const out = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    for (const [i, q] of original.entries()) {
      const answer = legacy?.[i]
      if (!Number.isInteger(answer) || answer < 0 || answer > 3) continue
      out[placementAnswerKey(PLACEMENT_ALL, q)] = answer
      out[placementAnswerKey(q.subject, q)] = answer
    }
    return out
  }
  for (const [key, value] of Object.entries(raw).slice(0, 30000))
    if (/^\d{1,2}:[\w:-]{1,90}$/.test(key) && Number.isInteger(value) && value >= 0 && value < 4)
      out[key] = value
  return out
}
export function normalizePlacementUnlocks(raw) {
  return Object.fromEntries(
    placementSubjects.flatMap((s) => {
      const n = raw?.[s]
      return Number.isInteger(n) && n > 1 && n <= PLACEMENT_LEVELS ? [[s, n]] : []
    }),
  )
}
export function placementStats(questions, subject, answers = {}) {
  let attempted = 0,
    correct = 0,
    firstPending = -1
  for (const [i, q] of questions.entries()) {
    const v = answers[placementAnswerKey(subject, q)]
    if (v === undefined) {
      if (firstPending < 0) firstPending = i
    } else {
      attempted++
      if (v === q.answer) correct++
    }
  }
  return {
    attempted,
    correct,
    firstPending,
    complete: questions.length > 0 && attempted === questions.length,
  }
}
export function placementProgress(subject, answers = {}) {
  if (!placementSubjects.includes(subject)) return { completed: [], recommended: null }
  const prefix = placementSubjects.indexOf(subject) + ':'
  // Avoid generating the entire subject bank for a new or barely started track.
  let attempts = 0
  for (const key of Object.keys(answers)) {
    if (key.startsWith(prefix)) attempts++
    if (attempts >= PLACEMENT_SIZE) break
  }
  if (attempts < PLACEMENT_SIZE) return { completed: [], recommended: 1 }
  const completed = []
  let recommended = null
  for (let level = 1; level <= PLACEMENT_LEVELS; level++) {
    if (placementStats(placementLevel(subject, level), subject, answers).complete) completed.push(level)
    else if (recommended === null) recommended = level
  }
  return { completed, recommended }
}
