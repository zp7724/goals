import { useState } from 'react'
import { useDoc, uid } from './db'
import { card, input, btn, AREAS, HORIZONS, Loading } from './ui'

export default function Goals({ who }) {
  const [p, save] = useDoc(`goals:${who}`)
  const [txt, setTxt] = useState({})
  if (!p) return <Loading />
  const items = p.items || []
  const put = l => save({ items: l })
  const upd = (id, patch) => put(items.map(x => (x.id === id ? { ...x, ...patch } : x)))
  const del = id => put(items.filter(x => x.id !== id).map(x => (x.parent === id ? { ...x, parent: '' } : x)))
  const hi = hz => HORIZONS.findIndex(h => h[0] === hz)
  return (
    <div className="space-y-3">
      <p className="px-1 text-slate-500 dark:text-slate-400">Start at 10 years and work down. Link each goal to a longer goal it feeds.</p>
      {AREAS.map(([area, icon, tint]) => {
        const mine = items.filter(x => x.area === area)
        return (
          <details key={area} className={card} open={area === 'Health'}>
            <summary className="flex cursor-pointer items-center gap-2 font-[family-name:var(--font-display)] text-xl">
              <span className={`grid h-9 w-9 place-items-center rounded-xl text-base ${tint}`}>{icon}</span>{area}
              <span className="ml-auto font-sans text-sm text-slate-500">{mine.filter(x => x.done).length}/{mine.length}</span>
            </summary>
            <div className="mt-3 space-y-4">
              {HORIZONS.map(([hz, label]) => {
                const here = mine.filter(x => x.hz === hz), parents = mine.filter(x => hi(x.hz) < hi(hz)), k = area + hz
                return (
                  <div key={hz}>
                    <p className="mb-1 text-sm font-bold text-slate-500 dark:text-slate-400">{label}</p>
                    {here.map(x => {
                      const kids = items.filter(c => c.parent === x.id)
                      return (
                        <div key={x.id} className="mb-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <input type="checkbox" aria-label="Goal done" className="h-5 w-5 accent-violet-500" checked={!!x.done} onChange={e => upd(x.id, { done: e.target.checked })} />
                            <input key={x.t} defaultValue={x.t} className={input + ' flex-1 text-sm ' + (x.done ? 'line-through opacity-50' : '')}
                              onBlur={e => e.target.value !== x.t && upd(x.id, { t: e.target.value })} />
                            <button aria-label="Delete goal" className="px-1 text-xl opacity-40" onClick={() => del(x.id)}>×</button>
                          </div>
                          <div className="ml-7 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            {parents.length > 0 && (
                              <select aria-label="Parent goal" value={x.parent || ''} onChange={e => upd(x.id, { parent: e.target.value })}
                                className="max-w-[13rem] rounded-xl bg-slate-100 px-2 py-1 dark:bg-slate-800">
                                <option value="">no parent goal</option>
                                {parents.map(pg => <option key={pg.id} value={pg.id}>↑ {HORIZONS[hi(pg.hz)][1]}: {pg.t.slice(0, 28)}</option>)}
                              </select>
                            )}
                            {kids.length > 0 && <span>{kids.filter(c => c.done).length} of {kids.length} sub-goals done</span>}
                          </div>
                        </div>
                      )
                    })}
                    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); const t = (txt[k] || '').trim(); if (!t) return; put([...items, { id: uid(), area, hz, t, done: false, parent: '' }]); setTxt({ ...txt, [k]: '' }) }}>
                      <input className={input + ' flex-1 text-sm'} placeholder={`Add ${label.toLowerCase()} goal`} value={txt[k] || ''} onChange={e => setTxt({ ...txt, [k]: e.target.value })} />
                      <button className={btn + ' !px-3'}>Add</button>
                    </form>
                  </div>
                )
              })}
            </div>
          </details>
        )
      })}
    </div>
  )
}
