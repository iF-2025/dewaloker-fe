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

Panduan lengkap beserta daftar pesan galat ada di [docs/panduan-admin.md](docs/panduan-admin.md).

## Pemeriksaan

```sh
npm run check
npm run test:coverage
npm run build
```

CI memeriksa TypeScript, ESLint, Prettier, Vitest, dan build. Pipeline pada main memublikasikan image dan menjalankan deploy sesuai konfigurasi GitHub Actions.

## Aset visual

- [Jalan Sudirman, Jakarta](https://unsplash.com/photos/a-group-of-people-walking-down-a-sidewalk-next-to-tall-buildings-zCndZHYDVG0) oleh Pradamas Gifarry.
- [Bundaran HI, Jakarta](https://unsplash.com/photos/people-walking-on-street-during-daytime-FTm9yWZWN68) oleh Afif Ramdhasuma.
- [Menulis catatan di samping laptop](https://unsplash.com/photos/a-person-writing-on-a-notebook-next-to-a-laptop-mZuZAASFj2E) oleh Carter Hightower.

Ketiga foto disimpan dalam format WebP dan digunakan berdasarkan [Lisensi Unsplash](https://unsplash.com/license). Instrument Sans dan Instrument Serif memakai SIL Open Font License 1.1. Berkas lisensi ada di direktori public/fonts.
