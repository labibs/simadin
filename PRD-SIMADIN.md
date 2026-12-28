# PRD --- SIMADIN

## Sistem Informasi Akademik Madrasah Diniyah

**Versi:** 1.0\
**Status:** Draft awal untuk pengembangan prototipe\
**Tanggal:** 28 Desember 2026

------------------------------------------------------------------------

## 1. Ringkasan Produk

SIMADIN adalah aplikasi Sistem Informasi Akademik untuk Madrasah Diniyah
yang membantu yayasan mengelola data akademik, persiapan ujian, bank
soal, penginputan nilai, dan penerbitan rapor.

Aplikasi dirancang dengan pendekatan **mobile-first** dan dapat
digunakan melalui browser HP, tablet, maupun komputer. Guru tidak perlu
menunggu komputer atau laptop milik admin untuk menyelesaikan pekerjaan
akademik.

SIMADIN berfokus pada perubahan pola kerja dari administrasi terpusat
menjadi administrasi kolaboratif: - Guru mata pelajaran mengelola soal
dan nilai mata pelajaran yang menjadi tanggung jawabnya. - Wali kelas
melengkapi komponen rapor kelasnya. - Admin yayasan mengatur data,
memantau progres, memvalidasi, dan menerbitkan rapor.

Aplikasi tidak harus mengganti ujian tertulis yang saat ini berjalan.
Pada tahap awal, soal tetap dapat dicetak dan dikerjakan santri di
kelas. Sistem membantu pembuatan dokumen soal dan pengolahan hasil
ujian.

## 2. Latar Belakang dan Masalah

Berdasarkan kebutuhan awal yang disampaikan pengelola madrasah, kendala
utama adalah:

1.  Guru diniyah juga memiliki pekerjaan sebagai guru di sekolah umum
    sehingga waktu administrasi terbatas.
2.  Persiapan ujian dan pembuatan rapor sering berdekatan dengan jadwal
    ujian sekolah umum.
3.  Pekerjaan administrasi terlalu bergantung kepada satu admin.
4.  Guru harus bergantian menggunakan komputer atau laptop untuk membuat
    soal dan mengisi rapor.
5.  Soal ujian sering perlu diperbarui karena guru dapat berganti dan
    metode mengajar berbeda.
6.  Sebagian soal lama masih relevan sehingga perlu disimpan dan dapat
    digunakan kembali.
7.  Pengolahan nilai dan pembuatan rapor secara manual memerlukan banyak
    tahapan serta berisiko salah hitung atau terlambat.
8.  Yayasan membutuhkan cara untuk mengetahui guru yang sudah atau belum
    menyelesaikan tugas.

**Akar masalah:** pekerjaan akademik masih terpusat pada admin dan
perangkat komputer tertentu, belum dibagi menjadi tugas yang dapat
dikerjakan masing-masing guru melalui perangkatnya sendiri.

## 3. Tujuan Produk

### 3.1 Tujuan utama

-   Memungkinkan guru membuat, menyimpan, memperbarui, dan menggunakan
    kembali soal melalui HP.
-   Memungkinkan guru menginput nilai santri melalui HP.
-   Mengotomatiskan perhitungan nilai sesuai aturan yang ditetapkan
    yayasan.
-   Memungkinkan wali kelas melengkapi data rapor tanpa mengambil alih
    pekerjaan guru mata pelajaran.
-   Memungkinkan admin memantau kelengkapan, meminta revisi, menyetujui,
    dan menerbitkan rapor.
-   Mengurangi ketergantungan operasional kepada satu admin dan satu
    komputer.

### 3.2 Indikator keberhasilan

Target awal yang perlu dievaluasi saat uji coba: - Guru dapat login dan
menyelesaikan input nilai dari HP. - Dua atau lebih guru dapat bekerja
pada waktu bersamaan tanpa saling menunggu. - Admin dapat melihat status
pekerjaan setiap guru dan kelas. - Nilai rapor dihitung konsisten
berdasarkan konfigurasi. - Rapor dapat dihasilkan sebagai PDF dengan
format yang disetujui yayasan. - Perubahan nilai dan status penting
memiliki jejak audit. - Tidak ada rapor yang dapat diterbitkan jika
komponen wajib belum lengkap atau belum divalidasi.

