# SIMADIN

Prototipe Sistem Informasi Akademik Madrasah Diniyah.

## Struktur

- `backend/`: Laravel 13 API (PHP 8.3+)
- `frontend/`: Next.js 16 App Router, TypeScript, Tailwind CSS, PWA
- `docs/`: keputusan terbuka, arsitektur, ERD, API, dan backlog

Frontend dan backend berjalan sebagai proses terpisah. Aturan akademik belum dimasukkan sampai dikonfirmasi yayasan.

## Menjalankan lokal

### Backend

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
```

`DB_CONNECTION=mysql` pada `.env.example` membutuhkan server MySQL yang sedang berjalan. Atur host, port, nama database, username, dan password di `.env`. Buat database yang namanya sama dengan `DB_DATABASE` terlebih dahulu. Contoh untuk instalasi lokal:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=db_simadin
DB_USERNAME=root
DB_PASSWORD=
```

Sesuaikan port dan kredensial dengan instalasi MySQL Anda. Setelah mengubah `.env`, hapus konfigurasi Laravel yang mungkin tercache, lalu jalankan:

```bash
php artisan config:clear
php artisan migrate
php artisan app:create-admin-user
php artisan serve
```

Login memakai email dan kata sandi akun yang dibuat lewat perintah admin di atas. Untuk alamat frontend selain `localhost:3000`, masukkan host frontend ke `CORS_ALLOWED_ORIGINS` dan `SANCTUM_STATEFUL_DOMAINS` pada `.env` backend.

#### Deployment Vercel

Pada project Vercel, tambahkan environment variable `SIMADIN_API_ORIGIN` berisi origin publik backend Laravel, tanpa path `/api/v1` (contoh: `https://api.example.com`). Frontend menggunakan rewrite same-origin untuk endpoint `/backend-api/*` dan `/backend-sanctum/*`, sehingga browser tidak mengirim request ke `localhost` dan cookie Sanctum tetap melalui domain frontend. Hapus `NEXT_PUBLIC_API_BASE_URL` yang masih menunjuk ke localhost, lalu deploy ulang agar rewrite membaca environment variable tersebut.

Di environment backend production, set `APP_URL` ke origin backend dan masukkan origin frontend ke `CORS_ALLOWED_ORIGINS` serta host frontend tanpa skema ke `SANCTUM_STATEFUL_DOMAINS`. Untuk deployment ini, nilainya minimal mencakup `https://simadin-seven.vercel.app` dan `simadin-seven.vercel.app`. Setelah mengubah environment backend Laravel, jalankan `php artisan config:clear` atau deploy ulang aplikasi backend.

Jika memakai MAMP, buka aplikasi MAMP dan klik **Start Servers**. Lihat port MySQL pada pengaturan Ports MAMP, lalu samakan `DB_PORT` di `.env`. Pada mesin pengembangan yang dicek untuk prototipe, belum ada server MySQL yang menerima koneksi di port `3306` maupun `8889`.

API dasar: `http://localhost:8000/api/v1/health`.

Untuk menjalankan migrasi lokal tanpa menyalakan MySQL, Laravel juga dapat memakai SQLite. File `database/database.sqlite` sudah dibuat oleh scaffold:

```dotenv
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

Setelah mengubah `.env`, jalankan `php artisan config:clear` lalu `php artisan migrate`.

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Manifest PWA tersedia melalui `/manifest.webmanifest`; service worker didaftarkan pada build produksi. Data akademik tidak dicache offline.

## Catatan

- Jangan commit `.env`, `.env.local`, token, atau data santri/guru asli.
- Scaffold memakai SQLite lokal bawaan Laravel sampai `.env` diarahkan ke MySQL. `.env.example` mengarahkan setup baru ke MySQL.
- Lihat `docs/OPEN-QUESTIONS.md` untuk aturan yang menunggu persetujuan.
