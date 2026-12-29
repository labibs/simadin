# SIMADIN — Database dan ERD Usulan

## 1. Prinsip

- MySQL relasional, primary key konsisten (usulan: bigint unsigned internal; UUID publik dapat dipertimbangkan untuk resource yang terekspos).
- Foreign key dan unique constraint untuk integritas; indeks mengikuti filter periode/kelas/assignment yang sering dipakai.
- Nilai numerik dan presisi belum final sampai rentang dan presisi disetujui. Nilai kosong disimpan `NULL`, sehingga nol tetap nilai sah bila aturan bisnis mengizinkan.
- Data nilai selalu berada dalam konteks periode dan assignment. Perubahan assignment tidak menghapus nilai.
- Soft delete hanya untuk master yang aman diarsipkan; transaksi akademik/rapor terbit tidak dihapus permanen melalui alur biasa.
- Simpan konfigurasi perhitungan dengan versi atau snapshot referensi. Koreksi rumus baru tidak boleh diam-diam mengubah rapor lama.
- Snapshot identitas dan hasil final pada penerbitan menjaga artefak historis.

## 2. ERD konseptual

```mermaid
erDiagram
  ORGANIZATIONS ||--o{ USERS : scopes
  ORGANIZATIONS ||--o{ ACADEMIC_YEARS : owns
  USERS ||--o| TEACHERS : profile
  ACADEMIC_YEARS ||--o{ SEMESTERS : contains
  LEVELS ||--o{ GRADES : groups
  GRADES ||--o{ CLASSROOMS : contains
  ACADEMIC_YEARS ||--o{ CLASSROOMS : schedules
  STUDENTS ||--o{ STUDENT_ENROLLMENTS : placed
  CLASSROOMS ||--o{ STUDENT_ENROLLMENTS : roster
  CLASSROOMS ||--o{ HOMEROOM_ASSIGNMENTS : led_by
  TEACHERS ||--o{ HOMEROOM_ASSIGNMENTS : assigned
  SUBJECTS ||--o{ SUBJECT_OFFERINGS : offered_as
  GRADES ||--o{ SUBJECT_OFFERINGS : for_level
  SEMESTERS ||--o{ SUBJECT_OFFERINGS : in_period
  SUBJECT_OFFERINGS ||--o{ TEACHER_ASSIGNMENTS : taught_by
  TEACHERS ||--o{ TEACHER_ASSIGNMENTS : teaches
  CLASSROOMS ||--o{ TEACHER_ASSIGNMENTS : to_class
  SUBJECT_OFFERINGS ||--o{ SUBJECT_GRADING_SETTINGS : configured
  GRADING_SCHEMES ||--o{ SUBJECT_GRADING_SETTINGS : applies
  GRADING_SCHEMES ||--|{ GRADE_COMPONENTS : contains
  TEACHER_ASSIGNMENTS ||--o{ STUDENT_SUBJECT_GRADES : records
  STUDENTS ||--o{ STUDENT_SUBJECT_GRADES : receives
  SEMESTERS ||--o{ STUDENT_SUBJECT_GRADES : during
  STUDENT_ENROLLMENTS ||--o{ STUDENT_SUBJECT_GRADES : contextualizes
  STUDENT_ENROLLMENTS ||--o{ STUDENT_PERSONALITY_ASSESSMENTS : has
  STUDENT_ENROLLMENTS ||--o{ STUDENT_ATTENDANCES : has
  STUDENT_ENROLLMENTS ||--o{ STUDENT_DEVELOPMENT_NOTES : has
  CLASSROOMS ||--o{ REPORT_CARDS : groups
  SEMESTERS ||--o{ REPORT_CARDS : covers
  REPORT_CARDS ||--o{ REPORT_CARD_STATUS_HISTORIES : transitions
  REPORT_CARDS ||--o{ REPORT_CARD_STUDENT_SNAPSHOTS : snapshots
  STUDENTS ||--o{ REPORT_CARD_STUDENT_SNAPSHOTS : included
  USERS ||--o{ AUDIT_LOGS : acts
```

ERD ini konseptual. Beberapa cardinality (misalnya satu penugasan memuat banyak siswa lewat enrollment, apakah mapel ditawarkan per kelas, dan granularity rapor) harus difinalkan bersama keputusan bisnis.

## 3. Entitas dan kolom penting (usulan)

### Organisasi dan identitas

- `organizations`: nama, identitas, alamat/kontak, status. Tetap satu organisasi aktif di MVP sampai multi-unit diputuskan.
- `users`: organization scope bila diperlukan, kredensial, status, `created_at`, `updated_at`; role/permission lewat tabel relasi framework.
- `teachers`: `user_id` nullable/unique (konfirmasi apakah semua guru login), identitas dan status.
- `students`: nomor induk nullable sampai kebijakan B-32 jelas, identitas, status aktif/nonaktif. Hindari menjadikan nama sebagai key.

### Struktur akademik