## 4. Ruang Lingkup

### 4.1 Termasuk dalam MVP

1.  Autentikasi dan hak akses pengguna.
2.  Pengaturan profil yayasan/madrasah.
3.  Tahun ajaran dan semester.
4.  Jenjang, kelas/rombel, dan penempatan santri.
5.  Data santri dan guru.
6.  Penugasan guru mata pelajaran dan wali kelas.
7.  Pengaturan mata pelajaran per jenjang/kelas.
8.  KKM atau standar ketuntasan per mata pelajaran/kelas.
9.  Input nilai oleh guru.
10. Perhitungan nilai, predikat, dan rata-rata berdasarkan konfigurasi.
11. Input kepribadian, kehadiran, dan catatan pengembangan diri oleh
    wali kelas.
12. Dashboard monitoring admin.
13. Alur pengajuan, revisi, persetujuan, dan penerbitan rapor.
14. Pembuatan dan unduh rapor PDF.
15. Riwayat perubahan data penting.
16. Antarmuka responsif untuk HP.

### 4.2 Termasuk tahap setelah MVP

-   Bank soal.
-   Penyusunan paket ujian dari bank soal.
-   Penggunaan kembali dan pengeditan soal lama.
-   Template dokumen soal PDF.
-   Kunci jawaban dan bantuan koreksi pilihan ganda.
-   Portal wali santri untuk melihat dan mengunduh rapor.
-   Notifikasi pengingat.
-   Rekap akademik lintas semester/tahun.
-   Dukungan beberapa madrasah/yayasan dalam satu instalasi, jika memang
    dibutuhkan.

### 4.3 Tidak termasuk pada MVP

-   Ujian online yang wajib dikerjakan santri menggunakan HP.
-   Koreksi otomatis jawaban uraian.
-   Pembayaran/SPP dan akuntansi.
-   Absensi biometrik atau GPS.
-   Integrasi dengan sistem sekolah umum.
-   Aplikasi native Android/iOS terpisah.

## 5. Pengguna dan Hak Akses

Gunakan prinsip least privilege: setiap pengguna hanya boleh mengakses
data dan tindakan yang dibutuhkan untuk tugasnya.

### 5.1 Super Admin

-   Mengelola konfigurasi teknis dan akun admin tingkat tertinggi.
-   Mengelola organisasi/madrasah jika sistem kelak mendukung
    multi-madrasah.
-   Tidak digunakan untuk pekerjaan akademik harian.

### 5.2 Admin Yayasan

-   Mengelola tahun ajaran, semester, jenjang, kelas, santri, guru, dan
    mata pelajaran.
-   Menetapkan wali kelas dan penugasan guru mata pelajaran.
-   Mengatur KKM, skala predikat, dan aturan perhitungan.
-   Membuka dan menutup periode pengisian.
-   Melihat progres seluruh guru dan kelas.
-   Memeriksa pengajuan rapor, meminta revisi, menyetujui, dan
    menerbitkan rapor.
-   Membuka kembali rapor yang sudah dikunci dengan alasan dan jejak
    audit.

### 5.3 Guru Mata Pelajaran

-   Melihat kelas dan mata pelajaran yang ditugaskan kepadanya.
-   Menginput dan memperbarui nilai santri pada penugasan tersebut.
-   Menyimpan pekerjaan sebagai draft.
-   Mengajukan nilai untuk diperiksa wali kelas/admin sesuai alur yang
    ditetapkan.
-   Pada modul ujian: membuat dan mengelola soal miliknya serta
    menggunakan soal bersama sesuai izin.
-   Tidak dapat mengubah data santri, penugasan guru, atau nilai mata
    pelajaran guru lain.

### 5.4 Wali Kelas

-   Melihat daftar santri di kelas yang menjadi tanggung jawabnya.
-   Memantau kelengkapan nilai mata pelajaran kelasnya.
-   Mengisi kepribadian/sikap, kehadiran, dan catatan pengembangan diri.
-   Memeriksa kelengkapan rapor kelas.
-   Mengajukan rapor kelas untuk validasi.
-   Tidak boleh mengubah nilai mata pelajaran tanpa penugasan/hak
    khusus.

