-- Parkir Pintar USU — skema & data awal (jalankan di Supabase SQL Editor)
create extension if not exists pgcrypto;

create table if not exists system_settings (id int primary key default 1, is_wisuda_mode boolean not null default false);
insert into system_settings (id, is_wisuda_mode) values (1, false) on conflict (id) do nothing;

create table if not exists parking_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  ring_level int not null check (ring_level between 1 and 3),
  distance_meters int not null,
  walk_minutes int not null,
  status text not null default 'TERSEDIA' check (status in ('TERSEDIA','PENUH')),
  latitude double precision,  -- koordinat Google Maps (opsional, mengganti GMAPS_COORDS)
  longitude double precision
);
alter table parking_zones add column if not exists latitude double precision;
alter table parking_zones add column if not exists longitude double precision;

create table if not exists user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null check (role in ('petugas','admin'))
);

create table if not exists illegal_parking_reports (
  id uuid primary key default gen_random_uuid(),
  photo_url text not null,
  location_text text not null,
  description text,
  plate_number text,
  violation_count int default 0,
  status text not null default 'PENDING' check (status in ('PENDING','VALIDATED','REJECTED')),
  created_at timestamptz not null default now()
);

-- 23 kantong parkir sesuai pin merah pada peta kampus (nama harus sama dengan src/data/parkingZones.js)
-- Menghapus nama lama yang sudah tidak dipakai, lalu memasukkan / memperbarui nama baru.
delete from parking_zones where name not in ('Jl. Tri Dharma (Stadion Mini USU)', 'Jl. Almamater – Jl. Sivitas Akademika (Utara)', 'Fakultas Kedokteran USU', 'Jl. Almamater (Auditorium USU)', 'Jl. Sivitas Akademika (Utara)', 'Tempat Parkir', 'Jl. Sivitas Akademika (Auditorium USU)', 'Auditorium USU', 'Fakultas Kedokteran Gigi USU', 'Jl. Alumni (Magister Teknik Sipil USU)', 'Jl. Alumni', 'Jl. Politeknik (Politeknik Negeri Medan)', 'Gedung Pancasila (Utara)', 'Jl. Almamater (Universitas Sumatera Utara)', 'Gedung Pancasila / Pendopo', 'Fakultas Farmasi USU', 'Jl. Almamater (Selatan)', 'Jl. Bioteknologi (Utara)', 'Jl. Prof. Hanafiah (Perpustakaan USU)', 'Perpustakaan Universitas Sumatera Utara', 'Jl. Bioteknologi', 'Gedung B FISIP USU – Fakultas Hukum USU', 'Jl. Universitas – Jl. Dr. A. Sofian');
insert into parking_zones (name, ring_level, distance_meters, walk_minutes, status, latitude, longitude) values
  ('Jl. Tri Dharma (Stadion Mini USU)', 3, 600, 8, 'TERSEDIA', 3.566107, 98.653353),
  ('Jl. Almamater – Jl. Sivitas Akademika (Utara)', 2, 330, 5, 'TERSEDIA', 3.565685, 98.656824),
  ('Fakultas Kedokteran USU', 2, 450, 6, 'TERSEDIA', 3.566377, 98.658403),
  ('Jl. Almamater (Auditorium USU)', 1, 160, 2, 'PENUH', 3.564117, 98.656109),
  ('Jl. Sivitas Akademika (Utara)', 1, 180, 3, 'TERSEDIA', 3.564502, 98.657694),
  ('Tempat Parkir', 2, 290, 4, 'TERSEDIA', 3.564333, 98.658648),
  ('Jl. Sivitas Akademika (Auditorium USU)', 1, 140, 2, 'TERSEDIA', 3.563988, 98.657778),
  ('Auditorium USU', 1, 60, 1, 'PENUH', 3.563787, 98.657268),
  ('Fakultas Kedokteran Gigi USU', 2, 410, 6, 'TERSEDIA', 3.563169, 98.658449),
  ('Jl. Alumni (Magister Teknik Sipil USU)', 1, 120, 2, 'TERSEDIA', 3.562733, 98.65721),
  ('Jl. Alumni', 2, 200, 3, 'TERSEDIA', 3.562763, 98.657931),
  ('Jl. Politeknik (Politeknik Negeri Medan)', 2, 290, 4, 'TERSEDIA', 3.562256, 98.65527),
  ('Gedung Pancasila (Utara)', 2, 350, 5, 'PENUH', 3.561896, 98.658914),
  ('Jl. Almamater (Universitas Sumatera Utara)', 2, 270, 4, 'TERSEDIA', 3.561028, 98.656247),
  ('Gedung Pancasila / Pendopo', 3, 520, 7, 'TERSEDIA', 3.561402, 98.660098),
  ('Fakultas Farmasi USU', 3, 660, 9, 'TERSEDIA', 3.560437, 98.653202),
  ('Jl. Almamater (Selatan)', 3, 500, 7, 'TERSEDIA', 3.559961, 98.655939),
  ('Jl. Bioteknologi (Utara)', 3, 690, 9, 'TERSEDIA', 3.559181, 98.654602),
  ('Jl. Prof. Hanafiah (Perpustakaan USU)', 3, 600, 8, 'TERSEDIA', 3.559134, 98.65623),
  ('Perpustakaan Universitas Sumatera Utara', 3, 590, 8, 'PENUH', 3.559566, 98.65799),
  ('Jl. Bioteknologi', 3, 750, 10, 'TERSEDIA', 3.558908, 98.654408),
  ('Gedung B FISIP USU – Fakultas Hukum USU', 3, 810, 11, 'TERSEDIA', 3.557703, 98.657877),
  ('Jl. Universitas – Jl. Dr. A. Sofian', 3, 1070, 14, 'TERSEDIA', 3.556431, 98.660005)
