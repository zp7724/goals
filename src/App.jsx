import { useEffect, useRef, useState } from 'react'
import { supabase, SHARED_EMAIL } from './supabase'
import { useDoc, ymd } from './db'
import { card, input, btn, PEOPLE, Loading } from './ui'
import Today from './Today'
import Habits from './Habits'
import Goals from './Goals'
import Reviews from './Reviews'
import More from './More'

function Login() {
  const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const go = async e => {
    e.preventDefault(); setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: SHARED_EMAIL, password: pw })
    setBusy(false)
    if (error) setErr(/invalid/i.test(error.message) ? 'Wrong secret. Try again.' : error.message)
  }
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <form onSubmit={go} className={card + ' w-full max-w-sm space-y-4 text-center'}>
        <h1 className="font-[family-name:var(--font-display)] text-4xl">Zeel <span className="text-rose-400">&</span> Parth</h1>
        <p className="text-slate-500 dark:text-slate-400">Our goals, our days.</p>
        <input type="password" autoFocus value={pw} onChange={e => { setPw(e.target.value); setErr('') }} placeholder="Our secret" className={input + ' w-full text-center'} />
        {err && <p className="text-sm text-rose-500">{err}</p>}
        <button className={btn + ' w-full'} disabled={busy}>{busy ? 'Opening…' : 'Open'}</button>
      </form>
    </div>
  )
}

function Banner({ who, go }) {
  const now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  const [w] = useDoc(`review:${who}:w:${ymd(mon)}`)
  const [q] = useDoc(`review:${who}:q:${now.getFullYear()}-Q${Math.floor(now.getMonth() / 3) + 1}`)
  if (!w || !q) return null
  const msg = [0, 6].includes(now.getDay()) && !w.won ? 'Weekend: time for your weekly review.'
    : now.getMonth() % 3 === 2 && now.getDate() >= 24 && !q.lessons ? 'The quarter is ending: time for your quarterly review.' : null
  return msg ? <button onClick={go} className="mb-4 w-full rounded-2xl bg-amber-100 px-4 py-3 text-left font-medium text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">{msg} Open reviews</button> : null
}

function Notifier({ me }) {
  const [d] = useDoc(`day:${me}:${ymd(new Date())}`)
  const sent = useRef(new Set())
  useEffect(() => {
    if (!d || localStorage.notify !== '1' || typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const t = setInterval(() => {
      const now = new Date().toTimeString().slice(0, 5);
      (d.blocks || []).filter(b => b.start === now && !b.done && !sent.current.has(b.id + now)).forEach(b => {
        sent.current.add(b.id + now)
        const opts = { body: `${b.start} – ${b.end}`, icon: './icon-192.png' }
        navigator.serviceWorker?.ready.then(r => r.showNotification(b.title, opts)).catch(() => new Notification(b.title, opts))
      })
    }, 20000)
    return () => clearInterval(t)
  }, [d])
  return null
}

const TABS = [['today', '🗓️', 'Today'], ['habits', '🔥', 'Habits'], ['goals', '🎯', 'Goals'], ['reviews', '📝', 'Reviews'], ['more', '✨', 'More']]

export default function App() {
  const [s, setS] = useState(undefined)
  const [me, setMeState] = useState(localStorage.me || 'zeel')
  const [who, setWho] = useState(me)
  const [tab, setTab] = useState('today')
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'))
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setS(data.session || null))
    const { data } = supabase.auth.onAuthStateChange((_, ses) => setS(ses))
    return () => data.subscription.unsubscribe()
  }, [])
  const setMe = m => { localStorage.me = m; setMeState(m); setWho(m) }
  const flip = () => { document.documentElement.classList.toggle('dark', !dark); try { localStorage.theme = dark ? 'light' : 'dark' } catch {} setDark(!dark) }
  if (s === undefined) return <Loading />
  if (!s) return <Login />
  const label = TABS.find(t => t[0] === tab)[2].toLowerCase()
  const P = { who, key: who }
  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-4">
      <Notifier me={me} />
      <header className="mb-4 flex items-center gap-2">
        <h1 className="mr-auto font-[family-name:var(--font-display)] text-2xl">{tab === 'more' ? 'More' : `${PEOPLE[who].poss} ${label}`}</h1>
        <button aria-label="Toggle dark mode" onClick={flip} className="h-10 w-10 rounded-full bg-white/80 dark:bg-white/10">{dark ? '☀️' : '🌙'}</button>
        <button onClick={() => supabase.auth.signOut()} className="h-10 rounded-full bg-white/80 px-3 text-sm dark:bg-white/10">Sign out</button>
      </header>
      {tab !== 'more' && (
        <div className="mb-4 flex gap-2 rounded-full bg-white/70 p-1 dark:bg-white/5">
          {Object.entries(PEOPLE).map(([k, v]) => (
            <button key={k} onClick={() => setWho(k)} className={`flex-1 rounded-full py-2 font-bold ${who === k ? v.on : 'text-slate-500 dark:text-slate-400'}`}>{v.name}</button>
          ))}
        </div>
      )}
      {tab === 'today' && <Banner who={who} go={() => setTab('reviews')} key={'b' + who} />}
      {tab === 'today' && <Today {...P} />}
      {tab === 'habits' && <Habits {...P} />}
      {tab === 'goals' && <Goals {...P} />}
      {tab === 'reviews' && <Reviews {...P} />}
      {tab === 'more' && <More me={me} setMe={setMe} />}
      <nav className="fixed inset-x-0 bottom-0 border-t border-black/5 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-white/10 dark:bg-[#0e0f1f]/90">
        <div className="mx-auto flex max-w-xl">
          {TABS.map(([k, icon, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex flex-1 flex-col items-center py-2 text-xs ${tab === k ? 'font-bold text-violet-600 dark:text-violet-300' : 'text-slate-500'}`}>
              <span className="text-xl">{icon}</span>{l}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
