import { useEffect, useState } from 'react'
import {
  Bookmark,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Clock3,
  Plus,
  Check,
  Share2,
  Search,
  FileText,
  FolderOpen,
  CalendarDays,
  ExternalLink,
  Globe2,
  ArrowDown,
  Filter,
} from 'lucide-react'
import {
  costKind,
  day,
  kinds,
  matches,
  niceDate,
  openFor,
  price,
  searchable,
  unique,
  safeURL,
} from './core.mjs'
import {
  Meta,
  ToolCard,
  toolKeys,
  prep,
  iconOf,
  Link,
  Out,
  Intro,
  Select,
  SearchBox,
  Tabs,
  Dialog,
  Empty,
  useApp,
} from './ui.jsx'
import { quizzes } from './study.js'
export function Logo({ r }) {
  const name = r.org
  const logo =
    name === 'Microsoft Learn' ? (
      <div className="ms">
        <i />
        <i />
        <i />
        <i />
      </div>
    ) : name === 'Databricks' ? (
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      >
        <path d="m3 9 13-6 13 6-13 6zM3 14v3l13 6 13-6v-3M3 21v3l13 6 13-6v-3" />
      </svg>
    ) : name === 'Stripe' ? (
      <b className="stripe">S</b>
    ) : name === 'Canonical' ? (
      <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor">
        <circle cx="16" cy="16" r="9.5" fill="none" stroke="currentColor" strokeWidth="3.5" />
        {[0, 120, 240].map((a) => (
          <circle
            key={a}
            cx="4"
            cy="16"
            r="4"
            stroke="var(--logoBg)"
            strokeWidth="1.7"
            transform={'rotate(' + a + ' 16 16)'}
          />
        ))}
      </svg>
    ) : name === 'Harvard CS50' ? (
      <b className="serif">H</b>
    ) : name === 'HackerRank' ? (
      <b>H</b>
    ) : name === 'Codeforces' ? (
      <div className="cf">
        <i />
        <i />
        <i />
      </div>
    ) : name === 'Razorpay' ? (
      <b className="italic">R</b>
    ) : name === 'GitLab' ? (
      <b>GL</b>
    ) : (
      <b>
        {name
          .replaceAll('of ', '')
          .split(/\s+/)
          .slice(0, 2)
          .map((s) => s[0])
          .join('')}
      </b>
    )
  return (
    <span
      className={
        'brandlogo ' +
        (['Microsoft Learn', 'Harvard CS50', 'Codeforces', 'Razorpay'].includes(name)
          ? 'invertLogo'
          : '')
      }
      aria-hidden="true"
    >
      {logo}
    </span>
  )
}
export function Save({ r, full = false }) {
  const { data, patch, toast } = useApp(),
    active = data.saved.includes(r.id)
  const toggle = () => {
    patch({ saved: active ? data.saved.filter((i) => i !== r.id) : [r.id, ...data.saved] })
    toast(active ? 'Removed from saved' : 'Saved on this device')
  }
  return (
    <button
      className={full ? 'btn secondary' : 'iconbtn save'}
      aria-pressed={active}
      onClick={toggle}
      aria-label={(active ? 'Unsave ' : 'Save ') + r.title}
      title={active ? 'Remove from saved' : 'Save'}
    >
      <Bookmark size={18} fill={active ? 'currentColor' : 'none'} />
      {full && (active ? 'Saved' : 'Save')}
    </button>
  )
}
export function Row({ r, condensed = false }) {
  const { show } = useApp()
  return (
    <div className="op-row">
      <button className="op-select" onClick={() => show(r)}>
        <Logo r={r} />
        <div className="min-w-0 flex-1">
          <strong className={condensed ? 'one' : ''}>{r.firstSeen > Date.now() - 7 * 86400000 && <span className="badge">New</span>} {r.title}</strong>
          <div className="meta one">
            {[
              r.org,
              r.place?.split(';')[0],
              r.mode && !r.place?.includes(r.mode) ? r.mode : null,
              r.link?.state === 'recheck' ? 'Link needs recheck' : null,
              r.level,
              r.exam,
              r.deadline && niceDate(r.deadline),
            ]
              .filter(Boolean)
              .join('  ·  ')}
          </div>
        </div>
        <span className="badge">
          {costKind(r)
            ? price(r)
            : r.portal
              ? 'Directory'
              : r.kind === 'internships'
                ? 'Internship'
                : r.kind === 'hackathons'
                  ? 'Contest'
                  : 'Job'}
        </span>
      </button>
      <div className="small-control">
        <Save r={r} />
        <Out
          url={r.url}
          className="iconbtn direct"
          aria-label={'Open ' + r.org + ' source'}
          title="Open source"
        />
      </div>
    </div>
  )
}
export function Details({ r, close }) {
  const { setEditor, data, toast } = useApp()
  const existing = data.apps.find((a) => a.url === r.url)
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: r.title, text: r.title, url: r.url })
      else {
        await navigator.clipboard.writeText(r.url)
        toast('Link copied')
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast('Use the official link below to share.')
    }
  }
  return (
    <Dialog title={Meta[r.kind][0]} close={close}>
      <div className="resource-heading">
        <Logo r={r} />
        <div>
          <h2>{r.title}</h2>
          <p>{r.org}</p>
        </div>
      </div>
      <div className="tags">
        {unique([
          r.portal && 'Provider directory',
          r.mode,
          r.level,
          r.exam,
          r.minutes && r.minutes + ' min',
          ...r.tags,
        ]).map((x) => (
          <span className="badge" key={x}>
            {x}
          </span>
        ))}
      </div>
      <p>{r.about}</p>
      {['recheck', 'missing'].includes(r.link?.state) && (
        <p className="inset note">
          The provider did not confirm this link during the last check. Access may be restricted or
          temporarily unavailable.
        </p>
      )}
      <dl className="facts">
        {r.place && (
          <>
            <dt>Location</dt>
            <dd>{r.place}</dd>
          </>
        )}
        {costKind(r) && (
          <>
            <dt>Cost</dt>
            <dd>{price(r)}</dd>
          </>
        )}
        {r.deadline && (
          <>
            <dt>Starts</dt>
            <dd>{niceDate(r.deadline, true)}</dd>
          </>
        )}
        <dt>Source</dt>
        <dd>{new URL(r.url).hostname}</dd>
        {r.link && (
          <>
            <dt>Provider link</dt>
            <dd>
              {r.link.state === 'reached'
                ? 'Reached'
                : r.link.state === 'redirect'
                  ? 'Redirected'
                  : r.link.state === 'missing'
                    ? 'Page missing'
                    : 'Needs recheck'}{' '}
              · {niceDate(r.link.at)}
            </dd>
          </>
        )}
        <dt>{r.source ? 'Feed checked' : 'Terms checked'}</dt>
        <dd>{r.at ? niceDate(r.at, true) : 'Confirm with provider'}</dd>
      </dl>
      {costKind(r) && (
        <p className="note">
          {price(r) === 'Free learning'
            ? 'Learning is free. A credential is not guaranteed.'
            : price(r) === 'Paid certificate'
              ? 'Free learning. Certification requires a paid exam.'
              : price(r) === 'Check fee'
                ? 'Current credential fee is unconfirmed. Check the provider before enrolling.'
                : 'Free completion credential under the listed conditions. Review current terms before enrolling.'}{' '}
          {r.evidence && (
            <Out className="textlink inline-flex" url={r.evidence}>
              Provider terms
            </Out>
          )}
        </p>
      )}
      {r.portal && (
        <p className="note">
          This opens a provider directory or scheme page. Availability and eligibility must be confirmed
          there.
        </p>
      )}
      <div className="actions">
        <Out className="btn" url={r.url}>
          {r.portal ? 'Visit provider' : costKind(r) ? 'View programme' : 'View listing'}
        </Out>
        <Save full r={r} />
        <button
          className="btn secondary"
          onClick={() => {
            close()
            setEditor(
              existing || {
                role: r.title,
                org: r.org,
                url: r.url,
                status: 'Saved',
                date: r.deadline
                  ? new Date(r.deadline - new Date(r.deadline).getTimezoneOffset() * 60000)
                      .toISOString()
                      .slice(0, 10)
                  : '',
                notes: '',
              },
            )
          }}
        >
          <Plus />
          {existing ? 'Edit tracker' : 'Track'}
        </button>
      </div>
      <div className="actions">
        <button className="textlink" onClick={share}>
          <Share2 size={15} />
          Share link
        </button>
        <Out
          className="textlink"
          url={'https://wa.me/?text=' + encodeURIComponent(r.title + ' ' + r.url)}
        >
          WhatsApp
        </Out>
      </div>
    </Dialog>
  )
}
export function Today() {
  const { data, patch } = useApp(),
    id = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / day) % quizzes.length
  const [topic, q, opts, key, why] = quizzes[id],
    answer = data.answers[id]
  return (
    <div className="daily">
      <div className="between">
        <h2>Daily practice</h2>
        <Link to="quiz" className="iconbtn" aria-label="Open placement prep">
          <ArrowUpRight size={17} />
        </Link>
      </div>
      <article className="panel">
        <span className="eyebrow">{topic}</span>
        <h3>{q}</h3>
        {answer === undefined ? (
          <div className="optionlist">
            {opts.map((v, i) => (
              <button key={i} onClick={() => patch({ answers: { ...data.answers, [id]: i } })}>
                <span>{'ABCD'[i]}</span>
                {v}
              </button>
            ))}
          </div>
        ) : (
          <div className="inset">
            <strong>{answer === key ? 'Correct!' : 'Correct answer: ' + opts[key]}</strong>
            <p>{why}</p>
            <Link className="textlink mt-4" to="quiz">
              Keep practising <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </article>
    </div>
  )
}
const opTypes = [
  ['all', 'For you'],
  ['jobs', 'Jobs'],
  ['internships', 'Internships'],
  ['certificates', 'Certificates'],
  ['courses', 'Courses'],
  ['scholarships', 'Scholarships'],
  ['hackathons', 'Hackathons'],
]
export function Home() {
  const { items, go, data, catalog } = useApp(),
    [q, setQ] = useState(''),
    [k, setK] = useState('all')
  const upcoming = data.apps
    .filter((a) => a.date && !['Rejected', 'Withdrawn'].includes(a.status))
    .sort((a, b) => a.date.localeCompare(b.date))
  const list = items.filter((r) => r.kind === k)
  const featured = unique([
    ...['internships','certificates','courses'].map(kind=>items.find(i=>i.kind===kind && i.firstSeen>Date.now()-604800000 && (kind==='internships'||price(i)==='Free certificate'||price(i)==='Free learning'))),
    items.find((i) => i.source === 'jobs' && i.title.includes('Junior')),
    items.find(
      (i) =>
        i.source === 'databricks' &&
        i.kind === 'internships' &&
        i.title.includes('Software Engineering'),
    ),
    items.find((i) => i.id === 'cert-python'),
    items.find((i) => i.source === 'stripe' && i.tags.includes('India')),
    items.find((i) => i.id === 'hr-java_basic'),
    items.find((i) => i.id === 'java'),
    items.find((i) => i.source === 'cf'),
    items.find((i) => i.id === 'aicte'),
    items.find((i) => i.id === 'nsp'),
  ]).slice(0, 6)
  return (
    <>
      <section className="hero">
        <div className="planet" />
        <div className="hero-copy">
          <h1>Find your next step.</h1>
          <p>Discover opportunities, build skills and prepare for placements.</p>
          <SearchBox
            hero
            placeholder="Search jobs, internships, courses…"
            value={q}
            setValue={setQ}
            submit={(v) => go('explore', v)}
          />
          <div className="popular">
            <span>Popular</span>
            {['Java', 'Remote', 'Free certificate'].map((x) => (
              <button
                key={x}
                onClick={() => (x === 'Free certificate' ? go('certificates', '', x) : go('explore', x))}
              >
                {x}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="block-section">
        <Link className="panel padded flex items-center justify-between gap-4" to="roundOne">
          <div className="min-w-0">
            <strong>{Meta.roundOne[0]}</strong>
            <p className="note mt-1">{Meta.roundOne[2]}</p>
          </div>
          <ArrowRight size={17} className="shrink-0" aria-hidden="true" />
        </Link>
        <Link className="panel padded flex items-center justify-between gap-4 mt-3" to="speaking">
          <div className="min-w-0"><strong>{Meta.speaking[0]}</strong><p className="note mt-1">{Meta.speaking[2]}</p></div>
          <ArrowRight size={17} className="shrink-0" aria-hidden="true" />
        </Link>
      </section>
      <section className="block-section">
        <div className="between sec-head">
          <h2>Career tools</h2>
          <Link to="tools" className="textlink">
            View all {toolKeys.length} <ArrowRight size={15} />
          </Link>
        </div>
        <div className="toolgrid">
          {prep.slice(0, 4).map((id) => (
            <ToolCard id={id} key={id} />
          ))}
        </div>
      </section>
      <div className="lower-grid block-section">
        <section className="min-w-0">
          <div className="between sec-head">
            <h2>Explore opportunities</h2>
            <Link to={k === 'all' ? 'explore' : k} className="textlink">
              View all <ArrowRight size={15} />
            </Link>
          </div>
          <div className="panel rows">
            <Tabs
              options={opTypes.map(([v, n]) => [v, v === 'all' ? 'Featured' : n])}
              selected={k}
              select={setK}
            />
            {(k === 'all' ? featured : list).slice(0, 6).map((r) => (
              <Row r={r} key={r.id} condensed />
            ))}
            {!catalog.items.length && (
              <p className="p-5">Catalogue unavailable. Refresh this page to retry.</p>
            )}
          </div>
        </section>
        <aside className="min-w-0">
          {upcoming.length > 0 && (
            <div className="reminder">
              <h2>Next follow-up</h2>
              <Link to="applications" className="panel flex gap-3 items-center">
                <CalendarDays />
                <div className="min-w-0">
                  <h3 className="one">{upcoming[0].org}</h3>
                  <p>{niceDate(upcoming[0].date + 'T12:00')}</p>
                </div>
                <ChevronRight className="ml-auto" />
              </Link>
            </div>
          )}
          <Today />
        </aside>
      </div>
    </>
  )
}
export function ToolList() {
  const [q, setQ] = useState('')
  const found = toolKeys.filter((k) => matches(Meta[k][0] + ' ' + Meta[k][2], q))
  return (
    <>
      <Intro title="All career tools" sub="Choose a tool to get started." />
      <SearchBox value={q} setValue={setQ} placeholder="Search tools" />
      {[
        ['Discover', kinds],
        ['Prepare', prep],
        ['Organise & ask', ['applications', 'assistant']],
      ].map(
        ([name, keys]) =>
          keys.some((v) => found.includes(v)) && (
            <section key={name} className="block-section">
              <h2 className="sec-head">{name}</h2>
              <div className="toolgrid">
                {keys
                  .filter((k) => found.includes(k))
                  .map((k) => (
                    <ToolCard id={k} key={k} />
                  ))}
              </div>
            </section>
          ),
      )}
      {!found.length && <Empty title="No matching tool" />}
    </>
  )
}
const blurbs = {
  jobs: 'Check location and work eligibility on the employer’s page before applying.',
  internships: 'Compare student roles, locations and programme requirements.',
  certificates: 'Compare certificate fees separately from course access.',
  courses: 'Explore learning resources. Labs and optional credentials can cost extra.',
  hackathons: 'Browse supported hackathon and coding contest listings, plus provider directories.',
  scholarships: 'Browse supported scholarship listings and official scheme directories. Check eligibility before applying.',
  saved: 'Bookmarks stored in this browser.',
  recent: 'The last 20 resources you opened here.',
  explore: 'Search across career tools, provider directories and opportunities.',
}
export function Discover({ page, params }) {
  const { items, catalog, data, patch } = useApp()
  const [q, setQ] = useState(params.get('q') || ''),
    [filters, setFilters] = useState({ fee: params.get('fee') || '' }),
    [limit, setLimit] = useState(15)
  const special = page === 'recent' || page === 'saved',
    all = page === 'explore' || special
  const base = special
    ? data[page].map((id) => items.find((r) => r.id === id)).filter(Boolean)
    : all
      ? items
      : items.filter((r) => r.kind === page)
  const type = filters.kind || page
  const scoped = base.filter((r) => !filters.kind || r.kind === type)
  const defs = all ? [['kind', 'All categories', kinds.map((k) => [k, Meta[k][0]])]] : []
  if (['certificates', 'courses', 'explore'].includes(type))
    defs.push(['fee', 'Any fee', ['Free certificate', 'Free learning', 'Paid certificate', 'Check fee']])
  if (['certificates', 'courses'].includes(type))
    defs.push(['level', 'All levels'], ['exam', 'All assessments'])
  if (['jobs', 'internships'].includes(type))
    defs.push(
      ['region', 'All regions', ['India', 'Worldwide']],
      ['mode', 'All modes'],
      ['place', 'Locations'],
      ['experience', 'Experience', ['Early career']],
    )
  if (type === 'scholarships')
    defs.push(
      ['tag', 'All schemes', ['Government', 'Private']],
      ['study', 'Study level', ['Undergraduate', 'Postgraduate']],
    )
  if (!special) {
    defs.push(['org', 'All providers'], ['fresh', 'Any date', [['new', 'Added in the last 7 days']]])
  }
  if (['jobs', 'internships', 'hackathons', 'scholarships'].includes(type))
    defs.push([
      'portal',
      'All sources',
      [
        ['yes', 'Directories'],
        ['no', 'Listings'],
      ],
    ])
  const pick = (r, k) =>
    k === 'fresh' ? (r.firstSeen > Date.now() - 7 * 86400000 ? 'new' : '') : k === 'region'
      ? /india|bengaluru|bangalore|gurugram|delhi|noida|hyderabad|pune|mumbai|chennai/i.test(
          [r.place, ...r.tags].join(' '),
        ) || r.org === 'Razorpay'
        ? 'India'
        : /worldwide|global/i.test(r.place)
          ? 'Worldwide'
          : ''
      : k === 'fee'
        ? price(r)
        : k === 'portal'
          ? r.portal
            ? 'yes'
            : 'no'
          : r[k]
  const result = base.filter(
    (r) =>
      matches(searchable(r), q) &&
      Object.entries(filters).every(
        ([k, v]) =>
          !v || (['experience', 'tag', 'study'].includes(k) ? r.tags.includes(v) : pick(r, k) === v),
      ),
  )
  const found =
    page === 'explore' && q ? toolKeys.filter((k) => matches(Meta[k][0] + ' ' + Meta[k][2], q)) : []
  const update = (k, v) => {
    setFilters(k === 'kind' ? { kind: v } : { ...filters, [k]: v })
    setLimit(15)
  }
  const clear = () => {
    setQ('')
    setFilters({})
    setLimit(15)
  }
  const newest = catalog.updated
  return (
    <>
      <Intro title={Meta[page][0]} sub={blurbs[page]}>
        {special ? (
          <Link to={page === 'saved' ? 'recent' : 'saved'} className="btn secondary">
            {page === 'saved' ? 'Recently viewed' : 'Saved items'}
            <ArrowRight />
          </Link>
        ) : (
          <Link className="btn secondary" to="saved">
            <Bookmark />
            Saved ({data.saved.length})
          </Link>
        )}
      </Intro>
      <section className="panel filterbox">
        <SearchBox
          placeholder="Search by title, topic, provider or location"
          value={q}
          setValue={(v) => {
            setQ(v)
            setLimit(15)
          }}
        />
        <div className="actions">
          {defs.map(([k, label, values]) => {
            const opts = values || unique(scoped.map((r) => r[k])).sort()
            return opts.length ? (
              <Select
                key={k}
                label={label}
                value={filters[k] || ''}
                options={[['', label], ...opts]}
                onChange={(v) => update(k, v)}
              />
            ) : null
          })}
          {(q || Object.values(filters).some(Boolean)) && (
            <button className="textlink" onClick={clear}>
              Clear filters
            </button>
          )}
        </div>
      </section>
      {!!found.length && (
        <div className="actions mt-4">
          {found.map((id) => (
            <Link className="btn secondary" to={id} key={id}>
              {iconOf(id)} {Meta[id][0]}
            </Link>
          ))}
        </div>
      )}
      <div className="between results-title">
        <h2>
          {result.length} {result.length === 1 ? 'resource' : 'resources'}
        </h2>
        {special && data[page].length > 0 ? (
          <button
            className="textlink"
            onClick={() => {
              if (confirm('Clear this list on this device?')) patch({ [page]: [] })
            }}
          >
            Clear list
          </button>
        ) : (
          <span className="note">Catalogue · {niceDate(newest)}</span>
        )}
      </div>
      {special && base.length < data[page].length && (
        <p className="note mb-3">Some entries expired or are no longer in the catalogue.</p>
      )}
      {catalog.issues?.length > 0 && (
        <p className="note mb-3">
          Some sources need a fresh check. Open a result to see its last successful update.
        </p>
      )}
      {!result.length ? (
        <Empty
          title={special && !base.length ? 'Nothing here yet' : 'No matching resources'}
          sub={
            special && !base.length
              ? 'Explore the catalogue to add items.'
              : 'Change a filter or try a shorter keyword.'
          }
        >
          {special ? (
            <Link to="explore" className="btn">
              Explore
            </Link>
          ) : (
            <button className="btn" onClick={clear}>
              Clear filters
            </button>
          )}
        </Empty>
      ) : (
        <div className="panel rows">
          {result.slice(0, limit).map((r) => (
            <Row key={r.id} r={r} />
          ))}
          {result.length > limit && (
            <button className="load" onClick={() => setLimit((n) => n + 15)}>
              Show more <ArrowDown size={16} />
            </button>
          )}
        </div>
      )}
    </>
  )
}
