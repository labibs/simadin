# SIMADIN — Backlog Implementasi MVP

Backlog ini mengurutkan deliverable MVP sesuai PRD. Tahap 0 selesai ketika artefak ini dan pertanyaan terbuka direview. Tidak ada fitur aplikasi yang mulai diimplementasikan pada tahap ini.

## Gate sebelum coding fitur

### Perlu dikonfirmasi untuk fondasi

- Auth identifier dan siapa mengelola akun (B-30/B-33).
- Satu organisasi atau unit-unit sejak MVP dan batas isolasi data (B-12/B-31).
- Tahun ajaran/semester aktif dan kebijakan tutup-buka periode (B-23/B-27).
- Sumber data awal dan keputusan impor spreadsheet (B-34).

### Perlu dikonfirmasi sebelum kalkulasi dan PDF

- Aturan nilai, komponen, rentang, presisi, pembulatan, KKM, predikat, rata-rata, peringkat (B-03–B-09, B-18–B-19).
- Kategori dan kelengkapan komponen wali kelas (B-20–B-22).
- Enrollment/pindah kelas dan eligibility rapor (B-15–B-17).
- Granularitas approval, role pemeriksa, transisi, reopen (B-24–B-29).
- Template rapor dan ukuran, tanda tangan, snapshot, nomor/arsip PDF (B-10/B-11/B-36–B-40).

## Epic 0 — Discovery finalisasi

1. Validasi user flow admin, guru mapel, wali kelas pada sesi walkthrough.
2. Jawab pertanyaan terbuka prioritas dan dokumentasikan keputusan.
3. Setujui wireframe mobile: dashboard tugas, roster/input nilai, form wali kelas, pemeriksaan admin, rapor.
4. Setujui ERD, batas tenant, workflow state machine, serta kontrak API.
5. Terima contoh rapor dan sepakati kriteria cetak.

**Selesai bila:** dokumen desain disetujui, pertanyaan penghalang kalkulasi/PDF dijawab, dan backlog diprioritaskan. Tidak diperlukan coding fitur.

## Epic 1 — Fondasi aplikasi

1. Scaffold sudah menggunakan Laravel 13/PHP 8.3 dan Next.js 16/Node 22 sesuai keputusan pengguna serta kebutuhan versi saat inisialisasi. Pastikan versi runtime deployment kompatibel; pilih dependency PDF saat diperlukan setelah template disetujui.
2. Siapkan struktur proyek frontend/backend, konfigurasi local, `.env.example`, README, formatter/lint, dan CI dasar bila lingkungan tersedia.
3. Buat schema awal, migration, factory, seeder dummy, konfigurasi koneksi.
4. Implementasi login/logout, sesi aman, rate limit, akun aktif/nonaktif, reset akses sesuai keputusan.
5. Buat role/policy dan backend authorization untuk seluruh boundary; UI menyesuaikan role.
6. Buat shell mobile-first, navigasi per role, error/loading/empty states, dan PWA manifest dasar.
7. Tambahkan unit/API test untuk auth dan authorization.

**Acceptance:** pengguna dapat login dan melihat dashboard sesuai role; backend menolak akses lintas role/scope.

## Epic 2 — Master data dan penugasan

1. Tahun ajaran, semester, aktivasi/penutupan periode.
2. Jenjang, tingkat, rombel, mata pelajaran/kitab, subject offering.
3. CRUD guru dan santri, status aktif/nonaktif, validasi identitas.
4. Enrollment santri per tahun ajaran dan histori; aturan perpindahan sesuai keputusan.
5. Penugasan guru mapel dan wali kelas dengan validasi cakupan/duplikasi.
6. UI mobile-friendly admin untuk master data dan assignment.
7. Uji constraint, policy, dan historis assignment.

**Acceptance:** admin dapat menyiapkan struktur akademik dan roster; pengguna hanya melihat assignment berwenang.

## Epic 3 — Konfigurasi penilaian

1. Model konfigurasi versi: rentang, komponen, bobot/rumus terstruktur, pembulatan, predikat, KKM.
2. UI admin untuk membuat/mengaktifkan konfigurasi per scope yang disepakati.
3. Kalkulasi deterministik dengan input source dan hasil tersimpan.
4. Perubahan konfigurasi tidak mengubah hasil historis secara diam-diam.
5. Uji batas, kosong vs nol, pembulatan, dan konfigurasi berbeda.

