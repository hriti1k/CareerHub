import { saveResumePDF } from './resume-pdf.js'
import {
  blankResume as blank,
  formatResume,
  resumeAsText as asText,
  resumeSections as sections,
  lineSuggestions,
  applyLineSuggestion,
} from './resume-draft.mjs'
import React, { useState } from 'react'
import { FileSearch, Printer, Trash2, Save, Download, ScanLine } from 'lucide-react'
import { Intro, Field, Tabs, AI, useApp } from './ui.jsx'
import { download } from './core.mjs'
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
  const { profile: r, setProfile: set, patch, toast, setResume, go } = useApp()
  const [lastEdit, setLastEdit] = useState(null)
  const formatted = formatResume(r)
  const suggestions = lineSuggestions(r)
  const chooseSuggestion = (item, undo = false) => {
    const next = applyLineSuggestion(r, item, undo)
    if (next === r) return
    set(next)
    setLastEdit(undo ? null : item)
    toast(undo ? 'Wording restored' : 'Suggestion applied')
  }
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
          <button
            className="btn"
            disabled={!ok}
            onClick={() => saveResumePDF(formatted, sections, download, toast)}
          >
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
          <div className="two">
            <Field
              label="Email"
              type="email"
              value={r.email}
              onChange={setKey('email')}
              maxLength={120}
              placeholder="you@example.com"
            />
            <Field
              label="Phone"
              type="tel"
              value={r.phone}
              onChange={setKey('phone')}
              maxLength={38}
              placeholder="+91 00000 00000"
            />
            <Field
              label="City / location"
              value={r.location}
              onChange={setKey('location')}
              maxLength={80}
              placeholder="Greater Noida, India"
            />
          </div>
          {!!r.contact && (
            <Field
              label="Original contact line (from saved draft)"
              value={r.contact}
              onChange={setKey('contact')}
              maxLength={180}
            />
          )}
          <p className="note">
            The three separate contact fields take priority over an original contact line. Leave them
            blank to keep the original.
          </p>
          <Field
            label="Portfolio and profile links (one per line)"
            area
            rows={2}
            placeholder="https://github.com/yourname"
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
                    experience:
                      'Role | Organisation | Dates\n• What you specifically did and the result',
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
              onClick={() => download('resume.txt', asText(formatted))}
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
          <Sheet profile={formatted} />
          <section className="panel padded stack mt-4">
            <h2>Line-by-line writing review</h2>
            <p className="note">
              Suggestions run locally and never change details unless you approve a line. Start project
              or experience details with bullets to review them.
            </p>
            {lastEdit && (
              <button
                className="btn secondary"
                disabled={applyLineSuggestion(r, lastEdit, true) === r}
                onClick={() => chooseSuggestion(lastEdit, true)}
              >
                Undo last wording edit
              </button>
            )}
            {suggestions.length === 0 && (
              <p className="note">
                No flagged wording in your summary or bullets. Check names, dates and facts yourself.
              </p>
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
                    <p>
                      <strong>Suggested:</strong> {item.after}
                    </p>
                    <button className="btn secondary" onClick={() => chooseSuggestion(item)}>
                      Apply line edit
                    </button>
                  </>
                )}
              </article>
            ))}
          </section>
          <div className="actions mt-4">
            <button
              className="btn secondary"
              disabled={!ok}
              onClick={() => {
                setResume(asText(formatted))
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
                setResume(asText(formatted))
                go('ats')
              }}
            >
              <ScanLine />
              Check ATS match
            </button>
          </div>
          <p className="note mt-4">
            Direct download supports English and Western European text. For Hindi or other scripts, use
            Print / PDF and choose Save as PDF on A4.
          </p>
        </div>
      </div>
    </>
  )
}
export { blank }
