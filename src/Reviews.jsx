import { useState } from 'react'
import { useDoc, useRows, ymd } from './db'
import { card, input, Loading, Seg } from './ui'

const WEEKLY = [['won', 'What went well?'], ['hard', 'What was hard?'], ['next', 'Top 3 for next week']]
const QUARTERLY = [['y1', 'Are your 1-year goals still right?', '1y'], ['y2', 'And your 2-year goals?', '2y'], ['y3', 'And your 3-year goals?', '3y'],
  ['lessons', 'Biggest lessons this quarter'], ['next', 'Focus for next quarter']]

export default function Reviews({ who }) {
  const [kind, setKind] = useState('w'); const [off, setOff] = useState(0)
  const mon = new Date(); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7) + off * 7)
  const qd = new Date(new Date().getFullYear(), new Date().getMonth() + off * 3, 1)
  const period = kind === 'w' ? ymd(mon) : `${qd.getFullYear()}-Q${Math.floor(qd.getMonth() / 3) + 1}`
  const id = `review:${who}:${kind}:${period}`
  const [d, save] = useDoc(id)
  const [g] = useDoc(`goals:${who}`)
  const [h] = useDoc(`habits:${who}`)
  const [log] = useDoc(`log:${who}`)
  const [days] = useRows(`day:${who}:`)
  if (!d || !g || !h || !log || !days) return <Loading />
  const week = [...Array(7)].map((_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return ymd(x) })
  const blocks = week.flatMap(x => days[`day:${who}:${x}`]?.blocks || [])
  const hs = h.list || []
  const ticks = week.reduce((a, x) => a + (log[x] || []).filter(i => hs.some(y => y.id === i)).length, 0)
  const fields = kind === 'w' ? WEEKLY : QUARTERLY
  const label = kind === 'w' ? `Week of ${mon.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : period
  return (
    <div className="space-y-3">
      <Seg value={kind} set={k => { setKind(k); setOff(0) }} opts={[['w', 'Weekly'], ['q', 'Quarterly']]} />
      <div className="flex items-center justify-between">
        <button aria-label="Earlier" className="px-3 text-2xl" onClick={() => setOff(off - 1)}>‹</button>
        <p className="font-[family-name:var(--font-display)] text-lg">{label}{off === 0 && ' · now'}</p>
        <button aria-label="Later" className="px-3 text-2xl" disabled={off >= 0} onClick={() => setOff(off + 1)} style={{ opacity: off >= 0 ? 0.25 : 1 }}>›</button>
      </div>
      {kind === 'w' && (
        <div className={card + ' text-sm'}>
          Habits {hs.length ? Math.round(ticks / (hs.length * 7) * 100) : 0}% · Blocks {blocks.filter(b => b.done).length}/{blocks.length} done
        </div>
      )}
      {fields.map(([k, q, hz]) => (
        <div key={k} className={card + ' space-y-2'}>
          <p className="font-bold">{q}</p>
          {hz && (g.items || []).filter(x => x.hz === hz).map(x => <p key={x.id} className="text-sm text-slate-500 dark:text-slate-400">{x.done ? '✓' : '•'} {x.t}</p>)}
          <textarea key={id + (d[k] || '')} defaultValue={d[k] || ''} rows={3} className={input + ' w-full'}
            onBlur={e => e.target.value !== (d[k] || '') && save({ [k]: e.target.value })} />
        </div>
      ))}
    </div>
  )
}
