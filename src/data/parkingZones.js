// Semua koordinat (piksel) diambil dari citra peta kampus USU yang dikirim (1540 x 1594 px).
// 23 kantong parkir = 23 pin merah pada citra. Nama gedung = label yang tertulis di citra.
export const MAP_W = 1540;
export const MAP_H = 1594;
export const METER_PER_PX = 1.2; // estimasi skala citra
export const AUDITORIUM_PX = { x: 760, y: 705 };

// ---------- Jaringan jalan (dipakai untuk menggambar peta DAN menghitung rute) ----------
// label: [x, y, 'v' jika vertikal]
export const ROADS = [
  { name: 'Jl. Dr. Mansyur', pts: [[0, 268], [1200, 283], [1545, 290]], w: 30, label: [90, 255] },
  { name: 'Jl. DR. Hamzah', pts: [[642, 0], [648, 285]], label: [628, 70, 'v'] },
  { name: 'Jl. Sipirok', pts: [[245, 0], [240, 268]], label: [226, 150, 'v'] },
  { name: 'Jl. Pembangunan', pts: [[240, 268], [232, 800], [215, 1250], [195, 1594]], label: [222, 880, 'v'] },
  { name: 'Jl. Prof. T. Zulkarnaen', pts: [[352, 0], [345, 268]], label: [334, 40, 'v'] },
  { name: 'Jl. DR. Sumarsono', pts: [[352, 30], [1135, 20]], label: [560, 18] },
  { name: 'Jl. Drg Nazir Alwi', pts: [[352, 80], [645, 70]], label: [420, 62] },
  { name: 'Jalan Dokter Picauly', pts: [[645, 105], [1170, 100]], label: [860, 92] },
  { name: 'Jl. Suka Baru', pts: [[0, 165], [242, 158]], label: [40, 150] },
  { name: 'Jl. Karya Bersama', pts: [[1265, 222], [1545, 220]], label: [1370, 210] },
  { name: 'Jl. Tri Dharma', pts: [[345, 268], [330, 800], [305, 1594]], label: [314, 900, 'v'] },
  { name: 'Jl. Almamater', pts: [[648, 270], [655, 800], [668, 1110]], label: [638, 330, 'v'] },
  { name: 'Jl. Prof. Hanafiah', pts: [[668, 1110], [680, 1575]], label: [662, 1290, 'v'] },
  { name: 'Jl. Sivitas Akademika', pts: [[840, 272], [840, 800], [848, 1115]], label: [826, 300, 'v'] },
  { name: 'Jl. Perpustakaan', pts: [[940, 272], [935, 800], [930, 1250], [925, 1410]], label: [918, 960, 'v'] },
  { name: 'Jl. Universitas', pts: [[1140, 275], [1150, 800], [1160, 1250], [1170, 1575]], label: [1135, 1000, 'v'] },
  { name: 'Jl. Jamin Ginting', pts: [[1130, 0], [1260, 280], [1390, 560], [1440, 900], [1320, 1594]], w: 32, label: [1420, 640, 'v'] },
  { name: 'Jl. Alumni', pts: [[645, 800], [1160, 793]], label: [880, 785] },
  { name: 'Jl. Politeknik', pts: [[320, 848], [665, 848]], label: [400, 836] },
  { name: 'Jl. Karya Baru II', pts: [[420, 590], [660, 575]], label: [440, 572] },
  { name: 'Jl. Bioteknologi', pts: [[0, 1250], [675, 1255]], label: [400, 1238] },
  { name: 'Jl. Abdul Hakim', pts: [[925, 1250], [1165, 1250]], label: [1010, 1238] },
  { name: 'Jl. Dr. A. Sofian', pts: [[0, 1565], [1545, 1565]], w: 28, label: [360, 1552] },
  { pts: [[645, 470], [850, 470]] },
  { pts: [[830, 640], [945, 640]] },
  { pts: [[930, 580], [1150, 580]] },
  { pts: [[930, 330], [1150, 330]] },
  { pts: [[1100, 570], [1100, 800]] },
  { pts: [[320, 1000], [665, 1000]] },
  { pts: [[305, 1105], [945, 1112]] },
  { pts: [[840, 915], [1160, 905]] },
  { pts: [[672, 1405], [1175, 1400]] },
];

