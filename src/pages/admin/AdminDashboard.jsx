import { useCallback, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ShieldAlert, CheckCircle2, MapPin, Loader2, Inbox } from 'lucide-react';
import Header from '../../components/layout/Header';
import WisudaBanner from '../../components/layout/WisudaBanner';
import { useParkingRealtime } from '../../hooks/useParkingRealtime';
import { useAuth } from '../../hooks/useAuth';
import { fetchPendingReports, countPriorViolations, reviewReport } from '../../lib/reports';
import { normalizePlate } from '../../utils/reroutingLogic';

function WisudaToggle({ on, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <span className="text-xs font-semibold hidden sm:inline">Mode Wisuda</span>
      <span className="text-xs font-semibold sm:hidden">Wisuda</span>
      <button role="switch" aria-checked={on} aria-label="Mode Wisuda" onClick={() => onChange(!on)}
        className={`relative w-12 h-7 rounded-full transition-colors ${on ? 'bg-amber-300' : 'bg-white/25'}`}>
        <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
      </button>
    </label>
  );
}

function ReportCard({ report, onDone }) {
  const [plate, setPlate] = useState(report.plate_number || '');
  const [total, setTotal] = useState(null);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const p = normalizePlate(plate);
    if (p.length < 4) { setTotal(null); return; }
    setChecking(true);
    const t = setTimeout(async () => {
      const prior = await countPriorViolations(p).catch(() => 0);
      setTotal(prior + 1); setChecking(false);
    }, 300);
    return () => clearTimeout(t);
  }, [plate]);

  const act = async (status) => {
    if (status === 'VALIDATED' && normalizePlate(plate).length < 4) return setError('Isi plat nomor sebelum validasi.');
    setBusy(true); setError('');
    try { await reviewReport(report, { plate, violationCount: total || 0, status }); onDone(); }
    catch (e) { setError(e.message); setBusy(false); }
  };
  const strict = total >= 4;

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <h2 className="px-4 pt-4 font-extrabold text-slate-900">Validasi Laporan</h2>
      <div className="p-4 space-y-4">
        <div>
          <p className="text-sm font-bold text-slate-700 mb-1.5">Foto Bukti</p>
          <a href={report.photo_url} target="_blank" rel="noreferrer">
            <img src={report.photo_url} alt="Foto bukti parkir liar" className="w-full h-44 object-cover rounded-xl bg-slate-100" />
          </a>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-700">Lokasi</p>
          <p className="flex items-start gap-1.5 text-slate-800"><MapPin size={16} className="mt-1 shrink-0 text-green-700" />{report.location_text}</p>
          {report.description && <p className="text-sm text-slate-600 mt-1">{report.description}</p>}
          <p className="text-xs text-slate-400 mt-1">{new Date(report.created_at).toLocaleString('id-ID')}</p>
        </div>
        <div>
          <label htmlFor={`plate-${report.id}`} className="block text-sm font-bold text-slate-700 mb-1.5">Plat Nomor</label>
          <input id={`plate-${report.id}`} value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} placeholder="BK 1234 XX"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 font-bold tracking-wider focus:border-green-700 outline-none" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-700 mb-1.5">Status / Peringatan</p>
          {checking ? (
            <p className="text-sm text-slate-500 flex items-center gap-1.5"><Loader2 size={14} className="animate-spin" /> Mengecek riwayat plat…</p>
          ) : total == null ? (
            <p className="text-sm text-slate-500">Ketik plat nomor untuk mengecek riwayat.</p>
          ) : strict ? (
            <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-sm font-extrabold px-3 py-1.5 rounded-lg">
              <ShieldAlert size={16} /> Pelanggaran Ke-{total}: Tindak Tegas
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-800 text-sm font-bold px-3 py-1.5 rounded-lg">
              Pelanggaran ke-{total}{total === 1 ? ' (pertama)' : ''}
            </span>
          )}
        </div>
        {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button disabled={busy} onClick={() => act('VALIDATED')} className="flex-1 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold rounded-xl py-3 flex items-center justify-center gap-2">
            <CheckCircle2 size={18} /> Validasi
          </button>
          <button disabled={busy} onClick={() => act('REJECTED')} className="px-4 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">Tolak</button>
        </div>
      </div>
    </article>
  );
}

export default function AdminDashboard() {
  const nav = useNavigate();
  const { signOut } = useAuth();
  const { isWisudaMode, setWisudaMode } = useParkingRealtime();
  const [reports, setReports] = useState(null);
  const load = useCallback(() => fetchPendingReports().then(setReports).catch(() => setReports([])), []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header title="Dashboard Admin" right={
        <div className="flex items-center gap-2">
          <WisudaToggle on={isWisudaMode} onChange={setWisudaMode} />
          <button aria-label="Keluar" onClick={async () => { await signOut(); nav('/login'); }} className="p-2 rounded hover:bg-white/10"><LogOut size={20} /></button>
        </div>
      } />
      <WisudaBanner show={isWisudaMode} />
      <div className="max-w-6xl mx-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-slate-700">{reports ? `${reports.length} laporan menunggu` : 'Memuat laporan…'}</p>
          <Link to="/petugas" className="text-sm font-semibold text-green-800 underline">Panel status parkir</Link>
        </div>
        {reports?.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-600">
            <Inbox size={40} className="mx-auto text-slate-400" />
            <p className="mt-2 font-semibold">Belum ada laporan baru.</p>
            <p className="text-sm">Laporan dari halaman Lapor Parkir Liar akan muncul di sini.</p>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports?.map((r) => <ReportCard key={r.id} report={r} onDone={load} />)}
        </div>
      </div>
    </div>
  );
}
