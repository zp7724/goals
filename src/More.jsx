import { useEffect, useState } from 'react'
import { useRows, saveDoc, ymd } from './db'
import { buildReport, prevMonth, streak } from './report'
import { card, btn, PEOPLE, Loading, Seg } from './ui'

const Section = ({ title, children }) => (
  <section className="space-y-2"><h2 className="px-1 font-[family-name:var(--font-display)] text-xl">{title}</h2>{children}</section>
)
const Bar = ({ label, a, b }) => (
  <div className="text-sm"><div className="flex justify-between"><span>{label}</span><span>{a}/{b}</span></div>
    <div className="mt-1 h-2 rounded-full bg-black/10 dark:bg-white/10"><div className="h-2 rounded-full bg-violet-500" style={{ width: `${b ? Math.min(100, a / b * 100) : 0}%` }} /></div></div>
)
const download = (name, text, type) => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click()
}

function Together({ rows }) {
  const today = ymd(new Date())
  return (
    <div className="grid grid-cols-2 gap-3">
      {['zeel', 'parth'].map(w => {
        const hs = rows[`habits:${w}`]?.list || [], lg = rows[`log:${w}`] || {}, day = rows[`day:${w}:${today}`] || {}
        const bl = day.blocks || [], gl = rows[`goals:${w}`]?.items || []
        const best = Math.max(0, ...hs.map(h => streak(lg, h.id)))
        return (
          <div key={w} className={`space-y-3 rounded-3xl p-4 ${PEOPLE[w].soft}`}>
            <p className="font-[family-name:var(--font-display)] text-xl">{PEOPLE[w].name} {['', '😞', '😕', '😐', '🙂', '😄'][day.mood || 0]}</p>
            <Bar label="Habits" a={(lg[today] || []).length} b={hs.length} />
            <Bar label="Blocks" a={bl.filter(b => b.done).length} b={bl.length} />
            <Bar label="Goals" a={gl.filter(x => x.done).length} b={gl.length} />
            <p className="text-sm">🔥 Best streak: {best}</p>
          </div>
        )
      })}
    </div>
  )
}

function Reports({ rows }) {
  const pm = prevMonth()
  useEffect(() => { if (!rows[`report:${pm}`]) saveDoc(`report:${pm}`, buildReport(pm, rows)) }, [])
  const ids = Object.keys(rows).filter(k => k.startsWith('report:')).sort().reverse()
  return (
    <div className="space-y-3">
      {ids.length === 0 && <div className={card}>Reports appear on the 1st of each month.</div>}
      {ids.map(k => {
        const r = rows[k]
        return (
          <div key={k} className={card + ' space-y-2'}>
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-display)] text-lg">{r.month}</p>
              {r.driveUrl ? <a className="text-sm font-bold text-violet-600 underline dark:text-violet-300" href={r.driveUrl} target="_blank" rel="noreferrer">Open in Drive</a>
                : <span className="text-xs text-slate-400">Drive backup pending</span>}
            </div>
            {['zeel', 'parth'].map(w => r.people?.[w] && (
              <p key={w} className="text-sm"><b>{PEOPLE[w].name}</b>: habits {r.people[w].habitPct}% · blocks {r.people[w].blocksDone}/{r.people[w].blocks}
                {r.people[w].mood ? ` · mood ${r.people[w].mood}` : ''} · goals {r.people[w].goalsDone}/{r.people[w].goalsTotal}</p>
            ))}
          </div>
        )
      })}
      <button className={btn} onClick={() => saveDoc(`report:${pm}`, { ...rows[`report:${pm}`], ...buildReport(pm, rows) })}>Rebuild last month’s report</button>
    </div>
  )
}

