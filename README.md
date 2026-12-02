# Dewaloker Frontend

Portal publik untuk mencari lowongan, melihat lokasi kerja, dan menganalisis CV sendiri. Akun HR menerbitkan lowongan melalui ruang HR. Ruang admin meninjau draf hasil ekstraksi teks atau poster.

## Menjalankan

Simpan ketiga repositori di direktori yang sama. Siapkan akun uji dan jalankan backend, PostgreSQL, serta AI mengikuti README dewaloker-be. Gunakan Node seri 22 sesuai .nvmrc.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000. NEXT_PUBLIC_API_URL menunjuk ke API Go, secara default http://localhost:8080. Gunakan hostname localhost untuk frontend dan API pada pengembangan lokal. Di lingkungan uji HTTPS, proxy mengarahkan /api/v1 ke backend pada origin yang sama.

## Panduan singkat

Beranda publik ada di /. Pengunjung bisa melihat dan mencari lowongan di /lowongan serta membuka pin di /peta. Akun pencari kerja dan HR dibuat lewat /akun. Akun HR mengelola publikasi di /hr. /analisis-cv memerlukan sesi akun dan menerima PDF teks, DOCX, atau TXT. Ruang peninjauan admin tersedia di /admin.

Analisis CV menampilkan rekomendasi lowongan aktif. Pelamar dapat menyimpan keterampilan dan melihat riwayat pada /pelamar. Lamaran lewat Dewaloker dapat menyertakan keterampilan yang cocok jika pelamar memilihnya. Notifikasi kecocokan baru muncul pada tab Pelamar di /hr. Gunakan /komunitas untuk mengikuti akun atau memulai percakapan, lalu buka /chat untuk melanjutkan pesan.

### Peninjauan admin

1. Masuk memakai akun admin uji.
2. Buka **Draf baru** dan tempel teks hingga 10.000 karakter atau pilih satu JPG/PNG hingga 5 MB.
3. Periksa kutipan sumber dan kemungkinan duplikasi. Lengkapi posisi, perusahaan, lokasi, persyaratan, tenggat, dan tujuan lamaran.
4. Simpan koreksi, lalu pilih **Setujui draf** dan konfirmasi. Gunakan filter **Disetujui** untuk membuka hasilnya lagi.

## Pemeriksaan

```sh
npm run check
npm run test:coverage
npm run build
```

CI memeriksa TypeScript, ESLint, Prettier, Vitest, dan build. Pipeline pada main memublikasikan image dan menjalankan deploy sesuai konfigurasi GitHub Actions.

## Aset beranda

Foto di public/images/career-jakarta.webp dibuat dengan ImageGen bawaan menggunakan prompt berikut.

> Photorealistic editorial website hero photo for an Indonesian career and local jobs platform. A candid pedestrian-level scene of a young Indonesian professional in a neutral light overshirt carrying a canvas shoulder bag walking in a sunny modern mixed-use Jakarta district, glass offices and leafy street in the background. Realistic everyday working life, thoughtful positive neutral expression, warm daylight, nuanced emerald street greenery and warm cream stone. Landscape photo, around 4:3 crop, frame subject and street architecture together, subject slightly right of center, enough visual breathing room, suitable for right-side image area in a clean editorial landing page. No legible signage, lettering, graphics, UI, borders or watermarks.