- `academic_years`: label, tanggal mulai/akhir, status.
- `semesters`: `academic_year_id`, label, tanggal, status.
- `levels`, `grades`: hierarki jenjang dan tingkat dinamis; jangan seed daftar resmi sebelum disepakati.
- `classrooms`: `academic_year_id`, `grade_id`, nama/label; hindari asumsi format nama rombel.
- `student_enrollments`: `student_id`, `classroom_id`, `academic_year_id`, status, effective dates bila perpindahan di tengah periode diizinkan. Constraint cegah enrollment tumpang tindih sesuai aturan yang disetujui.
- `subjects`: identitas mata pelajaran/kitab yang dapat dipakai lintas konteks.
- `subject_offerings`: subject + grade/kelas + semester/tahun sesuai keputusan, status, label rapor historis bila perlu.
- `teacher_assignments`: offering, classroom, teacher, semester/periode, status. Unique untuk kombinasi yang memang tak boleh ganda.
- `homeroom_assignments`: classroom, teacher, periode, effective dates; constraint hanya satu assignment aktif bila aturan itu dipilih.

### Konfigurasi penilaian

- `grading_schemes`: nama, versi, rentang minimum/maksimum, presisi, kebijakan pembulatan, status dan metadata konfigurasi. Rumus disimpan sebagai komponen/operasi terstruktur tervalidasi, bukan kode arbitrer.
- `grade_components`: scheme, key/label, bobot/parameter, urutan, required flag. Makna dan rumus menunggu B-04.
- `subject_grading_settings`: subject offering (atau scope yang dikonfirmasi), KKM, `grading_scheme_id`, versi efektif.
- `grade_predicate_scales` (tambahan konseptual): scheme/setting, label, batas dan batas inklusif. Ditambahkan karena predikat harus configurable (B-06), walau tidak tercantum eksplisit pada daftar entitas awal PRD.

### Input akademik dan workflow

- `student_subject_grades`: student, enrollment, teacher assignment, semester, input sumber per komponen, nilai akhir hasil hitung, predikat/ketuntasan snapshot, `version`, actor/timestamp. Satu record per santri + unit penilaian yang disepakati; tidak mengunci granularitas sebelum keputusan B-17.
- `student_personality_assessments`: enrollment, kategori dan nilai/label yang dikonfigurasi, catatan bila perlu.
- `student_attendances`: enrollment, kategori dan jumlah; jangan hardcode hanya tiga kategori bila kategori dapat dikonfigurasi.
- `student_development_notes`: enrollment, jenis/isi, actor/timestamp.
- `grade_submission` atau `assignment_submission` (perlu dipilih saat finalisasi): status pengajuan nilai per assignment/per kelas, pengaju, waktu, catatan revisi, version. Dibutuhkan karena status bukan sekadar kolom nilai jika satu guru mengajukan satu set nilai.
- `report_cards`: unit rapor (per kelas/per periode atau entitas lain menunggu B-26), status, versi, reviewer/approver/publisher, waktu, alasan buka-kunci, storage key privat, snapshot konfigurasi.
- `report_card_status_histories`: report card, status sebelum/sesudah, aktor, waktu, catatan/alasan.
- `report_card_student_snapshots`: satu baris per santri pada versi rapor, snapshot identitas/kelas/mapel/hasil yang dicetak; struktur detail mengikuti template final.
- `audit_logs`: actor, action, entity type/id, before/after JSON yang disaring, reason, timestamp, request/correlation id.

## 4. Constraint dan indeks yang direncanakan

- Unique/foreign key: user login identifier, enrollment sesuai kebijakan unik, offering, assignment, nilai per santri + assignment + unit komponen, status history, snapshot per report version + student.
- Index utama: `student_enrollments(classroom_id, academic_year_id, status)`, `teacher_assignments(teacher_id, semester_id, status)`, `student_subject_grades(teacher_assignment_id, student_id)`, `report_cards(semester_id, classroom_id, status)`, `audit_logs(entity_type, entity_id, created_at)`.
- Jangan gunakan unique key sampai cardinality dan pengecualian (perpindahan/penugasan ganda) dikonfirmasi.
- Data organisasi harus disertakan dalam policy dan query apabila multi-tenant aktif; jangan mengandalkan filter frontend.

## 5. Transaksi penting

1. **Simpan nilai**: cek scope/lock/version → validasi konfigurasi → simpan input + kalkulasi yang relevan → audit. Konflik versi menghasilkan 409.
2. **Ajukan**: cek semua persyaratan sesuai granularitas final → tulis workflow/status history → audit.
3. **Setujui/terbitkan**: cek state transition dan kelengkapan → buat snapshot immutable dan metadata/file version → ubah status → history + audit atomik.
4. **Buka kembali**: cek hak dan alasan wajib → catat versi lama dan status → buka sesuai batas yang disetujui → history + audit.

## 6. Retensi dan penghapusan

Rapor terbit dan jejak status/audit tidak dihapus melalui operasi master biasa. Kebijakan retensi, anonimisasi, dan penghapusan atas permintaan perlu ditentukan yayasan serta pemilik operasional. PDF dan snapshot perlu punya kebijakan retensi konsisten.
