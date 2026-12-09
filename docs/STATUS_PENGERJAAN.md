# Status Pengerjaan Website Wirocode

Dokumen ini mencatat progres aktual berdasarkan tahapan di
[PEDOMAN_PENGERJAAN.md](./PEDOMAN_PENGERJAAN.md). Tahap hanya dinyatakan selesai
setelah kriteria penerimaannya diverifikasi.

## Ringkasan

- **Tahap aktif:** Tahap 4 — Halaman publik lainnya (belum dimulai)
- **Status keseluruhan:** Sedang dikerjakan
- **Stack:** Astro 7, Tailwind CSS 4, TypeScript strict, output statis
- **Node lokal saat mulai:** v22.18.0; proyek mengunci minimum Node 22.23.4
- **Bahasa:** Indonesia
- **Pengelolaan konten:** File konten di Git; CMS tidak ditambahkan
- **Git remote privat:** Belum tersedia; workspace ini belum menjadi repositori Git
- **Domain, nomor WhatsApp, email, layanan, portofolio, dan data profil:** Belum
  dikonfirmasi; tidak diterbitkan sebagai data contoh

## Progres per tahap

| Tahap | Status | Catatan |
| --- | --- | --- |
| 0. Fondasi dan lingkungan lokal | Terhambat sebagian | Instalasi, type-check, build, dan audit lulus. Belum ada Git remote privat; Node bawaan mesin masih 22.18.0, di bawah versi proyek. |
| 1. Keputusan produk dan skema konten | Sebagian | Bahasa Indonesia dan konten via Git ditetapkan sementara. Domain, pemilik konten, dan data layanan menunggu konfirmasi. |
| 2. Skema, konten, dan pengelolaan konten | Sebagian | Skema koleksi, validasi settings, dan state kosong dibuat; konten nyata belum tersedia. |
| 3. Layout, navbar, footer, dan beranda | Selesai | Implementasi beranda dan footer disetujui; check, build, dan pengujian lima viewport lulus. |
| 4. Halaman publik lainnya | Belum dimulai | Menunggu penyelesaian fondasi dan keputusan konten. |
| 5. WhatsApp, SEO, dan analytics | Terhambat | Helper dan komponen WhatsApp tersedia, tetapi tautan tidak dirender sampai nomor serta template terverifikasi di settings. Domain resmi belum tersedia; analytics tidak diaktifkan. |
| 6. Test, aksesibilitas, keamanan, dan performa | Belum dimulai | Dilakukan setelah irisan fitur awal stabil. |
| 7. Deploy dan kesiapan production | Terhambat | Memerlukan repositori remote, akun Cloudflare, domain, dan akses pemilik. |
| 8. Pascarilis | Terhambat | Memerlukan deployment production. |

## Keputusan dan hal yang perlu dikonfirmasi

| Topik | Keputusan/status | Dampak |
| --- | --- | --- |
| Bahasa rilis | Bahasa Indonesia | Semua teks UI awal menggunakan `src/i18n/ui.ts`. |
| CMS | Tidak ditambahkan; konten dikelola melalui Git | Menghindari backend autentikasi sebelum kebutuhan pemilik diketahui. |
| Domain/canonical | Menunggu pemilik | Sitemap, canonical, Open Graph final, dan konfigurasi production belum diaktifkan. |
| Kontak resmi | Menunggu pemilik | Tombol WhatsApp/email tidak ditampilkan sampai data valid tersedia. |
| Kanvas putih | Token alias `--color-canvas: #fff` disetujui | Warna ini sudah digunakan sebagai kanvas global; tidak menambah warna brand. |
| Teks lembut | `--color-ink-soft: #526077` | Nilai lebih gelap dipilih untuk kontras AA. |
| CTA WhatsApp saat settings kosong | Sembunyikan | CTA baru dirender jika nomor dan template tersedia; tidak ada tautan dummy. |
| Tombol kembali ke atas | Floating `fixed` disetujui sebagai pengecualian oleh pemilik | Tombol 44 px disembunyikan saat di posisi teratas dan muncul setelah halaman digulir; menggunakan anchor `#beranda`. |
| Layanan, harga, portofolio, testimoni, profil, dan sosial | Menunggu persetujuan pemilik | Bagian tanpa konten menggunakan state kosong; tidak ada fakta yang dikarang. |
| Runtime | Node 22.23.4 dikunci; minimum proyek `22.23.4` | Mengikuti kebutuhan versi Astro yang dipakai. Mesin kerja saat ini perlu diperbarui untuk menjalankan versi yang terkunci tanpa peringatan engine. |
| Indexing pratinjau Cloudflare Pages | `X-Robots-Tag: noindex` pada hostname `*.pages.dev` | Berlaku untuk URL project dan branch/version di `.pages.dev`; tidak memengaruhi domain kustom. |

