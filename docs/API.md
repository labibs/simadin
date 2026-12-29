# SIMADIN — Kontrak API Usulan

Draft kontrak REST JSON untuk direview. Nama field dan granularitas workflow belum final. Semua endpoint selain login publik membutuhkan autentikasi; backend harus menerapkan policy pada setiap objek dan aksi. Prefix usulan `/api/v1`.

## 1. Konvensi

- JSON UTF-8; tanggal/waktu ISO 8601 dengan zona waktu tersimpan/dikirim secara eksplisit.
- Resource memakai ID opaque di URL; validasi payload di server.
- List mendukung pagination dan filter yang dibatasi; urutan stabil.
- Response error standar: `{ "message": "...", "errors": { ... }, "code": "..." }`.
- `401` tidak login, `403` tidak berwenang, `404` objek tidak ditemukan/tidak dalam scope, `409` konflik status/version, `422` validasi.
- Mutasi nilai membawa `expected_version`; response menyertakan version baru. Hindari overwrite diam-diam.
- Aksi workflow eksplisit (`submit`, `request-revision`, `approve`, `publish`, `reopen`) daripada update status bebas.
- PDF tidak boleh disajikan dari storage publik. Download memakai endpoint dengan otorisasi atau URL singkat yang dikeluarkan setelah pemeriksaan policy.

## 2. Auth dan akun

| Method | Path | Tujuan |
|---|---|---|
| GET | `/health` | Endpoint publik untuk kesiapan proses API; prototipe dasar sudah tersedia. |

| Method | Path | Tujuan |
|---|---|---|
| POST | `/auth/login` | Login dengan identifier yang akan diputuskan. |
| POST | `/auth/logout` | Hapus sesi/token saat ini. |
| GET | `/auth/me` | Profil, role, dan context akses. |
| POST | `/admin/users` | Buat akun/profil dan role sesuai policy. |
| GET/PATCH | `/admin/users/{user}` | Lihat/ubah status dan role akun. |
| POST | `/admin/users/{user}/reset-access` | Memulai reset akses; mekanisme detail menunggu keputusan. |

## 3. Data master dan struktur akademik

Endpoint admin berpasangan list/create/detail/update; soft archive jika sesuai kebijakan:

- `/admin/organizations` (konfigurasi organisasi)
- `/admin/academic-years`, `/admin/academic-years/{id}/activate`, `/close`
- `/admin/semesters`
- `/admin/levels`, `/admin/grades`, `/admin/classrooms`
- `/admin/students`, `/admin/teachers`, `/admin/subjects`
- `/admin/subject-offerings`
- `/admin/classrooms/{id}/enrollments` dan `/admin/enrollments/{id}`
- `/admin/teacher-assignments`, `/admin/homeroom-assignments`
- `/admin/grading-schemes`, `/admin/subject-grading-settings`

Filter umum: academic year, semester, level, grade, classroom, subject, status. Validasi duplikasi enrollment/assignment harus berdasar keputusan bisnis dan constraint DB.

## 4. Pengalaman guru mapel

| Method | Path | Tujuan |
|---|---|---|
| GET | `/teacher/assignments?semester_id=...` | Assignment milik pengguna saat ini. |
| GET | `/teacher/assignments/{assignment}/roster` | Daftar santri yang relevan dengan enrollment periode. |
| GET | `/teacher/assignments/{assignment}/grades` | Nilai/draft dan status submission. |
| PUT | `/teacher/assignments/{assignment}/grades/{student}` | Simpan nilai sumber dengan `expected_version`; nilai kosong eksplisit `null`. |
| POST | `/teacher/assignments/{assignment}/submit` | Ajukan sesuai kelengkapan/unit submission yang disepakati. |
| POST | `/teacher/assignments/{assignment}/withdraw` | Hanya bila workflow mengizinkan; keputusan B-25. |

## 5. Wali kelas

| Method | Path | Tujuan |
|---|---|---|
| GET | `/homeroom/classrooms` | Kelas aktif milik wali kelas. |
| GET | `/homeroom/classrooms/{classroom}/students` | Roster dan indikator kelengkapan. |
| PUT | `/homeroom/enrollments/{enrollment}/personality` | Simpan komponen sikap/kepribadian yang dikonfigurasi. |
| PUT | `/homeroom/enrollments/{enrollment}/attendance` | Simpan kategori/jumlah kehadiran. |
| PUT | `/homeroom/enrollments/{enrollment}/development-notes` | Simpan catatan pengembangan diri. |
| GET | `/homeroom/classrooms/{classroom}/report-readiness` | Kekurangan komponen, nilai belum diajukan, dan konflik. |
| POST | `/homeroom/classrooms/{classroom}/report-submission` | Ajukan rapor kelas jika workflow final menetapkannya. |

## 6. Monitoring dan workflow admin

| Method | Path | Tujuan |
|---|---|---|
| GET | `/admin/dashboard?academic_year_id=...&semester_id=...` | Ringkasan jumlah dan progres. |
| GET | `/admin/progress` | Progres per teacher/subject/class dengan filter dan pagination. |
| GET | `/admin/report-cards` | Daftar status rapor dan item perlu tindakan. |
| GET | `/admin/report-cards/{id}` | Detail, snapshot kelengkapan, dan sejarah. |
| POST | `/admin/report-cards/{id}/request-revision` | Minta revisi dengan catatan. |
| POST | `/admin/report-cards/{id}/approve` | Setujui setelah validasi kelengkapan. |
| POST | `/admin/report-cards/{id}/publish` | Terbitkan snapshot/PDF; hanya dari state yang diizinkan. |
| POST | `/admin/report-cards/{id}/reopen` | Buka kembali dengan reason wajib dan jejak audit. |
| GET | `/admin/report-cards/{id}/versions/{version}/pdf` | Unduh versi terotorisasi. |

## 7. Audit

- `GET /admin/audit-logs` dengan filter aktor, entity, action, dan rentang waktu.
- Tidak ada update/delete audit dari API aplikasi normal.
- Detail field sensitif yang disimpan dalam before/after harus disaring sesuai kebijakan privasi.

## 8. Contoh mutasi nilai

```json
{
  "expected_version": 3,
  "components": {
    "component_key_from_config": 82.5
  }
}
```

`component_key_from_config` hanya placeholder kontrak, bukan aturan atau nama komponen yang sudah ditetapkan. Server menghitung hasil sesuai konfigurasi aktif yang terikat pada assignment dan mengembalikan nilai/snapshot versi baru. Request yang menggunakan version usang menerima `409 Conflict`.

## 9. Hal yang perlu dikunci sebelum implementasi endpoint

- Auth identifier dan mode sesi/token.
- Apakah submission/progress bernilai per mapel, per kelas, atau per santri.
- Transisi status yang sah dan role pemeriksa.
- Kunci periode dan aturan enrollment pindah kelas.
- Skema konfigurasi komponen nilai dan predikat.
- Bentuk response snapshot/PDF dan format final rapor.