// ---------- Gedung (bentuk) & label persis seperti di citra ----------
export const BUILDINGS = [
  { x: 395, y: 300, w: 255, h: 225 },                       // kompleks stadion
  { ellipse: true, cx: 462, cy: 425, rx: 62, ry: 92, green: true },
  { x: 665, y: 300, w: 160, h: 150, green: true },           // taman
  { x: 722, y: 488, w: 86, h: 100 },                          // gedung depan auditorium
  { x: 725, y: 672, w: 76, h: 66, dark: true },               // Auditorium
  { x: 760, y: 125, w: 185, h: 115 },
  { x: 965, y: 300, w: 150, h: 125 },
  { x: 950, y: 600, w: 140, h: 120 },
  { x: 360, y: 640, w: 270, h: 175 },
  { x: 860, y: 815, w: 60, h: 80 },
  { x: 760, y: 860, w: 70, h: 40 },
  { x: 950, y: 925, w: 150, h: 120 },
  { x: 355, y: 1020, w: 70, h: 40 },
  { x: 345, y: 1060, w: 150, h: 40 },
  { x: 775, y: 1150, w: 110, h: 90 },
  { x: 950, y: 1265, w: 100, h: 55 },
  { x: 700, y: 1265, w: 110, h: 75 },
  { x: 1050, y: 1310, w: 100, h: 70 },
  { x: 340, y: 1300, w: 260, h: 90 },
  { x: 920, y: 1440, w: 170, h: 115, green: true },
  { x: 1175, y: 1130, w: 60, h: 50 },
  // Gedung tambahan (ditelusuri dari atap bangunan pada citra)
  { x: 855, y: 335, w: 70, h: 40 }, { x: 860, y: 395, w: 65, h: 45 },
  { x: 955, y: 450, w: 100, h: 40 }, { x: 1075, y: 470, w: 30, h: 95 },
  { x: 715, y: 595, w: 95, h: 60, green: true },
  { x: 560, y: 520, w: 80, h: 42 }, { x: 495, y: 600, w: 135, h: 30 }, { x: 425, y: 605, w: 60, h: 30 },
  { x: 360, y: 875, w: 120, h: 45 }, { x: 500, y: 895, w: 140, h: 70 }, { x: 380, y: 945, w: 90, h: 40 },
  { x: 860, y: 935, w: 55, h: 60 }, { x: 960, y: 812, w: 80, h: 40 },
  { x: 1015, y: 832, w: 122, h: 64 },                       // Fasilkom-TI USU
  { x: 690, y: 1015, w: 60, h: 45 }, { x: 760, y: 960, w: 60, h: 50 }, { x: 785, y: 1025, w: 50, h: 60 },
  { x: 960, y: 1120, w: 60, h: 40 }, { x: 1040, y: 1135, w: 90, h: 80 },
  { x: 520, y: 1125, w: 110, h: 50 }, { x: 560, y: 1185, w: 80, h: 45 },
  { x: 718, y: 1138, w: 48, h: 38, water: true },
  { x: 350, y: 1420, w: 120, h: 60 }, { x: 500, y: 1410, w: 70, h: 60 }, { x: 470, y: 1485, w: 150, h: 32 },
  { x: 580, y: 1420, w: 70, h: 60, green: true },
  { x: 700, y: 1430, w: 60, h: 70 }, { x: 775, y: 1500, w: 95, h: 45 }, { x: 1100, y: 1430, w: 45, h: 100, green: true },
];

