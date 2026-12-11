export const PEOPLE = {
  zeel: { name: 'Zeel', poss: 'Zeel’s', on: 'bg-rose-400 text-white', soft: 'bg-rose-100 dark:bg-rose-500/15' },
  parth: { name: 'Parth', poss: 'Parth’s', on: 'bg-sky-500 text-white', soft: 'bg-sky-100 dark:bg-sky-500/15' },
  us: { name: 'Us', poss: 'Our', on: 'bg-violet-500 text-white', soft: 'bg-violet-100 dark:bg-violet-500/15' },
}
export const AREAS = [
  ['Health', '🌿', 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200'],
  ['Relationships', '💞', 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200'],
  ['Career', '🚀', 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200'],
  ['Money', '🪙', 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200'],
]
export const HORIZONS = [['10y', '10 years'], ['5y', '5 years'], ['3y', '3 years'], ['2y', '2 years'], ['1y', '1 year'],
  ['6m', '6 months'], ['q', 'Quarter'], ['m', 'Month'], ['w', 'Week'], ['d', 'Day']]
export const BLOCK = ['bg-violet-100 dark:bg-violet-500/15', 'bg-rose-100 dark:bg-rose-500/15', 'bg-sky-100 dark:bg-sky-500/15',
  'bg-emerald-100 dark:bg-emerald-500/15', 'bg-amber-100 dark:bg-amber-500/15']
export const DOT = ['bg-violet-500', 'bg-rose-400', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500']
export const card = 'rounded-3xl bg-white/80 dark:bg-white/5 p-4 shadow-sm ring-1 ring-black/5 dark:ring-white/10'
export const input = 'rounded-2xl bg-slate-100 dark:bg-white/10 px-3 py-2 outline-none focus:ring-2 focus:ring-violet-400 min-w-0'
export const btn = 'rounded-2xl bg-violet-500 px-4 py-2 font-bold text-white active:scale-95'
export const Loading = () => <p className="p-4 text-slate-400">Loading…</p>
export const Seg = ({ value, set, opts }) => (
  <div className="flex gap-1 rounded-full bg-white/70 p-1 dark:bg-white/5">
    {opts.map(([k, l]) => (
      <button key={k} onClick={() => set(k)} className={`flex-1 rounded-full py-1.5 text-sm font-bold ${value === k ? 'bg-violet-500 text-white' : 'text-slate-500 dark:text-slate-400'}`}>{l}</button>
    ))}
  </div>
)
export const Colors = ({ value, set }) => (
  <div className="flex gap-2">
    {DOT.map((c, i) => <button key={i} type="button" aria-label={`Colour ${i + 1}`} onClick={() => set(i)}
      className={`h-6 w-6 rounded-full ${c} ${value === i ? 'ring-2 ring-offset-2 ring-slate-800 dark:ring-white dark:ring-offset-slate-900' : ''}`} />)}
  </div>
)
