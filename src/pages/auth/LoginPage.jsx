import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function LoginPage() {
  const nav = useNavigate();
  const { signIn, signInDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const go = (role) => nav(role === 'admin' ? '/admin' : '/petugas', { replace: true });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { go(await signIn(email.trim(), password)); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const demo = (role) => { signInDemo(role); go(role); };

  return (
    <div className="min-h-screen bg-white md:bg-slate-50 md:py-8">
      <div className="bg-white md:max-w-md md:mx-auto md:rounded-2xl md:shadow-lg px-6 py-12">
        <p className="text-xs font-bold tracking-wide text-green-700">PARKIR PINTAR USU</p>
        <h1 className="text-3xl font-extrabold text-green-900 mt-2 leading-tight">Login Petugas &amp; Patroli</h1>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="em" className="block text-sm font-bold text-slate-700 mb-1.5">ID Petugas / Email</label>
            <input id="em" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-green-700 outline-none" />
          </div>
          <div>
            <label htmlFor="pw" className="block text-sm font-bold text-slate-700 mb-1.5">Kata Sandi</label>
            <input id="pw" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-green-700 outline-none" />
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
          <button disabled={busy} className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2">
            {busy && <Loader2 size={18} className="animate-spin" />} Masuk
          </button>
        </form>
        <div className="mt-10 pt-5 border-t border-slate-200 text-center">
          <p className="text-xs text-slate-500">Akses cepat untuk pengujian</p>
          <div className="mt-2 flex justify-center gap-2">
            <button onClick={() => demo('petugas')} className="text-sm font-semibold px-3 py-1.5 rounded-lg border border-green-700 text-green-800 hover:bg-green-50">Demo Petugas</button>
            <button onClick={() => demo('admin')} className="text-sm font-semibold px-3 py-1.5 rounded-lg border border-green-700 text-green-800 hover:bg-green-50">Demo Admin</button>
          </div>
          <Link to="/" className="inline-block mt-5 text-sm text-slate-600 underline">Kembali ke peta publik</Link>
        </div>
      </div>
    </div>
  );
}
