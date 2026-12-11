// Tautan navigasi Google Maps ke sebuah kantong parkir.
// Pakai koordinat (lat, lng) jika sudah diisi; jika belum, cari berdasarkan nama parkiran.
export function gmapsDirectionsUrl(zone) {
  if (!zone) return '#';
  if (zone.lat != null && zone.lng != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${zone.lat},${zone.lng}&travelmode=driving`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${zone.name}, Universitas Sumatera Utara, Medan`)}`;
}