**Acceptance:** hasil dan predikat dapat dijelaskan dari konfigurasi yang melekat pada data.

## Epic 4 — Gradebook guru

1. Daftar assignment dan roster pada HP.
2. Form input ringkas per santri/komponen dengan status simpan yang jelas.
3. Save draft, validasi server, version check/optimistic locking.
4. Pengajuan sesuai workflow yang disepakati.
5. Riwayat perubahan nilai dan alasan revisi bila tersedia.
6. Uji akses lintas assignment, konflik edit serentak, dan data kosong.

**Acceptance:** guru hanya mengubah nilai assignment miliknya; nilai invalid ditolak dan overwrite konflik diberi tahu.

## Epic 5 — Data wali kelas dan kesiapan rapor

1. Input sikap/kepribadian, kehadiran, catatan pengembangan diri.
2. Indikator kelengkapan roster, mapel, dan field wajib.
3. Tampilan review kelas dan daftar item belum lengkap.
4. Ajukan rapor kelas sesuai state machine.

**Acceptance:** wali kelas hanya mengedit kelas yang ditugaskan dan sistem menjelaskan kekurangan sebelum pengajuan.

## Epic 6 — Monitoring, persetujuan, penerbitan

1. Dashboard progres dengan filter tahun/semester/jenjang/kelas/mapel/guru.
2. Antrian tindakan admin dan detail submission/report.
3. Minta revisi, persetujuan, penerbitan, reopen dengan alasan.
4. Audit atomik setiap perubahan nilai/status, aktor, waktu, alasan, before/after.
5. Snapshot rapor per versi, storage privat, metadata penerbitan, pemeriksaan akses unduh.
6. Render PDF sesuai template disetujui, font/Unicode yang sesuai, uji di browser dan printer.
7. Uji state machine dan penerbitan yang belum lengkap harus ditolak.

**Acceptance:** rapor tidak dapat diterbitkan sebelum lengkap/disetujui; versi terbit terkunci; perubahan membutuhkan reopen tercatat.

## Epic 7 — Pilot dan operasi

1. Uji pilot satu kelas dan beberapa guru; ukur performa pada hosting/jaringan nyata.
2. Uji bersamaan, role/access, kalkulasi, PDF mobile/printer, backup/restore.
3. Dokumentasikan deployment, backup, pemulihan, dan prosedur dukungan.
4. Catat perbaikan pilot dan siapkan keputusan go-live.

## Di luar MVP

Bank soal/ujian, portal wali santri, notifikasi pengingat/eksternal, ujian online, pembayaran, integrasi sekolah umum, aplikasi native, serta rekap lintas tahun kecuali diprioritaskan ulang lewat perubahan ruang lingkup.

## Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Rumus/format rapor belum disetujui | Desain kalkulasi/PDF berubah, pengujian tidak bermakna | Gate persetujuan sebelum Epic 3 dan Epic 6. |
| Alur review ambigu | Salah hak akses atau state dead-end | Setujui state machine dan matriks role sebelum API workflow. |
| Data awal tidak bersih | Duplikasi identitas/enrollment, onboarding lambat | Tinjau file sumber dan buat rencana import/normalisasi sebelum pilot. |
| Perubahan data master mengubah histori | Rapor lama tidak konsisten | Enrollment historis, snapshot versi terbit, konfigurasi berversi. |
| Konflik edit nilai | Perubahan guru tertimpa | Optimistic locking dan respons konflik yang jelas. |
| Penggunaan HP/jaringan terbatas | Draft hilang atau sulit digunakan | Mobile-first, status simpan dari server, uji jaringan pilot; tidak menjanjikan offline penuh. |
| Akses data rapor salah | Kebocoran data pribadi | Policy backend per endpoint/objek, private storage, pengujian negative authorization. |
| Dukungan Arab/Unicode pada PDF | Teks rusak atau layout tidak terbaca | Pilih renderer/font setelah prototipe dokumen; uji teks Arab dan cetak pada tahap PDF. |

## Urutan keputusan prioritas

1. Auth, user/teacher identity, batas organisasi.
2. Kalender akademik, enrollment dan perpindahan kelas.
3. Struktur mata pelajaran/assignment dan unit pengajuan nilai.
4. Rumus, skala, KKM, pembulatan, rata-rata, peringkat.
5. Peran pemeriksa dan state machine.
6. Komponen wali kelas dan template rapor.
7. Hosting, file storage, backup, import data, dan pilot.
