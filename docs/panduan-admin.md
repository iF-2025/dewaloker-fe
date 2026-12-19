# Panduan Admin Dewaloker.id

Panduan ini untuk admin yang memproses materi lowongan di ruang kerja `/admin`. Aplikasi membuat draf enam kolom dari satu teks atau satu poster. Keputusan akhir ada pada admin. Tidak ada publikasi otomatis ke situs atau media sosial.

## Sebelum mulai

- Buka aplikasi lewat browser di laptop atau ponsel.
- Masuk dengan nama pengguna dan kata sandi akun admin uji. Jika sesi berakhir, aplikasi menampilkan halaman masuk lagi.
- Satu materi berisi satu lowongan.

## Alur kerja

### 1. Buat draf baru

1. Pilih **Draf baru** di menu.
2. Pilih jenis materi:
   - **Teks**: tempel teks lowongan, maksimal 10.000 karakter. Penghitung di bawah kotak menunjukkan jumlah karakter. Tombol **Isi contoh** mengisi teks contoh untuk mencoba.
   - **Poster**: pilih atau jatuhkan satu berkas JPG atau PNG, maksimal 5 MB. Pratinjau muncul sebelum diproses. Gunakan poster yang jelas dan tidak buram.
3. Pilih **Ekstrak ke draf**. Selama diproses, aplikasi menampilkan "Memproses materi…". Jangan menutup halaman sampai draf terbuka.

### 2. Periksa hasil ekstraksi

Halaman draf menampilkan dua bagian:

- **Rincian lowongan** (kiri): enam kolom, yaitu posisi, perusahaan, lokasi, persyaratan, tenggat lamaran, dan cara melamar.
- **Materi sumber** (kanan): poster atau teks asli, teks hasil OCR untuk poster, dan daftar kemungkinan duplikasi.

Cara memeriksa:

- Buka **Kutipan sumber** di bawah tiap kolom untuk melihat bagian materi yang menjadi dasar isian.
- Kolom bertanda **Belum ada kutipan sumber** tidak ditemukan pada materi dan dibiarkan kosong. Aplikasi tidak menebak. Isi manual hanya jika Anda sudah memastikan informasinya. Kolom itu lalu bertanda **Diisi manual oleh admin**.
- Kolom bertanda **isian dikoreksi** berarti Anda mengubah hasil ekstraksi.

### 3. Perbaiki penanda masalah

Kolom yang bermasalah menampilkan pesan merah di bawahnya. Contohnya:

| Penanda                  | Cara memperbaiki                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| Kolom wajib kosong       | Isi kolom dari materi sumber atau konfirmasi informasinya.                                  |
| Tenggat tidak valid      | Pilih tanggal yang valid dengan pemilih tanggal.                                            |
| Cara melamar tidak jelas | Cantumkan tujuan lamaran yang dapat dihubungi, misalnya email, tautan, atau nomor WhatsApp. |

Setelah mengubah kolom, pilih **Simpan perubahan**. Penyimpanan memperbarui pemeriksaan kemiripan. Pesan "Perubahan tersimpan." muncul saat berhasil.

### 4. Periksa kemungkinan duplikasi

Bagian **Kemungkinan duplikasi** mencantumkan lowongan lain dengan posisi, perusahaan, dan lokasi yang mirip beserta persentase kemiripan. Pilih salah satu untuk membukanya dan membandingkan.

Peringatan ini bersifat saran. Lowongan yang berbeda tidak ditolak, dan Andalah yang memutuskan.

### 4a. Saran AI (opsional)

Jika fitur diaktifkan, di bawah kolom muncul panel **Saran AI**. Pilih **Rapikan dengan AI** untuk mengirim teks sumber dan isian persyaratan serta cara melamar ke Gemini. Bandingkan saran dengan sumber sebelum menerapkannya.

- Saran **tidak mengubah isian** sebelum Anda memilih **Terapkan**. Pilih **Abaikan** untuk membuangnya.
- Setelah diterapkan, simpan perubahan seperti biasa, lalu periksa kembali sebelum menyetujui.
- Simpan perubahan terlebih dahulu jika ada isian yang belum tersimpan.
- Jika saran gagal (kuota habis, waktu habis, atau tidak sesuai sumber), pesan muncul dan Anda tetap bisa melanjutkan dengan isian sendiri.
- Panel tidak muncul bila fitur dimatikan. Alur utama tidak bergantung padanya.

### 5. Setujui draf

1. Pastikan semua perubahan sudah disimpan. Tombol **Setujui draf** aktif setelah tidak ada perubahan yang belum disimpan.
2. Pilih **Setujui draf**, baca konfirmasi, lalu pilih **Ya, setujui**.
3. Server memeriksa ulang kelengkapan dan format. Jika masih ada kekurangan, draf **tidak** disetujui dan aplikasi menunjukkan kolom yang harus diperbaiki.
4. Jika berhasil, status berubah menjadi **Disetujui** dan waktu persetujuan ditampilkan. Draf yang disetujui hanya bisa dibaca.

### 6. Buka kembali hasil

Di **Daftar draf**, gunakan filter **Semua**, **Draf**, atau **Disetujui**, atau cari berdasarkan posisi, perusahaan, atau lokasi. Pilih satu baris untuk membukanya lagi.

## Pesan yang mungkin muncul

| Pesan                         | Artinya                                | Yang dilakukan                                                               |
| ----------------------------- | -------------------------------------- | ---------------------------------------------------------------------------- |
| Teks lowongan masih kosong    | Kotak teks kosong atau hanya spasi.    | Tempel teks lowongan.                                                        |
| Teks melebihi 10.000 karakter | Teks terlalu panjang.                  | Potong bagian yang tidak perlu.                                              |
| Poster belum dipilih          | Mode Poster aktif tanpa berkas.        | Pilih satu JPG atau PNG.                                                     |
| Format berkas tidak didukung  | Berkas bukan JPG atau PNG.             | Ubah format gambar, lalu pilih ulang.                                        |
| Berkas poster kosong          | Berkas berukuran 0 byte.               | Pilih berkas yang dapat dibuka.                                              |
| Ukuran poster melebihi 5 MB   | Berkas terlalu besar.                  | Kecilkan atau kompres gambar.                                                |
| Koneksi terputus              | Jaringan atau server tidak terjangkau. | Periksa jaringan, lalu coba lagi. Materi yang sama tidak membuat draf ganda. |
| Draf sudah berubah (konflik)  | Draf diubah dari tempat lain.          | Pilih **Muat versi terbaru**, lalu ulangi koreksi.                           |

Jika poster sulit dibaca atau hasil OCR salah, kembali ke **Draf baru** dan tempel teks lowongan, atau perbaiki kolom secara manual.

## Catatan penting

- Perubahan yang belum disimpan akan memicu peringatan saat Anda meninggalkan halaman.
- Hasil ekstraksi selalu perlu ditinjau. Bandingkan setiap kolom dengan sumber sebelum menyetujui.
- Kata sandi dan materi pribadi tidak perlu dicatat di luar aplikasi. Kontak pribadi pada materi uji sebaiknya disamarkan.
