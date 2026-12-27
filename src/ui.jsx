import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  LayoutGrid,
  Bookmark,
  ClipboardList,
  Route,
  BriefcaseBusiness,
  GraduationCap,
  BookOpen,
  Award,
  Trophy,
  FileText,
  FileSearch,
  ScanLine,
  Mic,
  Code2,
  Lightbulb,
  BookMarked,
  Sparkles,
  Wallet,
  Search,
  ChevronDown,
  X,
  ArrowUpRight,
  ArrowRight,
  LoaderCircle,
  ChevronRight,
  Settings2,
  History,
  ExternalLink,
  Check,
} from 'lucide-react'
import { kinds, safeURL } from './core.mjs'
export const Meta = {
  home: ['Dashboard', LayoutGrid],
  saved: ['Saved', Bookmark],
  recent: ['Recently viewed', History],
  applications: ['Application tracker', ClipboardList, 'Organise applications and follow-ups.'],
  internships: ['Internships', GraduationCap, 'Find student opportunities.'],
  jobs: ['Jobs', BriefcaseBusiness, 'Explore open positions.'],
  certificates: ['Certificates', Award, 'Compare credentials and fees.'],
  courses: ['Free courses', BookOpen, 'Build skills at your pace.'],
  scholarships: ['Scholarships', Wallet, 'Find funding for your studies.'],
  hackathons: ['Hackathons', Trophy, 'Discover challenges and contests.'],
  builder: ['Resume builder', FileText, 'Create a polished resume.'],
  ats: ['ATS checker', ScanLine, 'Match a job description.'],
  roadmap: ['Career roadmap', Route, 'Plan your learning path.'],
  interview: ['Interview Practice', Mic, 'Type or dictate answers without a camera.'],
  speaking: ['English Speaking Practice', Mic, 'Talk with Asha, review spoken answers and play word games.'],
  roundOne: ['Round One', Code2, 'Coding Rounds, Quizzes & Mock Interviews', '/round-one.html'],
  review: ['Resume analyser', FileSearch, 'Improve your resume.'],
  quiz: ['Placement prep', BookMarked, 'Test your knowledge.'],
  projects: ['Project ideas', Lightbulb, 'Plan a portfolio project.'],
  assistant: ['Career assistant', Sparkles, 'Get career guidance.'],
  tools: ['All career tools', LayoutGrid],
  explore: ['Explore', Search],
  settings: ['Settings', Settings2],
}
export const prep = ['builder', 'ats', 'roadmap', 'interview', 'speaking', 'roundOne', 'review', 'quiz', 'projects']
export const toolKeys = [...prep, ...kinds, 'applications', 'assistant']
export const Ctx = createContext()
export const useApp = () => useContext(Ctx)
export const iconOf = (id, props = {}) => React.createElement(Meta[id]?.[1] || LayoutGrid, props)
export function Link({ to, children, className = '', ...props }) {
  return (
    <a className={className} href={Meta[to]?.[3] || '#/' + to} {...props}>
      {children || Meta[to]?.[0]}
    </a>
  )
}
export function Out({ url, children, className = 'btn secondary', ...props }) {
  const href = safeURL(url)
  if (!href) return null
  return (
    <a className={className} href={href} rel="noopener noreferrer" target="_blank" {...props}>
      {children}
      <ExternalLink size={15} />
    </a>
  )
}
export function Intro({ title, sub, children }) {
  return (
    <div className="intro flex justify-between items-start gap-4 flex-wrap">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  )
}
export function Select({ value, onChange, options, label = 'Choose', className = '' }) {
  return (
    <div className={'select ' + className}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const [val, name] = Array.isArray(o) ? o : [o, o]
          return (
            <option key={val} value={val}>
              {name}
            </option>
          )
        })}
      </select>
      <ChevronDown size={15} />
    </div>
  )
}
export function Field({ label, area, onChange, value, ...props }) {
  const Tag = area ? 'textarea' : 'input'
  return (
    <label className="field">
      <span>{label}</span>
      <Tag value={value || ''} onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  )
}
export function SearchBox({ placeholder, value, setValue, submit, autoFocus = false, hero = false }) {
  return (
    <form
      className={'searchbox ' + (hero ? 'hero-search' : '')}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        submit?.(value)
      }}
    >
      <Search size={hero ? 21 : 18} />
      <input
        aria-label={placeholder}
        maxLength={125}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button type="button" className="iconbtn" aria-label="Clear search" onClick={() => setValue('')}>
          <X size={16} />
        </button>
      )}
      {submit && (
        <button type="submit" aria-label="Search" className="search-action">
          <ArrowRight size={19} />
        </button>
      )}
    </form>
  )
}
export function Dialog({ children, close, title, wide = false }) {
  const ref = useRef()
  useEffect(() => {
    const d = ref.current
    d.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = prev
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      className={wide ? 'wide' : ''}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-in">
        <div className="between">
          <h2>{title}</h2>
          <button className="iconbtn" aria-label="Close dialog" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export const Empty = ({ title, sub, children }) => (
  <div className="panel empty">
    <h3>{title}</h3>
    {sub && <p>{sub}</p>}
    {children}
  </div>
)
export function Tabs({ options, selected, select }) {
  return (
    <div className="tabs">
      {options.map((item) => {
        const [v, n] = Array.isArray(item) ? item : [item, item]
        return (
          <button
            key={v}
            className={v === selected ? 'current' : ''}
            aria-pressed={selected === v}
            onClick={() => select(v)}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
}
export function ToolCard({ id }) {
  const [title, Icon, desc] = Meta[id]
  return (
    <Link to={id} className="toolcard">
      <div className="between">
        <div className="toolicon">
          <Icon size={23} />
        </div>
        <ArrowUpRight className="diag" size={18} />
      </div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </Link>
  )
}
export function Mark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M0 33 8 17h8L8 33zm12 0L24 8h8L20 33zm12 0 8-16h8l-8 16z" />
    </svg>
  )
}
export function AI({ text, task, label, callback }) {
  const { api, data } = useApp(),
    [sending, setSending] = useState(false),
    [result, setResult] = useState(null),
    [confirm, setConfirm] = useState(false)
  const send = async () => {
    setConfirm(false)
    setSending(true)
    setResult(null)
    try {
      const r = await fetch('/api/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CareerHub': '1' },
        body: JSON.stringify({ text: text.slice(0, 8000), task, language: data.locale, consent: true }),
        signal: AbortSignal.timeout(41000),
      })
      if (!r.ok)
        throw Error(
          r.status === 429
            ? 'Usage limit reached. Try again later.'
            : 'The provider could not reply. Try local guidance instead.',
        )
      const v = await r.json()
      if (callback) callback(v)
      else setResult(v)
    } catch (e) {
      setResult({ error: e.name === 'TimeoutError' ? 'AI request timed out.' : e.message })
    } finally {
      setSending(false)
    }
  }
  if (!api.ai) return null
  return (
    <div className="ai-action">
      <button
        type="button"
        className="btn secondary"
        disabled={sending || !text?.trim()}
        onClick={() => setConfirm(true)}
      >
        {sending ? <LoaderCircle className="spin" /> : <Sparkles />}
        {sending ? 'Waiting for AI…' : label}
      </button>
      {confirm && (
        <Dialog title="Share this text with AI?" close={() => setConfirm(false)}>
          <p>
            Up to 8,000 characters will go to {api.providers.join(' or ')} for this request. If the first
            service fails, the configured backup may receive the same text. Remove personal details
            first. Provider policies and charges may apply.
          </p>
          <pre className="excerpt">{text.slice(0, 8000)}</pre>
          <div className="actions">
            <button className="btn" type="button" onClick={send}>
              Send once
            </button>
            <button type="button" className="btn secondary" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </div>
        </Dialog>
      )}
      {result && (
        <div className="inset mt-4" role="status">
          <strong>{result.provider || 'AI unavailable'}</strong>
          <p className="keep">{result.reply || result.error}</p>
        </div>
      )}
    </div>
  )
}