on conflict (name) do update set ring_level = excluded.ring_level, distance_meters = excluded.distance_meters, walk_minutes = excluded.walk_minutes, latitude = excluded.latitude, longitude = excluded.longitude;

-- Contoh riwayat: 3 pelanggaran tervalidasi untuk BK 1234 XX
insert into illegal_parking_reports (photo_url, location_text, description, plate_number, violation_count, status)
select 'https://placehold.co/600x400?text=Arsip', 'Arsip', 'Riwayat lama', 'BK 1234 XX', n, 'VALIDATED' from generate_series(1,3) n;
insert into illegal_parking_reports (photo_url, location_text, description, status)
values ('https://placehold.co/600x400?text=Bukti+Parkir+Liar', 'Auditorium USU, Medan', 'Mobil parkir di jalur drop-off depan Auditorium.', 'PENDING');

-- Realtime
alter publication supabase_realtime add table parking_zones;
alter publication supabase_realtime add table system_settings;

-- RLS
alter table system_settings enable row level security;
alter table parking_zones enable row level security;
alter table user_profiles enable row level security;
alter table illegal_parking_reports enable row level security;

create or replace function public.my_role() returns text language sql stable security definer set search_path = public as
$$ select role from user_profiles where id = auth.uid() $$;

create policy "publik baca setting" on system_settings for select using (true);
create policy "admin ubah setting" on system_settings for all using (my_role() = 'admin') with check (my_role() = 'admin');
create policy "publik baca zona" on parking_zones for select using (true);
create policy "petugas ubah zona" on parking_zones for update using (my_role() in ('petugas','admin'));
create policy "baca profil sendiri" on user_profiles for select using (id = auth.uid());
create policy "publik kirim laporan" on illegal_parking_reports for insert with check (status = 'PENDING');
create policy "admin baca laporan" on illegal_parking_reports for select using (my_role() = 'admin');
create policy "admin ubah laporan" on illegal_parking_reports for update using (my_role() = 'admin');

-- Storage bucket bukti foto (opsional; jika tidak ada, aplikasi menyimpan Base64)
insert into storage.buckets (id, name, public) values ('bukti-parkir', 'bukti-parkir', true) on conflict do nothing;
create policy "publik unggah bukti" on storage.objects for insert with check (bucket_id = 'bukti-parkir');
create policy "publik baca bukti" on storage.objects for select using (bucket_id = 'bukti-parkir');
