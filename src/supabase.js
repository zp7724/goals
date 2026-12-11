import { createClient } from '@supabase/supabase-js'
// Must match the single shared user you create in Supabase Auth (see SETUP.md).
export const SHARED_EMAIL = 'us@zeelparth.app'
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'http://localhost:54321',
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'missing-key'
)
