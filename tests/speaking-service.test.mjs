import assert from 'node:assert/strict'
import test from 'node:test'
import handler from '../api/speaking.js'

test('retired speaking endpoint accepts no input and returns no practice data', () => {
  for (const method of ['GET', 'POST']) {
    const req = {
      method,
      get body() {
        throw Error('Retired route must not read the body')
      },
    }
    let status, data, cache
    const res = {
      setHeader(key, value) {
        if (key === 'Cache-Control') cache = value
      },
      status(value) {
        status = value
        return this
      },
      json(value) {
        data = value
      },
    }
    handler(req, res)
    assert.equal(status, 410)
    assert.equal(cache, 'no-store')
    assert.deepEqual(data, { code: 'speaking_on_device' })
  }
})
