# Wirocode

Website profil Wirocode, dibangun sebagai situs statis dengan Astro dan Tailwind
CSS 4. Semua konten publik harus dikonfirmasi sebelum dipublikasikan.

## Persyaratan

- Node.js `22.18.0` (lihat `.nvmrc`)
- npm 10 atau lebih baru

## Menjalankan proyek

```sh
npm ci
npm run dev
```

Perintah lain:

```sh
npm run check
npm run build
npm run preview
```

## Konten

Konten layanan, portofolio, dan testimoni berada di `src/content/` dan
divalidasi saat build. Gunakan `active: false` untuk menyembunyikan konten.
Testimoni harus memiliki `approved: true` setelah persetujuan pemilik. Jangan
menambahkan data klien, klaim, harga, gambar, tautan demo, atau kontak yang
belum dikonfirmasi.

Settings publik berada di `src/data/site.json`. Nomor WhatsApp menggunakan
format internasional tanpa `+` atau spasi, misalnya `628xxxxxxxxxx`; biarkan
`null` sampai nomor resmi disetujui.

## Progres dan pedoman

- [Pedoman pengerjaan](./PEDOMAN_PENGERJAAN.md)
- [Status pengerjaan](./STATUS_PENGERJAAN.md)
