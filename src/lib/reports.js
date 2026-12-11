import { supabase, isSupabaseConfigured } from './supabaseClient';
import { readDemo, writeDemo } from './demoStore';
import { DEFAULT_REPORTS, DEFAULT_VIOLATION_HISTORY } from '../data/parkingZones';
import { normalizePlate } from '../utils/reroutingLogic';

const RKEY = 'ppu-demo-reports';
const HKEY = 'ppu-demo-history';
const demoReports = () => readDemo(RKEY, DEFAULT_REPORTS);

/** Kompres gambar di klien (Canvas, maks lebar 800px) → Base64 Data URL. */
export function compressImage(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Foto tidak bisa dibaca.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format foto tidak didukung.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadPhoto(file) {
  if (isSupabaseConfigured) {
    try {
      const path = `laporan/${Date.now()}-${Math.random().toString(36).slice(2)}.${file.name.split('.').pop() || 'jpg'}`;
      const { error } = await supabase.storage.from('bukti-parkir').upload(path, file, { contentType: file.type });
      if (!error) return supabase.storage.from('bukti-parkir').getPublicUrl(path).data.publicUrl;
      console.warn('Upload Storage gagal, pakai Base64:', error.message);
    } catch (e) { console.warn('Upload Storage gagal, pakai Base64:', e); }
  }
  return compressImage(file);
}

export async function submitReport({ file, location_text, description }) {
  const photo_url = await uploadPhoto(file);
  const row = { photo_url, location_text, description, plate_number: null, violation_count: 0, status: 'PENDING' };
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('illegal_parking_reports').insert(row);
    if (!error) return;
    console.warn('Insert laporan gagal, simpan lokal:', error.message);
  }
  writeDemo(RKEY, [{ ...row, id: `r-${Date.now()}`, created_at: new Date().toISOString() }, ...demoReports()]);
}

export async function fetchPendingReports() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('illegal_parking_reports').select('*').eq('status', 'PENDING').order('created_at', { ascending: false });
    if (!error && data?.length) return data;
  }
  return demoReports().filter((r) => r.status === 'PENDING');
}

/** Jumlah pelanggaran tervalidasi sebelumnya untuk plat tsb. */
export async function countPriorViolations(plate) {
  const p = normalizePlate(plate);
  if (!p) return 0;
  const local = [...readDemo(HKEY, DEFAULT_VIOLATION_HISTORY)].filter((h) => normalizePlate(h.plate_number) === p).length;
  if (isSupabaseConfigured) {
    const { count, error } = await supabase.from('illegal_parking_reports')
      .select('id', { count: 'exact', head: true }).ilike('plate_number', p).eq('status', 'VALIDATED');
    if (!error) return Math.max(count || 0, local);
  }
  return local;
}

export async function reviewReport(report, { plate, violationCount, status }) {
  const patch = { plate_number: normalizePlate(plate) || null, violation_count: violationCount, status };
  if (isSupabaseConfigured && !String(report.id).startsWith('demo') && !String(report.id).startsWith('r-')) {
    const { error } = await supabase.from('illegal_parking_reports').update(patch).eq('id', report.id);
    if (error) throw new Error('Gagal menyimpan: ' + error.message);
  } else {
    writeDemo(RKEY, demoReports().map((r) => (r.id === report.id ? { ...r, ...patch } : r)));
  }
  if (status === 'VALIDATED' && patch.plate_number) {
    writeDemo(HKEY, [...readDemo(HKEY, DEFAULT_VIOLATION_HISTORY), { plate_number: patch.plate_number, status }]);
  }
}
