import { aiFailureCode } from '../server/ai-format.mjs'
import { concurrency, requestStatus } from '../server/http-guards.mjs'
import { limiter } from '../server/service.mjs'
import { requestResumeFeedback } from '../server/resume-feedback.mjs'
import { resumeFeedbackInput } from '../src/resumeFeedbackInput.mjs'

const minute = limiter(6, 60000),
  daily = limiter(40, 86400000),
  reserve = concurrency(2)

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const key = process.env.OPENROUTER_API_KEY?.trim()
  if (req.method === 'GET') return res.json({ available: !!key })
  const status = requestStatus(req, 8192)
  if (status) return res.status(status).end()
  const input = resumeFeedbackInput(req.body)
  if (!input) return res.status(400).end()
  if (!key) return res.status(503).end()
  if (!minute('resume') || !daily('resume')) return res.status(429).end()
  const release = reserve()
  if (!release) return res.status(429).end()
  try {
    return res.json(await requestResumeFeedback(input, key))
  } catch (error) {
    return res.status(503).json({ code: aiFailureCode(error) })
  } finally {
    release()
  }
}
