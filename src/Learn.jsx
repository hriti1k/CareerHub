import { createElement as h, useLayoutEffect, useState, useRef, useEffect, useMemo } from 'react'
import {
  Check,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Download,
  Lightbulb,
  Send,
  ArrowUp,
  Sparkles,
  CalendarDays,
  Search,
} from 'lucide-react'
import { Meta, Select, Link, Field, Intro, AI, Empty, Tabs, useApp } from './ui.jsx'
import { briefAnswers, locales, download } from './core.mjs'
import { directRoundLinks } from './careerGuide.mjs'
import { plans, scopes } from './study.js'
import {
  projectIdeaCount,
  projectScenarioLabels,
  projectIdeasFor,
  projectTechnologies,
  skillTracksForStack,
  searchProjectIdeas,
} from './projectIdeas.mjs'
import { PlacementPlanner } from './PlacementPlanner.jsx'
export function Roadmap() {
  const { data, patch, go } = useApp(),
    track = Object.hasOwn(plans, data.track) ? data.track : 'Java developer'
  const steps = plans[track],
    key = (i) => track + '#' + i,
    done = (i) => data.done.includes(key(i)),
    count = steps.filter((_, i) => done(i)).length
  function toggle(i) {
    patch({ done: done(i) ? data.done.filter((k) => k !== key(i)) : [...data.done, key(i)] })
  }
  const save = () =>
    download(
      'roadmap.txt',
      track + '\n' + steps.map((s, i) => (done(i) ? '[x] ' : '[ ] ') + s).join('\n'),
    )
  return (
    <>
      <Intro
        title="Career roadmap"
        sub="Choose a target role, follow a four-week placement plan and tick off milestones you can demonstrate."
      >
        <button className="btn secondary" onClick={save}>
          <Download />
          Export plan
        </button>
      </Intro>
      <div className="panel padded stack">
        <div className="between">
          <Select
            label="Career goal"
            options={Object.keys(plans)}
            value={track}
            onChange={(v) => patch({ track: v })}
          />
          <strong>
            {count} of {steps.length} complete
          </strong>
        </div>
        <progress max={steps.length} value={count} aria-label="Roadmap progress" />
      </div>
      <PlacementPlanner track={track} />
      <h2>Role milestones</h2>
      <div className="steps">
        {steps.map((s, i) => {
          const [name, goal] = s.split(' • ')
          return (
            <article key={s} className={'step panel padded ' + (done(i) ? 'finished' : '')}>
              <button
                className="tick"
                aria-label={'Toggle ' + name}
                aria-pressed={done(i)}
                onClick={() => toggle(i)}
              >
                {done(i) ? <Check /> : i + 1}
              </button>
              <div>
                <h3>{name}</h3>
                <p>{goal}</p>
                <div className="actions mt-3">
                  <button className="textlink" onClick={() => go('explore', name)}>
                    <Search size={15} />
                    Find resources
                  </button>
                  <button className="textlink" onClick={() => toggle(i)}>
                    {done(i) ? 'Mark incomplete' : 'Mark complete'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <Link className="btn" to="projects">
        Choose a portfolio project <ArrowRight />
      </Link>
    </>
  )
}
export function Projects() {
  const [lang, setLang] = useState('Java'),
    [level, setLevel] = useState('Beginner'),
    [i, setI] = useState(0),
    [query, setQuery] = useState(''),
    [track, setTrack] = useState(''),
    [scenario, setScenario] = useState('')
  const availableTracks = skillTracksForStack(lang)
  const group = useMemo(
    () => projectIdeasFor(lang, level, track, scenario),
    [lang, level, track, scenario],
  )
  const ideas = useMemo(() => searchProjectIdeas(group, query), [group, query])
  const pageSize = 30
  const pageStart = Math.floor(i / pageSize) * pageSize
  const pageEnd = Math.min(ideas.length, pageStart + pageSize)
  const [name, problem, features, demo] = ideas[i] ?? ['', '', '', '']
  function search(value) {
    setQuery(value)
    setI(0)
  }
  function chooseStack(value) {
    setLang(value)
    if (track && track !== 'Original briefs' && !skillTracksForStack(value).includes(track)) setTrack('')
    setI(0)
  }
  function chooseLevel(value) {
    setLevel(value)
    setI(0)
  }
  function chooseTrack(value) {
    setTrack(value)
    if (value === 'Original briefs') setScenario('')
    setI(0)
  }
  const spec = [
    name,
    problem,
    lang + ' • ' + projectTechnologies[lang],
    level,
    scopes[level],
    ...features.split('|'),
    demo,
  ].join('\n')
  return (
    <>
      <Intro
        title="Project ideas"
        sub={`Explore ${projectIdeaCount.toLocaleString('en-IN')} project briefs and focused skill labs. Pick what you want to practice.`}
      />
      <div className="focus-area panel padded stack">
        <div className="actions">
          <Select
            label="Technology"
            options={Object.keys(projectTechnologies)}
            value={lang}
            onChange={chooseStack}
          />
          <Select
            label="Difficulty"
            options={Object.keys(scopes)}
            value={level}
            onChange={chooseLevel}
          />
        </div>
        <Select
          label="Skill track"
          options={[['', 'All tracks'], 'Original briefs', ...availableTracks]}
          value={track}
          onChange={chooseTrack}
        />
        {track !== 'Original briefs' && (
          <Select
            label="Lab scenario"
            options={[['', 'All scenarios'], ...projectScenarioLabels]}
            value={scenario}
            onChange={(value) => {
              setScenario(value)
              setI(0)
            }}
          />
        )}
        <Field
          type="search"
          label="Search project ideas"
          placeholder="Search by title, topic or skill"
          value={query}
          onChange={search}
        />
        {query && (
          <div className="actions">
            <span role="status">
              {ideas.length} of {group.length} matches
            </span>
            <button className="btn secondary" onClick={() => search('')}>
              Clear search
            </button>
          </div>
        )}
        {!ideas.length ? (
          <div className="inset stack">
            <h2>No matching ideas</h2>
            <p>Try a different search, scenario, skill track, technology or difficulty.</p>
          </div>
        ) : (
          <>
            <div className="actions">
              <Select
                className="w-full"
                label="Project idea"
                options={ideas
                  .slice(pageStart, pageEnd)
                  .map(([title], index) => [String(pageStart + index), title])}
                value={String(i)}
                onChange={(value) => setI(Number(value))}
              />
            </div>
            {ideas.length > pageSize && (
              <div className="actions">
                <button
                  className="btn secondary"
                  disabled={!pageStart}
                  onClick={() => setI(pageStart - pageSize)}
                >
                  Previous page
                </button>
                <span>
                  Ideas {pageStart + 1}–{pageEnd} of {ideas.length}
                </span>
                <button
                  className="btn secondary"
                  disabled={pageEnd >= ideas.length}
                  onClick={() => setI(pageEnd)}
                >
                  Next page
                </button>
              </div>
            )}
            <div className="actions">
              <button
                className="btn secondary"
                onClick={() => setI((i - 1 + ideas.length) % ideas.length)}
              >
                <ArrowLeft /> Previous
              </button>
              <span role="status">
                Idea {i + 1} of {ideas.length}
              </span>
              <button className="btn ml-auto" onClick={() => setI((i + 1) % ideas.length)}>
                Next idea <ArrowRight />
              </button>
            </div>
            <div className="inset stack">
              <Lightbulb />
              <h2>{name}</h2>
              <p>{problem}</p>
              <strong>
                {lang} · {projectTechnologies[lang]}
              </strong>
              <p>{scopes[level]}</p>
            </div>
            <h3>Build in this order</h3>
            <ol className="planlist">
              {features.split('|').map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
            <h3>Demo checkpoint</h3>
            <p>{demo}</p>
            <div className="actions">
              <button className="btn secondary" onClick={() => download(name + '.txt', spec)}>
                <Download />
                Download brief
              </button>
              <AI task="project" label="Expand with AI" text={spec} />
            </div>
          </>
        )}
      </div>
    </>
  )
}
export function Assistant() {
  const { data, patch, api } = useApp()
  const [history, setHistory] = useState([])
  const [input, setInput] = useState('')
  const log = useRef(null)
  const editor = useRef(null)
  const shell = useRef(null)
  const serial = useRef(0)
  const generation = useRef(0)
  const currentGeneration = generation.current
  const focusEditor = () => editor.current?.focus({ preventScroll: true })

  // Move only the transcript. Start long responses at the first line of the answer.
  useLayoutEffect(() => {
    const box = log.current
    if (!history.length) {
      box.scrollTop = 0
      return
    }
    const answer = box.lastElementChild.querySelector('.chat-reply')
    const top = answer.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    box.scrollTop = Math.max(0, Math.min(top - 8, box.scrollHeight - box.clientHeight))
  }, [history])

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const resize = () => {
      if (viewport.scale !== 1) return
      const box = log.current
      const bottom = box.scrollHeight - box.scrollTop - box.clientHeight < 8
      shell.current.style.setProperty('--chat-height', viewport.height + 'px')
      if (bottom) box.scrollTop = box.scrollHeight
    }
    resize()
    viewport.addEventListener('resize', resize)
    return () => viewport.removeEventListener('resize', resize)
  }, [])

  function append(reply, local) {
    if (generation.current !== currentGeneration) return
    const item = { ...reply, q: input.trim(), id: ++serial.current }
    setHistory((previous) => [...previous, item].slice(-10))
    setInput((draft) => (draft === input ? '' : draft))
    if (local) focusEditor()
  }
  function ask() {
    if (input.trim()) append(briefAnswers(input.trim(), data.locale), true)
  }
  function clear() {
    generation.current++
    setHistory([])
    setInput('')
    focusEditor()
  }
  const starters = [
    'How do I prepare for a Java internship?',
    'Make a resume',
    'Check a resume against a job description',
    'Practise spoken English',
    'Plan a mock interview',
    'Find scholarships',
    'Compare certificates',
    'Suggest a project',
  ]
  const welcome = h(
    'section',
    { className: 'chat-welcome' },
    h(Sparkles, { size: 28 }),
    h('h2', null, 'What would you like to work on?'),
    h('p', { className: 'note' }, 'Get local tips and direct links to CareerHub tools. Local answers do not search the web.'),
    h(
      'div',
      { className: 'actions' },
      starters.map((question) =>
        h(
          'button',
          {
            key: question,
            className: 'pill',
            onClick: () => {
              setInput(question)
              focusEditor()
            },
          },
          question,
        ),
      ),
    ),
  )
  const messages = history.map((item) =>
    h(
      'article',
      { key: item.id, className: 'chat-turn' },
      h('p', { className: 'chat-question keep' }, item.q),
      h(
        'div',
        { className: 'chat-reply' },
        h('span', { className: 'eyebrow' }, item.provider || 'Local guide'),
        h('p', { className: 'keep' }, item.text),
        item.links?.length > 0 &&
          h(
            'div',
            { className: 'actions', 'aria-label': 'Relevant CareerHub tools' },
            item.links.map((route) => {
              const direct = directRoundLinks[route]
              return h(
                direct ? 'a' : Link,
                { key: route, ...(direct ? { href: direct[1] } : { to: route }), className: 'textlink' },
                direct ? direct[0] : Meta[route][0],
                ' ',
                h(ArrowUpRight, { size: 16, 'aria-hidden': true }),
              )
            }),
          ),
      ),
    ),
  )
  return h(
    'section',
    { className: 'career-chat', ref: shell, 'aria-label': 'Career assistant' },
    h(
      'div',
      { className: 'chat-top' },
      h('h1', null, 'Career assistant'),
      history.length > 0 &&
        h('button', { className: 'textlink', onClick: clear, 'aria-label': 'Clear chat' }, 'Clear'),
      h(Select, {
        label: 'Language',
        options: locales,
        value: data.locale,
        onChange: (locale) => patch({ locale }),
      }),
    ),
    h(
      'div',
      {
        className: 'chat-log',
        role: 'log',
        'aria-label': 'Recent answers',
        'aria-live': 'polite',
        'aria-relevant': 'additions',
        tabIndex: 0,
        ref: log,
      },
      history.length ? messages : welcome,
    ),
    h(
      'div',
      { className: 'chat-compose panel' },
      h('textarea', {
        ref: editor,
        'aria-label': 'Career question',
        rows: 2,
        value: input,
        maxLength: 2400,
        placeholder: history.length
          ? 'Ask another career question…'
          : 'Ask about placements, resumes, courses…',
        onChange: (event) => setInput(event.target.value),
        onKeyDown: (event) => {
          if (
            event.key !== 'Enter' ||
            event.shiftKey ||
            event.nativeEvent.isComposing ||
            event.keyCode === 229
          )
            return
          event.preventDefault()
          if (!event.repeat) ask()
        },
      }),
      h(
        'div',
        { className: 'chat-send' },
        h('span', { className: 'note' }, 'Local questions are answered separately · Shift + Enter for a new line'),
        h(
          'button',
          { className: 'btn', disabled: !input.trim(), onClick: ask },
          'Get local tips ',
          h(ArrowUp),
        ),
        api.ai &&
          h(AI, {
            key: currentGeneration,
            text: input,
            task: 'career',
            label: 'Ask cloud AI',
            callback: (v) => append({ text: v.reply, provider: v.provider }, false),
          }),
      ),
    ),
  )
}
