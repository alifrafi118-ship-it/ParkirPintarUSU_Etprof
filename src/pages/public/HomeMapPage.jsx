import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, LogIn } from 'lucide-react';
import Header from '../../components/layout/Header';
import WisudaBanner from '../../components/layout/WisudaBanner';
import CampusMap from '../../components/map/CampusMap';
import RerouteCard from '../../components/map/RerouteCard';
import { useParkingRealtime } from '../../hooks/useParkingRealtime';
import { findNearestAvailableZone, applyWisudaMode, RING_INFO } from '../../utils/reroutingLogic';

const Dot = ({ full, dropOff }) => (
  <span className={`inline-block w-3 h-3 rounded-full ${dropOff ? 'bg-amber-600' : full ? 'bg-red-600' : 'bg-green-700'}`} />
);
const Legend = ({ wisuda }) => (
  <div className="flex items-center justify-center gap-5 text-sm font-semibold text-slate-700">
    <span className="flex items-center gap-1.5"><Dot /> TERSEDIA</span>
    <span className="flex items-center gap-1.5"><Dot full /> PENUH</span>
    {wisuda && <span className="flex items-center gap-1.5"><Dot dropOff /> DROP-OFF</span>}
  </div>
);
const ReportButton = () => (
  <Link to="/lapor" className="w-full bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2">
    <Megaphone size={20} aria-hidden /> Lapor Parkir Liar
  </Link>
);

export default function HomeMapPage() {
  const { zones: rawZones, isWisudaMode, isDemo } = useParkingRealtime();
  const zones = useMemo(() => applyWisudaMode(rawZones, isWisudaMode), [rawZones, isWisudaMode]);
  const [selectedId, setSelectedId] = useState(null);

  const selected = zones.find((z) => z.id === selectedId);
  const target = useMemo(() => findNearestAvailableZone(selected, zones), [selected, zones]);
  const showReroute = selected?.status === 'PENUH';
  const showCard = !!selected;
  const rings = [1, 2, 3].map((r) => ({ r, items: zones.filter((z) => z.ring_level === r).sort((a, b) => a.distance_meters - b.distance_meters) }));
  const select = (z) => setSelectedId((cur) => (cur === z.id ? null : z.id));
  const dismiss = () => setSelectedId(null);
  const card = (cls) => (
    <RerouteCard zone={selected} target={showReroute ? target : null} className={cls} onDismiss={dismiss} />
  );
  const free = zones.filter((z) => z.status === 'TERSEDIA').length;

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-white">
      <Header right={
        <Link to="/login" className="text-xs font-semibold flex items-center gap-1 text-green-100 hover:text-white"><LogIn size={16} /> Petugas</Link>
      } />
      <WisudaBanner show={isWisudaMode} />

      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {/* Panel samping desktop */}
        <aside className="hidden md:flex w-96 shrink-0 flex-col border-r border-slate-200 bg-slate-50">
          <div className="p-4 border-b border-slate-200">
            <p className="text-2xl font-extrabold text-slate-800">{free} dari {zones.length}</p>
            <p className="text-sm text-slate-600">kantong parkir masih tersedia{isDemo && ' (mode demo)'}</p>
          </div>
          {showCard && <div className="p-3">{card('')}</div>}
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {rings.map(({ r, items }) => (
              <section key={r}>
                <h2 className="text-sm font-bold text-green-900 px-1">{RING_INFO[r].label} <span className="font-normal text-slate-500">{RING_INFO[r].range}</span></h2>
                <ul className="mt-1.5 space-y-1.5">
                  {items.map((z) => (
                    <li key={z.id}>
                      <button onClick={() => select(z)}
                        className={`w-full text-left bg-white rounded-lg px-3 py-2 border flex items-center gap-3 ${z.id === selectedId || z.id === target?.id && showReroute ? 'border-green-700 ring-1 ring-green-700' : 'border-slate-200 hover:border-slate-400'}`}>
                        <Dot full={z.status === 'PENUH'} dropOff={z.dropOffOnly} />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-semibold truncate">{z.code} · {z.name}</span>
                          <span className="block text-xs text-slate-500">{z.distance_meters} m • ±{z.walk_minutes} mnt</span>
                        </span>
                        <span className={`text-xs font-bold ${z.dropOffOnly ? 'text-amber-700' : z.status === 'PENUH' ? 'text-red-600' : 'text-green-700'}`}>{z.dropOffOnly ? 'DROP-OFF' : z.status}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="p-4 border-t border-slate-200 space-y-3 bg-white"><Legend wisuda={isWisudaMode} /><ReportButton /></div>
        </aside>

        {/* Peta */}
        <main className="relative flex-1 min-h-0">
          <CampusMap zones={zones} selectedId={selectedId} target={showReroute ? target : null} onSelect={select} />
          {showCard && (
            <div className="md:hidden absolute inset-x-3 bottom-3">
              {card('')}
            </div>
          )}
          {!selected && (
            <p className="md:hidden absolute top-3 inset-x-3 text-center text-xs font-semibold bg-white/90 rounded-full py-1.5 text-slate-700">
              Ketuk pin untuk melihat detail parkir
            </p>
          )}
        </main>
      </div>

      {/* Bar bawah mobile */}
      <div className="md:hidden shrink-0 bg-white border-t border-slate-200 p-3 space-y-2.5" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}>
        <Legend wisuda={isWisudaMode} />
        <ReportButton />
      </div>
    </div>
  );
}