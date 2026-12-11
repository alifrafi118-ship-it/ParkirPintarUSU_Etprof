import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { readDemo, writeDemo, onDemoChange } from '../lib/demoStore';
import { DEFAULT_ZONES, ZONE_GEO } from '../data/parkingZones';

const ZKEY = 'ppu-demo-zones';
const WKEY = 'ppu-demo-wisuda';

// Gabungkan baris DB dengan koordinat peta lokal (dicocokkan lewat nama).
const byName = Object.fromEntries(DEFAULT_ZONES.map((z) => [z.name.toLowerCase(), z]));
function mergeRow(row) {
  const geo = byName[row.name?.toLowerCase()] || ZONE_GEO[row.code] || {};
  return {
    ...geo, ...row, x: geo.x, y: geo.y, code: geo.code || row.code,
    lat: row.latitude ?? geo.lat ?? null, lng: row.longitude ?? geo.lng ?? null,
  };
}
const loadDemoZones = () => {
  const saved = readDemo(ZKEY, {});
  return DEFAULT_ZONES.map((z) => ({ ...z, status: saved[z.id] || z.status }));
};

export function useParkingRealtime() {
  const [zones, setZones] = useState(isSupabaseConfigured ? DEFAULT_ZONES : loadDemoZones);
  const [isWisudaMode, setIsWisudaMode] = useState(() => readDemo(WKEY, false));
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return onDemoChange(() => { setZones(loadDemoZones()); setIsWisudaMode(readDemo(WKEY, false)); });
    }
    let alive = true;
    (async () => {
      try {
        const [{ data: z, error: e1 }, { data: s }] = await Promise.all([
          supabase.from('parking_zones').select('*'),
          supabase.from('system_settings').select('*').eq('id', 1).maybeSingle(),
        ]);
        if (!alive) return;
        if (!e1 && z?.length) { setZones(z.map(mergeRow)); setOnline(true); }
        if (s) setIsWisudaMode(!!s.is_wisuda_mode);
      } catch (err) { console.warn('Supabase offline, pakai data default:', err); }
      finally { if (alive) setLoading(false); }
    })();

    const ch = supabase
      .channel('ppu-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parking_zones' }, ({ eventType, new: n, old }) => {
        setZones((prev) => {
          if (eventType === 'DELETE') return prev.filter((z) => z.id !== old.id);
          const row = mergeRow(n);
          return prev.some((z) => z.id === n.id) ? prev.map((z) => (z.id === n.id ? row : z)) : [...prev, row];
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'system_settings' }, ({ new: n }) => {
        if (n && 'is_wisuda_mode' in n) setIsWisudaMode(!!n.is_wisuda_mode);
      })
      .subscribe();
    return () => { alive = false; supabase.removeChannel(ch); };
  }, []);

  const updateZoneStatus = useCallback(async (id, status) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, status } : z)));
    if (isSupabaseConfigured && online) {
      const { error } = await supabase.from('parking_zones').update({ status }).eq('id', id);
      if (error) console.warn('Gagal update zona:', error.message);
    } else {
      writeDemo(ZKEY, { ...readDemo(ZKEY, {}), [id]: status });
    }
  }, [online]);

  const setWisudaMode = useCallback(async (value) => {
    setIsWisudaMode(value);
    writeDemo(WKEY, value);
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('system_settings').upsert({ id: 1, is_wisuda_mode: value });
      if (error) console.warn('Gagal update Mode Wisuda:', error.message);
    }
  }, []);

  return { zones, isWisudaMode, updateZoneStatus, setWisudaMode, online, loading, isDemo: !online };
}
