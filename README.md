# Parkir Pintar USU

React (Vite + Tailwind) + Supabase. Berjalan langsung dalam **mode demo** tanpa konfigurasi.

## Menjalankan
```bash
npm install
npm run dev
```
Login melalui `/login` menggunakan akun Supabase dengan role `petugas` atau `admin`.
Status parkir & Mode Wisuda di mode demo tersinkron antar-tab (buka peta publik di tab lain).

## Menghubungkan Supabase
1. Salin `.env.example` → `.env.local`, isi URL & anon key.
2. Jalankan `supabase/schema.sql` di SQL Editor (tabel, 23 kantong parkir, Realtime, RLS, bucket `bukti-parkir`).
3. Buat user di Authentication, lalu tambahkan barisnya ke `user_profiles` dengan role `petugas` atau `admin`.

## Peta
23 kantong parkir di `src/data/parkingZones.js` mengikuti pin merah pada citra peta kampus.
Ring (pengelompokan) dihitung dari jarak pin ke Auditorium (skala ±1,2 m/piksel): Ring 1 (< 200 m), Ring 2 (200–450 m), Ring 3 (> 450 m).
Nama zona di database harus sama persis dengan nama di file tersebut agar pin muncul di peta.

## Pengalihan & Google Maps
- Ketuk parkiran **TERSEDIA** → **Arahkan ke Lokasi** membuka Google Maps ke parkiran itu.
- Ketuk parkiran **PENUH** → sistem memilih parkiran TERSEDIA dengan jarak tempuh terpendek lewat jalan kampus dari parkiran yang penuh (`src/utils/roadGraph.js`), lalu **Arahkan ke Lokasi** membuka Google Maps ke parkiran pengganti itu.
- Koordinat tiap parkiran diisi di `GMAPS_COORDS` (`src/data/parkingZones.js`) atau di kolom `latitude` / `longitude` tabel `parking_zones`. Selama kosong, Google Maps dibuka lewat pencarian nama parkiran.
- Peta bisa diperbesar/diperkecil (tombol + / − atau scroll) dan digeser. Nama tempat di luar kampus muncul saat diperbesar.