export const LANDMARKS = [
  { name: 'Lapangan Basket USU', x: 545, y: 348 },
  { name: 'Stadion Mini USU', x: 470, y: 412 },
  { name: 'Rumah Sakit Prof. dr. Chairuddin P. Lubis', x: 850, y: 180 },
  { name: 'Garpoo Cafe', x: 690, y: 237 },
  { name: 'Fakultas Kedokteran USU', x: 1070, y: 307 },
  { name: 'Auditorium USU', x: 763, y: 756 },
  { name: 'Tempat Parkir', x: 1030, y: 620 },
  { name: 'Fakultas Kedokteran Gigi USU', x: 1010, y: 735 },
  { name: 'POLMED', x: 520, y: 728 },
  { name: 'Politeknik Negeri Medan', x: 500, y: 775 },
  { name: 'Pintu 4 USU', x: 330, y: 762, gate: true },
  { name: 'Magister Teknik Sipil USU', x: 760, y: 836 },
  { name: 'Kampus Departemen Arsitektur USU', x: 735, y: 885, end: true },
  { name: 'Universitas Sumatera Utara', x: 720, y: 958 },
  { name: 'Gedung Pancasila', x: 1040, y: 950, end: true },
  { name: 'Fasilkom-TI USU', x: 1022, y: 866 },
  { name: 'Pendopo', x: 1080, y: 975, end: true },
  { name: 'Masjid Asy-Syifa', x: 440, y: 1042 },
  { name: 'Fakultas Farmasi USU', x: 430, y: 1085 },
  { name: 'Perpustakaan USU', x: 840, y: 1180, end: true },
  { name: 'RS Bhayangkara Tk II Medan', x: 1000, y: 1245 },
  { name: 'Gedung B FISIP USU', x: 700, y: 1305 },
  { name: 'Universitas Sumatera Utara', x: 1050, y: 1285 },
  { name: 'Fakultas Hukum USU', x: 1080, y: 1340 },
  { name: 'Fakultas Vokasi USU', x: 440, y: 1335 },
  { name: 'Temu Tengah', x: 792, y: 1480 },
  { name: 'Asrama Putri', x: 1205, y: 1152 },
  { name: 'Kampus USU', x: 1200, y: 668 },
  { name: 'Kampus USU', x: 1200, y: 1302 },
  // Tempat di luar kampus yang tertulis di citra (tampil saat peta diperbesar)
  { name: 'SGF PRINTING Medan', x: 1100, y: 62, minor: true, end: true },
  { name: 'PRIMA JAYA ALKES', x: 1090, y: 244, minor: true, end: true },
  { name: 'HOUSE Cafe', x: 10, y: 217, minor: true },
  { name: 'Garasi Food & Drink', x: 205, y: 507, minor: true, end: true },
  { name: 'Sishezu Citytel', x: 237, y: 572, minor: true },
  { name: "d'Besto pembangunan usu", x: 232, y: 650, minor: true },
  { name: 'CAFE MJ', x: 192, y: 985, minor: true, end: true },
  { name: 'RM. BPK SEMBIRING', x: 192, y: 1067, minor: true, end: true },
  { name: 'Natio Notebook (Jual Beli & Jasa Service)', x: 213, y: 1135, minor: true },
  { name: 'KP Runggun Kampung Susuk', x: 110, y: 1418, minor: true, end: true },
  { name: 'Sekolah Negeri 06', x: 1450, y: 643, minor: true },
  { name: 'Pajus Kuliner', x: 1397, y: 977, minor: true, end: true },
  { name: 'Pajus Padang Bulan Medan', x: 1357, y: 1032, minor: true, end: true },
  { name: 'KFC Box Pajus', x: 1330, y: 1078, minor: true, end: true },
];

// ---------- 23 kantong parkir (pin merah pada citra) ----------
// Nama mengikuti label gedung / jalan yang tertulis di peta acuan, tanpa nama karangan.
const RAW = [
  ['P01', 'Jl. Tri Dharma (Stadion Mini USU)', 370, 395, 'TERSEDIA'],
  ['P02', 'Jl. Almamater – Jl. Sivitas Akademika (Utara)', 763, 430, 'TERSEDIA'],
  ['P03', 'Fakultas Kedokteran USU', 940, 380, 'TERSEDIA'],
  ['P04', 'Jl. Almamater (Auditorium USU)', 678, 603, 'PENUH'],
  ['P05', 'Jl. Sivitas Akademika (Utara)', 855, 585, 'TERSEDIA'],
  ['P06', 'Tempat Parkir', 973, 588, 'TERSEDIA'],
  ['P07', 'Jl. Sivitas Akademika (Auditorium USU)', 861, 655, 'TERSEDIA'],
  ['P08', 'Auditorium USU', 806, 677, 'PENUH'],
  ['P09', 'Fakultas Kedokteran Gigi USU', 1098, 690, 'TERSEDIA'],
  ['P10', 'Jl. Alumni (Magister Teknik Sipil USU)', 817, 790, 'TERSEDIA'],
  ['P11', 'Jl. Alumni', 887, 812, 'TERSEDIA'],
  ['P12', 'Jl. Politeknik (Politeknik Negeri Medan)', 574, 853, 'TERSEDIA'],
  ['P13', 'Gedung Pancasila (Utara)', 988, 882, 'PENUH'],
  ['P14', 'Jl. Almamater (Universitas Sumatera Utara)', 686, 920, 'TERSEDIA'],
  ['P15', 'Gedung Pancasila / Pendopo', 1120, 948, 'TERSEDIA'],
  ['P16', 'Fakultas Farmasi USU', 344, 1062, 'TERSEDIA'],
  ['P17', 'Jl. Almamater (Selatan)', 628, 1100, 'TERSEDIA'],
  ['P18', 'Jl. Bioteknologi (Utara)', 482, 1205, 'TERSEDIA'],
  ['P19', 'Jl. Prof. Hanafiah (Perpustakaan USU)', 706, 1205, 'TERSEDIA'],
  ['P20', 'Perpustakaan Universitas Sumatera Utara', 897, 1180, 'PENUH'],
  ['P21', 'Jl. Bioteknologi', 473, 1258, 'TERSEDIA'],
  ['P22', 'Gedung B FISIP USU – Fakultas Hukum USU', 893, 1365, 'TERSEDIA'],
  ['P23', 'Jl. Universitas – Jl. Dr. A. Sofian', 1130, 1520, 'TERSEDIA'],
];