### 5.5 Wali Santri (tahap lanjutan)

-   Melihat dan mengunduh rapor anak yang terhubung ke akunnya.
-   Tidak dapat mengubah data akademik.

## 6. Struktur Akademik dan Data Master

Sistem harus fleksibel. Jangan mengunci jumlah kelas, nama jenjang, atau
mata pelajaran di dalam kode.

Data master yang dibutuhkan: - Identitas yayasan/madrasah. - Tahun
ajaran. - Semester (misalnya ganjil dan genap). - Jenjang (contoh awal:
Ula dan Wustho). - Tingkat/kelas dalam jenjang. - Rombongan belajar. -
Santri. - Guru. - Mata pelajaran atau kitab. - Penugasan guru ke kelas
dan mata pelajaran. - Wali kelas. - KKM/ambang ketuntasan. - Skala
predikat. - Konfigurasi komponen dan bobot nilai. - Pengaturan format
rapor.

Mata pelajaran Ula dan Wustho dapat berbeda. Pada jenjang Wustho,
beberapa mata pelajaran dapat berbasis kitab. Admin harus dapat mengatur
daftar mata pelajaran/kitab per jenjang dan kelas.

Setiap santri harus memiliki status aktif/nonaktif dan riwayat
penempatan kelas per tahun ajaran agar riwayat rapor lama tidak berubah
ketika santri naik kelas.

## 7. Alur Kerja Akademik

### 7.1 Persiapan semester

1.  Admin membuat atau mengaktifkan tahun ajaran dan semester.
2.  Admin menyiapkan jenjang, kelas, dan rombongan belajar.
3.  Admin memasukkan/memperbarui data santri dan guru.
4.  Admin menempatkan santri ke kelas.
5.  Admin menetapkan wali kelas.
6.  Admin menetapkan guru untuk setiap mata pelajaran.
7.  Admin memeriksa KKM dan konfigurasi nilai.

### 7.2 Pengisian nilai

1.  Guru login melalui HP atau komputer.
2.  Guru memilih penugasan kelas dan mata pelajaran.
3.  Sistem menampilkan daftar santri pada kelas tersebut.
4.  Guru mengisi nilai per santri.
5.  Sistem memvalidasi rentang nilai dan menyimpan draft.
6.  Guru dapat melanjutkan pengisian di lain waktu.
7.  Setelah lengkap, guru mengajukan nilai.
8.  Wali kelas/admin dapat melihat status dan meminta revisi jika
    diperlukan.

### 7.3 Penyelesaian rapor

1.  Guru menyelesaikan nilai seluruh mata pelajaran yang ditugaskan.
2.  Wali kelas mengisi kepribadian/sikap, kehadiran, dan catatan
    pengembangan diri.
3.  Sistem memeriksa komponen wajib dan menampilkan data yang belum
    lengkap.
4.  Wali kelas mengajukan rapor kelas.
5.  Admin memeriksa data dan meminta revisi atau menyetujui.
6.  Setelah disetujui, sistem menghasilkan PDF final.
7.  Rapor dikunci agar tidak berubah tanpa proses pembukaan kembali oleh
    admin.

### 7.4 Revisi

-   Revisi harus menyimpan nilai sebelum dan sesudah perubahan.
-   Catat pengguna, waktu, alasan, dan data yang diubah.
-   Jika rapor sudah diterbitkan, perubahan harus melalui proses
    buka-kunci oleh admin.
-   PDF final yang lama sebaiknya tetap tercatat sebagai versi
    sebelumnya atau diganti dengan versi baru yang memiliki
    nomor/riwayat revisi.

## 8. Persyaratan Fungsional MVP

### FR-01 Autentikasi

-   Pengguna dapat login dan logout.
-   Admin dapat membuat, mengaktifkan, menonaktifkan, dan mengatur ulang
    akses akun.
-   Password disimpan menggunakan mekanisme hashing standar framework.
-   Sediakan perlindungan terhadap percobaan login berulang.
-   Sesi pengguna dikelola secara aman.

### FR-02 Manajemen pengguna dan peran

-   Admin dapat menetapkan role.
-   Satu guru dapat memiliki lebih dari satu penugasan.
-   Satu pengguna dapat menjadi guru mata pelajaran sekaligus wali kelas
    jika ditetapkan admin.
