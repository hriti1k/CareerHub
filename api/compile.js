import { compile, validProgram } from '../server/compiler.mjs'
import { concurrency, requestStatus } from '../server/http-guards.mjs'
import { limiter } from '../server/service.mjs'

const minute = limiter(90, 60000), reserve = concurrency(8)
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const status = requestStatus(req, 100000)
  if (status) return res.status(status).end()
  if (!validProgram(req.body)) return res.status(400).end()
  if (!minute('compile')) return res.status(429).end()
  const release = reserve()
  if (!release) return res.status(429).end()
  try {
    return res.json(await compile(req.body))
  } catch {
    return res.status(503).end()
  } finally {
    release()
  }
}
