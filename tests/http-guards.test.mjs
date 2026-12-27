import assert from 'node:assert/strict'
import test from 'node:test'
import { concurrency, readProviderJson, requestStatus } from '../server/http-guards.mjs'

const normal = {
  method: 'POST',
  headers: { host: 'career.example', origin: 'https://career.example', 'x-careerhub': '1', 'content-type': 'application/json; charset=utf-8' },
  body: { text: 'An ordinary practice answer.' },
}

test('same-origin JSON accepted; unsupported method, origin, MIME and length rejected', () => {
  assert.equal(requestStatus(normal), 0)
  assert.equal(requestStatus({ ...normal, method: 'GET' }), 405)
  function change(values) { return requestStatus({ ...normal, headers: { ...normal.headers, ...values } }) }
  assert.equal(change({ origin: 'https://other.example' }), 403)
  assert.equal(change({ 'content-type': 'text/plain' }), 415)
  assert.equal(change({ 'content-length': '32769' }), 413)
  assert.equal(requestStatus({ ...normal, body: ['ordinary text'] }), 400)
  assert.equal(requestStatus(normal, 8), 413)
})

test('concurrency is bounded and release is idempotent', () => {
  const reserve = concurrency(1)
  const release = reserve()
  assert.equal(reserve(), null)
  release()
  const next = reserve()
  release()
  assert.equal(reserve(), null)
  next()
  assert.equal(typeof reserve(), 'function')
})

test('provider JSON is read within the configured maximum and oversized bodies are cancelled', async () => {
  assert.deepEqual(await readProviderJson(Response.json({ ok: true }), 64), { ok: true })
  let cancelled = false
  const body = new ReadableStream({
    start(controller) { controller.enqueue(new TextEncoder().encode('ordinary sample text')) },
    cancel() { cancelled = true }
  })
  await assert.rejects(readProviderJson(new Response(body), 8))
  assert.equal(cancelled, true)
})
