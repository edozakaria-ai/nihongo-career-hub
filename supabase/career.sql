-- =====================================================================
-- Nihongo Career Hub — Tahap 4: Modul Karier
-- Jalankan SELURUH file ini SEKALI di Supabase: SQL Editor → New query → Run
-- Aman dijalankan ulang (memakai IF NOT EXISTS / CREATE OR REPLACE).
-- Semua tabel memakai awalan career_ agar tidak bentrok dengan skema Tahap 1.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- 1. Profil pengguna ----------
create table if not exists public.career_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  account_type text not null default 'kandidat'
    check (account_type in ('kandidat', 'perusahaan')),
  company_name text,
  headline text,
  jlpt_level text check (jlpt_level in ('N1','N2','N3','N4','N5','belum')),
  phone text,
  cv_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Fungsi bantu: apakah user yang sedang login adalah admin?
create or replace function public.career_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.career_profiles where id = auth.uid()), false);
$$;

-- Profil dibuat otomatis saat user mendaftar
create or replace function public.career_handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.career_profiles (id, full_name, account_type, company_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case when new.raw_user_meta_data->>'account_type' = 'perusahaan' then 'perusahaan' else 'kandidat' end,
    nullif(new.raw_user_meta_data->>'company_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists career_on_auth_user_created on auth.users;
create trigger career_on_auth_user_created
  after insert on auth.users
  for each row execute function public.career_handle_new_user();

-- Cegah user biasa menjadikan dirinya admin
create or replace function public.career_protect_admin_flag()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() kosong = dijalankan dari SQL Editor (pemilik database), diizinkan
  if new.is_admin is distinct from old.is_admin and auth.uid() is not null and not public.career_is_admin() then
    new.is_admin := old.is_admin;
  end if;
  return new;
end;
$$;

drop trigger if exists career_profiles_protect_admin on public.career_profiles;
create trigger career_profiles_protect_admin
  before update on public.career_profiles
  for each row execute function public.career_protect_admin_flag();

-- ---------- 2. Lowongan ----------
create table if not exists public.career_jobs (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null check (char_length(title) between 3 and 120),
  company_name text not null check (char_length(company_name) between 2 and 120),
  role_category text not null default 'penerjemah',
  industry text not null default 'manufaktur',
  job_type text not null default 'full_time',
  work_mode text not null default 'onsite',
  country text not null default 'Indonesia',
  city text not null default '',
  jlpt_min text not null default 'N3',
  experience_years int not null default 0 check (experience_years between 0 and 30),
  salary_min bigint check (salary_min is null or salary_min >= 0),
  salary_max bigint check (salary_max is null or salary_max >= 0),
  salary_currency text not null default 'IDR' check (salary_currency in ('IDR','JPY','USD')),
  salary_period text not null default 'bulan' check (salary_period in ('jam','hari','bulan','tahun','proyek')),
  show_salary boolean not null default true,
  description text not null check (char_length(description) >= 30),
  requirements text not null default '',
  benefits text not null default '',
  apply_method text not null default 'platform' check (apply_method in ('platform','email','url')),
  apply_contact text,
  deadline date,
  status text not null default 'aktif' check (status in ('aktif','ditutup','disembunyikan')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists career_jobs_created_idx on public.career_jobs (created_at desc);
create index if not exists career_jobs_status_idx on public.career_jobs (status);
create index if not exists career_jobs_owner_idx on public.career_jobs (posted_by);

create or replace function public.career_touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end;
$$;

drop trigger if exists career_jobs_touch on public.career_jobs;
create trigger career_jobs_touch before update on public.career_jobs
  for each row execute function public.career_touch_updated_at();

-- Hanya admin yang boleh menyembunyikan / memunculkan kembali lowongan
create or replace function public.career_guard_hidden_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.career_is_admin() then return new; end if;
  if tg_op = 'INSERT' and new.status = 'disembunyikan' then new.status := 'aktif'; end if;
  if tg_op = 'UPDATE' and (old.status = 'disembunyikan' or new.status = 'disembunyikan') then
    new.status := old.status;
  end if;
  new.posted_by := coalesce(case when tg_op = 'UPDATE' then old.posted_by end, new.posted_by);
  return new;
end;
$$;
drop trigger if exists career_jobs_guard_hidden on public.career_jobs;
create trigger career_jobs_guard_hidden before insert or update on public.career_jobs
  for each row execute function public.career_guard_hidden_status();

-- ---------- 3. Lamaran ----------
create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.career_jobs(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  full_name text not null,
  email text not null,
  phone text,
  jlpt_level text,
  cv_url text,
  cover_letter text not null default '',
  status text not null default 'dikirim'
    check (status in ('dikirim','dilihat','diproses','wawancara','ditolak','diterima')),
  created_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);

-- ---------- 4. Lowongan tersimpan ----------
create table if not exists public.career_saved_jobs (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  job_id uuid not null references public.career_jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

-- ---------- 5. Row Level Security ----------
alter table public.career_profiles     enable row level security;
alter table public.career_jobs         enable row level security;
alter table public.career_applications enable row level security;
alter table public.career_saved_jobs   enable row level security;

-- Profil: user yang login boleh melihat profil (nama perusahaan/headline), hanya pemilik yang mengubah
drop policy if exists "profil dibaca user login" on public.career_profiles;
create policy "profil dibaca user login" on public.career_profiles
  for select to authenticated using (true);
drop policy if exists "profil diubah pemilik" on public.career_profiles;
create policy "profil diubah pemilik" on public.career_profiles
  for update to authenticated using (id = auth.uid() or public.career_is_admin());
drop policy if exists "profil dibuat pemilik" on public.career_profiles;
create policy "profil dibuat pemilik" on public.career_profiles
  for insert to authenticated with check (id = auth.uid());

-- Lowongan: WAJIB LOGIN untuk melihat. Pengunjung anonim tidak mendapat data apa pun.
drop policy if exists "lowongan dibaca user login" on public.career_jobs;
create policy "lowongan dibaca user login" on public.career_jobs
  for select to authenticated
  using (status <> 'disembunyikan' or posted_by = auth.uid() or public.career_is_admin());
drop policy if exists "lowongan dibuat user login" on public.career_jobs;
create policy "lowongan dibuat user login" on public.career_jobs
  for insert to authenticated with check (posted_by = auth.uid());
drop policy if exists "lowongan diubah pemilik/admin" on public.career_jobs;
create policy "lowongan diubah pemilik/admin" on public.career_jobs
  for update to authenticated using (posted_by = auth.uid() or public.career_is_admin());
drop policy if exists "lowongan dihapus pemilik/admin" on public.career_jobs;
create policy "lowongan dihapus pemilik/admin" on public.career_jobs
  for delete to authenticated using (posted_by = auth.uid() or public.career_is_admin());

-- Lamaran: pelamar melihat lamarannya sendiri, pemasang lowongan melihat pelamarnya
drop policy if exists "lamaran dibaca" on public.career_applications;
create policy "lamaran dibaca" on public.career_applications
  for select to authenticated using (
    applicant_id = auth.uid()
    or exists (select 1 from public.career_jobs j where j.id = job_id and j.posted_by = auth.uid())
    or public.career_is_admin()
  );
drop policy if exists "lamaran dikirim" on public.career_applications;
create policy "lamaran dikirim" on public.career_applications
  for insert to authenticated with check (
    applicant_id = auth.uid()
    and exists (select 1 from public.career_jobs j
                where j.id = job_id and j.status = 'aktif' and j.apply_method = 'platform'
                  and j.posted_by <> auth.uid())
  );
drop policy if exists "status lamaran diubah pemasang" on public.career_applications;
create policy "status lamaran diubah pemasang" on public.career_applications
  for update to authenticated using (
    exists (select 1 from public.career_jobs j where j.id = job_id and j.posted_by = auth.uid())
    or public.career_is_admin()
  );
drop policy if exists "lamaran ditarik pelamar" on public.career_applications;
create policy "lamaran ditarik pelamar" on public.career_applications
  for delete to authenticated using (applicant_id = auth.uid());

-- Tersimpan: milik sendiri saja
drop policy if exists "simpan milik sendiri" on public.career_saved_jobs;
create policy "simpan milik sendiri" on public.career_saved_jobs
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Pemasang lowongan tidak boleh mengubah isi lamaran selain status
create or replace function public.career_lock_application_fields()
returns trigger language plpgsql as $$
begin
  new.job_id := old.job_id; new.applicant_id := old.applicant_id;
  new.full_name := old.full_name; new.email := old.email; new.phone := old.phone;
  new.jlpt_level := old.jlpt_level; new.cv_url := old.cv_url;
  new.cover_letter := old.cover_letter; new.created_at := old.created_at;
  return new;
end;
$$;
drop trigger if exists career_applications_lock on public.career_applications;
create trigger career_applications_lock before update on public.career_applications
  for each row execute function public.career_lock_application_fields();

-- ---------- 6. Profil untuk user yang SUDAH terdaftar sebelum skrip ini ----------
insert into public.career_profiles (id, full_name)
select u.id, coalesce(u.raw_user_meta_data->>'full_name', '')
from auth.users u
on conflict (id) do nothing;

-- ---------- 7. Menjadikan akun Anda admin (jalankan terpisah, ganti email) ----------
-- update public.career_profiles set is_admin = true
-- where id = (select id from auth.users where email = 'email-anda@contoh.com');