-   Otorisasi wajib diperiksa di backend, bukan hanya menyembunyikan
    menu di frontend.

### FR-03 Tahun ajaran dan semester

-   Admin dapat membuat dan mengaktifkan periode akademik.
-   Nilai harus terkait dengan periode akademik.
-   Periode yang ditutup tidak dapat diedit oleh guru biasa.

### FR-04 Data santri dan kelas

-   CRUD data santri dan kelas oleh admin.
-   Impor/ekspor spreadsheet dapat menjadi fitur tambahan.
-   Penempatan santri harus memiliki riwayat per tahun ajaran.
-   Sistem harus mencegah duplikasi identitas berdasarkan nomor induk
    jika nomor induk digunakan.

### FR-05 Penugasan guru

-   Admin menetapkan guru, kelas, mata pelajaran, dan periode.
-   Guru hanya melihat penugasan aktif miliknya.
-   Perubahan penugasan tidak boleh menghapus data nilai yang telah
    tersimpan.

### FR-06 Input nilai

-   Tampilan input harus nyaman pada layar HP.
-   Daftar santri ditampilkan dalam tabel atau kartu yang mudah
    digunakan.
-   Nilai dapat disimpan per santri atau secara bertahap.
-   Tampilkan indikator tersimpan/belum tersimpan.
-   Validasi nilai minimum dan maksimum mengikuti konfigurasi.
-   Nilai kosong harus dibedakan dari nilai nol.
-   Guru dapat menyimpan draft dan mengajukan setelah lengkap.
-   Sistem harus mencegah dua pengguna menimpa perubahan tanpa
    peringatan (optimistic locking/version check atau mekanisme setara).

### FR-07 Perhitungan nilai

-   Rumus nilai akhir harus dapat dikonfigurasi dan didokumentasikan.
-   Jangan mengasumsikan semua mata pelajaran memakai rumus yang sama.
-   Predikat dan status ketuntasan mengikuti konfigurasi admin.
-   Rata-rata rapor dihitung dari komponen yang ditetapkan.
-   Aturan pembulatan harus konsisten.
-   Peringkat hanya ditampilkan jika yayasan menyetujui dan metode
    perhitungannya ditetapkan.
-   Simpan nilai sumber dan hasil perhitungan agar dapat diaudit.

### FR-08 Data wali kelas

-   Input penilaian kepribadian/sikap sesuai kategori yang
    dikonfigurasi.
-   Input kehadiran: sakit, izin, tanpa keterangan, atau kategori lain
    yang ditetapkan.
-   Input catatan pengembangan diri.
-   Sistem memvalidasi kolom wajib sebelum rapor diajukan.

### FR-09 Dashboard monitoring

-   Admin melihat jumlah guru, kelas, dan santri.
-   Admin melihat progres pengisian nilai per guru, mata pelajaran, dan
    kelas.
-   Status minimal: Belum Diisi, Draft, Diajukan, Perlu Revisi,
    Disetujui, Diterbitkan.
-   Admin dapat memfilter berdasarkan tahun ajaran, semester, jenjang,
    kelas, dan mata pelajaran.
-   Dashboard harus menampilkan pekerjaan yang perlu ditindaklanjuti.

### FR-10 Rapor PDF

-   PDF mengikuti format rapor yang telah disetujui yayasan.
-   Data identitas, mata pelajaran, KKM, nilai, predikat, rata-rata,
    peringkat (jika digunakan), kepribadian, kehadiran, dan catatan
    ditampilkan sesuai konfigurasi.
-   Sediakan area tanda tangan sesuai kebutuhan.
-   PDF harus terbaca pada HP dan siap dicetak pada ukuran kertas yang
    disepakati.
-   Rapor final hanya dapat dibuat setelah disetujui.
-   Simpan metadata penerbitan: waktu, pengguna, periode, dan versi.

### FR-11 Audit log

Catat setidaknya: - Login penting dan perubahan status akun. - Perubahan
data master penting. - Perubahan nilai. - Pengajuan, revisi,
persetujuan, penerbitan, dan pembukaan kembali rapor. - Pengguna, waktu,
objek yang diubah, nilai lama, nilai baru, dan alasan jika tersedia.

