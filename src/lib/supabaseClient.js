import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Aman jika env kosong: aplikasi otomatis berjalan dalam mode demo.
export const isSupabaseConfigured = Boolean(url && key && /^https?:\/\//.test(url) && !url.includes('xxxx'));
export const supabase = isSupabaseConfigured ? createClient(url, key) : null;