## Catatan progres

### Inisialisasi

- Memeriksa pedoman dan memastikan workspace hanya berisi dokumen pedoman.
- Membuat fondasi Astro statis dengan Tailwind CSS 4, TypeScript strict, font
  lokal, skema Content Collections, dan settings tervalidasi.
- Membuat beranda awal dengan navigasi anchor, layanan/portofolio dinamis,
  bagian tentang, footer, dan tampilan kondisional testimoni yang disetujui.
- Menambahkan README untuk instalasi, perintah, dan aturan konten.
- `npm ci` berhasil; npm memberi peringatan engine karena executable npm bawaan
  masih berjalan pada Node 22.18.0.
- Dengan Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint),
  `npm run build` lulus, dan `npm audit` melaporkan 0 vulnerability.
- Build memberi peringatan bahwa koleksi layanan, portofolio, dan testimoni
  sengaja belum berisi konten. Peringatan tersebut tidak menggagalkan build.

### UI referensi — tahap pertama (header + hero)

- Mengganti header ke navigasi responsif; menu mobile memakai elemen native
  `<details>` agar tidak memerlukan JavaScript.
- Mengubah hero menjadi komposisi dua kolom dengan preview visual abstrak tanpa
  klaim metrik, label kapital, angka dekoratif, atau konten portofolio contoh.
- Menambahkan `Container`, `Section`, dan `Button` reusable; menambahkan helper
  serta komponen WhatsApp yang tidak merender tautan ketika settings kosong.
- Mengubah token kanvas dan `ink-soft` sesuai persetujuan.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless melalui Playwright pada lebar 360, 390, 768,
  1024, dan 1440 px: tidak ada scroll horizontal atau overflow teks hero; tepat
  satu H1; tinggi dua CTA hero 44 px dan 46 px. Menu mobile membuka empat tautan
  dan fokus keyboard menunjukkan outline. Server lokal merespons HTTP 200.
- Tahap ini hanya menyelesaikan header + hero. Bagian beranda lainnya dan
  migrasi styling yang terkait menunggu konfirmasi sebelum dikerjakan.

### UI referensi — tahap kedua (layanan)

- Mengubah bagian layanan ke layout responsif dengan `Section` dan `Container`;
  kartu layanan dipisahkan ke `ServiceCard.astro` dan tetap memakai collection
  aktif yang sudah tervalidasi.
- Tidak ada layanan aktif yang disediakan, sehingga state kosong tetap tampil;
  tidak ada kartu/harga contoh. Harga tanpa nilai memakai teks “Hubungi untuk
  penawaran” saat konten layanan nantinya tersedia. CTA WhatsApp pada kartu
  hanya tampil jika settings lengkap.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless pada 360, 390, 768, 1024, dan 1440 px: tidak ada
  scroll horizontal atau overflow teks hero/layanan; satu H1 tetap; warna judul
  layanan terhitung `#172554`; CTA hero tetap minimum 44 px; menu mobile dan
  fokus keyboard tetap berfungsi.

### UI referensi — tahap ketiga (keunggulan)

- Menambahkan section Keunggulan setelah layanan, dengan judul dan state kosong
  sampai poin keunggulan disetujui. Klaim dari referensi tidak dipakai.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless pada 360, 390, 768, 1024, dan 1440 px: tidak ada
  scroll horizontal atau overflow teks section; satu H1 tetap; warna heading
  `#172554`. Server lokal merespons HTTP 200.

