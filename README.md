# EWF Frontend (Next.js)

Situs Equityworld Futures:
- **Situs publik**: beranda, analisa pasar, berita, magang & karier, tentang kami
- **Area pelamar** (`/user/dashboard`): profil, dokumen, lowongan, lamaran, jadwal interview
- **Area admin** (`/dashboard`): lowongan, pelamar, jadwal interview, laporan, dashboard eksekutif, status ETL, audit log, what-if

Frontend ini membutuhkan **backend Laravel** yang sudah berjalan.

---

## 1. Yang harus diinstal dulu

| Alat | Fungsi | Cek versi |
|---|---|---|
| Node.js 20 atau lebih baru (disarankan LTS) | menjalankan Next.js | `node -v` |
| npm (ikut terpasang bersama Node.js) | mengunduh library | `npm -v` |
| Git | mengambil kode | `git --version` |

Unduh Node.js di https://nodejs.org (pilih versi LTS).

---

## 2. Langkah menjalankan di komputer sendiri

### Langkah 1: Pastikan backend sudah jalan
Jalankan backend Laravel dulu (lihat README backend). Alamat bawaannya `http://127.0.0.1:8000`.

### Langkah 2: Masuk ke folder project
```bash
cd nama-folder-frontend
```

### Langkah 3: Unduh library
```bash
npm install
```

### Langkah 4: Buat file `.env.local`
Buat file bernama `.env.local` di folder paling luar (sejajar dengan `next.config.ts`) dan isi:

```env
# Alamat API Laravel, sudah termasuk /api/v1 (dipakai browser)
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1

# Alamat API Laravel untuk server Next.js (boleh sama dengan di atas)
API_URL=http://127.0.0.1:8000/api/v1

# Rahasia bersama, HARUS sama persis dengan PROXY_SHARED_SECRET di backend
PROXY_SHARED_SECRET=isi-teks-acak-yang-sama-dengan-backend
```

> `NEXT_PUBLIC_API_URL` **wajib** diisi. Tanpa itu aplikasi akan error saat dimulai: "NEXT_PUBLIC_API_URL belum di-set".
> Setelah mengubah `.env.local`, hentikan server (Ctrl + C) lalu jalankan lagi.

### Langkah 5: Jalankan mode pengembangan
```bash
npm run dev
```
Buka `http://localhost:3000` di browser.

### Langkah 6: Coba login
- Pelamar: klik **Daftar**, isi email dan sandi, lalu masukkan kode OTP 6 digit yang dikirim ke email. Jika backend memakai `MAIL_MAILER=log`, kode ada di `storage/logs/laravel.log` milik backend.
- Admin: masuk dengan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang kamu isi di backend. Kamu akan diarahkan ke `/dashboard`.

---

## 3. Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server pengembangan (dengan auto-reload) |
| `npm run build` | membuat versi produksi |
| `npm run start` | menjalankan hasil build |
| `npm run lint` | memeriksa kerapian kode |
| `node scripts/optimize-images.mjs` | mengubah gambar PNG di `public/images` menjadi WebP (butuh paket `sharp`) |

> Nama script di atas mengikuti standar Next.js. Cocokkan dengan bagian `scripts` di `package.json` kamu.

---

## 4. Build untuk produksi

```bash
npm run build
npm run start
```
Jika build gagal, baca pesan error di terminal. Biasanya karena `.env.local` belum lengkap atau ada kesalahan penulisan kode.

Checklist sebelum online:
- [ ] `NEXT_PUBLIC_API_URL` dan `API_URL` mengarah ke alamat backend **https** yang asli
- [ ] `PROXY_SHARED_SECRET` sama persis dengan backend
- [ ] `FRONTEND_URL` di backend diisi alamat frontend ini (supaya CORS lolos)
- [ ] Backend `APP_DEBUG=false`
- [ ] Variabel environment di hosting (misalnya Vercel) sudah diisi, bukan hanya di `.env.local`

---

## 5. Cara kerja login (penting dipahami)

```
Browser ──► Next.js (/api/session/login) ──► Laravel (/auth/login)
              │                                   │
              │  ◄──────── token ─────────────────┘
              ▼
   Token disimpan di cookie httpOnly "ewf_session"
   (JavaScript di browser tidak bisa membacanya)
```

- Login, daftar, dan verifikasi OTP lewat `/api/session/*`.
- Panggilan data pelamar dan admin lewat `/api/backend/*`, yaitu perantara Next.js yang menambahkan token dari cookie. Hanya jalur yang diizinkan yang diteruskan.
- Data pasar publik (harga, berita, pivot) dipanggil browser langsung ke Laravel.
- Cookie `ewf_role` hanya dipakai untuk mengarahkan halaman (`proxy.ts`). Keamanan sebenarnya tetap di Laravel (middleware `auth:sanctum` dan `admin`).
- Masa sesi: pelamar 7 hari, admin 8 jam.

---

## 6. Struktur folder

```
app/                 Halaman dan route (App Router)
  (landing)/         Situs publik
  (auth)/            Masuk, daftar, verifikasi
  (admin)/dashboard/ Area admin
  (user)/user/dashboard/ Area pelamar
  api/session/       Login, logout, daftar, verifikasi, kirim ulang OTP
  api/backend/       Perantara ke Laravel
features/            Isi tiap halaman, dikelompokkan per fitur
components/ui/       Komponen UI yang dipakai ulang
lib/                 Fungsi bantu (API, sesi server, format, rute)
public/              Gambar dan file statis
scripts/             Skrip bantu (optimasi gambar)
proxy.ts             Penyaring akses cepat (redirect login / peran)
next.config.ts       Konfigurasi, termasuk CSP dan header keamanan
```

Menambah menu admin atau pelamar: ubah `features/admin/layout/nav.ts` atau `features/user/layout/nav.ts`.
Mengubah awalan URL area: ubah `lib/routes.ts`.

---

## 7. Masalah umum

| Gejala | Penyebab / solusi |
|---|---|
| Error "NEXT_PUBLIC_API_URL belum di-set" | buat `.env.local` lalu restart `npm run dev` |
| "Tidak dapat terhubung ke server" | backend belum jalan, atau alamat di `.env.local` salah |
| Error CORS di console browser | isi `FRONTEND_URL` di backend dengan alamat frontend |
| Setelah login langsung terlempar ke `/masuk` | cookie tidak terbaca. Periksa HTTPS di produksi dan `PROXY_SHARED_SECRET` |
| Grafik TradingView tidak muncul | CSP memblokir. Periksa pengaturan `csp` di `next.config.ts` |
| Gambar berita tidak muncul | domain gambar belum ada di `images.remotePatterns` pada `next.config.ts` |
| Port 3000 sudah dipakai | `npm run dev -- -p 3001`, lalu ubah `FRONTEND_URL` di backend |
| Kode OTP tidak diterima | lihat bagian email di README backend |

---

## 8. Urutan menyalakan semuanya (ringkas)

1. Siapkan database dan jalankan backend: `composer install` → `.env` → `php artisan key:generate` → `php artisan migrate` → `php artisan db:seed` → `php artisan serve`
2. Isi data: `php artisan market:sync` dan `php artisan etl:recruitment`
3. Jalankan frontend: `npm install` → `.env.local` → `npm run dev`
4. Buka `http://localhost:3000`