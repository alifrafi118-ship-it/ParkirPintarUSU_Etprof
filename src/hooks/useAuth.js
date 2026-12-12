import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

async function fetchRole(user) {
  if (!user) return null;
  try {
    const { data } = await supabase.from('user_profiles').select('role, full_name').eq('id', user.id).maybeSingle();
    return data?.role || user.user_metadata?.role || 'petugas';
  } catch { return 'petugas'; }
}

export function useAuth() {
  const [state, setState] = useState({
    user: null, role: null, loading: isSupabaseConfigured,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user || null;
      const role = await fetchRole(user);
      if (alive) setState({ user, role, loading: false });
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, session) => {
      const user = session?.user || null;
      const role = await fetchRole(user);
      if (alive) setState({ user, role, loading: false });
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Periksa file .env.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('ID atau kata sandi salah.');
    const role = await fetchRole(data.user);
    setState({ user: data.user, role, loading: false });
    return role;
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut().catch(() => {});
    setState({ user: null, role: null, loading: false });
  }, []);

  return { ...state, signIn, signOut };
}
