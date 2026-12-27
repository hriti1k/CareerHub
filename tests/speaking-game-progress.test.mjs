import test from 'node:test'
import assert from 'node:assert/strict'
import { gameChallenges } from '../src/speakingGames.mjs'
import { readGameProgress, writeGameProgress, nextUnsolved } from '../src/speakingGameProgress.mjs'
import { clearSavedData, SPEAKING_GAME_KEY } from '../src/workspaceStorage.mjs'

const fakeStorage = () => {
  const values = new Map()
  return {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
}

test('game progress persists by stable puzzle ID across modes and returns the first unsolved', () => {
  const storage = fakeStorage()
  const words = gameChallenges('word', 'beginner')
  const sentences = gameChallenges('sentence', 'intermediate')
  writeGameProgress(storage, 'word', 'beginner', words[0].id)
  writeGameProgress(storage, 'sentence', 'intermediate', sentences[0].id)
  writeGameProgress(storage, 'sentence', 'intermediate', sentences[0].id)
  const { mode, level, solved } = readGameProgress(storage)
  assert.equal(mode, 'sentence')
  assert.equal(level, 'intermediate')
  assert.equal(solved.size, 2)
  assert.equal(nextUnsolved(words, solved), 1)
  assert.equal(nextUnsolved(sentences, solved), 1)
  assert.equal(nextUnsolved(words, solved, words.length - 1), 1)
})

test('malformed data and deleted progress do not prevent starting a fresh game', () => {
  const storage = fakeStorage()
  storage.setItem(SPEAKING_GAME_KEY, 'not JSON')
  assert.equal(readGameProgress(storage).solved.size, 0)
  storage.setItem(
    SPEAKING_GAME_KEY,
    JSON.stringify({ mode: 'bad', level: 23, solved: ['unknown', null] }),
  )
  assert.deepEqual(readGameProgress(storage), { mode: 'word', level: 'beginner', solved: new Set() })
  assert.equal(nextUnsolved([], new Set()), -1)
  const bank = gameChallenges('word', 'beginner')
  assert.equal(nextUnsolved(bank, new Set(bank.map(({ id }) => id))), -1)
  writeGameProgress(storage, 'word', 'beginner', bank[0].id)
  assert.ok(clearSavedData(storage))
  assert.equal(nextUnsolved(bank, readGameProgress(storage).solved), 0)
  assert.equal(
    readGameProgress({
      getItem() {
        throw Error('denied')
      },
    }).solved.size,
    0,
  )
})
