import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Map } from 'lucide-react';
import Header from '../../components/layout/Header';
import WisudaBanner from '../../components/layout/WisudaBanner';
import { useParkingRealtime } from '../../hooks/useParkingRealtime';
import { useAuth } from '../../hooks/useAuth';
import { RING_INFO } from '../../utils/reroutingLogic';

export default function OfficerPanel() {
  const nav = useNavigate();
  const { signOut, role } = useAuth();
  const { zones, isWisudaMode, updateZoneStatus } = useParkingRealtime();
  const [ring, setRing] = useState(0);
  const list = zones.filter((z) => !ring || z.ring_level === ring).sort((a, b) => a.ring_level - b.ring_level || a.distance_meters - b.distance_meters);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header title="Panel Petugas Lapangan" right={
        <div className="flex items-center gap-1">
          {role === 'admin' && <Link to="/admin" className="text-xs font-semibold px-2 py-1 rounded bg-white/10">Admin</Link>}
          <Link to="/" aria-label="Peta publik" className="p-2 rounded hover:bg-white/10"><Map size={20} /></Link>
          <button aria-label="Keluar" onClick={async () => { await signOut(); nav('/login'); }} className="p-2 rounded hover:bg-white/10"><LogOut size={20} /></button>
        </div>
      } />
      <WisudaBanner show={isWisudaMode} />
      <div className="max-w-6xl mx-auto p-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[0, 1, 2, 3].map((r) => (
            <button key={r} onClick={() => setRing(r)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold border-2 ${ring === r ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>
              {r ? RING_INFO[r].label : 'Semua'}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
          {list.map((z) => {
            const full = z.status === 'PENUH';
            return (
              <article key={z.id} className="bg-white rounded-2xl border-2 border-slate-900 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-500">{z.code} · Ring {z.ring_level} · {z.distance_meters} m</p>
                    <h2 className="text-lg font-extrabold text-slate-900 leading-snug">{z.name}</h2>
                  </div>
                  <span className={`shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-md text-white ${full ? 'bg-red-600' : 'bg-green-700'}`}>{z.status}</span>
                </div>
                <button onClick={() => updateZoneStatus(z.id, full ? 'TERSEDIA' : 'PENUH')}
                  className={`mt-4 w-full rounded-full py-4 text-base font-extrabold text-white active:scale-[.98] ${full ? 'bg-green-700 hover:bg-green-800' : 'bg-red-600 hover:bg-red-700'}`}>
                  {full ? 'UBAH JADI TERSEDIA' : 'UBAH JADI PENUH'}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
