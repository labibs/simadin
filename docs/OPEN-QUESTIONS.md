# SIMADIN — Keputusan Terbuka

Dokumen ini mencatat keputusan yang belum ditentukan oleh PRD. Nilai, aturan akademik, dan format rapor yang masih terbuka harus dikonfirmasi yayasan sebelum konfigurasi produksi atau perilaku final dibuat.

## A. Aturan akademik dan penilaian

| ID | Pertanyaan untuk yayasan | Dampak desain/implementasi |
|---|---|---|
| B-01 | Berapa jenjang dan tingkat/kelas yang digunakan, serta apakah struktur berubah menurut tahun ajaran? | Master jenjang/tingkat dinamis; perlu keputusan apakah perubahan struktur berlaku historis atau hanya periode baru. |
| B-02 | Apa daftar mata pelajaran/kitab per jenjang, tingkat, dan kelas? Apakah mapel dapat berbeda tiap tahun/semester? | Penawaran mata pelajaran harus terikat pada konteks akademik yang disepakati. |
| B-03 | Rentang nilai minimum/maksimum dan tipe input apa yang berlaku (bilangan bulat/desimal)? | Validasi nilai dan presisi database. |
| B-04 | Komponen nilai apa yang membentuk nilai akhir, rumus/bobotnya, dan apakah rumus dapat berbeda menurut mata pelajaran atau periode? | Versi konfigurasi penilaian dan kalkulasi yang dapat diaudit. |
| B-05 | Untuk ujian, apa bobot pilihan ganda, isian, uraian, dan metode konversi skor? | Tahap bank soal/ujian; tidak termasuk MVP. |
| B-06 | Apa predikat, batas rentang, label ketuntasan, dan aturan batas inklusifnya? | Tabel skala predikat/ketuntasan yang dikonfigurasi. |
| B-07 | “Rata-rata kelas” pada rapor berarti rata-rata nilai seluruh santri per mapel, rata-rata mapel seorang santri, atau istilah lain? Bagaimana nilai kosong diperlakukan? | Definisi metrik dan kolom PDF. |
| B-08 | Apakah peringkat digunakan? Jika ya, populasi pembanding, nilai yang dirangking, aturan seri, dan perlakuan nilai kosong? | Peringkat tetap opsional sampai aturan disetujui. |
| B-09 | Apakah KKM berlaku per mapel, kelas/tingkat, semester, tahun ajaran, atau kombinasi? Bagaimana perubahan KKM memengaruhi nilai yang sudah masuk? | Kunci unik dan snapshot konfigurasi ketuntasan. |
| B-15 | Apakah satu santri boleh memiliki lebih dari satu penempatan aktif dalam periode yang sama? Bagaimana pindah kelas di tengah semester ditangani? | Integritas enrollment dan hasil rapor lintas perpindahan. |
| B-16 | Bagaimana menangani santri baru, nonaktif, keluar, atau tidak memiliki nilai lengkap? | Aturan daftar nilai dan kelayakan pengajuan rapor. |
| B-17 | Komponen nilai mana yang wajib, dan apakah guru boleh mengajukan nilai parsial atau hanya seluruh kelas/mapel? | Validasi kelengkapan dan granularitas status workflow. |
| B-18 | Apakah nilai dapat berupa nol, kosong, tidak ikut, atau dispensasi? Bagaimana status selain angka ditampilkan? | Model nilai dan rumus agregasi. PRD hanya menegaskan kosong berbeda dari nol. |
| B-19 | Aturan pembulatan, jumlah angka desimal, serta kapan kalkulasi dijalankan? | Hasil kalkulasi konsisten dan dapat direproduksi. |
| B-20 | Kategori sikap/kepribadian, pilihan penilaian, dan deskripsi baku apa yang digunakan? | Konfigurasi kategori dan nilai wali kelas. |
| B-21 | Kategori kehadiran apa saja, satuannya (hari/pertemuan), dan siapa sumber datanya? | Struktur rekap kehadiran. |
| B-22 | Apakah catatan pengembangan diri berupa teks bebas, daftar kegiatan, atau keduanya? Batas panjang dan aturan wajibnya? | UI, validasi, dan tata letak rapor. |

## B. Periode, alur, dan otorisasi

| ID | Pertanyaan untuk yayasan | Dampak desain/implementasi |
|---|---|---|
| B-23 | Apakah semester merupakan daftar tetap atau periode fleksibel? Dapatkah beberapa periode aktif bersamaan? | Model periode dan aturan aktivasi. |
| B-24 | Siapa yang boleh mengajukan nilai, memeriksa nilai, mengembalikan revisi, menyetujui, dan menerbitkan? Apakah wali kelas memeriksa nilai mapel atau hanya kelengkapan kelas? | Matriks izin dan transisi status. PRD menyebut alur guru → wali kelas/admin secara belum spesifik. |
| B-25 | Status dan tindakan apa yang tersedia setelah diajukan: dapat ditarik, ditolak, atau hanya revisi admin? | State machine workflow. |
| B-26 | Apakah persetujuan dilakukan per mapel/santri atau per rapor kelas? PRD menyebut pengajuan nilai dan pengajuan rapor kelas. | Entitas workflow dan unit status. |
| B-27 | Siapa yang dapat membuka periode, menutupnya, dan membuka kembali nilai? Apakah penutupan otomatis mengunci semua peran? | Kebijakan akses periode. |
| B-28 | Saat rapor terbit lalu dibuka kembali, apakah versi sebelumnya tetap dapat diunduh? Apakah perlu nomor revisi/alasan yang ditampilkan? | Penyimpanan artefak dan riwayat versi rapor. |
| B-29 | Apakah satu akun dapat memiliki banyak peran sekaligus dan bagaimana pergantian konteks peran dilakukan? | Model role-user dan UX. |
| B-30 | Siapa yang membuat akun, metode reset akses, dan apakah login memakai email, nomor HP, username, atau ID lain? | Autentikasi dan administrasi akun. |
| B-31 | Apakah ada kebutuhan pembatasan akses lintas unit/madrasah sejak MVP? | Isolasi tenant. PRD membolehkan MVP satu organisasi namun meminta desain tidak menghalangi ekspansi. |

