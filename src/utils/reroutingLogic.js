import { WISUDA_DROPOFF_ONLY } from '../data/parkingZones';
import { routesFrom, hasRoadGeo } from './roadGraph';

export const RING_INFO = {
  1: { label: 'Ring 1', range: '< 200 m dari Auditorium' },
  2: { label: 'Ring 2', range: '200–450 m dari Auditorium' },
  3: { label: 'Ring 3', range: '> 450 m dari Auditorium' },
};

/**
 * Cari zona TERSEDIA terdekat DARI zona yang penuh, diukur dari jarak tempuh
 * menyusuri jalan kampus (bukan jarak ke Auditorium).
 * Mengembalikan zona + route_meters (jarak dari zona penuh).
 */
export function findNearestAvailableZone(selectedZone, allZones = []) {
  if (!selectedZone || selectedZone.status !== 'PENUH') return null;
  const candidates = allZones.filter((z) => z.id !== selectedZone.id && z.status === 'TERSEDIA');
  if (!candidates.length) return null;

  const fromKey = selectedZone.code || selectedZone.id;
  if (hasRoadGeo(selectedZone)) {
    const r = routesFrom(fromKey);
    let best = null;
    candidates.forEach((z) => {
      const m = r.meters(z.code || z.id);
      if (m != null && (!best || m < best.route_meters)) best = { ...z, route_meters: m };
    });
    if (best) {
      return best;
    }
  }
  // Cadangan untuk zona tanpa koordinat peta: jarak garis lurus, lalu ring.
  const sorted = [...candidates].sort((a, b) =>
    (a.x != null && selectedZone.x != null
      ? Math.hypot(a.x - selectedZone.x, a.y - selectedZone.y) - Math.hypot(b.x - selectedZone.x, b.y - selectedZone.y)
      : 0) || a.ring_level - b.ring_level || a.distance_meters - b.distance_meters);
  return { ...sorted[0], route_meters: null };
}

export const normalizePlate = (p = '') => p.toUpperCase().replace(/\s+/g, ' ').trim();

/** Saat Mode Wisuda aktif, parkiran Auditorium dianggap PENUH (khusus drop-off). */
export function applyWisudaMode(zones, isWisudaMode) {
  if (!isWisudaMode) return zones;
  return zones.map((z) =>
    WISUDA_DROPOFF_ONLY.includes(z.code) ? { ...z, status: 'PENUH', dropOffOnly: true } : z
  );
}