## 9. Persyaratan Modul Bank Soal (Tahap 2)

### 9.1 Prinsip

Bank soal adalah perpustakaan soal yang dapat dipakai kembali, bukan
kumpulan soal baku yang wajib digunakan semua guru. Guru tetap memiliki
kebebasan menyesuaikan soal dengan materi dan metode pengajarannya.

### 9.2 Jenis soal awal

Contoh format ujian yang diberikan: - Pilihan ganda: 20 soal. - Isian:
10 soal. - Uraian: 5 soal. - Total contoh: 35 soal.

Jumlah tersebut merupakan contoh awal, bukan batas tetap. Admin dapat
mengatur jumlah dan bobot per ujian/mata pelajaran.

### 9.3 Fitur

-   Guru membuat soal pilihan ganda, isian, dan uraian.
-   Soal mendukung teks Arab dan RTL (right-to-left), harakat, serta
    karakter Unicode.
-   Soal dapat memiliki gambar atau lampiran jika diperlukan.
-   Soal memiliki metadata: jenjang, kelas, mata pelajaran/kitab, topik,
    semester, pembuat, dan tahun.
-   Guru dapat menyimpan soal pribadi atau membagikannya ke bank soal
    bersama sesuai izin.
-   Soal lama dapat disalin ke paket baru, kemudian diedit tanpa
    mengubah paket ujian lama.
-   Setiap perubahan soal penting memiliki versi/riwayat.
-   Guru menyusun paket ujian dengan memilih atau membuat soal.
-   Sistem menghasilkan dokumen soal PDF dengan identitas madrasah, nama
    ujian, tahun ajaran, semester, kelas, mata pelajaran, nama santri,
    dan tanggal.
-   Kunci jawaban disimpan terpisah dari lembar soal santri.
-   Untuk pilihan ganda, sistem dapat menghitung skor berdasarkan kunci
    jawaban.
-   Isian dan uraian dinilai guru secara manual.

### 9.4 Catatan penilaian ujian

Bobot pilihan ganda, isian, dan uraian belum ditetapkan. Sistem harus
mendukung konfigurasi bobot dan rumus per mata pelajaran/ujian. Jangan
menanamkan rumus tetap sebelum disepakati yayasan.

## 10. Aturan Bisnis dan Hal yang Belum Diputuskan

Informasi berikut belum cukup jelas dari kebutuhan awal. Codex harus
membuat sistem yang configurable dan tidak mengarang keputusan.

  ----------------------------------------------------------------------------
  ID                      Hal yang perlu          Perlakuan sementara
                          dikonfirmasi            
  ----------------------- ----------------------- ----------------------------
  B-01                    Jumlah tingkat kelas    Master data dinamis
                          Ula dan Wustho          

  B-02                    Daftar mata             Dikelola admin
                          pelajaran/kitab tiap    
                          jenjang                 

  B-03                    Skala nilai minimum dan Konfigurasi, jangan hardcode
                          maksimum                

  B-04                    Rumus nilai akhir       Konfigurasi, menunggu
                                                  keputusan

  B-05                    Bobot pilihan ganda,    Konfigurasi, menunggu
                          isian, uraian           keputusan

  B-06                    Skala predikat A/B/C    Konfigurasi
                          dan batasnya            

  B-07                    Cara menghitung         Konfigurasi/dokumentasikan
                          rata-rata kelas         

  B-08                    Apakah peringkat        Opsional
                          digunakan               

  B-09                    Apakah KKM berbeda per  Dukung per mapel dan kelas
                          mapel/kelas             

  B-10                    Format final rapor dan  Gunakan foto rapor sebagai
                          ukuran kertas           referensi awal, perlu
                                                  persetujuan

  B-11                    Tanda tangan basah,     Jangan menganggap tanda
                          gambar tanda tangan,    tangan digital
                          atau tanda tangan       tersertifikasi
                          digital                 

  B-12                    Apakah satu yayasan     MVP dapat satu organisasi,
                          memiliki beberapa       desain data jangan
                          madrasah/unit           menghalangi ekspansi

  B-13                    Apakah wali santri      Tahap lanjutan
                          mendapat akun           

  B-14                    Apakah ujian online     Tidak termasuk MVP
                          diperlukan              
  ----------------------------------------------------------------------------