function Year({ rows }) {
  const years = [...new Set(Object.keys(rows).filter(k => k.startsWith('report:')).map(k => k.slice(7, 11)))].sort().reverse()
  const [y, setY] = useState(years[0] || String(new Date().getFullYear()))
  const months = [...Array(12)].map((_, i) => `${y}-${String(i + 1).padStart(2, '0')}`)
  const sum = (w, f) => months.reduce((a, m) => a + (rows[`report:${m}`]?.people?.[w]?.[f] || 0), 0)
  return (
    <div className={card + ' space-y-3'}>
      {years.length > 1 && <Seg value={y} set={setY} opts={years.map(v => [v, v])} />}
      {months.map(m => {
        const r = rows[`report:${m}`]
        return (
          <div key={m} className="flex items-center gap-2 text-sm">
            <span className="w-14 text-slate-500">{new Date(m + '-01').toLocaleDateString('en-IN', { month: 'short' })}</span>
            <div className="flex-1 space-y-1">
              {['zeel', 'parth'].map(w => (
                <div key={w} className="h-2 rounded-full bg-black/10 dark:bg-white/10"><div className={`h-2 rounded-full ${w === 'zeel' ? 'bg-rose-400' : 'bg-sky-500'}`} style={{ width: `${r?.people?.[w]?.habitPct || 0}%` }} /></div>
              ))}
            </div>
            <span className="w-10 text-right text-xs text-slate-500">{r ? `${r.people?.zeel?.habitPct ?? 0}%` : '–'}</span>
          </div>
        )
      })}
      <p className="text-xs text-slate-500">Bars show habit completion each month (rose: Zeel, sky: Parth).</p>
      <p className="text-sm">{y} so far: Zeel {sum('zeel', 'blocksDone')} blocks and {sum('zeel', 'weeklyReviews')} weekly reviews · Parth {sum('parth', 'blocksDone')} blocks and {sum('parth', 'weeklyReviews')} weekly reviews</p>
    </div>
  )
}

function Reminders({ me, setMe }) {
  const [on, setOn] = useState(localStorage.notify === '1')
  const toggle = async () => {
    if (!on) {
      if (typeof Notification === 'undefined') return alert('Notifications are not available here. On iPhone, add the app to your Home Screen first (Share > Add to Home Screen).')
      if ((await Notification.requestPermission()) !== 'granted') return
    }
    localStorage.notify = on ? '0' : '1'; setOn(!on)
  }
  const ics = () => {
    const ev = (n, sum, start, rr) => ['BEGIN:VEVENT', `UID:${n}@zeelparth`, 'DTSTAMP:20260101T000000Z', `DTSTART:${start}`, 'DURATION:PT15M', `RRULE:${rr}`, `SUMMARY:${sum}`,
      'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${sum}`, 'END:VALARM', 'END:VEVENT']
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zeelparth//EN',
      ...ev('daily', 'Tick your habits and plan tomorrow', '20260101T210000', 'FREQ=DAILY'),
      ...ev('weekly', 'Weekly review', '20260104T200000', 'FREQ=WEEKLY;BYDAY=SU'),
      ...ev('monthly', 'Monthly report is ready', '20260101T100000', 'FREQ=MONTHLY;BYMONTHDAY=1'),
      ...ev('quarterly', 'Quarterly review', '20260328T190000', 'FREQ=MONTHLY;INTERVAL=3'), 'END:VCALENDAR']
    download('zeel-parth-reminders.ics', lines.join('\r\n'), 'text/calendar')
  }
  return (
    <div className={card + ' space-y-3'}>
      <div><p className="mb-1 text-sm text-slate-500">This phone belongs to</p><Seg value={me} set={setMe} opts={[['zeel', 'Zeel'], ['parth', 'Parth']]} /></div>
      <button className={btn + ' w-full'} onClick={toggle}>{on ? 'Block-start alerts: on (tap to turn off)' : 'Turn on block-start alerts'}</button>
      <p className="text-xs text-slate-500">Alerts fire at the start of each of your blocks while the app is open or installed. For reminders that work even when the app is closed, add the calendar reminders (daily check-in, weekly, monthly and quarterly reviews).</p>
      <button className={btn + ' w-full'} onClick={ics}>Download calendar reminders</button>
    </div>
  )
}

export default function More({ me, setMe }) {
  const [rows] = useRows('')
  if (!rows) return <Loading />
  return (
    <div className="space-y-6">
      <Section title="Together today"><Together rows={rows} /></Section>
      <Section title="Monthly reports"><Reports rows={rows} /></Section>
      <Section title="Year look-back"><Year rows={rows} /></Section>
      <Section title="Reminders"><Reminders me={me} setMe={setMe} /></Section>
      <Section title="Backup">
        <div className={card + ' space-y-2'}>
          <p className="text-sm text-slate-500">Download everything as one file, any time.</p>
          <button className={btn} onClick={() => download(`zeel-parth-backup-${ymd(new Date())}.json`, JSON.stringify(rows, null, 2), 'application/json')}>Download backup</button>
        </div>
      </Section>
    </div>
  )
}
