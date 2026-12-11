// Runs on the 1st (GitHub Actions): builds last month's report, backs up to Google Drive, trims old data.
import { createClient } from '@supabase/supabase-js'
import { buildReport, prevMonth, ymd, WHO } from '../src/report.js'

const E = process.env
if (!E.SUPABASE_URL || !E.SUPABASE_SERVICE_KEY) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY')
const sb = createClient(E.SUPABASE_URL, E.SUPABASE_SERVICE_KEY)
const month = E.MONTH || prevMonth()

const all = []
for (let from = 0; ; from += 1000) {
  const { data, error } = await sb.from('docs').select('id,data').order('id').range(from, from + 999)
  if (error) throw error
  all.push(...data); if (data.length < 1000) break
}
const rows = Object.fromEntries(all.map(r => [r.id, r.data]))
const report = { ...(rows[`report:${month}`] || {}), ...buildReport(month, rows) }
let driveOk = true

if (E.GOOGLE_REFRESH_TOKEN) {
  try {
    const tok = await (await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: E.GOOGLE_CLIENT_ID, client_secret: E.GOOGLE_CLIENT_SECRET, refresh_token: E.GOOGLE_REFRESH_TOKEN, grant_type: 'refresh_token' }),
    })).json()
    if (!tok.access_token) throw new Error('Google token: ' + JSON.stringify(tok))
    const auth = { Authorization: `Bearer ${tok.access_token}` }
    let folderId = rows['meta:drive']?.folderId
    if (!folderId) {
      const f = await (await fetch('https://www.googleapis.com/drive/v3/files?fields=id', {
        method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Zeel & Parth - monthly reports', mimeType: 'application/vnd.google-apps.folder' }),
      })).json()
      if (!f.id) throw new Error('Folder: ' + JSON.stringify(f))
      folderId = f.id; await sb.from('docs').upsert({ id: 'meta:drive', data: { folderId } })
    }
    const b = 'zpboundary', file = JSON.stringify({ report, backup: rows })
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: `zeel-parth-${month}.json`, parents: [folderId] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${file}\r\n--${b}--`
    const up = await (await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
      method: 'POST', headers: { ...auth, 'Content-Type': `multipart/related; boundary=${b}` }, body,
    })).json()
    if (!up.webViewLink) throw new Error('Upload: ' + JSON.stringify(up))
    report.driveUrl = up.webViewLink
  } catch (e) { driveOk = false; console.error('Drive backup failed, skipping cleanup:', e.message) }
}

const { error: re } = await sb.from('docs').upsert({ id: `report:${month}`, data: report })
if (re) throw re
console.log('Report saved for', month)

if (driveOk) { // keep the database small: daily rows older than 90 days, habit ticks older than 400 days
  const dayCut = ymd(new Date(Date.now() - 90 * 864e5)), logCut = ymd(new Date(Date.now() - 400 * 864e5))
  const old = Object.keys(rows).filter(k => k.startsWith('day:') && k.split(':')[2] < dayCut)
  for (let i = 0; i < old.length; i += 100) await sb.from('docs').delete().in('id', old.slice(i, i + 100))
  for (const w of WHO) {
    const lg = rows[`log:${w}`]; if (!lg) continue
    const keep = Object.fromEntries(Object.entries(lg).filter(([k]) => k >= logCut))
    if (Object.keys(keep).length < Object.keys(lg).length) await sb.from('docs').upsert({ id: `log:${w}`, data: keep })
  }
  console.log('Cleanup done:', old.length, 'old day rows removed')
}
