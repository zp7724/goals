import { useEffect, useState } from 'react'
import { supabase } from './supabase'
export { ymd } from './report'
export const uid = () => Math.random().toString(36).slice(2, 9)
export const saveDoc = (id, data) => supabase.from('docs').upsert({ id, data, updated_at: new Date().toISOString() })

async function fetchRows(prefix, exact) {
  const out = []
  for (let from = 0; ; from += 1000) {
    let q = supabase.from('docs').select('id,data').order('id').range(from, from + 999)
    q = exact ? q.eq('id', prefix) : prefix ? q.like('id', prefix + '%') : q
    const { data, error } = await q
    if (error || !data) break
    out.push(...data)
    if (data.length < 1000) break
  }
  return out
}

// Live rows whose id starts with prefix (or equals it when exact). Returns [{id: data}, setLocal].
export function useRows(prefix, exact = false) {
  const [rows, setRows] = useState(null)
  useEffect(() => {
    let alive = true
    const load = async () => { const r = await fetchRows(prefix, exact); if (alive) setRows(Object.fromEntries(r.map(x => [x.id, x.data]))) }
    setRows(null); load()
    const ch = supabase.channel('rows-' + Math.random())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, p => {
        const id = p.new?.id || p.old?.id || ''
        if (!prefix || id.startsWith(prefix)) load()
      }).subscribe()
    return () => { alive = false; supabase.removeChannel(ch) }
  }, [prefix, exact])
  return [rows, setRows]
}

// One live document. save(patch) merges top-level keys and writes through.
export function useDoc(id) {
  const [rows, setRows] = useRows(id, true)
  const d = rows ? rows[id] || {} : null
  const save = patch => {
    const next = { ...(d || {}), ...patch }
    setRows(r => ({ ...(r || {}), [id]: next }))
    saveDoc(id, next).then(({ error }) => error && alert('Could not save: ' + error.message))
  }
  return [d, save]
}
