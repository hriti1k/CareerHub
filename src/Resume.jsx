import { saveResumePDF } from './resume-pdf.js'
import { resumeLayoutLines } from './resume-layout.mjs'
import {
  blankResume as blank,
  formatResume,
  resumeAsText as asText,
  resumeSections as sections,
  lineSuggestions,
  applyLineSuggestion,
} from './resume-draft.mjs'
import { useRef, useState } from 'react'
import { FileSearch, Printer, Trash2, Save, Download, ScanLine, ArrowRight } from 'lucide-react'
import { Intro, Field, Select, Tabs, AI, useApp } from './ui.jsx'
import { download } from './core.mjs'

const steps = [
  ['Contact', 'Your name and the best way to reach you. A city is enough; skip your full address.'],
  [
    'Profile & education',
    'A short summary, education and skills help the reader place your work in context.',
  ],
  [
    'Experience & projects',
    'Start with a recent example. Describe what you did, how you did it and what changed.',
  ],
  ['Extras', 'Only add certifications and spoken languages you want employers to see.'],
  ['Review & download', 'Check all details, apply useful edits and choose a format.'],
]
const hints = {
  summary:
    '2–3 lines: your current role or degree, strongest relevant skills and the work you want to do.',
  education: 'B.Tech, Computer Science | Example College | Expected 2028',
  skills: 'Programming: Java, JavaScript\nTools: Git, PostgreSQL',
  projects: 'Project name | Tools used\n• Built a feature and verified it with tests.',
  experience: 'Role | Organisation | Dates\n• What you did and what changed.',
  certificates: 'Certificate title | Issuer | Year',
  languages: 'Hindi: Native\nEnglish: Conversational',
}
const entryFields = {
  education: ['Degree or course', 'Institute', 'Dates or expected graduation'],
  experience: ['Role', 'Organisation', 'Dates', 'What you did and what changed'],
  projects: ['Project name', 'Tech stack', 'What you built or tested'],
  certificates: ['Certificate title', 'Issuer', 'Year'],
  languages: ['Language', 'Proficiency'],
}
const fieldKeys = Object.keys(sections)

function Sheet({ profile: r }) {
  return (
    <article className={'paper ' + (r.template === 'Classic' ? 'classic' : '')} id="print-area">
      <h1>{r.name || 'Your name'}</h1>
      {[r.contact, r.links].filter(Boolean).map((v, i) => (
        <p key={i}>
          <small className="text-[0.88em]">{v}</small>
        </p>
      ))}
      {Object.entries(sections).map(([key, label]) => {
        const lines = resumeLayoutLines(key, r[key])
        if (!lines.length) return null
        return (
          <section key={key}>
            <h3>{label}</h3>
            {lines.map((line, i) => {
              if (line.type === 'gap') return <div className="h-1.5" aria-hidden="true" key={i} />
              if (line.type === 'bullet')
                return (
                  <div className="flex break-inside-avoid-page gap-1.5" key={i}>
                    <span className="min-w-[0.9em] shrink-0" aria-hidden="true">
                      {line.marker}
                    </span>
                    <p className="min-w-0">{line.text}</p>
                  </div>
                )
              if (line.type === 'entry')
                return (
                  <div className="mt-1.5 break-inside-avoid-page break-after-avoid-page" key={i}>
                    <p>
                      <strong>{line.text}</strong>
                    </p>
                    {line.details && (
                      <p>
                        <small className="text-[0.9em]">{line.details}</small>
                      </p>
                    )}
                  </div>
                )
              return <p key={i}>{line.text}</p>
            })}
          </section>
        )
      })}
    </article>
  )
}

function EntryAssist({ kind, add }) {
  const [draft, setDraft] = useState([])
  const fields = entryFields[kind]
  const prose = ['experience', 'projects'].includes(kind)
  const label = {
    education: 'Add an education entry',
    experience: 'Add an experience entry',
    projects: 'Add a project entry',
    certificates: 'Add a certificate entry',
    languages: 'Add a language',
  }[kind]
  const update = (i, v) => setDraft((current) => Object.assign([...current], { [i]: v }))
  const append = () => {
    const entries = fields.map((_, i) => (draft[i] || '').replace(/[\r\n]+/g, ' ').trim())
    if (!entries[0]) return
    let block
    if (kind === 'languages') block = entries.filter(Boolean).join(': ')
    else if (prose) {
      const bullet = entries.at(-1).replace(/^(?:[•*–-]\s*)+/, '')
      block = entries.slice(0, -1).filter(Boolean).join(' | ') + (bullet ? '\n• ' + bullet : '')
    } else block = entries.filter(Boolean).join(' | ')
    if (add(kind, block)) setDraft([])
  }
  return (
    <details className="inset resume-entry">
      <summary>{label}</summary>
      <div className="stack">
        {fields.map((name, i) =>
          kind === 'languages' && i === 1 ? (
            <Select
              key={name}
              label="Language proficiency"
              options={[
                ['', 'Choose proficiency (optional)'],
                'Basic',
                'Conversational',
                'Professional working proficiency',
                'Fluent',
                'Native',
              ]}
              value={draft[i] || ''}
              onChange={(v) => update(i, v)}
            />
          ) : (
            <Field
              key={name}
              label={name}
              value={draft[i]}
              onChange={(v) => update(i, v)}
              maxLength={prose && i === fields.length - 1 ? 230 : 100}
            />
          ),
        )}
        <div className="actions">
          <button type="button" className="btn secondary" disabled={!draft[0]?.trim()} onClick={append}>
            {kind === 'languages' ? 'Add language to résumé' : 'Add entry to résumé'}
          </button>
        </div>
      </div>
    </details>
  )
}

