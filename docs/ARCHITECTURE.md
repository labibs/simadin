# SIMADIN — Arsitektur Usulan

## 1. Kondisi repository

Repository saat audit sudah berisi scaffold Laravel 13 API di `backend/` dan Next.js 16 App Router di `frontend/`, beserta dokumentasi desain pada `docs/`. Ada migration awal untuk data akademik, model Eloquent, satu controller CRUD generik, halaman dashboard dan workspace CRUD, serta manifest/service worker PWA. Dependency dan setup lokal sudah dikunci di manifest masing-masing. Working tree berisi file proyek yang belum terlacak Git, jadi statusnya bukan baseline bersih.

### Kondisi implementasi saat discovery

- Backend menyediakan health check dan endpoint CRUD generik untuk master akademik, nilai, catatan wali kelas, rapor, dan soal. Validasi dasar, pagination, sebagian pemeriksaan konsistensi relasi, version check, dan audit perubahan sudah ada.
- Belum ada alur login/logout, akun/role yang dipakai oleh API, atau policy backend. Endpoint CRUD saat ini dapat diakses tanpa autentikasi dan belum membatasi data berdasarkan penugasan guru/wali kelas. Ini adalah penghalang sebelum penggunaan data nyata.
- UI memiliki navigasi per modul dan workspace CRUD yang memanggil API. Implementasi belum menyediakan alur login berbasis role, form yang nyaman untuk input roster/nilai melalui HP, maupun workflow rapor lengkap.
- Migration belum mencakup keseluruhan rancangan konseptual (misalnya organisasi, konfigurasi penilaian berversi, penawaran mapel, dan snapshot versi rapor). Seeder belum menyediakan fixture akademik dummy.
- Test bawaan Laravel masih berupa contoh scaffold; acceptance flow PRD belum diverifikasi.
- Karena aturan akademik dan template rapor masih terbuka, kalkulasi final dan PDF final tetap menunggu keputusan yayasan.

Rencana pada `IMPLEMENTATION-PLAN.md` perlu dimulai dari pengamanan fondasi dan melanjutkan scaffold yang ada, bukan membuat ulang proyek. Jangan memasukkan data santri atau guru nyata sebelum autentikasi dan otorisasi server diterapkan.

## 2. Sasaran arsitektur

- Mendukung pekerjaan admin, guru mapel, dan wali kelas dari browser mobile.
- Menegakkan hak akses di server pada setiap resource dan tindakan.
- Menyimpan histori penempatan dan hasil rapor agar perubahan master tidak mengubah dokumen historis.
- Menjadikan aturan nilai konfigurasi berversi dan menyimpan input sumber serta hasil hitung.
- Memisahkan frontend dari API dengan kontrak yang terdokumentasi.
- Menyediakan audit dan alur status yang dapat ditelusuri.

## 3. Stack usulan

Keputusan pengguna untuk prototipe: Laravel API, Next.js App Router + TypeScript + Tailwind CSS, MySQL, dan PWA installable, dengan folder `backend/` dan `frontend/` terpisah. Pada saat inisialisasi, dokumentasi resmi menunjukkan Laravel 13 memerlukan PHP 8.3+ dan Next.js 16 memerlukan Node 20.9+; lingkungan tersedia PHP 8.3 dan Node 22. Laravel 13 dan Next.js 16 menjadi target awal. Rincian versi patch dikunci oleh dependency manager saat scaffold dibuat. Untuk PWA, mulai dengan manifest dan service worker untuk app shell; tidak meng-cache data akademik atau mengklaim penyimpanan offline. Renderer PDF Unicode/Arab dipilih setelah prototipe dokumen. Tidak memilih layanan berbayar atau eksternal.

### Komponen

```mermaid
flowchart LR
  U[Browser HP / tablet / desktop] --> FE[Next.js PWA]
  FE -->|HTTPS JSON API| API[Laravel API]
  API --> AUTH[Auth + policy/permission]
  API --> APP[Use cases: master, nilai, workflow, rapor]
  APP --> DB[(MySQL)]
  APP --> FILE[Private file storage: PDF final]
  APP --> AUDIT[Audit events]
```

Saran deployment awal adalah frontend statis dan Laravel API di origin yang sama atau subdomain yang dikonfigurasi eksplisit. Gunakan autentikasi berbasis sesi/cookie aman bila frontend dan API dapat berbagi site; jika topologi berbeda, evaluasi mekanisme token resmi Laravel. Pilihan final bergantung hosting dan kebutuhan deployment. Untuk browser first-party, hindari menyimpan access token jangka panjang di local storage.

## 4. Batas modul/domain

1. **Identity & Access**: akun, profil guru, role/permission, sesi, reset akses.
2. **Academic Setup**: organisasi, tahun ajaran, semester, jenjang, tingkat, rombel, mata pelajaran, konfigurasi nilai.
3. **Roster & Assignments**: santri, penempatan historis, penugasan mapel, wali kelas.
4. **Gradebook**: nilai sumber per santri dan assignment, optimistic version, validasi konfigurasi.
5. **Homeroom Record**: sikap/kepribadian, kehadiran, pengembangan diri.
6. **Report Workflow**: kelengkapan, pengajuan/revisi/persetujuan, penerbitan, pembukaan kembali.
7. **Reporting**: snapshot rapor dan PDF privat.
8. **Audit**: catatan aktor, waktu, objek, perubahan, alasan, korelasi aksi.

Bank soal merupakan bounded context tahap berikutnya dan tidak masuk struktur implementasi MVP.

## 5. Struktur proyek yang diusulkan

Repository kosong, jadi usulan awal adalah monorepo dengan frontend dan backend yang terpisah. Pemilihan nama folder final dapat menyesuaikan tooling saat fondasi dibuat.

