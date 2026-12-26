import { saveResumePDF } from './resume-pdf.js'
import React, { useState } from 'react'
import {
  FileText,
  Check,
  Minus,
  FileUp,
  ArrowRight,
  Search,
  FileSearch,
  Printer,
  Trash2,
  Save,
  Download,
  ScanLine,
  CheckCircle2,
} from 'lucide-react'
import { Link, Intro, Field, Tabs, AI, Empty, useApp } from './ui.jsx'
import { analyse, download } from './core.mjs'
const blank = {
  name: '',
  contact: '',
  links: '',
  summary: '',
  education: '',
  skills: '',
  projects: '',
  experience: '',
  certificates: '',
  template: 'Modern',
}
const sections = {
  summary: 'Summary',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  certificates: 'Certifications',
}
const asText = (r) =>
  [r.name, r.contact, r.links, ...Object.keys(sections).map((k) => r[k] && sections[k] + '\n' + r[k])]
    .filter(Boolean)
    .join('\n\n')
function Sheet({ profile: r }) {
  return (
    <article className={'paper ' + (r.template === 'Classic' ? 'classic' : '')} id="print-area">
      <h1>{r.name || 'Your name'}</h1>
      {[r.contact, r.links].filter(Boolean).map((v, i) => (
        <p key={i}>{v}</p>
      ))}
      {Object.entries(sections).map(
        ([k, label]) =>
          r[k]?.trim() && (
            <section key={k}>
              <h3>{label}</h3>
              <p>{r[k]}</p>
            </section>
          ),
      )}
    </article>
  )
}
export function Builder() {
  const { profile: r, setProfile: set, data, patch, toast, setResume, go } = useApp()
  const setKey = (k) => (v) => set((d) => ({ ...d, [k]: v }))
  const ok = r.name?.trim() && Object.keys(sections).some((k) => r[k]?.trim())
  const remove = () => {
    if (confirm('Clear this resume and remove its saved draft?')) {
      set(blank)
      patch({ draft: null })
      toast('Draft cleared')
    }
  }
  return (
    <>
      <Intro
        title="Resume builder"
        sub="Add your name and at least one section to download a PDF. Save draft keeps a copy in this browser."
      >
        <div className="actions">
          <button
            className="btn secondary"
            disabled={!r.name}
            onClick={() => {
              patch({ draft: r })
              toast('Draft saved in this browser')
            }}
          >
            <Save />
            Save draft
          </button>
          <button className="btn" disabled={!ok} onClick={() => saveResumePDF(r, sections, download, toast)}>
            <Download />
            Download PDF
          </button>
          <button className="btn secondary" disabled={!ok} onClick={() => window.print()}>
            <Printer />
            Print / PDF
          </button>
        </div>
      </Intro>
      <div className="builder">
        <div className="panel padded stack">
          <h2>Personal details</h2>
          <Field
            label="Full name"
            value={r.name}
            onChange={setKey('name')}
            maxLength={80}
            placeholder="Your name"
          />
          <Field
            label="Email, phone and city"
            value={r.contact}
            onChange={setKey('contact')}
            placeholder="Email • Phone • City"
            maxLength={180}
          />
          <Field
            label="Portfolio and profile links"
            placeholder="GitHub • LinkedIn • Portfolio"
            value={r.links}
            onChange={setKey('links')}
            maxLength={280}
          />
          {Object.entries(sections).map(([k, label]) => (
            <React.Fragment key={k}>
              <Field
                label={label}
                area
                value={r[k]}
                rows={k === 'projects' ? 5 : 3}
                onChange={setKey(k)}
                maxLength={3000}
                placeholder={
                  {
                    summary: 'Your focus and the role you are looking for',
                    skills: 'Languages, frameworks, tools',
                    education: 'Degree • College • Graduation year',
                    projects: 'Project name | Tech stack\n• What you built, how and why it mattered',
                    experience: 'Role • Organisation • Dates\n• Responsibilities and outcomes',
                    certificates: 'Certificate, issuer and year',
                  }[k]
                }
              />
              {k === 'summary' && (
                <AI
                  task="summary"
                  label="Suggest a summary"
                  text={[r.education, r.skills, r.projects, r.experience].filter(Boolean).join('\n')}
                />
              )}
            </React.Fragment>
          ))}
          <div className="actions">
            <button
              className="btn secondary"
              disabled={!ok}
              onClick={() => download('resume.txt', asText(r))}
            >
              <Download />
              Text copy
            </button>
            <button className="btn secondary" onClick={remove}>
              <Trash2 />
              Clear draft
            </button>
          </div>
        </div>
        <div className="preview">
          <div className="between mb-4">
            <h2>Live preview</h2>
            <Tabs
              options={['Modern', 'Classic']}
              selected={r.template || 'Modern'}
              select={setKey('template')}
            />
          </div>
          <Sheet profile={r} />
          <div className="actions mt-4">
            <button
              className="btn secondary"
              disabled={!ok}
              onClick={() => {
                setResume(asText(r))
                go('review')
              }}
            >
              <FileSearch />
              Analyse resume
            </button>
            <button
              className="btn secondary"
              disabled={!ok}
              onClick={() => {
                setResume(asText(r))
                go('ats')
              }}
            >
              <ScanLine />
              Check ATS match
            </button>
          </div>
          <p className="note mt-4">
            Direct download supports English and Western European text. For Hindi or other scripts, use Print / PDF and choose Save as PDF on A4.
          </p>
        </div>
      </div>
    </>
  )
}
export function Review({ ats }) {
  const { resume, setResume, jd, setJd, profile } = useApp(),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false)
  const result = analyse(resume, jd),
    ok = !!resume.trim(),
    percent = ats ? result.score : result.coverage
  const read = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    setBusy(true)
    // Keep previous text until the replacement file has been read.
    setMsg('Reading locally…')
    try {
      const { readResume } = await import('/doc-reader.js')
      const value = await readResume(f)
      setResume(value)
      setMsg(
        f.name +
          ' · Review extracted text for layout errors.' +
          (value.length >= 60000 ? ' Truncated to 60,000 characters.' : ''),
      )
    } catch (error) {
      setMsg(
        error.message?.length < 160
          ? error.message
          : 'Unable to read this file. Paste your resume instead.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Intro
        title={ats ? 'ATS checker' : 'Resume analyser'}
        sub={
          ats
            ? 'Upload your resume, then paste a job description. Your match score updates automatically.'
            : 'Review your content, structure and evidence.'
        }
      >
        <Link className="btn secondary" to={ats ? 'review' : 'ats'}>
          {ats ? 'Resume analyser' : 'ATS checker'}
          <ArrowRight />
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
          {msg && (
            <p className="note" role="status">
              {msg}
            </p>
          )}
          <Field
            label="Resume text"
            value={resume}
            area
            rows={ats ? 8 : 13}
            onChange={setResume}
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
              onChange={setJd}
              placeholder="Paste the responsibilities and required skills here."
            />
          )}
          <div className="actions">
            {profile.name && (
              <button
                className="btn secondary"
                onClick={() => {
                  setResume(asText(profile))
                  setMsg('Loaded from builder.')
                }}
              >
                Use builder draft
              </button>
            )}
            <button
              className="btn secondary"
              disabled={!resume && !jd}
              onClick={() => {
                setMsg('')
                setResume('')
                if (ats) setJd('')
              }}
            >
              <Trash2 />
              Clear text
            </button>
          </div>
          <p className="note">
            Local analysis. Text stays in this tab until refreshed or cleared. Cloud feedback, when
            enabled, always asks before sending.
          </p>
        </section>
        {!ok ? (
          <Empty
            title="Upload a resume or paste its text"
            sub="Results update automatically. For scanned PDFs, paste the text instead."
          >
            <Link className="btn secondary" to="builder">
              <FileText />
              Build a resume
            </Link>
          </Empty>
        ) : (
          <section className="panel padded stack">
            <div className="between">
              <h2>{ats ? 'Estimated ATS match' : 'Resume checklist'}</h2>
              <span className="note">{result.words} words</span>
            </div>
            {percent !== null ? (
              <>
                <div className="big-num">
                  {percent}
                  <small>/100</small>
                </div>
                <progress value={percent} max="100" aria-label="Estimated score" />
              </>
            ) : (
              <p>Paste a job description with recognised skills to see a match out of 100. The checklist alone measures resume structure.</p>
            )}
            {ats ? (
              <>
                <div className="stack">
                  {result.overlap !== null && (
                    <div className="between"><strong>Job skills matched</strong><span>{result.overlap}%</span></div>
                  )}
                  <div className="between"><strong>Resume checklist</strong><span>{result.coverage}/100</span></div>
                </div>
                <p className="note">
                  An estimate based on 70% recognised keyword overlap and 30% checklist coverage. It
                  cannot predict an employer’s screening result.
                </p>
                {result.target.length > 0 && (
                  <>
                    <h3>
                      Found in both · {result.matched.length}/{result.target.length}
                    </h3>
                    <Tags items={result.matched} />
                    <h3>Missing keywords</h3>
                    <Tags items={result.missing} />
                    <p>Include a missing keyword only if you can support it with real experience.</p>
                  </>
                )}
              </>
            ) : (
              <>
                <p className="note">
                  Eight equally weighted text checks. A low result flags items for review, including
                  possible extraction errors.
                </p>
                <h3>Recognised skills</h3>
                <Tags items={result.found} />
              </>
            )}
            <div>
              {result.checklist.map(([title, pass, advice]) => (
                <div className="checkrow" key={title}>
                  {pass ? <CheckCircle2 size={18} /> : <Minus size={18} />}
                  <div>
                    <strong>{title}</strong>
                    {!pass && <p>{advice}</p>}
                  </div>
                </div>
              ))}
            </div>
            <AI
              task="review"
              label="Request AI feedback"
              text={resume.slice(0, 6100) + (ats ? '\nJob description:\n' + jd.slice(0, 1800) : '')}
            />
          </section>
        )}
      </div>
    </>
  )
}
function Tags({ items }) {
  return items.length ? (
    <div className="tags">
      {items.map((t) => (
        <span className="badge" key={t}>
          {t}
        </span>
      ))}
    </div>
  ) : (
    <p className="note">None found in the current vocabulary.</p>
  )
}
export { blank }
