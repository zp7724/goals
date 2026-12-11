import { useState } from 'react'
import { useDoc, uid, ymd } from './db'
import { streak } from './report'
import { card, input, btn, Loading, Seg } from './ui'

export default function Habits({ who }) {
  const [tab, setTab] = useState('h')
  return (
    <div className="space-y-3">
      <Seg value={tab} set={setTab} opts={[['h', 'Habits'], ['r', 'Routines']]} />
      {tab === 'h' ? <List who={who} /> : <Routines who={who} />}
    </div>
  )
}

function List({ who }) {
  const [h, saveH] = useDoc(`habits:${who}`)
  const [log, saveL] = useDoc(`log:${who}`)
  const [name, setName] = useState(''); const [open, setOpen] = useState(null)
  if (!h || !log) return <Loading />
  const list = h.list || [], now = new Date(), today = ymd(now)
  const flip = (day, id) => { const s = new Set(log[day] || []); s.has(id) ? s.delete(id) : s.add(id); saveL({ [day]: [...s] }) }
  const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return ymd(d) })
  const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const lead = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7
  const days = [...Array(dim)].map((_, i) => `${today.slice(0, 8)}${String(i + 1).padStart(2, '0')}`)
  return (
    <div className="space-y-3">
      {list.length === 0 && <div className={card}>No habits yet. Add one, like “💧 Drink 3L water”.</div>}
      {list.map(x => {
        const on = log[today]?.includes(x.id), s = streak(log, x.id)
        return (
          <div key={x.id} className={card}>
            <div className="flex items-center gap-3">
              <button aria-label={`Tick ${x.name}`} onClick={() => flip(today, x.id)}
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xl ${on ? 'pop bg-violet-500 text-white' : 'bg-slate-100 dark:bg-white/10'}`}>{on ? '✓' : ''}</button>
              <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(open === x.id ? null : x.id)}>
                <p className="truncate font-medium">{x.name}</p>
                <span className="mt-1 flex gap-1">{week.map(d => <span key={d} className={`h-2.5 w-2.5 rounded-full ${log[d]?.includes(x.id) ? 'bg-violet-500' : 'bg-slate-200 dark:bg-white/15'}`} />)}</span>
              </button>
              <span className="font-bold">{s > 0 ? `🔥 ${s}` : ''}</span>
              <button aria-label="Delete habit" className="px-1 text-xl opacity-40" onClick={() => saveH({ list: list.filter(y => y.id !== x.id) })}>×</button>
            </div>
            {open === x.id && (
              <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
                {[...Array(lead)].map((_, i) => <span key={i} />)}
                {days.map((d, i) => (
                  <button key={d} disabled={d > today} onClick={() => flip(d, x.id)}
                    className={`rounded-lg py-1.5 ${log[d]?.includes(x.id) ? 'bg-violet-500 text-white' : 'bg-slate-100 dark:bg-white/10'} ${d > today ? 'opacity-30' : ''}`}>{i + 1}</button>
                ))}
              </div>
            )}
          </div>
        )
      })}
      <form className={card + ' flex gap-2'} onSubmit={e => { e.preventDefault(); if (name.trim()) { saveH({ list: [...list, { id: uid(), name: name.trim() }] }); setName('') } }}>
        <input className={input + ' flex-1'} placeholder="New habit" value={name} onChange={e => setName(e.target.value)} />
        <button className={btn}>Add habit</button>
      </form>
    </div>
  )
}

function Routines({ who }) {
  const [r, save] = useDoc(`routines:${who}`)
  const [name, setName] = useState(''); const [txt, setTxt] = useState({})
  if (!r) return <Loading />
  const list = r.list || []
  const put = l => save({ list: l })
  const edit = (id, fn) => put(list.map(x => (x.id === id ? fn(x) : x)))
  return (
    <div className="space-y-3">
      <p className="px-1 text-slate-500 dark:text-slate-400">Routines show up as checklists on Today every day.</p>
      {list.map(x => (
        <div key={x.id} className={card + ' space-y-2'}>
          <div className="flex items-center justify-between">
            <p className="font-[family-name:var(--font-display)] text-lg">{x.name}</p>
            <button aria-label="Delete routine" className="px-1 text-xl opacity-40" onClick={() => put(list.filter(y => y.id !== x.id))}>×</button>
          </div>
          {x.items.map(i => (
            <div key={i.id} className="flex items-center justify-between rounded-xl bg-slate-100 px-3 py-1.5 dark:bg-white/10">
              <span>{i.t}</span>
              <button aria-label="Delete step" className="opacity-40" onClick={() => edit(x.id, y => ({ ...y, items: y.items.filter(z => z.id !== i.id) }))}>×</button>
            </div>
          ))}
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); const t = (txt[x.id] || '').trim(); if (!t) return; edit(x.id, y => ({ ...y, items: [...y.items, { id: uid(), t }] })); setTxt({ ...txt, [x.id]: '' }) }}>
            <input className={input + ' flex-1'} placeholder="Add a step" value={txt[x.id] || ''} onChange={e => setTxt({ ...txt, [x.id]: e.target.value })} />
            <button className={btn}>Add step</button>
          </form>
        </div>
      ))}
      <form className={card + ' flex gap-2'} onSubmit={e => { e.preventDefault(); if (name.trim()) { put([...list, { id: uid(), name: name.trim(), items: [] }]); setName('') } }}>
        <input className={input + ' flex-1'} placeholder="New routine, e.g. Morning" value={name} onChange={e => setName(e.target.value)} />
        <button className={btn}>Add routine</button>
      </form>
    </div>
  )
}
