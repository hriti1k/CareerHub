import assert from 'node:assert/strict'
import test from 'node:test'
import {
  clearSavedData,
  WORKSPACE_KEY,
  ROUND_ONE_KEY,
  SPEAKING_RETRY_KEY,
  SPEAKING_GAME_KEY,
} from '../src/workspaceStorage.mjs'

test('local reset removes all private CareerHub records, preserving unrelated storage', () => {
  const storage = new Map([
    [WORKSPACE_KEY, 'draft'],
    [ROUND_ONE_KEY, 'practice history'],
    [SPEAKING_RETRY_KEY, 'retry'],
    [SPEAKING_GAME_KEY, 'solved'],
    ['unrelated', 'keep'],
  ])
  assert.equal(clearSavedData({ removeItem: (key) => storage.delete(key) }), true)
  assert.deepEqual([...storage], [['unrelated', 'keep']])
})

test('failure is surfaced and does not skip independent records', () => {
  const touched = []
  assert.equal(
    clearSavedData({
      removeItem(key) {
        touched.push(key)
        if (key === ROUND_ONE_KEY) throw Error('Storage unavailable')
      },
    }),
    false,
  )
  assert.deepEqual(touched, [ROUND_ONE_KEY, SPEAKING_RETRY_KEY, SPEAKING_GAME_KEY, WORKSPACE_KEY])
})
