import { aiFailureCode } from '../server/ai-format.mjs'
import { concurrency, requestStatus } from '../server/http-guards.mjs'
import { limiter } from '../server/service.mjs'
import { reviewSpeakingText, speakingTextInput } from '../server/speaking-text.mjs'

const minute = limiter(15, 60000),
  daily = limiter(60, 86400000),
  reserve = concurrency(3)
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const key = process.env.OPENROUTER_API_KEY?.trim()
  if (req.method === 'GET') return res.json({ available: !!key })
  const status = requestStatus(req, 16384)
  if (status) return res.status(status).end()
  const input = speakingTextInput(req.body)
  if (!input) return res.status(400).end()
  if (!key) return res.status(503).end()
  if (!minute('speaking-text') || !daily('speaking-text')) return res.status(429).end()
  const release = reserve()
  if (!release) return res.status(429).end()
  try {
    return res.json(await reviewSpeakingText(input, key))
  } catch (error) {
    return res.status(503).json({ code: aiFailureCode(error) })
  } finally {
    release()
  }
}
