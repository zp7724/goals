import { createClient } from '@supabase/supabase-js'
// Must match the single shared user you create in Supabase Auth (see SETUP.md).
export const SHARED_EMAIL = 'us@zeelparth.app'
// Keep only https://xxxx.supabase.co, even if something like /rest/v1/ was pasted after it.
let url = 'http://localhost:54321'
try { url = new URL((import.meta.env.VITE_SUPABASE_URL || '').trim()).origin } catch {}
export const supabase = createClient(url, (import.meta.env.VITE_SUPABASE_ANON_KEY || 'missing-key').trim())
