export const WORKSPACE_KEY = 'careerhub:workspace:1'
export const ROUND_ONE_KEY = 'roundOne'
export const SPEAKING_RETRY_KEY = 'careerhub.speaking.retry.v1'
export const SPEAKING_GAME_KEY = 'careerhub.speaking.games.v1'
export const SAVED_DATA_KEYS = [ROUND_ONE_KEY, SPEAKING_RETRY_KEY, SPEAKING_GAME_KEY, WORKSPACE_KEY]

export function clearSavedData(storage) {
  let ok = true
  for (const key of SAVED_DATA_KEYS) {
    try {
      storage.removeItem(key)
    } catch {
      ok = false
    }
  }
  return ok
}