## 11. UX/UI dan Aksesibilitas

-   Mobile-first; prioritas utama adalah HP Android dengan browser
    modern.
-   Semua fungsi utama guru harus dapat digunakan tanpa tampilan
    desktop.
-   Gunakan bahasa Indonesia yang sederhana.
-   Tombol utama cukup besar dan mudah disentuh.
-   Hindari tabel lebar yang memerlukan scroll horizontal berlebihan
    pada HP.
-   Form nilai dapat menggunakan daftar santri dengan input ringkas.
-   Simpan draft secara otomatis atau sediakan tombol simpan yang jelas.
-   Tampilkan pesan sukses/gagal yang mudah dipahami.
-   Tampilkan status pekerjaan secara visual dan tekstual, bukan warna
    saja.
-   Mendukung teks Arab, harakat, dan arah teks RTL pada modul soal.
-   PWA dapat dipasang ke layar utama.
-   Jangan menjanjikan offline penuh pada MVP. Jika koneksi terputus,
    tampilkan pesan jelas dan jangan mengklaim data tersimpan sebelum
    server mengonfirmasi.

## 12. Persyaratan Nonfungsional

### Keamanan

-   Validasi dan otorisasi dilakukan di backend.
-   Gunakan HTTPS pada deployment.
-   Password di-hash.
-   Lindungi endpoint dari akses lintas role.
-   Validasi input dan sanitasi output.
-   Terapkan CSRF/CORS sesuai arsitektur.
-   Jangan menyimpan secret/API key di repository.
-   Data rapor hanya dapat diakses pengguna berwenang.
-   Unduhan PDF harus melalui pemeriksaan otorisasi.

### Keandalan

-   Transaksi database untuk proses yang mengubah beberapa data terkait.
-   Backup database terjadwal dan prosedur pemulihan terdokumentasi.
-   Audit log tidak dapat diubah oleh guru biasa.
-   Penanganan error tidak membocorkan detail sensitif.

### Kinerja

-   Daftar santri dan nilai menggunakan pagination bila diperlukan.
-   Hindari query N+1.
-   Dashboard menggunakan query agregasi yang efisien.
-   Target waktu respons harus diuji pada hosting dan jaringan nyata;
    jangan mengasumsikan angka performa tanpa pengujian.

### Kompatibilitas

-   Browser modern Android, iOS, Windows, dan macOS.
-   Layout responsif untuk ponsel, tablet, dan desktop.
-   PDF dapat dibuka dan dicetak dari perangkat umum.

## 13. Rekomendasi Teknologi

Stack awal yang direkomendasikan: - Frontend: React + Vite. - Styling:
Tailwind CSS. - Backend: Laravel API. - Database: MySQL. - PWA: service
worker dan web app manifest. - PDF: library yang kompatibel dengan
Laravel dan mendukung Unicode/teks Arab. - Testing: unit test backend,
feature/API test, dan pengujian alur utama frontend.

Catatan: - Versi framework dan library harus dipilih berdasarkan versi
stabil yang kompatibel saat implementasi dimulai. - Jangan menambahkan
layanan berbayar atau integrasi eksternal tanpa persetujuan. - Pisahkan
frontend dan backend dengan kontrak API yang terdokumentasi. - Gunakan
migration, seeder, dan factory. - Sediakan `.env.example`, jangan commit
`.env`. - Buat README dengan instruksi setup lokal dan deployment.

## 14. Entitas Database Awal

Ini adalah rancangan konseptual, bukan skema final. Codex harus meninjau
relasi, normalisasi, indeks, dan kebutuhan audit sebelum membuat
migration.

-   organizations (opsional untuk kesiapan multi-yayasan)
-   users
-   roles / permissions (atau pendekatan role-permission yang sesuai)
-   teachers
-   students
-   academic_years
-   semesters
-   levels
-   grades
-   classrooms
-   student_enrollments
-   subjects
-   teacher_assignments
-   homeroom_assignments
-   grading_schemes
-   grade_components
-   subject_grading_settings
-   student_subject_grades
-   student_personality_assessments
-   student_attendances
-   student_development_notes
-   report_cards
-   report_card_status_histories
-   audit_logs