```text
simadin/
├── backend/                       # Laravel API
│   ├── app/Http/Controllers/Api/V1/
│   ├── app/Http/Requests/         # Validasi request
│   ├── app/Policies/              # Otorisasi resource/scope
│   ├── app/Actions/               # Use case aplikasi
│   ├── app/Domain/                # Aturan akademik terkonfigurasi
│   ├── app/Models/
│   ├── database/migrations/
│   ├── database/factories/
│   ├── database/seeders/          # Dummy saja
│   └── tests/
├── frontend/                      # Next.js App Router + Tailwind + PWA
│   ├── app/                       # Route, layout, manifest, sw
│   ├── features/                  # auth, master-data, gradebook, reports
│   ├── components/                # Komponen UI bersama
│   ├── lib/                       # API client, validasi, utilitas
│   └── public/                    # Ikon dan aset PWA
├── docs/                          # Desain, API, keputusan, runbook
├── .env.example
└── README.md
```

Struktur folder ini bukan kewajiban membuat seluruh modul sekaligus. API mengelompokkan route/controller per domain dan versi; aturan hitung tidak ditaruh di controller. Frontend membagi fitur menurut tugas pengguna dan memakai API client terpusat. Masing-masing folder memiliki dependency dan petunjuk jalan sendiri; dokumentasi lintas proyek berada di root `docs/`.

## 6. Pola backend

- Controller tipis untuk HTTP, validasi request, dan response envelope.
- Policy/authorization dijalankan pada backend untuk role **dan** cakupan penugasan/periode/kelas.
- Application services mengorkestrasi use case dan transaksi DB.
- Domain services menghitung nilai memakai konfigurasi versi yang eksplisit. Jangan membuat satu rumus universal.
- Repository/query layer dapat digunakan pada query dashboard/rapor yang kompleks; hindari abstraksi generik tanpa kebutuhan.
- DB transaction untuk pengajuan, perubahan status, penerbitan, dan pembukaan kembali.
- Optimistic locking memakai `version` atau `updated_at` yang diperiksa saat write; konflik mengembalikan `409 Conflict` dengan instruksi memuat ulang.
- Audit dibuat di transaksi yang sama dengan perubahan penting. Guru tidak memiliki endpoint ubah/hapus audit.
- PDF hanya dibuat setelah approval dan akses unduh selalu melewati policy backend. Simpan versi dan metadata publikasi; detail snapshot/file perlu persetujuan format rapor.

## 7. Otorisasi yang perlu diterapkan

| Peran | Cakupan usulan |
|---|---|
| Super Admin | Operasi teknis/organisasi sesuai batas yang disetujui; bukan workflow akademik harian. |
| Admin Yayasan | Master akademik, penugasan, konfigurasi, periode, monitoring, pemeriksaan/penerbitan, buka-kunci dengan alasan. |
| Guru Mapel | Assignment aktif miliknya dalam periode yang dapat diisi; hanya nilai terkait assignment. |
| Wali Kelas | Enrollment kelas tanggung jawabnya; komponen wali kelas; monitor kelengkapan dan ajukan rapor kelas. Tidak dapat mengubah nilai mapel tanpa assignment/hak eksplisit. |
| Wali Santri | Di luar MVP. |

Rincian transisi status dan siapa yang memeriksa nilai perlu jawaban atas B-24 sampai B-29. Role saja tidak cukup; cek ownership assignment, periode, kelas, status lock, dan organization boundary.

## 8. Siklus data dan historis

- Nilai terhubung ke assignment akademik tertentu, enrollment/periode, santri, mapel, kelas, serta versi konfigurasi penilaian.
- Penempatan santri adalah rekaman per tahun ajaran (dan rentang efektif jika disepakati), bukan atribut kelas tunggal pada profil santri.
- Perubahan assignment tidak menghapus nilai. Jangan hard-delete data yang menjadi referensi rapor terbit.
- Saat pengajuan/approval/penerbitan, tentukan apakah nilai dikunci per assignment atau per rapor kelas. Ini menunggu keputusan workflow.
- Rapor terbit harus mengacu pada snapshot data yang dipakai untuk menghasilkan versi tersebut. Identitas, label mapel, nilai, predikat, serta konfigurasi yang dipakai perlu dapat direkonstruksi.

## 9. Keamanan dan operasional

- Hash password melalui mekanisme framework; rate limit login dan reset akses.
- HTTPS, validasi backend, proteksi CSRF sesuai mode autentikasi, CORS allowlist bila lintas origin.
- Cookie `HttpOnly`, `Secure`, dan `SameSite` yang sesuai topologi.
- Validasi otorisasi untuk endpoint daftar, detail, mutasi, dan unduhan file.
- PII dan data akademik tidak masuk log aplikasi umum; audit hanya menyimpan data perubahan yang diperlukan dan kebijakannya perlu ditinjau.
- Backup terjadwal, uji pemulihan, retention, serta storage PDF privat harus diputuskan pada discovery operasional.
- `.env` tidak masuk Git; sediakan `.env.example` tanpa secret. Seeder hanya berisi data dummy.
- Monitoring error dan kapasitas ditetapkan pada tahap deployment; jangan menyatakan SLA sebelum target dan infrastruktur disepakati.

## 10. Keputusan desain yang belum final

- Tenant boundary (B-12/B-31), autentikasi/topologi deployment, granularitas workflow, format snapshot, dan penyimpanan PDF.
- Konfigurasi nilai dan data rapor menunggu pertanyaan di `OPEN-QUESTIONS.md`.
- Belum ada wireframe karena komponen/format rapor dan peran persetujuan perlu validasi; langkah berikutnya adalah wireframe mobile untuk daftar tugas, gradebook, data wali kelas, dan dashboard setelah jawaban minimum tersedia.
