# Wirocode

Website profil Wirocode, dibangun dengan Astro dan Tailwind CSS 4. Halaman
publik tetap statis di Cloudflare Pages; informasi layanan disimpan di Cloudflare
D1 dan dapat dikelola melalui panel admin.

## Persyaratan

- Node.js `22.23.4` (lihat `.nvmrc`)
- npm 10 atau lebih baru

## Menjalankan proyek

```sh
npm ci
npm run dev
```

`npm run dev` menjalankan build, migrasi D1 lokal, dan Cloudflare Pages Functions
agar `/api/admin/services` tersedia. Gunakan `npm run dev:astro` hanya untuk
pengembangan tampilan tanpa API/database.

## Pengelolaan layanan

Layanan dikelola di `/admin`; perubahan tersimpan di D1 dan langsung digunakan
oleh halaman publik tanpa mengubah kode atau membangun ulang situs. Panel dan API
admin harus dilindungi Cloudflare Access. API juga memverifikasi JWT Access
sebelum mengizinkan operasi data.

### Setup Cloudflare

1. Buat database dan ganti `database_id` contoh di `wrangler.jsonc`:

   ```sh
   npx wrangler login
   npx wrangler d1 create wirocode
   ```

2. Jalankan migrasi lokal atau remote:

   ```sh
   npm run db:migrate:local
   npm run db:migrate:remote
   ```

   Migrasi remote hanya setelah `database_id` diisi dengan ID database yang
   benar.

3. Pada pengaturan Cloudflare Pages, tambahkan D1 binding bernama `DB` untuk
   environment production dan preview.
4. Buat aplikasi Cloudflare Access dengan kebijakan allow untuk admin yang
   berwenang pada path `/admin*` dan `/api/admin*`.
5. Tambahkan variable `CF_ACCESS_TEAM_DOMAIN` (team domain Cloudflare Access)
   dan `CF_ACCESS_AUD` (audience tag aplikasi Access) pada environment Pages
   production dan preview.
6. Deploy Pages dengan build command `npm run build` dan output directory
   `dist`. Setelah konfigurasi selesai, admin mengelola layanan di
   `https://<domain>/admin`.

Untuk pengembangan lokal, salin `.dev.vars.example` menjadi `.dev.vars` dan
ganti passwordnya. File `.dev.vars` tidak masuk Git. Jalankan `npm run dev`,
buka `/admin`, lalu login menggunakan password lokal. Login lokal hanya
berfungsi melalui `localhost` atau `127.0.0.1`; deployment production tetap
memakai Cloudflare Access.

Untuk menjalankan halaman dan Pages Functions lokal:

```sh
npm run db:migrate:local
npm run dev:pages
```

`dev:pages` menjalankan migrasi lokal, membuat build, lalu menjalankan Wrangler
Pages. Perubahan tampilan memerlukan build ulang. Panel admin memerlukan JWT
Cloudflare Access; tanpa konfigurasi Access, endpoint admin menolak permintaan.

Konten portofolio dan testimoni tetap berada di `src/content/` dan divalidasi
saat build. Testimoni harus memiliki `approved: true` setelah persetujuan
pemilik. Jangan menambahkan data klien, klaim, harga, gambar, tautan demo, atau
kontak yang belum dikonfirmasi.

Settings publik berada di `src/data/site.json`. Nomor WhatsApp menggunakan
format internasional tanpa `+` atau spasi, misalnya `628xxxxxxxxxx`; biarkan
`null` sampai nomor resmi disetujui.

## Pemeriksaan dan pedoman

```sh
npm run check
npm run build
npm run preview
```

- [Pedoman pengerjaan](./PEDOMAN_PENGERJAAN.md)
- [Status pengerjaan](./STATUS_PENGERJAAN.md)
