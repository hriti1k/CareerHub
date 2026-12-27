const text = { type: 'string' }
const object = (properties) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})
const format = (name, schema) => ({ type: 'json_schema', json_schema: { name, strict: true, schema } })
export const interviewFormat = format(
  'interview_review',
  object({ correct: { type: 'boolean' }, feedback: text, followup: text }),
)
export const speakingFormat = format(
  'speaking_review',
  object({
    corrections: { type: 'array', items: object({ original: text, better: text, why: text }) },
    tip: text,
    followup: text,
  }),
)

export const resumeFormat = format(
  'resume_feedback',
  object({ strength: text, improve: text, rewrite: text, verify: text }),
)

export function modelResult(raw) {
  if (typeof raw !== 'string' || raw.length > 8000) return null
  let s = raw.trim()
  if (s.startsWith(String.fromCharCode(96).repeat(3))) {
    const newline = s.indexOf('\n')
    if (newline === -1 || !s.endsWith(String.fromCharCode(96).repeat(3))) return null
    s = s.slice(newline, -3)
  }
  try {
    const result = JSON.parse(s)
    return result && typeof result === 'object' && !Array.isArray(result) ? result : null
  } catch {
    return null
  }
}

export function interviewResult(raw) {
  const o = modelResult(raw)
  if (!o || typeof o.correct !== 'boolean' || typeof o.feedback !== 'string' || !o.feedback.trim())
    return null
  return JSON.stringify({
    correct: o.correct,
    feedback: o.feedback.trim().slice(0, 420),
    followup: typeof o.followup === 'string' ? o.followup.trim().slice(0, 240) : '',
  })
}

export class AiFailure extends Error {
  constructor(code) {
    super('AI feedback unavailable')
    this.code = code
  }
}
export function upstreamFailure(status) {
  return new AiFailure(
    Number.isInteger(status) && status >= 400 && status <= 599
      ? 'provider_http_' + status
      : 'provider_error',
  )
}
export function aiFailureCode(error) {
  if (
    error instanceof AiFailure &&
    /^(?:provider_http_[45]\d\d|provider_error|model_response_invalid)$/.test(error.code)
  )
    return error.code
  return error?.name === 'TimeoutError' ? 'provider_timeout' : 'feedback_unavailable'
}
