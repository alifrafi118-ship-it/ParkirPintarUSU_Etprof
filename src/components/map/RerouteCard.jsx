import { Navigation, X, Footprints } from 'lucide-react';
import { gmapsDirectionsUrl } from '../../utils/gmaps';

/**
 * Kartu zona terpilih.
 * - Zona TERSEDIA  → "Arahkan ke Lokasi" membuka Google Maps ke zona itu.
 * - Zona PENUH     → dialihkan otomatis; tombol membuka Google Maps ke parkiran tersedia terdekat.
 */
export default function RerouteCard({ zone, target, onDismiss, className = '' }) {
  if (!zone) return null;
  const full = zone.status === 'PENUH';
  const dest = full ? target : zone;

  const Actions = ({ to }) => (
    <div className="flex gap-2 mt-3">
      <a href={gmapsDirectionsUrl(to)} target="_blank" rel="noopener noreferrer"
        className="flex-1 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-xl py-3 flex items-center justify-center gap-2">
        <Navigation size={18} aria-hidden /> Arahkan ke Lokasi
      </a>
      <button onClick={onDismiss} className="px-4 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">
        {full ? 'Abaikan' : 'Tutup'}
      </button>
    </div>
  );

  return (
    <div className={`bg-white rounded-2xl shadow-xl border border-slate-200 p-4 ${className}`}>
      {!full && (
        <>
          <p className="text-xs font-bold text-green-700">{zone.code} · TERSEDIA</p>
          <p className="font-bold text-slate-800 leading-snug">{zone.name}</p>
          <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
            <Footprints size={16} aria-hidden className="shrink-0" />
            {zone.distance_meters} m • ±{zone.walk_minutes} mnt jalan kaki ke Auditorium
          </p>
          <Actions to={zone} />
        </>
      )}

      {full && dest && (
        <>
          <p className="font-bold text-slate-800 leading-snug">
            {zone.dropOffOnly
              ? `Mode Wisuda: ${zone.name} khusus drop-off — Dialihkan ke ${dest.name}`
              : `Parkir ${zone.name} Penuh — Dialihkan ke ${dest.name}`}
          </p>
          <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
            <Footprints size={16} aria-hidden className="shrink-0" />
            {dest.route_meters != null ? `${dest.route_meters} m dari ${zone.code} • ` : ''}
            ±{dest.walk_minutes} mnt jalan kaki ke Auditorium
          </p>
          <Actions to={dest} />
        </>
      )}

      {full && !dest && (
        <div className="flex items-start gap-3">
          <p className="flex-1 font-semibold text-slate-800">Parkir {zone.name} penuh dan semua kantong lain juga penuh. Coba lagi beberapa menit lagi.</p>
          <button onClick={onDismiss} aria-label="Tutup" className="p-1 text-slate-500"><X size={20} /></button>
        </div>
      )}
    </div>
  );
}