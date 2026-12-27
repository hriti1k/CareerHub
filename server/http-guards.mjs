export function isJsonType(value) {
  return typeof value === 'string' && value.split(';', 1)[0].trim().toLowerCase() === 'application/json'
}

export function requestStatus(req, maxBytes = 32768) {
  if (req.method !== 'POST') return 405
  const { host, origin } = req.headers
  if (typeof host !== 'string' || !host || origin !== 'https://' + host || req.headers['x-careerhub'] !== '1')
    return 403
  if (!isJsonType(req.headers['content-type'])) return 415
  const length = req.headers['content-length']
  if (length !== undefined) {
    if (typeof length !== 'string' || !/^\d+$/.test(length)) return 400
    if (Number(length) > maxBytes) return 413
  }
  const { body } = req
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 400
  try {
    if (Buffer.byteLength(JSON.stringify(body), 'utf8') > maxBytes) return 413
  } catch {
    return 400
  }
  return 0
}

export function concurrency(max) {
  let active = 0
  return () => {
    if (active >= max) return null
    active++
    let released = false
    return () => {
      if (!released) {
        released = true
        active--
      }
    }
  }
}

export async function readProviderJson(response, maxBytes) {
  const reader = response.body?.getReader()
  if (!reader) throw Error('Unavailable')
  let length = 0
  let finished = false
  const parts = []
  try {
    if (Number(response.headers.get('content-length')) > maxBytes) throw Error('Unavailable')
    for (;;) {
      const { done, value } = await reader.read()
      if (done) {
        finished = true
        break
      }
      length += value.byteLength
      if (length > maxBytes) throw Error('Unavailable')
      parts.push(value)
    }
    return JSON.parse(Buffer.concat(parts, length).toString('utf8'))
  } finally {
    if (!finished) void reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
