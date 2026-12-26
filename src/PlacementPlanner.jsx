import { useState } from 'react'
import { ArrowRight, Check, Download } from 'lucide-react'
import { download } from './core.mjs'
import { Link, Select, useApp } from './ui.jsx'
import { placementExport, placementKey, placementPlan } from './placement-plan.mjs'

export function PlacementPlanner({ track }) {
  const { data, patch } = useApp()
  const [selected, setSelected] = useState('baseline')
  const weeks = placementPlan(track)
  const active = weeks.find((week) => week.id === selected) || weeks[0]
  const done = new Set(data.done)
  const itemKey = (week, item) => placementKey(track, week.id, item.id)
  const total = weeks.reduce((n, week) => n + week.tasks.length, 0)
  const count = weeks.reduce(
    (n, week) => n + week.tasks.filter((item) => done.has(itemKey(week, item))).length,
    0,
  )
  const activeCount = active.tasks.filter((item) => done.has(itemKey(active, item))).length
  function toggle(week, item) {
    const key = itemKey(week, item)
    patch({ done: done.has(key) ? data.done.filter((value) => value !== key) : [...data.done, key] })
  }
  return (
    <section className="panel padded stack" aria-labelledby="placement-plan-title">
      <div className="actions">
        <button
          className="btn secondary"
          onClick={() => download('placement-checklist.txt', placementExport(track, weeks, data.done))}
        >
          <Download size={17} /> Export placement checklist
        </button>
      </div>
      <div>
        <h2 id="placement-plan-title">4-week placement plan</h2>
        <p>
          One checklist for {track}. Progress stays in this browser and is tracked separately for each
          role.
        </p>
      </div>
      <div>
        <p role="status">
          <strong>
            {count} of {total} placement tasks complete
          </strong>
        </p>
        <progress max={total} value={count} aria-label="Placement plan progress" />
      </div>
      <div className="actions">
        <Select
          label="Placement week"
          options={weeks.map((week) => [week.id, week.title])}
          value={active.id}
          onChange={setSelected}
        />
        <span className="note">
          {activeCount} of {active.tasks.length} · about{' '}
          {active.tasks.reduce((n, item) => n + item.minutes, 0)} min this week
        </span>
      </div>
      <p>{active.objective}</p>
      <div className="steps">
        {active.tasks.map((item, i) => {
          const complete = done.has(itemKey(active, item))
          return (
            <article key={item.id} className={'step inset padded ' + (complete ? 'finished' : '')}>
              <button
                className="tick"
                aria-label={item.title + ' complete'}
                aria-pressed={complete}
                onClick={() => toggle(active, item)}
              >
                {complete ? <Check /> : i + 1}
              </button>
              <div className="stack">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <p className="note">
                  <strong>Evidence to keep:</strong> {item.evidence}
                </p>
                <Link className="textlink" to={item.route}>
                  {item.action} <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
