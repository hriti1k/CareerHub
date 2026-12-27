import assert from 'node:assert/strict'
import test from 'node:test'
import {
  correctArrangement,
  gameChallenges,
  gameTiles,
  resolvedGameAnswer,
  sentenceTokens,
  speakingGameLevels,
  speakingGameModes,
} from '../src/speakingGames.mjs'

test('both games have three complete difficulty banks and required starter answers', () => {
  const ids = new Set()
  for (const [mode] of speakingGameModes) {
    for (const [level] of speakingGameLevels) {
      const bank = gameChallenges(mode, level)
      assert.equal(bank.length, 6)
      for (const item of bank) {
        assert.ok(!ids.has(item.id))
        ids.add(item.id)
        assert.ok(item.answer.length > 2 && item.clue.length > 10 && item.hint.length > 10)
        assert.ok(item.rhythm.length > 2)
      }
    }
  }
  assert.equal(ids.size, 36)
  assert.ok(gameChallenges('word', 'beginner').some((q) => q.answer.toUpperCase() === 'INTERVIEW'))
  assert.ok(gameChallenges('sentence', 'beginner').some((q) => q.answer === 'I am learning Java.'))
})

test('scrambling is stable, retains exact tile multiplicities and never starts already solved', () => {
  for (const [mode] of speakingGameModes)
    for (const [level] of speakingGameLevels) {
      for (const item of gameChallenges(mode, level))
        for (let revision = 0; revision < 5; revision++) {
          const tiles = gameTiles(mode, item, revision)
          const solved =
            mode === 'word' ? Array.from(item.answer.toUpperCase()) : sentenceTokens(item.answer)
          assert.deepEqual(tiles, gameTiles(mode, item, revision))
          assert.equal(new Set(tiles.map((tile) => tile.id)).size, tiles.length)
          assert.deepEqual(tiles.map((tile) => tile.text).sort(), solved.sort())
          assert.ok(
            !correctArrangement(
              mode,
              item,
              tiles.map((tile) => tile.text),
            ),
            item.id,
          )
        }
    }
})

test('positions, length, case and equivalent sentence order are graded sensibly', () => {
  const interview = gameChallenges('word', 'beginner')[0]
  assert.ok(correctArrangement('word', interview, Array.from('INTERVIEW')))
  assert.ok(correctArrangement('word', interview, Array.from('interview')))
  assert.ok(!correctArrangement('word', interview, Array.from('INTERVIW')))
  assert.ok(!correctArrangement('word', interview, Array.from('INTERVEIW')))
  const java = gameChallenges('sentence', 'beginner')[0]
  assert.ok(correctArrangement('sentence', java, ['i', 'am', 'learning', 'java']))
  assert.ok(!correctArrangement('sentence', java, ['learning', 'Java', 'I', 'am']))
  assert.equal(
    resolvedGameAnswer('sentence', java, ['i', 'am', 'learning', 'java']),
    'I am learning Java.',
  )
  const everyday = gameChallenges('sentence', 'beginner')[1]
  assert.ok(correctArrangement('sentence', everyday, ['every', 'day', 'I', 'practice', 'English']))
  assert.equal(
    resolvedGameAnswer('sentence', everyday, ['every', 'day', 'I', 'practice', 'English']),
    'Every day I practice English.',
  )
})
