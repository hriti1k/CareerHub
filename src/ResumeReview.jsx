import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, FileText, FileUp, Minus, ScanLine, Trash2 } from 'lucide-react'
import { Empty, Field, Intro, Link, useApp } from './ui.jsx'
import { analyse, inspectResume, resumeReadiness } from './core.mjs'
import { ResumeFeedback } from './ResumeFeedback.jsx'

import { formatResume, resumeAsText } from './resume-draft.mjs'

function Tags({ items, empty }) {
  return items.length ? (
    <div className="tags">
      {items.map((item) => (
        <span className="badge" key={item}>
          {item}
        </span>
      ))}
    </div>
  ) : (
    <p className="note">{empty}</p>
  )
}

function ReadinessScore({ readiness, error, loading }) {
  return (
    <section className="panel padded stack" aria-label="Resume readiness">
      <div className="between">
        <h2>Resume readiness</h2>
        {readiness && <span className="note">{readiness.words} words</span>}
      </div>
      {loading ? (
        <p role="status">Reading your document…</p>
      ) : error || readiness?.error ? (
        <p role="status">{error || readiness.error}</p>
      ) : !readiness ? (
        <p>Upload or paste a resume to see its readiness score. No job description needed.</p>
      ) : (
        <>
          <div className="big-num">
            {readiness.score}
            <small>/100</small>
          </div>
          <progress value={readiness.score} max="100" aria-label="Resume readiness score" />
          <p className="note">
            A local check of English resume text, not a hiring prediction or an employer ATS score. It
            cannot verify your claims or visual layout.
          </p>
          {readiness.categories.map(([label, value, total]) => (
            <div className="between" key={label}>
              <strong>{label}</strong>
              <span>
                {value}/{total}
              </span>
            </div>
          ))}
          {readiness.tips.length > 0 && (
            <div className="stack">
              <h3>What to improve</h3>
              <ul>
                {readiness.tips.slice(0, 3).map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export function Review({ ats }) {
  const { resume, setResume, jd, setJd, profile } = useApp()
  const [message, setMessage] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [busy, setBusy] = useState(false)
  const [scan, setScan] = useState(null)
  const request = useRef(0)
  const scanId = useRef(0)
  const reading = useRef(false)
  useEffect(
    () => () => {
      request.current += 1
      reading.current = false
    },
    [],
  )

  const readiness = useMemo(() => (resume.trim() ? resumeReadiness(resume) : null), [resume])
  const result = scan?.resume === resume && scan?.jd === jd && scan?.ats === ats ? scan.result : null
  const replaceText = (value) => {
    request.current += 1
    reading.current = false
    setBusy(false)
    setMessage('')
    setUploadError('')
    setScan(null)
    setResume(value)
  }
  const read = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const ticket = ++request.current
    reading.current = true
    setBusy(true)
    setMessage('Reading document locally…')
    setUploadError('')
    setScan(null)
    try {
      const { readResume } = await import('/doc-reader.js')
      const value = await readResume(file)
      if (ticket !== request.current) return
      setResume(value)
      const readingCheck = inspectResume(value)
      setUploadError(readingCheck.error)
      setMessage(
        file.name +
          ' · Text extracted. Check the text order before scanning.' +
          (value.length >= 60000 ? ' The text may be truncated.' : ''),
      )
    } catch (error) {
      if (ticket !== request.current) return
      setMessage('')
      const hint = error?.message
      const safe =
        typeof hint === 'string' &&
        /^(?:No selectable|Select a non-empty|Use a real|Please choose|Please use|Could not read|Unsupported document|Too many parts|Document text is too large)/.test(
          hint,
        )
      setUploadError(
        safe
          ? hint
          : 'Unable to read this document. Upload a text-based PDF, DOCX or TXT, or paste the text.',
      )
    } finally {
      if (ticket === request.current) {
        reading.current = false
        setBusy(false)
      }
    }
  }
  const runScan = () => {
    if (reading.current || uploadError) return
    setScan({ id: ++scanId.current, resume, jd, ats, result: analyse(resume, ats ? jd : '') })
  }
  return (
    <>
      <Intro
        title={ats ? 'ATS checker' : 'Resume analyser'}
        sub={
          ats
            ? 'Get a resume readiness score from your resume alone. Add a full job description for a separate job match.'
            : 'Upload or paste your resume for a readiness score. Scan for the full checklist.'
        }
      >
        <Link className="btn secondary" to={ats ? 'review' : 'ats'}>
          {ats ? 'Resume analyser' : 'ATS checker'} <ArrowRight />
        </Link>
      </Intro>
      <div className="two align-start">
        <section className="panel padded stack">
          <label className="drop file-label">
            <FileUp size={25} />
            <strong>{busy ? 'Reading…' : 'Upload existing resume'}</strong>
            <span>PDF, DOCX or TXT · 3 MB max</span>
            <input
              aria-label="Upload resume"
              className="cover-input"
              type="file"
              disabled={busy}
              onChange={read}
              accept=".pdf,.docx,.txt"
            />
          </label>
          {message && (
            <p className="note" role="status">
              {message}
            </p>
          )}
          {uploadError && <p role="alert">{uploadError}</p>}
          <Field
            label="Resume text"
            value={resume}
            area
            rows={ats ? 8 : 13}
            onChange={replaceText}
            maxLength={60000}
            placeholder="Paste your resume or choose a file above."
          />
          {ats && (
            <Field
              label="Job description"
              value={jd}
              area
              rows={7}
              maxLength={22000}
              onChange={(value) => {
                setScan(null)
                setJd(value)
              }}
              placeholder="Paste the responsibilities and required skills here."
            />
          )}
          <div className="actions">
            <button
              className="btn"
              type="button"
              disabled={!resume.trim() || busy || !!uploadError}
              onClick={runScan}
            >
              <ScanLine /> Scan resume
            </button>
            {profile.name && (
              <button
                className="btn secondary"
                type="button"
                onClick={() => {
                  replaceText(resumeAsText(formatResume(profile)))
                  setMessage('Loaded from builder.')
                }}
              >
                Use builder draft
              </button>
            )}
            <button
              className="btn secondary"
              type="button"
              disabled={!resume && !jd && !uploadError && !busy}
              onClick={() => {
                replaceText('')
                if (ats) setJd('')
              }}
            >
              <Trash2 /> Clear text
            </button>
          </div>
          {ats && (
            <p className="note">
              The job description is optional for readiness and required for Job Match.
            </p>
          )}
          <p className="note">
            This scan runs in your browser. It does not send the resume or job description to a server.
          </p>
        </section>
        <div className="stack">
          <ReadinessScore
            readiness={busy || uploadError ? null : readiness}
            loading={busy}
            error={uploadError}
          />
          {!result ? (
            <Empty
              title={ats ? 'Check job match separately' : 'Get the full checklist'}
              sub={
                ats
                  ? 'Paste the full job description, then select Scan resume to compare against that role.'
                  : 'Select Scan resume for the detailed text checks and optional AI feedback.'
              }
            >
              <Link className="btn secondary" to="builder">
                <FileText /> Build a resume
              </Link>
            </Empty>
          ) : result.error ? (
            <section className="panel padded stack" role="status">
              <h2>Readable text needed</h2>
              <p>{result.error}</p>
            </section>
          ) : (
            <section className="panel padded stack">
              <div className="between">
                <h2>{ats ? 'Job match estimate' : 'Resume checklist'}</h2>
                <span className="note">{result.words} words</span>
              </div>
              {ats &&
                (result.score !== null ? (
                  <>
                    <div className="big-num">
                      {result.score}
                      <small>/100</small>
                    </div>
                    <progress value={result.score} max="100" aria-label="Estimated role match" />
                    <div className="stack">
                      <div className="between">
                        <strong>Recognised job skills found</strong>
                        <span>{result.components.keywords}/50</span>
                      </div>
                      <div className="between">
                        <strong>Skills in action lines</strong>
                        <span>{result.components.evidence}/30</span>
                      </div>
                      <div className="between">
                        <strong>Resume structure</strong>
                        <span>{result.components.structure}/15</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p>{result.jdIssue}</p>
                ))}
              {ats && (
                <>
                  <p className="note">
                    This is a local text estimate, not an employer’s ATS score. It leaves 5 points
                    unscored for criteria it cannot assess. Dates, qualifications and layout still need
                    manual review.
                  </p>
                  {result.score !== null && result.target.length > 0 && (
                    <>
                      <h3>Matched with action evidence</h3>
                      <Tags
                        items={result.evidenced}
                        empty="No recognised job skills appear in a specific action line."
                      />
                      <h3>Mentioned without action evidence</h3>
                      <Tags
                        items={result.mentioned}
                        empty="No unsupported mentions among recognised matches."
                      />
                      <h3>Not found in the resume</h3>
                      <Tags
                        items={result.missing}
                        empty="All recognised job skills were found in the text."
                      />
                      <p className="note">
                        A match means the wording was found. Add evidence or missing skills only if they
                        reflect your actual experience.
                      </p>
                    </>
                  )}
                </>
              )}
              {!ats && (
                <>
                  <p className="note">
                    {result.checklist.filter(([, pass]) => pass).length} of {result.checklist.length}{' '}
                    text checks passed. These checks cannot assess visual layout or verify claims.
                  </p>
                  <h3>Recognised skills</h3>
                  <Tags items={result.found} empty="No skills from the current vocabulary were found." />
                </>
              )}
              <h3>Structure and readability</h3>
              <div>
                {result.checklist.map(([title, pass, advice]) => (
                  <div className="checkrow" key={title}>
                    {pass ? <CheckCircle2 size={18} /> : <Minus size={18} />}
                    <div>
                      <strong>{title}</strong>
                      <p>{pass ? 'Present in the extracted text' : advice}</p>
                    </div>
                  </div>
                ))}
              </div>
              <ResumeFeedback key={scan.id} />
            </section>
          )}
        </div>
      </div>
    </>
  )
}
