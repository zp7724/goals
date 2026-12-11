import { useState } from 'react'
import { useDoc, uid, ymd } from './db'
import { card, input, btn, BLOCK, DOT, AREAS, Loading, Colors } from './ui'

const MOODS = ['😞', '😕', '😐', '🙂', '😄']
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3)

export default function Today({ who }) {
  const date = ymd(new Date())
  const [d, save] = useDoc(`day:${who}:${date}`)
  const [rt] = useDoc(`routines:${who}`)
  const [g] = useDoc(`goals:${who}`)
  const [f, setF] = useState({ title: '', start: '09:00', end: '10:00', c: 0 })
  const [ed, setEd] = useState(null)
  if (!d || !rt || !g) return <Loading />
  const blocks = (d.blocks || []).slice().sort((a, b) => a.start.localeCompare(b.start))
  const put = b => save({ blocks: b })
  const upd = (id, p) => put(blocks.map(b => (b.id === id ? { ...b, ...p } : b)))
  const now = new Date().toTimeString().slice(0, 5)
  const live = b => (b.end > b.start ? now >= b.start && now < b.end : now >= b.start || now < b.end)
  const add = e => {
    e.preventDefault()
    if (!f.title.trim()) return
    put([...blocks, { id: uid(), title: f.title.trim(), start: f.start, end: f.end, c: f.c, done: false }])
    setF({ ...f, title: '' })
  }
  const items = g.items || []
  const focus = items.filter(x => (x.hz === 'd' || x.hz === 'w') && !x.done)
  const done = blocks.filter(b => b.done).length
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-slate-500 dark:text-slate-400">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          {blocks.length > 0 && ` · ${done}/${blocks.length} done`}
        </p>
        <div className="flex">{MOODS.map((m, i) => (
          <button key={m} aria-label={`Mood ${i + 1}`} onClick={() => save({ mood: i + 1 })}
            className={`px-0.5 text-xl ${d.mood === i + 1 ? 'pop scale-125' : 'opacity-40'}`}>{m}</button>))}</div>
      </div>

      {focus.length > 0 && (
        <div className={card + ' space-y-1'}>
          <p className="font-[family-name:var(--font-display)] text-lg">Focus</p>
          {focus.map(x => {
            const par = items.find(p => p.id === x.parent)
            return (
              <p key={x.id} className="text-sm">{AREAS.find(a => a[0] === x.area)?.[1]} {x.t}
                {par && <span className="block pl-6 text-xs text-slate-500 dark:text-slate-400">↑ {par.t}</span>}</p>
            )
          })}
        </div>
      )}

      <div className={card + ' !p-3'}>
        <div className="relative h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          {blocks.map(b => {
            const s = mins(b.start), e = b.end > b.start ? mins(b.end) : 1440
            return <div key={b.id} className={`absolute inset-y-0 ${DOT[b.c || 0]} ${b.done ? 'opacity-40' : ''}`} style={{ left: `${s / 14.4}%`, width: `${(e - s) / 14.4}%` }} />
          })}
          <div className="absolute inset-y-0 w-0.5 bg-slate-900 dark:bg-white" style={{ left: `${mins(now) / 14.4}%` }} />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>12am</span></div>
      </div>

      {blocks.length === 0 && <div className={card}>Nothing planned yet. Add a block below, any time in the 24 hours.</div>}
      {blocks.map(b => (
        <div key={b.id} className={`rounded-3xl p-3 ${BLOCK[b.c || 0]} ${live(b) ? 'ring-2 ring-violet-500' : ''}`}>
          {ed?.id === b.id ? (
            <div className="space-y-2">
              <input className={input + ' w-full'} value={ed.title} onChange={e => setEd({ ...ed, title: e.target.value })} />
              <div className="flex gap-2">
                <input type="time" className={input + ' flex-1'} value={ed.start} onChange={e => setEd({ ...ed, start: e.target.value })} />
                <input type="time" className={input + ' flex-1'} value={ed.end} onChange={e => setEd({ ...ed, end: e.target.value })} />
              </div>
              <Colors value={ed.c} set={c => setEd({ ...ed, c })} />
              <div className="flex gap-2">
                <button className={btn} onClick={() => { upd(ed.id, { title: ed.title, start: ed.start, end: ed.end, c: ed.c }); setEd(null) }}>Save block</button>
                <button className="px-3" onClick={() => setEd(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button aria-label="Mark done" onClick={() => upd(b.id, { done: !b.done })}
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-current ${b.done ? 'pop !border-violet-500 bg-violet-500 text-white' : ''}`}>{b.done ? '✓' : ''}</button>
              <div className="min-w-0 flex-1">
                <p className={`truncate font-medium ${b.done ? 'line-through opacity-50' : ''}`}>{b.title}</p>
                <p className="text-sm opacity-70">{b.start} – {b.end}{live(b) && ' · now'}</p>
              </div>
              <button aria-label="Edit block" className="px-1 opacity-50" onClick={() => setEd({ ...b, c: b.c || 0 })}>✎</button>
              <button aria-label="Delete block" className="px-1 text-xl opacity-50" onClick={() => put(blocks.filter(x => x.id !== b.id))}>×</button>
            </div>
          )}
        </div>
      ))}

      <form onSubmit={add} className={card + ' space-y-2'}>
        <input className={input + ' w-full'} placeholder="New block, e.g. Gym" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
        <div className="flex gap-2">
          <input type="time" className={input + ' flex-1'} value={f.start} onChange={e => setF({ ...f, start: e.target.value })} />
          <input type="time" className={input + ' flex-1'} value={f.end} onChange={e => setF({ ...f, end: e.target.value })} />
        </div>
        <div className="flex items-center justify-between"><Colors value={f.c} set={c => setF({ ...f, c })} /><button className={btn}>Add block</button></div>
      </form>

      {(rt.list || []).map(r => {
        const n = r.items.filter(i => d.rt?.[i.id]).length
        return (
          <details key={r.id} className={card} open>
            <summary className="flex cursor-pointer items-center justify-between font-[family-name:var(--font-display)] text-lg">
              {r.name}<span className="font-sans text-sm text-slate-500">{n}/{r.items.length}</span>
            </summary>
            <div className="mt-2 space-y-1">
              {r.items.map(i => (
                <label key={i.id} className="flex items-center gap-3 py-1">
                  <input type="checkbox" className="h-5 w-5 accent-violet-500" checked={!!d.rt?.[i.id]} onChange={() => save({ rt: { ...d.rt, [i.id]: !d.rt?.[i.id] } })} />
                  <span className={d.rt?.[i.id] ? 'line-through opacity-50' : ''}>{i.t}</span>
                </label>
              ))}
            </div>
          </details>
        )
      })}
    </div>
  )
}
