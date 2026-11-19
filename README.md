# Dewaloker Frontend

Starter frontend untuk pengembangan Dewaloker. Halaman awal merupakan workspace developer dengan pemeriksaan status backend, database, dan layanan AI. Belum ada fitur produk atau alur autentikasi.

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, TanStack Query, React Hook Form, Zod, Lucide, Vitest, React Testing Library, ESLint, dan Prettier. Dependency dipin dan package-lock.json disimpan untuk instalasi yang konsisten. TypeScript 6 dan ESLint 9 dipilih agar sesuai dengan peer dependency tooling Next.js yang digunakan.

## Menjalankan

Gunakan Node.js 22.22.2 atau lebih baru dalam seri 22, sesuai .nvmrc.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000. Nilai NEXT_PUBLIC_API_URL default adalah http://localhost:8080. Variabel dengan awalan NEXT_PUBLIC masuk ke bundle browser, jadi hanya gunakan URL publik dan jangan letakkan secret di sana. Build ulang untuk mengubah nilainya pada produksi. Formulir URL pada halaman hanya mengubah target pemeriksaan di tab tersebut.

## Menjalankan seluruh stack

Clone ketiga repository sebagai folder sejajar:

```text
workspace/
  dewaloker-fe/
  dewaloker-be/
  dewaloker-ai/
```

Dari dewaloker-be, jalankan `docker compose up --build` untuk PostgreSQL, backend, dan AI. Jalankan frontend secara terpisah dengan npm run dev. Backend mengizinkan CORS dari http://localhost:3000 dan memeriksa AI melalui jaringan internal Compose.

## Pemeriksaan

```sh
npm run check
npm run test:coverage
npm run build
```

`check` menjalankan pemeriksaan TypeScript, ESLint, Vitest, dan format. Vitest memeriksa validasi URL, kontrak respons backend, kegagalan jaringan, dan status koneksi pada komponen. `npm run test:watch` menjalankan mode pengembangan. GitHub Actions menjalankan pemeriksaan, build Next.js, dan build image Docker pada push main dan pull request.

## Struktur

- src/app: App Router, layout, halaman workspace, dan GET /api/health.
- src/components: provider TanStack Query dan panel koneksi.
- src/lib: API client dan skema kontrak backend.
- src/test: setup React Testing Library.
- public/fonts: font Inter lokal dan lisensi OFL.

API client menggunakan pembatalan request, timeout tujuh detik, dan validasi Zod. Koneksi gagal ditampilkan sebagai belum terhubung. Readiness database dan AI berasal dari backend, bukan data tiruan.

## Container

```sh
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:8080 -t dewaloker-fe .
docker run --rm -p 127.0.0.1:3000:3000 dewaloker-fe
```

Image menggunakan output standalone Next.js dan proses non-root. Sesuaikan URL API dengan alamat yang dapat diakses browser pengguna. Dockerfile tidak menyalin file environment lokal.

QA visual melalui browser otomatis belum tersedia di lingkungan pengerjaan. Pengujian komponen dan build tidak menggantikan pemeriksaan layout desktop atau ponsel.