// ---------- KOORDINAT GOOGLE MAPS TIAP PARKIRAN ----------
// Isi [latitude, longitude] dari Google Maps (klik kanan titik di Google Maps → salin angka koordinat).
// Contoh: P01: [3.5652, 98.6551],
// Selama masih null, tombol "Arahkan ke Lokasi" membuka pencarian Google Maps berdasarkan nama parkiran.
// Parkiran yang ditutup (khusus drop-off) saat Mode Wisuda aktif.
export const WISUDA_DROPOFF_ONLY = ['P08'];

export const GMAPS_COORDS = {
  P01: [3.566107, 98.653353],
  P02: [3.565685, 98.656824],
  P03: [3.566377, 98.658403],
  P04: [3.564117, 98.656109],
  P05: [3.564502, 98.657694],
  P06: [3.564333, 98.658648],
  P07: [3.563988, 98.657778],
  P08: [3.563787, 98.657268],
  P09: [3.563169, 98.658449],
  P10: [3.562733, 98.657210],
  P11: [3.562763, 98.657931],
  P12: [3.562256, 98.655270],
  P13: [3.561896, 98.658914],
  P14: [3.561028, 98.656247],
  P15: [3.561402, 98.660098],
  P16: [3.560437, 98.653202],
  P17: [3.559961, 98.655939],
  P18: [3.559181, 98.654602],
  P19: [3.559134, 98.656230],
  P20: [3.559566, 98.657990],
  P21: [3.558908, 98.654408],
  P22: [3.557703, 98.657877],
  P23: [3.556431, 98.660005],
};

const ringOf = (m) => (m < 200 ? 1 : m <= 450 ? 2 : 3);

export const DEFAULT_ZONES = RAW.map(([code, name, px, py, status]) => {
  const distance_meters = Math.round((Math.hypot(px - AUDITORIUM_PX.x, py - AUDITORIUM_PX.y) * METER_PER_PX) / 10) * 10;
  return {
    id: code, code, name, px, py,
    x: +((px / MAP_W) * 100).toFixed(2),
    y: +((py / MAP_H) * 100).toFixed(2),
    distance_meters,
    walk_minutes: Math.max(1, Math.ceil(distance_meters / 80)),
    ring_level: ringOf(distance_meters),
    lat: GMAPS_COORDS[code]?.[0] ?? null,
    lng: GMAPS_COORDS[code]?.[1] ?? null,
    status,
  };
});

export const ZONE_GEO = Object.fromEntries(DEFAULT_ZONES.map((z) => [z.code, z]));

// Gambar contoh laporan (jalan raya + mobil) sebagai SVG data URL agar tidak bergantung internet.
const DEMO_PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#94A3B8"/><rect width="400" height="70" fill="#BAE6FD"/><polygon points="120,260 280,260 220,70 180,70" fill="#334155"/><g fill="#F8FAFC"><rect x="196" y="90" width="8" height="25"/><rect x="195" y="140" width="10" height="30"/><rect x="194" y="195" width="12" height="40"/></g><rect x="250" y="150" width="110" height="55" rx="10" fill="#DC2626"/><rect x="268" y="128" width="70" height="30" rx="8" fill="#B91C1C"/><circle cx="275" cy="207" r="13" fill="#0F172A"/><circle cx="335" cy="207" r="13" fill="#0F172A"/><text x="20" y="245" font-family="sans-serif" font-size="16" fill="#fff">Bukti foto (demo)</text></svg>`
);

export const DEFAULT_REPORTS = [
  {
    id: 'demo-report-1',
    photo_url: DEMO_PHOTO,
    location_text: 'Auditorium USU, Medan',
    description: 'Mobil parkir di bahu jalan depan Auditorium, menghalangi jalur drop-off.',
    plate_number: '',
    violation_count: 0,
    status: 'PENDING',
    created_at: new Date().toISOString(),
  },
];

// Riwayat 3 pelanggaran tervalidasi sebelumnya → laporan demo menjadi pelanggaran ke-4.
export const DEFAULT_VIOLATION_HISTORY = [
  { plate_number: 'BK 1234 XX', status: 'VALIDATED' },
  { plate_number: 'BK 1234 XX', status: 'VALIDATED' },
  { plate_number: 'BK 1234 XX', status: 'VALIDATED' },
];