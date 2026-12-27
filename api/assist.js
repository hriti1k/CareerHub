import { aiFailureCode } from '../server/ai-format.mjs'
import { concurrency, requestStatus } from '../server/http-guards.mjs'
import { ask, validBody, limiter } from '../server/service.mjs'

const minute = limiter(20, 60000), daily = limiter(100, 86400000), reserve = concurrency(3)
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const status = requestStatus(req)
  if (status) return res.status(status).end()
  if (!validBody(req.body) || !['interview', 'assess', 'suggest', 'clarify'].includes(req.body.task))
    return res.status(400).end()
  if (!process.env.OPENROUTER_API_KEY?.trim()) return res.status(503).end()
  if (!minute('interview') || !daily('interview')) return res.status(429).end()
  const release = reserve()
  if (!release) return res.status(429).end()
  try {
    return res.json(await ask({ ...req.body, freeOnly: true }))
  } catch (error) {
    return res.status(503).json({ code: aiFailureCode(error) })
  } finally {
    release()
  }
}