Tahap bank soal: - question_banks - questions - question_options -
question_attachments - question_versions - exams - exam_questions -
answer_keys - exam_scores

Pertimbangan desain: - Gunakan primary key yang konsisten. - Simpan
relasi periode akademik pada seluruh data nilai. - Simpan snapshot
identitas/kelas pada saat rapor diterbitkan jika diperlukan agar dokumen
historis tetap konsisten. - Gunakan soft delete secara selektif; jangan
menghapus permanen data akademik yang sudah menjadi bagian dari rapor
terbit. - Terapkan unique constraint untuk mencegah penugasan atau nilai
ganda. - Nilai harus terkait ke santri, penugasan, mata pelajaran,
kelas, semester, dan tahun ajaran secara jelas.

## 15. Status dan Alur Persetujuan

Status minimum: 1. Belum Diisi 2. Draft 3. Diajukan 4. Perlu Revisi 5.
Disetujui 6. Diterbitkan

Aturan: - Guru dapat mengubah draft miliknya. - Setelah diajukan,
perubahan mengikuti mekanisme penarikan/revisi yang tercatat. -
Admin/wali kelas yang berwenang dapat meminta revisi dengan catatan. -
Setelah disetujui dan diterbitkan, data dikunci. - Pembukaan kembali
memerlukan hak admin dan alasan. - Setiap transisi status harus dicatat.

## 16. Acceptance Criteria MVP

MVP dianggap layak diuji oleh yayasan jika:

1.  Admin dapat membuat tahun ajaran, semester, jenjang, kelas, mata
    pelajaran, guru, dan santri.
2.  Admin dapat menempatkan santri ke kelas dan menetapkan guru mapel
    serta wali kelas.
3.  Guru hanya dapat melihat kelas dan mapel yang ditugaskan.
4.  Guru dapat mengisi nilai melalui HP dan menyimpan draft.
5.  Sistem menolak nilai di luar rentang yang dikonfigurasi.
6.  Sistem membedakan nilai kosong dan nilai nol.
7.  Wali kelas dapat mengisi kepribadian, kehadiran, dan catatan.
8.  Dashboard admin menunjukkan progres yang benar.
9.  Sistem menolak penerbitan rapor yang belum lengkap.
10. Admin dapat meminta revisi dan menyetujui rapor.
11. Rapor PDF memuat data sesuai format yang telah disetujui.
12. Nilai yang sudah diterbitkan tidak dapat diubah tanpa pembukaan
    kembali oleh admin.
13. Perubahan nilai dan status tercatat di audit log.
14. Data rapor satu santri tidak dapat diakses oleh pengguna yang tidak
    berwenang.
15. Alur utama telah memiliki automated tests atau checklist pengujian
    yang dapat diulang.

## 17. Tahapan Implementasi yang Disarankan

### Tahap 0 --- Discovery dan desain

-   Periksa kebutuhan dan dokumen contoh yang tersedia.
-   Konfirmasi pertanyaan bisnis pada bagian 10.
-   Buat user flow dan wireframe mobile.
-   Finalisasi ERD dan kontrak API.
-   Tentukan format rapor PDF.

**Output:** dokumen desain dan backlog implementasi.

### Tahap 1 --- Fondasi aplikasi

-   Setup repository.
-   Setup Laravel API dan React/Vite.
-   Konfigurasi database.
-   Autentikasi dan role/permission.
-   Layout aplikasi responsif.
-   Testing dan dokumentasi setup.

**Output:** pengguna dapat login dan melihat dashboard sesuai role.

### Tahap 2 --- Master data dan penugasan

-   Tahun ajaran, semester, jenjang, kelas.
-   Data santri dan guru.
-   Mata pelajaran/kitab.
-   Penempatan santri.
-   Penugasan guru dan wali kelas.

**Output:** struktur akademik siap digunakan.

### Tahap 3 --- Nilai dan E-Raport

-   Input nilai.
-   Konfigurasi perhitungan.
-   Input data wali kelas.
-   Dashboard progres.
-   Workflow revisi dan persetujuan.
-   PDF rapor.
-   Audit log.

**Output:** siklus rapor dapat diselesaikan dari HP.

### Tahap 4 --- Bank soal

