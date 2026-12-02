# Tahap 4 — Modul Karier (wajib login, lowongan dari pengguna)

## Fitur
- /career — pencarian lowongan ala Indeed/JobStreet: kata kunci + lokasi, filter (posisi, level JLPT saya,
  jenis kerja, sistem kerja, industri, negara, gaji, tanggal posting), urutan terbaru/gaji, daftar + panel detail.
- /career/lowongan/[id] — detail, Lamar cepat, simpan (♥), bagikan (WhatsApp, LinkedIn, FB, X, Telegram, salin link).
- /career/pasang — semua anggota (bukan hanya admin) bisa memasang lowongan.
- /career/dashboard — Lowongan saya, Pelamar (ubah status), Lamaran saya, Tersimpan, Profil, Moderasi (admin).
- /career/masuk — masuk, daftar (pencari kerja / perusahaan-HR), lupa kata sandi.
- Keamanan: data dikunci Row Level Security. Tanpa login, database tidak mengembalikan lowongan apa pun.

## Setup (sekali saja)
1. supabase.com → New project → tunggu siap.
2. SQL Editor → New query → tempel isi supabase/career.sql → Run.
3. Project Settings → API: salin Project URL dan anon public key.
4. Vercel → Project → Settings → Environment Variables:
   NEXT_PUBLIC_SUPABASE_URL = Project URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY = anon public key
5. Supabase → Authentication → URL Configuration:
   Site URL = https://<domain-anda>.vercel.app
   Redirect URLs = https://<domain-anda>.vercel.app/**
6. package.json → "dependencies" harus berisi:  "@supabase/supabase-js": "^2.45.0"
7. Redeploy di Vercel.
8. Jadikan akun Anda admin (SQL Editor):
   update public.career_profiles set is_admin = true
   where id = (select id from auth.users where email = 'email-anda@contoh.com');
