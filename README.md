# Dewaloker Frontend

Ruang kerja admin untuk mengubah satu teks atau poster lowongan menjadi draf. Admin dapat membaca sumber, memeriksa enam isian, mengoreksi kesalahan, dan membuka kembali draf yang sudah disetujui.

## Menjalankan

Simpan ketiga repositori di direktori yang sama. Siapkan akun uji dan jalankan backend, PostgreSQL, serta AI mengikuti README dewaloker-be. Gunakan Node seri 22 sesuai .nvmrc.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000. NEXT_PUBLIC_API_URL menunjuk ke API Go, secara default http://localhost:8080. Gunakan hostname localhost untuk frontend dan API pada pengembangan lokal. Di lingkungan uji HTTPS, proxy mengarahkan /api/v1 ke backend pada origin yang sama.

## Panduan singkat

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