export function Builder() {
  const { profile: r, setProfile: set, patch, toast, setResume, go } = useApp()
  const [step, setStep] = useState(0)
  const [lastEdit, setLastEdit] = useState(null)
  const heading = useRef(null)
  const preview = useRef(null)
  const formatted = formatResume(r)
  const suggestions = lineSuggestions(r)
  const setKey = (k) => (v) => set((d) => ({ ...d, [k]: v }))
  const hasContent = fieldKeys.some((k) => formatted[k])
  const ok = !!(formatted.name && hasContent)
  const last = steps.length - 1
  const filled = fieldKeys.filter((key) => formatted[key]).length
  const navigate = (next) => {
    if (next === step) return
    setStep(next)
    requestAnimationFrame(() => heading.current?.focus())
  }
  const append = (key, value) => {
    const existing = (r[key] || '').trim()
    const next = [existing, value]
      .filter(Boolean)
      .join(key === 'projects' || key === 'experience' ? '\n\n' : '\n')
    if (next.length > (key === 'languages' ? 400 : 3000)) {
      toast('This section is full. Shorten it before adding more.')
      return false
    }
    setKey(key)(next)
    toast('Entry added to your résumé')
    return true
  }
  const edit = (item, undo = false) => {
    const next = applyLineSuggestion(r, item, undo)
    if (next === r) return
    set(next)
    setLastEdit(undo ? null : item)
    toast(undo ? 'Wording restored' : 'Suggestion applied')
  }
  const renderField = (key) => (
    <div className="stack" key={key}>
      <Field
        label={
          ['certificates', 'languages'].includes(key) ? sections[key] + ' (optional)' : sections[key]
        }
        area
        value={r[key]}
        rows={['projects', 'experience'].includes(key) ? 5 : key === 'languages' ? 2 : 3}
        onChange={setKey(key)}
        maxLength={key === 'languages' ? 400 : 3000}
        placeholder={hints[key]}
      />
      {entryFields[key] && <EntryAssist kind={key} add={append} />}
      {key === 'summary' && (
        <AI
          task="summary"
          label="Suggest a summary"
          text={[r.education, r.skills, r.projects, r.experience].filter(Boolean).join('\n')}
        />
      )}
    </div>
  )
  const remove = () => {
    if (confirm('Clear this resume and remove its saved draft?')) {
      set(blank)
      patch({ draft: null })
      setLastEdit(null)
      navigate(0)
      toast('Draft cleared')
    }
  }
  const scan = (target) => {
    setResume(asText(formatted))
    go(target)
  }
  return (
    <>
      <Intro
        title="Resume builder"
        sub="Build your résumé in five steps. Your preview updates as you type."
      >
        <div className="actions">
          <button
            className="btn secondary"
            disabled={!formatted.name && !hasContent}
            onClick={() => {
              patch({ draft: r })
              toast('Draft saved in this browser')
            }}
          >
            <Save /> Save draft
          </button>
          <button
            className="btn secondary"
            onClick={() => preview.current?.scrollIntoView({ block: 'start' })}
          >
            View preview
          </button>
        </div>
      </Intro>
      <nav aria-label="Resume steps" className="actions resume-steps">
        {steps.map(([label], index) => (
          <button
            type="button"
            className={'btn' + (step === index ? '' : ' secondary')}
            aria-current={step === index ? 'step' : undefined}
            key={label}
            onClick={() => navigate(index)}
          >
            {index + 1}. {label}
          </button>
        ))}
      </nav>
      <div className="builder">
        <div className="panel padded stack">
          <div className="stack">
            <p className="note">
              Step {step + 1} of {steps.length} · {filled} résumé sections filled
            </p>
            <h2 ref={heading} tabIndex={-1}>
              {steps[step][0]}
            </h2>
            <p>{steps[step][1]}</p>
          </div>
          {step === 0 && (
            <>
              <Field
                label="Full name"
                value={r.name}
                onChange={setKey('name')}
                maxLength={80}
                placeholder="Your name"
              />
              <div className="two">
                <Field
                  label="Email"
                  type="email"
                  value={r.email}
                  onChange={setKey('email')}
                  maxLength={100}
                  placeholder="you@example.com"
                />
                <Field
                  label="Phone"
                  type="tel"
                  value={r.phone}
                  onChange={setKey('phone')}
                  maxLength={40}
                  placeholder="+91 …"
                />
              </div>
              <Field
                label="City / location"
                value={r.location}
                onChange={setKey('location')}
                maxLength={80}
                placeholder="City, country"
              />
              {r.contact && ![r.email, r.phone, r.location].some((value) => value?.trim()) && (
                <Field
                  label="Original contact line (from saved draft)"
                  value={r.contact}
                  onChange={setKey('contact')}
                  maxLength={180}
                />
              )}
              <Field
                label="Portfolio and profile links (one per line)"
                area
                value={r.links}
                onChange={setKey('links')}
                rows={3}
                maxLength={280}
                placeholder={'Portfolio URL\nGitHub URL\nLinkedIn URL'}
              />
            </>
          )}
          {step === 1 && ['summary', 'education', 'skills'].map(renderField)}
          {step === 2 && ['experience', 'projects'].map(renderField)}
          {step === 3 && ['certificates', 'languages'].map(renderField)}
          {step === last && (
            <>
              <section className="inset stack" aria-label="Résumé completion checklist">
                <h3>Before you download</h3>
                <div className="actions">
                  <span>{formatted.name ? '✓ Name added' : 'Add your name'}</span>
                  <button className="textlink" onClick={() => navigate(0)}>
                    Edit contact
                  </button>
                </div>
                <div className="actions">
                  <span>
                    {formatted.contact ? '✓ Contact details added' : 'Add at least one contact method'}
                  </span>
                </div>
                <div className="actions">
                  <span>{hasContent ? '✓ Résumé has content' : 'Fill at least one section'}</span>
                  <button className="textlink" onClick={() => navigate(1)}>
                    Edit profile
                  </button>
                </div>
              </section>
              <section className="stack">
                <h3>Line-by-line writing review</h3>
                <p className="note">
                  Suggestions stay local. Nothing is rewritten unless you apply an edit. Verify all
                  names, dates and results yourself.
                </p>
                {lastEdit && (
                  <button
                    className="btn secondary"
                    disabled={applyLineSuggestion(r, lastEdit, true) === r}
                    onClick={() => edit(lastEdit, true)}
                  >
                    Undo last wording edit
                  </button>
                )}
                {!suggestions.length && (
                  <p className="note">No common wording problems found in your summary or bullets.</p>
                )}
                {suggestions.map((item, i) => (
                  <article className="inset stack" key={item.section + ':' + item.index + ':' + i}>
                    <strong>
                      {sections[item.section]} · line {item.index + 1}
                    </strong>
                    <p>{item.before}</p>
                    <p className="note">{item.note}</p>
                    {item.after && (
                      <>
                        <p>{item.after}</p>
                        <button className="btn secondary" onClick={() => edit(item)}>
                          Apply line edit
                        </button>
                      </>
                    )}
                  </article>
                ))}
              </section>
              <div className="actions">
                <button
                  className="btn"
                  disabled={!ok}
                  onClick={() => saveResumePDF(formatted, sections, download, toast)}
                >
                  <Download /> Download PDF
                </button>
                <button className="btn secondary" disabled={!ok} onClick={() => window.print()}>
                  <Printer /> Print / PDF
                </button>
                <button
                  className="btn secondary"
                  disabled={!ok}
                  onClick={() => download('resume.txt', asText(formatted))}
                >
                  <Download /> Download text
                </button>
              </div>
              <p className="note">
                Use Print / PDF and choose Save as PDF on A4 for Hindi and other scripts not supported by
                direct download.
              </p>
              <div className="actions">
                <button className="btn secondary" disabled={!ok} onClick={() => scan('review')}>
                  <FileSearch /> Analyse resume
                </button>
                <button className="btn secondary" disabled={!ok} onClick={() => scan('ats')}>
                  <ScanLine /> Check ATS match
                </button>
                <button className="btn secondary" onClick={remove}>
                  <Trash2 /> Clear draft
                </button>
              </div>
            </>
          )}
          <div className="actions">
            {step > 0 && (
              <button className="btn secondary" onClick={() => navigate(step - 1)}>
                Back
              </button>
            )}
            {step < last && (
              <button className="btn" onClick={() => navigate(step + 1)}>
                Next: {steps[step + 1][0]} <ArrowRight />
              </button>
            )}
          </div>
        </div>
        <div className="preview" ref={preview}>
          <div className="between mb-4">
            <h2>Live preview</h2>
            <Tabs
              options={['Modern', 'Classic']}
              selected={r.template || 'Modern'}
              select={setKey('template')}
            />
          </div>
          <Sheet profile={formatted} />
        </div>
      </div>
    </>
  )
}

export { blank }