-   CRUD bank soal.
-   Soal pilihan ganda, isian, uraian.
-   Dukungan teks Arab/RTL.
-   Penyusunan paket ujian.
-   Salin dan edit soal lama.
-   PDF lembar soal dan kunci jawaban.

**Output:** guru dapat mempersiapkan ujian dari HP.

### Tahap 5 --- Uji coba dan penyempurnaan

-   Uji coba dengan satu kelas dan beberapa guru.
-   Uji input serentak.
-   Uji perhitungan nilai.
-   Uji PDF di HP dan printer.
-   Uji hak akses.
-   Perbaiki berdasarkan masukan guru/admin.
-   Persiapkan backup dan deployment produksi.

## 18. Instruksi Kerja untuk Codex

Baca dokumen PRD ini secara menyeluruh sebelum mengubah atau membuat
kode.

**Jangan langsung membangun seluruh sistem dalam satu langkah.**

Urutan kerja: 1. Audit repository dan identifikasi apakah sudah ada
kode, framework, atau konvensi yang harus dipertahankan. 2. Jika
repository kosong, usulkan struktur frontend/backend dan setup proyek.
3. Buat `docs/OPEN-QUESTIONS.md` dari keputusan yang belum ditetapkan.
4. Buat `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API.md`, dan
`docs/IMPLEMENTATION-PLAN.md`. 5. Buat ERD dan jelaskan relasi serta
aturan integritas data. 6. Tampilkan rencana implementasi dan risiko
utama sebelum coding. 7. Implementasikan satu tahap kecil pada satu
waktu. 8. Setelah setiap tahap, jalankan test/lint/build yang tersedia
dan laporkan hasilnya. 9. Jangan mengarang aturan nilai, skala predikat,
jumlah kelas, mata pelajaran, atau format rapor yang belum dikonfirmasi.
10. Jadikan semua aturan yang belum pasti sebagai konfigurasi atau catat
sebagai pertanyaan terbuka. 11. Jangan menghapus atau mengganti kode
yang sudah ada tanpa menjelaskan dampaknya. 12. Jangan memasukkan data
santri/guru asli ke seeder atau repository. Gunakan data dummy. 13.
Jangan menaruh kredensial, token, atau file `.env` ke Git. 14. Pastikan
seluruh otorisasi penting ditegakkan di backend. 15. Buat UI
mobile-first yang benar-benar dapat digunakan, bukan hanya dashboard
dekoratif.

### Tugas pertama Codex

Mulai dengan **Tahap 0 --- Discovery dan desain**: - Periksa
repository. - Ringkas kondisi proyek. - Identifikasi keputusan yang
belum tersedia. - Susun arsitektur dan ERD usulan. - Susun backlog MVP
berurutan. - Jangan mulai implementasi fitur sebelum rencana tersebut
ditinjau.

------------------------------------------------------------------------

## Lampiran A --- Referensi Format Rapor

Foto rapor contoh menunjukkan komponen: - Sikap spiritual. - Sikap
sosial. - Mata pelajaran dan/atau kitab. - KKM. - Nilai. - Predikat. -
Nilai rata-rata kelas. - Deskripsi. - Jumlah dan nilai rata-rata. -
Peringkat. - Penilaian kepribadian: sikap, kerajinan, kebersihan. -
Kehadiran: sakit, izin, tanpa keterangan. - Catatan pengembangan diri. -
Tanggal, wali kelas, dan tanda tangan.

Gunakan foto tersebut sebagai referensi awal. Tata letak, istilah,
rumus, dan detail final harus dikonfirmasi dengan yayasan sebelum PDF
produksi dibuat.

## Lampiran B --- Referensi Format Soal

Contoh dokumen soal yang diberikan memperlihatkan: - Identitas
madrasah. - Nama ujian/semester. - Tahun pelajaran. - Nama santri. -
Mata pelajaran. - Kelas. - Tanggal. - Bagian pilihan ganda. - Bagian
isian. - Bagian uraian. - Teks Arab pada beberapa mata pelajaran.

Jumlah contoh yang disampaikan pengelola adalah 20 pilihan ganda, 10
isian, dan 5 uraian. Sistem harus tetap fleksibel terhadap perubahan
jumlah dan format.
