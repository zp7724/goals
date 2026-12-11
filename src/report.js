// Pure helpers, shared by the app and by scripts/monthly.mjs (no browser imports here).
const p2 = n => String(n).padStart(2, '0')
export const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
export const WHO = ['zeel', 'parth', 'us']
export const prevMonth = (d = new Date()) => ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1)).slice(0, 7)

export function streak(log, id) {
  const d = new Date(); let n = 0
  if (!log[ymd(d)]?.includes(id)) d.setDate(d.getDate() - 1)
  while (log[ymd(d)]?.includes(id)) { n++; d.setDate(d.getDate() - 1) }
  return n
}

export function buildReport(month, rows) {
  const [y, m] = month.split('-').map(Number)
  const nDays = new Date(y, m, 0).getDate()
  const out = { month, generatedAt: new Date().toISOString(), people: {} }
  for (const w of WHO) {
    const habits = rows[`habits:${w}`]?.list || [], log = rows[`log:${w}`] || {}
    const days = Object.keys(rows).filter(k => k.startsWith(`day:${w}:${month}`)).map(k => rows[k])
    const hs = habits.map(h => {
      let done = 0, best = 0, run = 0
      for (let i = 1; i <= nDays; i++) {
        if (log[`${month}-${p2(i)}`]?.includes(h.id)) { done++; run++; best = Math.max(best, run) } else run = 0
      }
      return { name: h.name, done, days: nDays, pct: Math.round(done / nDays * 100), best }
    })
    const blocks = days.flatMap(d => d.blocks || [])
    const moods = days.map(d => d.mood).filter(Boolean)
    const goals = rows[`goals:${w}`]?.items || []
    out.people[w] = {
      habits: hs, habitPct: hs.length ? Math.round(hs.reduce((a, h) => a + h.pct, 0) / hs.length) : 0,
      blocks: blocks.length, blocksDone: blocks.filter(b => b.done).length, daysPlanned: days.length,
      mood: moods.length ? +(moods.reduce((a, b) => a + b, 0) / moods.length).toFixed(1) : null,
      goalsDone: goals.filter(g => g.done).length, goalsTotal: goals.length,
      weeklyReviews: Object.keys(rows).filter(k => k.startsWith(`review:${w}:w:${month}`)).length,
    }
  }
  return out
}