## C. Master data dan migrasi

| ID | Pertanyaan untuk yayasan | Dampak desain/implementasi |
|---|---|---|
| B-32 | Identitas unik santri apa yang tersedia dan dijamin unik (NIS internal, NISN, lainnya)? Apakah boleh kosong? | Constraint duplikasi. |
| B-33 | Apakah data guru harus memiliki akun login? Apakah satu orang dapat memiliki beberapa profil/identitas? | Relasi users–teachers. |
| B-34 | Sumber data awal apa yang akan diimpor dan formatnya? Siapa yang membersihkan data? | Backlog impor; PRD menyebutnya tambahan, bukan kebutuhan wajib MVP. |
| B-35 | Kebijakan penghapusan/retensi data santri, guru, nilai, rapor, dan audit log? | Soft delete, arsip, dan akses histori. |
| B-36 | Apakah perubahan nama/identitas/kepala madrasah harus mempertahankan snapshot pada dokumen rapor lama? | Snapshot identitas historis. |

## D. Rapor dan keluaran

| ID | Pertanyaan untuk yayasan | Dampak desain/implementasi |
|---|---|---|
| B-10 | Mohon berikan template/foto rapor final yang disetujui, istilah final, ukuran kertas, orientasi, margin, dan aturan halaman. | Template PDF dan kriteria penerimaan belum dapat difinalkan tanpa contoh tersebut. |
| B-11 | Tanda tangan basah, citra tanda tangan, atau tanda tangan digital apa yang diperlukan? Jika berupa citra, siapa yang berwenang mengelolanya? | Blok tanda tangan dan keamanan aset. Tidak mengasumsikan tanda tangan digital tersertifikasi. |
| B-37 | Apakah rapor satu PDF per santri atau satu PDF gabungan per kelas? Perlu nomor dokumen/stempel? | Endpoint, pekerjaan render, dan penyimpanan PDF. |
| B-38 | Kapan tanggal rapor ditetapkan dan siapa nama/jabatan penandatangan yang dicetak? | Data penerbitan dan snapshot. |
| B-39 | Apakah PDF disimpan permanen atau dapat diregenerasi dari snapshot? Bagaimana retensi file? | Strategi arsip dan storage. |
| B-40 | Istilah “rata-rata”, “jumlah”, deskripsi, dan ringkasan yang terlihat pada contoh rapor memiliki definisi apa? | Semantik konten PDF. |

## E. Produk, operasional, dan penerimaan

| ID | Pertanyaan untuk yayasan | Dampak desain/implementasi |
|---|---|---|
| B-12 | Apakah ada beberapa madrasah/unit dalam satu yayasan dan apakah data pengguna/akademik dibagi atau dipisah? | Tenant boundary dan otorisasi. |
| B-13 | Apakah wali santri akan memiliki akun pada MVP? PRD menempatkan portal sebagai tahap lanjutan; konfirmasi agar ruang lingkup tidak berubah. | Auth dan akses publik. |
| B-14 | Apakah ujian online diperlukan? PRD menyatakan tidak termasuk MVP; jika berubah, perlu discovery tersendiri. | Perubahan ruang lingkup besar. |
| B-41 | Siapa pengguna pilot, berapa kelas/guru, dan perangkat/browser minimum? | Acceptance test dan validasi mobile. |
| B-42 | Hosting, domain, backup, pemulihan, pengelola operasional, serta batas ketersediaan yang diharapkan? | Rencana deployment dan prosedur operasional. |
| B-43 | Bahasa/kalender yang diperlukan: tanggal Hijriah, Masehi, atau keduanya? Zona waktu operasional? | Format tanggal dan konfigurasi waktu. |
| B-44 | Apakah notifikasi di dalam aplikasi, email, atau WhatsApp dibutuhkan pada MVP? | PRD memasukkan notifikasi ke tahap setelah MVP; konfirmasi ruang lingkup. |
| B-45 | Apakah PWA hanya perlu installable, atau perlu strategi cache tertentu? Data nilai tidak akan dianggap tersimpan offline tanpa konfirmasi server. | Manifest/service worker dan kebijakan cache. |
| B-46 | Kriteria performa/kapasitas dan batas waktu respons yang ingin dicapai pada hosting nyata? | Target terukur untuk pengujian tahap pilot. |

## Keputusan sementara untuk desain

- MVP satu organisasi operasional, dengan `organization_id` dapat disediakan pada domain data penting bila keputusan multi-unit mengharuskan isolasi. Detail batas tenant tetap perlu diputuskan.
- Seluruh rumus, rentang nilai, predikat, KKM, komponen wajib, dan kategori wali kelas disimpan sebagai konfigurasi berversi; tidak ada default akademik yang dianggap resmi.
- Nilai kosong disimpan sebagai `NULL`, bukan angka nol. Status khusus seperti tidak ikut ujian belum ditentukan.
- Tidak ada peringkat sampai yayasan menyetujui metode.
- Bank soal, portal wali santri, ujian online, notifikasi eksternal, pembayaran, dan aplikasi native berada di luar MVP sesuai PRD.
- Draft desain API dan model di dokumen lain adalah usulan untuk direview, bukan keputusan final yang mengubah aturan bisnis.
