import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import {
  BULLET_LIMIT,
  REQUIREMENT_LIMIT,
  containsContact,
  resumeFeedbackInput,
} from './resumeFeedbackInput.mjs'

export function ResumeFeedback() {
  const [available, setAvailable] = useState(null)
  const [excerpt, setExcerpt] = useState('')
  const [requirement, setRequirement] = useState('')
  const [consent, setConsent] = useState(false)
  const [pending, setPending] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const active = useRef(null)
  const hasContact = [excerpt, requirement].some(containsContact)
  const body = { excerpt, requirement, consent }
  const valid = resumeFeedbackInput(body)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/resume-feedback', { signal: controller.signal })
      .then(async (r) => r.ok && (await r.json()).available === true)
      .then((v) => {
        if (!controller.signal.aborted) setAvailable(v)
      })
      .catch(() => {
        if (!controller.signal.aborted) setAvailable(false)
      })
    return () => {
      controller.abort()
      active.current?.abort()
    }
  }, [])

  async function send(event) {
    event.preventDefault()
    if (!valid || !available || active.current) return
    const controller = new AbortController()
    active.current = controller
    setConsent(false)
    setPending(true)
    setOutcome(null)
    try {
      const res = await fetch('/api/resume-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CareerHub': '1' },
        body: JSON.stringify({ ...valid, consent: true }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(16000)]),
      })
      const item = await res.json().catch(() => null)
      if (res.status === 429 || item?.code === 'provider_http_429')
        throw Error('Free AI usage limit reached. Try later; the local scan still works.')
      if (!res.ok || !item?.strength || !item?.improve || !item?.verify)
        throw Error('AI feedback is temporarily unavailable. Your local result is unchanged.')
      if (!controller.signal.aborted) setOutcome({ item })
    } catch (error) {
      if (!controller.signal.aborted)
        setOutcome({
          error:
            error.name === 'TimeoutError'
              ? 'AI feedback took too long. Your local result is unchanged.'
              : error instanceof TypeError
                ? 'Could not contact AI feedback. Your local result is unchanged.'
                : error.message,
        })
    } finally {
      if (!controller.signal.aborted) {
        active.current = null
        setPending(false)
      }
    }
  }

  return (
    <details className="speaking-settings">
      <summary>Optional AI feedback</summary>
      <p className="note">
        Get feedback on one project or experience bullet. This does not calculate or change an ATS score.
      </p>
      {available === false ? (
        <p className="note">AI feedback is unavailable right now. The local scan still works.</p>
      ) : available === null ? (
        <p className="note" role="status">
          Checking AI availability…
        </p>
      ) : (
        <form className="stack" onSubmit={send}>
          <label className="stack">
            Resume bullet
            <textarea
              rows={3}
              maxLength={BULLET_LIMIT}
              disabled={pending}
              placeholder="Paste one bullet without names, contact details or confidential information."
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value)
                setConsent(false)
                setOutcome(null)
              }}
            />
          </label>
          <label className="stack">
            Relevant job requirement (optional)
            <textarea
              rows={2}
              maxLength={REQUIREMENT_LIMIT}
              disabled={pending}
              placeholder="Paste only the requirement you want to compare with."
              value={requirement}
              onChange={(e) => {
                setRequirement(e.target.value)
                setConsent(false)
                setOutcome(null)
              }}
            />
          </label>
          <p className="note">
            Only the text in these two boxes goes to OpenRouter and its model provider. Your uploaded
            file, full resume and local scan result are not sent. Leave out private details.
          </p>
          {hasContact && <p role="status">Remove contact details or links before sharing.</p>}
          <label className="speaking-check">
            <input
              type="checkbox"
              checked={consent}
              disabled={pending}
              onChange={(e) => setConsent(e.target.checked)}
            />
            I agree to share these excerpts for this request.
          </label>
          <div>
            <button className="btn secondary" type="submit" disabled={pending || !valid}>
              <Sparkles size={16} aria-hidden="true" />
              {pending ? 'Getting AI feedback…' : 'Send excerpts for AI feedback'}
            </button>
          </div>
        </form>
      )}
      {outcome && (
        <div role="status" className="inset stack">
          {outcome.error ? (
            <p>{outcome.error}</p>
          ) : (
            <>
              <p>
                <strong>Strength:</strong> {outcome.item.strength}
              </p>
              <p>
                <strong>Improve:</strong> {outcome.item.improve}
              </p>
              {outcome.item.rewrite && (
                <p>
                  <strong>Possible rewrite:</strong> {outcome.item.rewrite}
                </p>
              )}
              <p>
                <strong>Verify before adding:</strong> {outcome.item.verify}
              </p>
              <p className="note">Check every detail before copying a suggestion.</p>
            </>
          )}
        </div>
      )}
    </details>
  )
}
