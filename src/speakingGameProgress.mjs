import { gameChallenges, speakingGameLevels, speakingGameModes } from './speakingGames.mjs'
import { SPEAKING_GAME_KEY } from './workspaceStorage.mjs'

const knownModes = new Set(speakingGameModes.map(([mode]) => mode))
const knownLevels = new Set(speakingGameLevels.map(([level]) => level))
const knownIds = new Set(
  speakingGameModes.flatMap(([mode]) =>
    speakingGameLevels.flatMap(([level]) => gameChallenges(mode, level).map(({ id }) => id)),
  ),
)
const empty = () => ({ mode: 'word', level: 'beginner', solved: new Set() })

export function readGameProgress(storage) {
  const progress = empty()
  try {
    const data = JSON.parse((storage ?? globalThis.localStorage)?.getItem(SPEAKING_GAME_KEY) ?? 'null')
    if (knownModes.has(data?.mode)) progress.mode = data.mode
    if (knownLevels.has(data?.level)) progress.level = data.level
    if (Array.isArray(data?.solved)) {
      progress.solved = new Set(data.solved.filter((id) => knownIds.has(id)))
    }
  } catch {}
  return progress
}

export function writeGameProgress(storage, mode, level, solvedId) {
  if (!storage) throw new Error('Progress storage unavailable')
  const data = readGameProgress(storage)
  if (knownIds.has(solvedId)) data.solved.add(solvedId)
  storage.setItem(SPEAKING_GAME_KEY, JSON.stringify({ mode, level, solved: [...data.solved] }))
  return data.solved
}

// Search once, wrapping past the end. Return -1 only when all items are solved.
export function nextUnsolved(challenges, solved, after = -1) {
  for (let step = 1; step <= challenges.length; step++) {
    const index = (after + step) % challenges.length
    if (!solved.has(challenges[index].id)) return index
  }
  return -1
}
