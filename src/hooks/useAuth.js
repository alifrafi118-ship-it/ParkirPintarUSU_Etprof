import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const DEMO_KEY = 'ppu-demo-role';
const readDemoRole = () => { try { return sessionStorage.getItem(DEMO_KEY); } catch { return null; } };

async function fetchRole(user) {
  if (!user) return null;
  try {
    const { data } = await supabase.from('user_profiles').select('role, full_name').eq('id', user.id).maybeSingle();
    return data?.role || user.user_metadata?.role || 'petugas';
  } catch { return 'petugas'; }
}

export function useAuth() {
  const demoRole = readDemoRole();
  const [state, setState] = useState({
    user: demoRole ? { id: `demo-${demoRole}`, email: `${demoRole}@demo.usu.ac.id` } : null,
    role: demoRole, isDemo: !!demoRole, loading: !demoRole && isSupabaseConfigured,
  });

  useEffect(() => {
    if (readDemoRole() || !isSupabaseConfigured) return;
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user || null;
      const role = await fetchRole(user);
      if (alive) setState({ user, role, isDemo: false, loading: false });
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, session) => {
      const user = session?.user || null;
      const role = await fetchRole(user);
      if (alive && !readDemoRole()) setState({ user, role, isDemo: false, loading: false });
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Gunakan tombol Demo di bawah.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('ID atau kata sandi salah.');
    const role = await fetchRole(data.user);
    setState({ user: data.user, role, isDemo: false, loading: false });
    return role;
  }, []);

  const signInDemo = useCallback((role) => {
    sessionStorage.setItem(DEMO_KEY, role);
    setState({ user: { id: `demo-${role}`, email: `${role}@demo.usu.ac.id` }, role, isDemo: true, loading: false });
  }, []);

  const signOut = useCallback(async () => {
    sessionStorage.removeItem(DEMO_KEY);
    if (isSupabaseConfigured) await supabase.auth.signOut().catch(() => {});
    setState({ user: null, role: null, isDemo: false, loading: false });
  }, []);

  return { ...state, signIn, signInDemo, signOut };
}
