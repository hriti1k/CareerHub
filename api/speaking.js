import { limiter } from '../server/service.mjs'
import { runSpeaking, speakingFailureCode, speakingRequest } from '../server/speaking.mjs'
const perMinute = limiter(15, 60000),
  daily = limiter(100, 86400000)
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const key = process.env.OPENROUTER_API_KEY?.trim()
  if (req.method === 'GET') return res.json({ cloud: !!key })
  if (
    req.method !== 'POST' ||
    req.headers.origin !== 'https://' + req.headers.host ||
    req.headers['x-careerhub'] !== '1'
  )
    return res.status(403).end()
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).end()
  if (Number(req.headers['content-length']) > 860000) return res.status(413).end()
  const data = speakingRequest(req.body)
  if (!data) return res.status(400).end()
  if (!key) return res.status(503).end()
  if (!perMinute('coach') || !daily('coach')) return res.status(429).end()
  try {
    return res.json(await runSpeaking(data, key))
  } catch (error) {
    return res.status(503).json({ code: speakingFailureCode(error) })
  }
}
