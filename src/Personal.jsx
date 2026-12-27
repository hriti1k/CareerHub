import { useState } from 'react'
import {
  Plus,
  CalendarPlus,
  CloudOff,
  Globe2,
  Download,
  ArrowRight,
  Upload,
  Trash2,
  Settings2,
  Check,
  Pencil,
  Monitor,
  Bookmark,
  BriefcaseBusiness,
} from 'lucide-react'
import { Meta, useApp, Intro, Field, Out, Select, Tabs, Dialog, Empty, Link } from './ui.jsx'
import {
  statuses,
  download,
  calendar,
  safeURL,
  emptyData,
  backupData,
  isoLocal,
  niceDate,
  locales,
  day,
} from './core.mjs'
import { plans } from './study.js'
export function AppEditor({ entry, close }) {
  const { data, patch, toast } = useApp()
  const [a, set] = useState({
    role: '',
    org: '',
    status: 'Applied',
    date: '',
    notes: '',
    url: '',
    ...entry,
  })
  const field = (key, label, other = {}) => (
    <Field
      label={label}
      value={a[key]}
      onChange={(v) => set({ ...a, [key]: v })}
      maxLength={180}
      {...other}
    />
  )
  const submit = (e) => {
    e.preventDefault()
    if (!a.role.trim() || !a.org.trim()) return toast('Enter a title and organisation.')
    if (a.url && !safeURL(a.url)) return toast('Use a valid https:// application link.')
    const next = { ...a, id: a.id || crypto.randomUUID(), org: a.org.trim(), role: a.role.trim() }
    patch({ apps: [next, ...data.apps.filter((x) => x.id !== next.id)] })
    close()
    toast('Application saved')
  }
  const remove = () => {
    if (confirm('Delete this application?')) {
      patch({ apps: data.apps.filter((x) => x.id !== a.id) })
      close()
    }
  }
  return (
    <Dialog title={a.id ? 'Edit application' : 'Track an application'} close={close}>
      <form className="stack" onSubmit={submit}>
        {field('role', 'Role, programme or event', { required: true })}
        {field('org', 'Organisation', { required: true })}
        <div className="two">
          <div className="field">
            <span>Status</span>
            <Select
              label="Status"
              value={a.status}
              options={statuses}
              onChange={(v) => set({ ...a, status: v })}
            />
          </div>
          {field('date', 'Follow-up date', { type: 'date' })}
        </div>
        {field('url', 'Official link (optional)', {
          type: 'url',
          placeholder: 'https://…',
          maxLength: 2048,
        })}
        {field('notes', 'Notes', { area: true, rows: 3, maxLength: 2500 })}
        <div className="actions">
          <button className="btn">
            <Check />
            Save application
          </button>
          {a.id && (
            <button onClick={remove} type="button" className="btn secondary">
              <Trash2 />
              Delete
            </button>
          )}
        </div>
      </form>
    </Dialog>
  )
}
export function Tracker() {
  const { data, patch, setEditor } = useApp(),
    [filter, setFilter] = useState('All')
  const ordered = data.apps
    .filter((x) => filter === 'All' || x.status === filter)
    .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'))
  const csv = () => {
    const cell = (x) => '"' + (/^[\s=+\-@]/.test(x) ? "'" : '') + x.replaceAll('"', '""') + '"'
    const cols = ['org', 'role', 'status', 'date', 'url', 'notes']
    download(
      'applications.csv',
      '\uFEFF' +
        [cols, ...data.apps.map((a) => cols.map((k) => a[k]))]
          .map((r) => r.map(cell).join(','))
          .join('\r\n'),
      'text/csv;charset=utf-8',
    )
  }
  return (
    <>
      <Intro
        title="Application tracker"
        sub="Keep records on this device and export calendar reminders."
      >
        <div className="actions">
          {data.apps.length > 0 && (
            <button className="btn secondary" onClick={csv}>
              <Download />
              CSV
            </button>
          )}
          <button className="btn" onClick={() => setEditor({})}>
            <Plus />
            Add application
          </button>
        </div>
      </Intro>
      <Tabs
        options={['All', ...statuses].map((v) => [
          v,
          v + '  ' + data.apps.filter((a) => v === 'All' || a.status === v).length,
        ])}
        selected={filter}
        select={setFilter}
      />
      <div className="stack mt-5">
        {ordered.map((a) => (
          <article key={a.id} className="panel padded">
            <div className="between">
              <div className="min-w-0">
                <h3>{a.role}</h3>
                <p>{a.org}</p>
              </div>
              <Select
                label={'Status for ' + a.role}
                value={a.status}
                options={statuses}
                onChange={(v) =>
                  patch({ apps: data.apps.map((b) => (a.id === b.id ? { ...b, status: v } : b)) })
                }
              />
            </div>
            {a.notes && <p className="keep py-3">{a.notes}</p>}
            {a.date && (
              <p className="my-3">
                Follow-up · {niceDate(a.date + 'T12:00')}
                {a.date < isoLocal(new Date()) ? ' • Past date' : ''}
              </p>
            )}
            <div className="actions mt-4">
              <button className="btn secondary" onClick={() => setEditor(a)}>
                <Pencil />
                Edit
              </button>
              {a.url && <Out url={a.url}>Open link</Out>}
              {a.date && (
                <button
                  className="btn secondary"
                  onClick={() => download('follow-up.ics', calendar(a), 'text/calendar')}
                >
                  <CalendarPlus />
                  Calendar file
                </button>
              )}
            </div>
          </article>
        ))}
        {!ordered.length && (
          <Empty
            title={filter === 'All' ? 'Start tracking your applications' : 'No entries in this stage'}
            sub="Use Track on a listing or add an application manually."
          >
            <Link to="jobs" className="btn secondary">
              Browse jobs <ArrowRight />
            </Link>
          </Empty>
        )}
      </div>
    </>
  )
}
export function Settings() {
  const { data, patch, api, catalog, toast, reset, storage } = useApp()
  const [msg, setMsg] = useState('')
  const restore = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      if (f.size > 3000000) throw Error()
      const next = backupData(JSON.parse(await f.text()))
      if (!Object.hasOwn(plans, next.track)) throw Error()
      if (confirm('Replace local progress, drafts and applications with this backup?')) {
        patch(next)
        setMsg('Backup restored on this device.')
      }
    } catch {
      setMsg('This is not a supported CareerHub backup (max 3 MB).')
    }
  }
  return (
    <>
      <Intro title="Settings" sub="Control what is saved and how your workspace looks." />
      <div className="two settings">
        <div className="stack">
          <section className="panel padded stack">
            <h2>Preferences</h2>
            <div className="between">
              <strong>Theme</strong>
              <Tabs
                options={[
                  ['dark', 'Dark'],
                  ['light', 'White'],
                ]}
                selected={data.theme}
                select={(theme) => patch({ theme })}
              />
            </div>
            <div className="between">
              <strong>Assistant language</strong>
              <Select options={locales} value={data.locale} onChange={(locale) => patch({ locale })} />
            </div>
          </section>
          <section className="panel padded stack">
            <h2>Local data</h2>
            <p>
              {storage
                ? 'Saved in this browser at this address.'
                : 'Browser storage is unavailable. This session is temporary.'}{' '}
              Bookmarks, progress, applications and any saved resume draft can contain private data.
              Backups are plain JSON. Keep them private.
            </p>
            <div className="actions">
              <button
                className="btn"
                onClick={() =>
                  download('CareerHub-backup.json', JSON.stringify(data, null, 2), 'application/json')
                }
              >
                <Download />
                Export backup
              </button>
              <label className="btn secondary file-label">
                <Upload />
                Restore
                <input
                  type="file"
                  className="cover-input"
                  aria-label="Restore backup"
                  accept=".json"
                  onChange={restore}
                />
              </label>
            </div>
            <button
              className="btn secondary"
              onClick={() => {
                if (confirm('Erase saved workspace data, Round One history, Speaking Retry items and speaking game progress from this browser?')) {
                  const cleared = reset()
                  setMsg(cleared
                    ? 'Local workspace, Round One history and speaking practice data cleared.'
                    : 'In-memory data cleared, but saved data could not be fully removed. Clear CareerHub site data in your browser settings.')
                }
              }}
            >
              <Trash2 />
              Clear local data
            </button>
            <p role="status">{msg}</p>
          </section>
        </div>
        <div className="stack">
          <section className="panel padded stack">
            <h2>Data sources</h2>
            <p>
              Catalogue updated {niceDate(catalog.updated, true)}. Jobs and internships from supported
              feeds are hidden after 7 days. Selected fee checks expire after 48 hours. Provider
              directories stay available for manual checks.
            </p>
            {catalog.issues?.length > 0 && <p>{catalog.issues.join(' · ')}</p>}
            <p>
              Use <code>npm run refresh</code> from the project folder to update supported sources. Local
              auto-refresh checks every hour and updates after 6 hours while enabled.
            </p>
            <Link to="recent" className="textlink">
              Recently viewed <ArrowRight size={16} />
            </Link>
          </section>
          <section className="panel padded stack">
            <h2>Assistant & privacy</h2>
            <p>
              {api.ai
                ? 'Cloud requests available via ' +
                  api.providers.join(' and ') +
                  '. Each request requires your permission.'
                : 'Local mode. Guidance uses built-in rules and examples. No AI key is needed. See README for optional cloud setup.'}
            </p>
            <p>
              Resume text extraction and matching run in your browser. Voice input can use your browser’s
              speech service. Avoid private details.
            </p>
            <p>Runtime · {api.backend || 'Static'}</p>
          </section>
        </div>
      </div>
    </>
  )
}