### UI referensi — tahap keempat (portofolio)

- Mengubah bagian portofolio agar memakai `Section`, `Container`, dan token
  desain yang tersedia. Menghapus label kapital dekoratif dan styling warna
  khusus; kartu proyek tetap berasal dari konten aktif yang tervalidasi.
- Koleksi portofolio belum memiliki proyek yang dikonfirmasi, sehingga state
  kosong tetap tampil. Tidak ada proyek, gambar, kategori, atau klaim contoh.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless pada 360, 390, 768, 1024, dan 1440 px: HTTP 200,
  tanpa scroll horizontal, overflow section, atau teks terpotong; tepat satu
  H1 dan state kosong tampil di semua lebar.

### UI referensi — tahap kelima (tentang)

- Mengubah bagian tentang agar memakai `Section`, `Container`, dan token desain.
  Menghapus visual dekoratif, teks profil yang belum dikonfirmasi, serta tautan
  kontak yang tidak memiliki tujuan aktif.
- Informasi profil belum tersedia, sehingga bagian menampilkan state kosong
  yang jujur. Tidak ada klaim atau deskripsi perusahaan contoh.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless pada 360, 390, 768, 1024, dan 1440 px: HTTP 200,
  tanpa scroll horizontal, overflow section, atau teks terpotong; tepat satu
  H1 dan state kosong tampil di semua lebar.

### UI referensi — tahap keenam (CTA akhir)

- Menambahkan section CTA memakai `Section`, `Container`, dan token desain.
  Tombol WhatsApp menggunakan helper/settings yang sama dan hanya muncul bila
  nomor serta template resmi tersedia.
- Nomor/template belum dikonfirmasi; CTA menampilkan informasi kontak kosong
  dan tidak menghasilkan tautan palsu.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless pada 360, 390, 768, 1024, dan 1440 px: HTTP 200,
  tanpa scroll horizontal, overflow section, atau teks terpotong; tepat satu
  H1 dan state kontak kosong tampil di semua lebar, tanpa tautan eksternal.

### UI referensi — tahap ketujuh (footer)

- Mengubah footer untuk memakai komponen `Container` dan token desain; tautan
  kontak tetap berupa informasi kosong.
- Mark footer disamakan dengan header: huruf `W` kapital, ukuran, latar, garis,
  dan gaya tipografi sama.
- Memindahkan kembali-ke-atas menjadi tombol floating `fixed` setelah pemilik
  menyetujui pengecualian terhadap pedoman tanpa elemen fixed. Komponen
  `BackToTop` berada dekat awal urutan fokus, tersembunyi saat di posisi teratas,
  dan muncul setelah halaman digulir menuju `#beranda`.
- Ikon panah tombol memakai token `text-canvas`; warna terhitung putih
  (`rgb(255, 255, 255)`) pada semua lebar yang diuji.
- Node 22.23.4: `npm run check` lulus (0 error, 0 warning, 0 hint); `npm run
  build` lulus. Peringatan build hanya karena koleksi konten belum berisi data.
- Uji Microsoft Edge headless pada 360, 390, 768, 1024, dan 1440 px: HTTP 200,
  tanpa scroll horizontal; satu H1 pada konten utama; mark footer sama dengan
  header; tombol kembali-ke-atas tersembunyi di posisi teratas, muncul setelah
  scroll, tingginya 44 px, kembali ke atas saat diklik, outline fokus terlihat,
  dan fokus berpindah ke tautan beranda header.

## Langkah berikutnya

1. Sediakan Git remote privat dan gunakan Node 22.23.4 untuk menghilangkan
   hambatan Tahap 0.
2. Minta konfirmasi domain, kontak, daftar layanan, deskripsi profil, dan materi
   portofolio dari pemilik.
3. Tahap 3 selesai setelah footer dan tombol kembali-ke-atas disetujui pemilik.
4. Tunggu konfirmasi lingkup untuk memulai Tahap 4; jangan aktifkan CTA WhatsApp
   sebelum nomor dan template resminya tersedia.
