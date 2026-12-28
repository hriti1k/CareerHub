import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Menu,
  PanelLeft,
  Search,
  Settings,
  Sun,
  Moon,
  ChevronRight,
  CalendarDays,
  X,
  Sparkles,
  Command,
  ArrowUpRight,
  Bookmark,
  ArrowRight,
  LoaderCircle,
  House,
  Star,
} from 'lucide-react'
import { Ctx, Meta, iconOf, Mark, Link, Dialog, SearchBox, prep, toolKeys } from './ui.jsx'
import { backupData, emptyData, kinds, searchable, openFor, matches, safeURL } from './core.mjs'
import { Home, Details, ToolList, Discover } from './Discover.jsx'
import { Tracker, AppEditor, Settings as Preferences } from './Personal.jsx'
import { Builder, blank } from './Resume.jsx'
import { Review } from './ResumeReview.jsx'
import { Roadmap, Projects, Assistant } from './Learn.jsx'
import { Practice } from './PlacementPractice.jsx'
import { Interview } from './Interview.jsx'
import { EnglishSpeaking } from './EnglishSpeaking.jsx'
import { plans } from './study.js'
import { clearSavedData, WORKSPACE_KEY as key } from './workspaceStorage.mjs'
function load() {
  try {
    const saved = localStorage.getItem(key)
    return saved ? backupData(JSON.parse(saved)) : emptyData()
  } catch {
    return emptyData()
  }
}
const groups = [
  ['Workspace', ['home', 'saved', 'applications']],
  ['Discover', kinds],
  ['Prepare', prep],
]
function App() {
  const theme = useSyncExternalStore(window.careerTheme.subscribe, window.careerTheme.get)
  const [workspace, setData] = useState(load)
  const data = useMemo(() => ({ ...workspace, theme }), [workspace, theme])
  const [storage, storageOK] = useState(true),
    [profile, setProfile] = useState(data.draft || blank),
    [resume, setResume] = useState(''),
    [jd, setJd] = useState('')
  const [route, setRoute] = useState(location.hash),
    [catalog, setCatalog] = useState(null),
    [api, setApi] = useState({ ai: false }),
    [menu, setMenu] = useState(false),
    [mini, setMini] = useState(false),
    [search, setSearch] = useState(null),
    [detail, setDetail] = useState(null),
    [editor, setEditor] = useState(null),
    [notice, setNotice] = useState(''),
    [time, setTime] = useState(Date.now())
  const timer = useRef(),
    [path, query] = route.slice(2).split('?'),
    page = Object.hasOwn(Meta, path) && !Meta[path][3] ? path : 'home',
    params = new URLSearchParams(query)
  const patch = (obj) => {
    if (obj.theme !== undefined) window.careerTheme.set(obj.theme)
    if (obj.draft !== undefined) setProfile(obj.draft || blank)
    setData((prev) => ({ ...prev, ...obj }))
  }
  const resetMemory = () => {
    setData(emptyData())
    setProfile(blank)
    setResume('')
    setJd('')
    setEditor(null)
    setDetail(null)
  }
  const reset = () => {
    let cleared = false
    try {
      cleared = clearSavedData(window.localStorage)
    } catch {}
    window.careerTheme.set(emptyData().theme)
    resetMemory()
    return cleared
  }
  const toast = (t) => {
    clearTimeout(timer.current)
    setNotice(t)
    timer.current = setTimeout(() => setNotice(''), 3300)
  }
  function go(p, q = '', fee = '') {
    setSearch(null)
    setMenu(false)
    if (Meta[p]?.[3]) return location.assign(Meta[p][3])
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (fee) params.set('fee', fee)
    location.hash = '/' + p + (params.size ? '?' + params : '')
  }
  const items = catalog?.items.filter((r) => openFor(r, time)) || []
  function show(r) {
    setSearch(null)
    setDetail(r)
    patch({ recent: [r.id, ...data.recent.filter((id) => id !== r.id)].slice(0, 20) })
  }
  useEffect(() => {
    // A theme change in a different tab must not write a stale workspace.
    try {
      localStorage.setItem(key, JSON.stringify({ ...workspace, theme: window.careerTheme.get() }))
      storageOK(true)
    } catch {
      storageOK(false)
    }
  }, [workspace])
  useEffect(() => {
    const loadCatalog = () =>
      fetch('/catalog.json', { cache: 'no-store' })
        .then((r) => r.json())
        .then((j) => {
          if (!Array.isArray(j.items)) throw Error()
          setCatalog({
            ...j,
            items: j.items.filter(
              (r) =>
                safeURL(r.url) &&
                kinds.includes(r.kind) &&
                typeof r.title === 'string' &&
                Array.isArray(r.tags),
            ),
          })
        })
        .catch(() => setCatalog((prev) => prev || { items: [] }))
    loadCatalog()
    fetch('/api/status')
      .then((r) => r.json())
      .then((r) => {
        if (typeof r.ai === 'boolean') setApi(r)
      })
      .catch(() => {})
    const onRoute = () => {
      setRoute(location.hash)
      setMenu(false)
      setEditor(null)
      setDetail(null)
      setSearch(null)
      window.scrollTo(0, 0)
    }
    const handleKey = (e) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        setSearch('')
      }
      if (e.key === 'Escape') setMenu(false)
    }
    const onStorage = (event) => {
      if (event.storageArea === window.localStorage && (event.key === key || event.key === null) && event.newValue === null)
        resetMemory()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('hashchange', onRoute)
    window.addEventListener('keydown', handleKey)
    const tick = setInterval(
      () => {
        setTime(Date.now())
        loadCatalog()
      },
      2 * 60 * 1000,
    )
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('hashchange', onRoute)
      window.removeEventListener('keydown', handleKey)
      clearInterval(tick)
    }
  }, [])
  useEffect(() => {
    document.title = Meta[page][0] + ' · CareerHub'
  }, [page])
  const tools = toolKeys.filter((k) => matches(Meta[k][0] + ' ' + Meta[k][2], search || '')).slice(0, 5)
  const results = search
    ? items.filter((r) => matches(searchable(r), search)).slice(0, 6)
    : data.recent
        .map((id) => items.find((r) => r.id === id))
        .filter(Boolean)
        .slice(0, 4)
  const ctx = {
    api,
    go,
    data,
    patch,
    toast,
    show,
    setEditor,
    profile,
    setProfile,
    resume,
    setResume,
    jd,
    setJd,
    catalog,
    items,
    storage,
    reset,
  }
  const pages = {
    home: <Home />,
    tools: <ToolList />,
    applications: <Tracker />,
    settings: <Preferences />,
    builder: <Builder />,
    review: <Review />,
    ats: <Review ats />,
    roadmap: <Roadmap />,
    quiz: <Practice />,
    interview: <Interview />,
    speaking: <EnglishSpeaking />,
    projects: <Projects />,
    assistant: <Assistant />,
  }
  const flip = () => patch({ theme: data.theme === 'dark' ? 'light' : 'dark' })
  const toggleSide = () =>
    window.matchMedia('(max-width: 960px)').matches ? setMenu((v) => !v) : setMini((v) => !v)
  return (
    <Ctx.Provider value={ctx}>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector('main').focus()
        }}
      >
        Skip to content
      </a>
      <div className={'shell ' + (menu ? 'menu-open ' : '') + (mini ? 'collapsed' : '')}>
        {menu && (
          <button className="scrim" aria-label="Dismiss navigation" onClick={() => setMenu(false)} />
        )}
        <aside className="side">
          <div className="brandline">
            <Link
              to="home"
              aria-label="CareerHub dashboard"
              className="wordmark"
              onClick={() => setMenu(false)}
            >
              <Mark />
              <span>CareerHub</span>
            </Link>
            <button
              aria-label="Close menu"
              className="iconbtn only-mobile"
              onClick={() => setMenu(false)}
            >
              <X size={19} />
            </button>
          </div>
          <nav aria-label="Main navigation">
            {groups.map(([name, keys]) => (
              <section key={name}>
                <h4>{name}</h4>
                {keys.map((id) => (
                  <Link
                    key={id}
                    to={id}
                    className={'nav-item ' + (page === id ? 'active' : '')}
                    aria-current={page === id ? 'page' : undefined}
                    onClick={() => setMenu(false)}
                    title={Meta[id][0]}
                    aria-label={Meta[id][0]}
                  >
                    {iconOf(id, { size: 18 })}
                    <span>{Meta[id][0]}</span>
                    {id === 'saved' && data.saved.length > 0 && <b>{data.saved.length}</b>}
                  </Link>
                ))}
              </section>
            ))}
          </nav>
          <div className="sidefoot">
            <Link
              to="assistant"
              aria-label="Career assistant"
              className="assistantbtn"
              title="Career assistant"
              onClick={() => setMenu(false)}
            >
              <Sparkles size={19} />
              <span>Career assistant</span>
              <ArrowUpRight className="ml-auto end" size={16} />
            </Link>
            <a
              className="sidebar-star"
              href="https://github.com/hriti1k/CareerHub"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Star on GitHub (opens in a new tab)"
              title="Star on GitHub"
            >
              <Star size={14} aria-hidden="true" />
              <span>Star on GitHub</span>
            </a>
          </div>
        </aside>
        <div className="workspace">
          <header>
            <div className="headin">
              <div className="header-left">
                <button className="iconbtn" onClick={toggleSide} aria-label="Toggle navigation">
                  <PanelLeft size={19} className="desktop" />
                  <Menu className="only-mobile" size={21} />
                </button>
                <span className="sep desktop" />
                <Link to="home" className="mobile-brand only-mobile">
                  <Mark size={26} />
                  CareerHub
                </Link>
                {page !== 'home' && (
                  <>
                    <Link to="home" className="iconbtn desktop" aria-label="Dashboard">
                      <House size={17} />
                    </Link>
                    <ChevronRight size={14} className="desktop muted" />
                  </>
                )}
                <strong className="desktop">{Meta[page][0]}</strong>
              </div>
              <div className="header-right">
                <button
                  className="shortcut"
                  onClick={() => setSearch('')}
                  aria-label="Search everything"
                >
                  <Search size={17} />
                  <span>Search</span>
                  <kbd>Ctrl K</kbd>
                </button>
                <span className="sep" />
                <button
                  className="iconbtn theme"
                  onClick={flip}
                  aria-label={data.theme === 'dark' ? 'Switch to white mode' : 'Switch to dark mode'}
                  title="Change theme"
                >
                  {data.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <Link className="iconbtn" to="settings" aria-label="Settings" title="Settings">
                  <Settings size={19} />
                </Link>
              </div>
            </div>
          </header>
          <main id="main" tabIndex={-1}>
            {!storage && (
              <div className="inset mb-4">
                Local storage is unavailable. Use Settings to back up this session.
              </div>
            )}
            {catalog ? (
              <div className="enter" key={route}>
                {pages[page] || <Discover page={page} params={params} />}
              </div>
            ) : (
              <div className="loading">
                <LoaderCircle className="spin" />
                Opening workspace…
              </div>
            )}
          </main>
        </div>
        {detail && <Details r={detail} close={() => setDetail(null)} />}
        {editor && <AppEditor entry={editor} close={() => setEditor(null)} />}
        {search !== null && (
          <Dialog title="Search CareerHub" close={() => setSearch(null)} wide>
            <SearchBox
              value={search}
              setValue={setSearch}
              autoFocus
              placeholder="Find tools, jobs or courses…"
              submit={(v) => go('explore', v)}
            />
            {tools.length > 0 && (
              <div>
                <span className="eyebrow">Tools</span>
                {tools.map((id) => (
                  <button key={id} className="quick" onClick={() => go(id)}>
                    {iconOf(id, { size: 18 })}
                    {Meta[id][0]}
                    <ArrowUpRight className="ml-auto" size={16} />
                  </button>
                ))}
              </div>
            )}
            {!!results.length && (
              <div>
                <span className="eyebrow">{search ? 'Resources' : 'Recently viewed'}</span>
                {results.map((r) => (
                  <button key={r.id} className="quick" onClick={() => show(r)}>
                    {iconOf(r.kind, { size: 18 })}
                    <span className="one">
                      {r.title} · {r.org}
                    </span>
                  </button>
                ))}
              </div>
            )}
            {!tools.length && !results.length && <p>No results. Try Java, SQL or Resume.</p>}
            <button className="btn secondary" onClick={() => go('explore', search)}>
              Explore catalogue <ArrowRight size={16} />
            </button>
          </Dialog>
        )}
        {notice && (
          <div className="toast" role="status">
            {notice}
          </div>
        )}
      </div>
    </Ctx.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
