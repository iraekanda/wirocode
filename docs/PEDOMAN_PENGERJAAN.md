# Pedoman Pengerjaan Website Wirocode

Dokumen acuan produk dan cara kerja untuk menyelesaikan website company profile
Wirocode secara bertahap. Persyaratan produk berasal dari pedoman awal Wirocode;
urutan tahap, kriteria penerimaan, dan prosedur kerja di bawah ini membuat
pelaksanaannya konsisten dan dapat diperiksa.

> **Aturan penggunaan:** gunakan dokumen ini untuk ruang lingkup dan standar
> tetap. Gunakan [STATUS_PENGERJAAN.md](STATUS_PENGERJAAN.md) untuk checklist,
> keputusan yang belum ditetapkan, dan catatan hasil kerja. Jangan menandai
> pekerjaan selesai sebelum kriteria penerimaannya benar-benar diverifikasi.

> **Perubahan stack:** versi pedoman ini memakai **Astro + Tailwind CSS** dengan
> hasil build statis yang di-host di **Cloudflare Pages**. Pedoman sebelumnya
> memakai Laravel, Filament, dan MySQL. Seluruh rujukan ke Laravel, Blade,
> Filament, Livewire, Eloquent, migration, dan database di dokumen lama, kode,
> atau catatan status sudah tidak berlaku. Jangan mencampur dua stack dalam satu
> proyek.

## 1. Tujuan dan ruang lingkup

Website company profile Wirocode harus memperkenalkan layanan IT, membangun
kepercayaan calon klien, dan mengarahkan pengunjung untuk bertanya melalui
WhatsApp. Konten utama (layanan, paket, portofolio, kontak, teks hero) disimpan
sebagai file konten terstruktur di repositori, sehingga mengubahnya tidak
menyentuh logika komponen.

### Termasuk

- Halaman publik: beranda, daftar layanan, detail layanan, portofolio, tentang,
  dan kontak.
- Pengelolaan konten melalui file konten (Markdown/JSON) yang divalidasi skema.
  CMS berbasis web bersifat opsional dan ditentukan di Tahap 1.
- Tombol WhatsApp dengan pesan yang sesuai konteks layanan.
- SEO, aksesibilitas, responsivitas, keamanan, performa, pengujian, dan kesiapan
  operasional production.

### Tidak termasuk pada rilis awal

- Pemesanan dan pembayaran online.
- Login atau area klien.
- Integrasi billing seperti Paymenter.
- Backend dan database kustom, termasuk panel admin buatan sendiri.
- Form kontak yang menyimpan data pengunjung.

Fitur di luar lingkup hanya ditambahkan sebagai tahap atau modul tersendiri
setelah rilis awal, tanpa mencampurkannya dengan pekerjaan company profile.

## 2. Aturan kerja dan definisi selesai

### Siklus untuk setiap fitur

1. Baca pedoman, status proyek, dan kode yang berkaitan sebelum mengubah file.
2. Tentukan hasil yang dapat dilihat pengunjung atau pengelola konten, serta
   kriteria penerimaan, sebelum mulai mengimplementasikan.
3. Kerjakan satu irisan vertikal sampai berfungsi: skema konten, komponen,
   halaman/route, tampilan, dan pengujian yang relevan.
4. Gunakan pola, komponen, design token, dan helper yang sudah ada. Hindari
   duplikasi konten, angka harga, warna, atau konfigurasi.
5. Jalankan pemeriksaan paling kecil yang mencakup perubahan. Jalankan juga
   `npm run build` dan `npx astro check` bila kode, skema, atau konten berubah.
6. Periksa perubahan agar tidak menyertakan `.env`, kredensial, data klien, atau
   folder hasil build (`dist/`, `.astro/`, `node_modules/`).
7. Catat perubahan, hasil pemeriksaan, hambatan, dan langkah berikutnya di
   [STATUS_PENGERJAAN.md](STATUS_PENGERJAAN.md).

### Kriteria selesai untuk sebuah tahap

Suatu tahap baru boleh dinyatakan **selesai** jika:

- Semua hasil dan checklist tahap tersebut sudah terpenuhi.
- Kriteria penerimaan lolos, termasuk alur utama dan kasus gagal yang relevan.
- Tidak ada kesalahan baru pada test, build, atau pemeriksaan tipe terkait.
- Perubahan tidak merusak tahap yang sudah selesai.
- Instruksi penggunaan atau konfigurasi yang terdampak sudah diperbarui.
- Status, bukti pemeriksaan, dan keputusan yang masih terbuka sudah dicatat.

Jika ada kriteria yang bergantung pada akses atau keputusan yang belum tersedia,
biarkan tahap **terhambat** dan catat siapa/data/akses yang dibutuhkan. Jangan
mengganti bukti yang belum ada dengan asumsi atau menandai fitur produksi siap.

## 3. Prinsip produk

1. Data layanan, paket/harga, kontak, dan teks utama yang perlu diedit disimpan
   dalam file konten dan settings terpusat, bukan ditulis permanen di komponen.
2. Nilai desain menggunakan satu sumber kebenaran berupa design token.
3. Rancang dari layar ponsel ke atas; seluruh halaman tetap nyaman dipakai di
   tablet dan desktop.
4. Buat fondasi yang sederhana, aman, mudah diuji, dan layak dikembangkan untuk
   production. Utamakan HTML statis; JavaScript hanya bila benar-benar perlu.
5. Jangan membuat testimoni, hasil kerja, klaim, harga, alamat, atau kontak
   seolah-olah nyata jika belum dikonfirmasi pemilik.
6. Teks antarmuka disimpan dalam kamus bahasa (`src/i18n`), bukan disebar di
   komponen. Bahasa awal Indonesia; pilihan bahasa tambahan ditetapkan sebelum
   konten multilingual dibangun.
7. Semua isi repositori dan folder konten akan terbit ke publik. Jangan menaruh
   rahasia, data klien, atau catatan internal di dalamnya.

## 4. Stack dan fondasi yang dipakai

| Lapisan | Pilihan |
| --- | --- |
| Framework | Astro, output statis (`output: 'static'`), TypeScript mode strict |
| Styling | Tailwind CSS 4 melalui plugin Vite resmi `@tailwindcss/vite` |
| Interaktivitas | Komponen `.astro` dan JavaScript kecil; island React (`@astrojs/react`) hanya bila perlu, misalnya filter portofolio atau galeri |
| Konten | Astro Content Collections dengan skema Zod (Markdown/MDX/JSON) |
| Gambar | `astro:assets` (`<Image>`/`<Picture>`, sharp) |
| SEO | `@astrojs/sitemap` dan komponen SEO sendiri |
| Hosting | Cloudflare Pages (deploy otomatis dari Git), domain sendiri |
| Analytics | Cloudflare Web Analytics (opsional, setelah disetujui) |
| Versi kode | Git, repositori privat |
| Runtime pengembangan | Node.js LTS sesuai persyaratan versi Astro; dikunci lewat `.nvmrc` dan `engines` |

Gunakan versi stabil terbaru saat proyek diinisialisasi, lalu kunci pada
`package-lock.json`. Jangan menaikkan versi utama atau menambahkan library hanya
untuk preferensi pribadi; periksa kompatibilitas, kebutuhan fitur, dan dampak
pemeliharaannya terlebih dahulu.

Jangan mengubah ke `output: 'server'` atau menambahkan adapter SSR tanpa
keputusan tertulis di [STATUS_PENGERJAAN.md](STATUS_PENGERJAAN.md). Kebutuhan
dinamis ditambahkan sebagai modul terpisah (lihat Bagian 15).

### Struktur proyek

```text
wirocode/
├─ public/                  # favicon, robots.txt, _headers, _redirects, OG image
├─ src/
│  ├─ assets/               # gambar yang diproses astro:assets
│  ├─ components/           # Button, Section, ServiceCard, WorkCard, WhatsAppLink
│  ├─ content/
│  │  ├─ services/          # 1 file .md per layanan
│  │  ├─ portfolio/         # 1 file .md per proyek
│  │  └─ testimonials/      # 1 file .json per testimoni (hanya yang disetujui)
│  ├─ data/site.json        # settings: WhatsApp, kontak, sosial, teks hero, logo
│  ├─ i18n/                 # kamus teks UI (ui.ts) dan helper terjemahan
│  ├─ layouts/Base.astro    # head, SEO, header, footer
│  ├─ lib/                  # whatsapp.ts, content.ts (filter aktif + urutan), seo.ts
│  ├─ pages/                # index, layanan, portofolio, tentang, kontak, 404
│  ├─ styles/global.css     # Tailwind + @theme (design token)
│  └─ content.config.ts     # definisi collection dan skema Zod
├─ astro.config.mjs
└─ package.json
```

Struktur boleh disesuaikan bila ada alasan jelas, asalkan dicatat di status.

### Design token

Token Tailwind proyek berada di `src/styles/global.css` menggunakan `@theme`
(Tailwind CSS 4):

```css
@import "tailwindcss";

@theme {
  --color-brand: #1E3A8A;
  --color-brand-hover: #1E40AF;
  --color-brand-dark: #172554;
  --color-accent: #38BDF8;
  --color-surface: #F5F8FC;
  --color-ink: #0F172A;
  --color-ink-soft: #64748B;
  --color-line: #E2E8F0;
  --color-whatsapp: #25D366;
  --color-whatsapp-hover: #1EBE5A;
  --font-sans: "Plus Jakarta Sans Variable", "Inter", system-ui, sans-serif;
}
```

Jangan membuat `tailwind.config.js` duplikat tanpa kebutuhan yang jelas.

| Token | Nilai |
| --- | --- |
| `brand` | `#1E3A8A` |
| `brand-hover` | `#1E40AF` |
| `brand-dark` | `#172554` |
| `accent` | `#38BDF8` |
| `surface` | `#F5F8FC` |
| `ink` / `ink-soft` | `#0F172A` / `#64748B` |
| `line` | `#E2E8F0` |
| `whatsapp` / `whatsapp-hover` | `#25D366` / `#1EBE5A` |
| Font sans | Plus Jakarta Sans lokal, lalu Inter dan fallback sistem |

Jangan menambah warna di luar palet ini tanpa memperbarui pedoman dan token.
Tombol utama memakai warna brand; tombol WhatsApp selalu hijau. Hindari gradien
keras. Gradien gelap, jika diperlukan, hanya memakai transisi halus
`brand-dark` ke `brand`.

### Tipografi dan logo

- Gunakan Plus Jakarta Sans yang di-host lokal melalui paket
  `@fontsource-variable/plus-jakarta-sans`; pertahankan `font-display: swap`
  dan hanya impor subset yang diperlukan.
- H1: 32 px mobile / 48 px desktop, bobot 700.
- H2: 26 px mobile / 36 px desktop, bobot 700.
- H3: 20 px mobile / 24 px desktop, bobot 600.
- Isi: 16 px mobile / 16–18 px desktop; teks kecil: 14 px.
- Tinggi baris isi sekitar 1.6; judul 1.2–1.3.
- Tahap awal boleh memakai wordmark teks Wirocode. Siapkan varian terang, putih,
  favicon persegi, SVG, serta PNG 512×512 dan 1200×630 sebelum rilis.
- Sisakan ruang kosong sekeliling logo sekurangnya setinggi huruf “W”.

## 5. Struktur halaman dan standar konten

### Peta situs

| Halaman | URL | Konten minimum |
| --- | --- | --- |
| Beranda | `/` | Hero, layanan unggulan, keunggulan, portofolio, testimoni yang terverifikasi, CTA |
| Layanan | `/layanan` | Daftar layanan aktif |
| Detail layanan | `/layanan/{slug}` | Deskripsi, paket bila tersedia, FAQ singkat, CTA WhatsApp |
| Portofolio | `/portofolio` | Hasil kerja nyata atau demo yang jelas statusnya |
| Tentang | `/tentang` | Profil, nilai, dan keahlian yang telah dikonfirmasi |
| Kontak | `/kontak` | WhatsApp, email, area/alamat, dan jam respons yang telah dikonfirmasi |
| Tidak ditemukan | `/404` | Pesan jelas dan tautan kembali ke beranda |

Pengerjaan dapat dimulai dengan beranda dan anchor section. Namun, struktur
route serta slug harus memungkinkan halaman detail layanan memiliki URL dan
metadata sendiri. Halaman detail dibuat dengan `getStaticPaths()` dari konten
yang aktif; slug yang tidak ada atau konten nonaktif tidak dibuatkan halaman
sehingga menghasilkan 404.

### Susunan beranda

1. Navbar: wordmark, menu layanan/portofolio/tentang/kontak, CTA WhatsApp.
2. Hero: satu kalimat manfaat, subjudul, CTA WhatsApp dan “Lihat Layanan”.
3. Layanan: kartu dengan ikon, nama, deskripsi, harga mulai bila telah
   dikonfirmasi, serta tautan bertanya.
4. Keunggulan Wirocode: tiga sampai empat poin yang benar.
5. Portofolio: dua sampai tiga hasil kerja atau demo yang tersedia.
6. Testimoni: hanya tampilkan yang benar dan disetujui; jika belum ada,
   sembunyikan bagian ini.
7. CTA akhir: latar navy dan tombol WhatsApp.
8. Footer: navigasi, kontak, media sosial, dan hak cipta.

### Aturan penulisan

- Gunakan Bahasa Indonesia yang jelas, ringkas, dan mudah dipahami calon klien.
- Terangkan apa yang didapat, untuk siapa layanan dibuat, estimasi pengerjaan
  bila valid, dan harga awal bila sudah disetujui.
- Gunakan judul yang berorientasi manfaat, bukan klaim yang belum terbukti.
- Jika harga belum diputuskan, tampilkan “Hubungi untuk penawaran”.
- Jangan menerbitkan teks contoh, data seed, testimoni, portofolio, atau nomor
  kontak palsu pada situs publik.

## 6. Model konten dan pengelolaan konten

Tidak ada database. Konten berada di `src/content/` dan `src/data/`, dibaca saat
build, dan divalidasi oleh skema Zod di `src/content.config.ts`. Konten yang
melanggar skema harus membuat build gagal dengan pesan yang jelas, jangan
melonggarkan skema hanya agar build lulus.

| Collection | Lokasi | Field utama |
| --- | --- | --- |
| `services` | `src/content/services/*.md` | `name`, `summary`, `icon`, `image`, `startingPrice` (opsional), `order`, `active`, `metaTitle`, `metaDescription`, `packages[]` (`name`, `price`, `features[]`, `featured`, `order`, `active`); isi Markdown berisi deskripsi dan FAQ |
| `portfolio` | `src/content/portfolio/*.md` | `title`, `image`, `description`, `demoUrl`, `category`, `order`, `active` |
| `testimonials` | `src/content/testimonials/*.json` | `name`, `company`, `content`, `photo`, `order`, `active` |
| Settings | `src/data/site.json` | nomor dan template WhatsApp, email, alamat, sosial media, teks hero, logo, URL situs |

Aturan penyimpanan:

- Slug berasal dari nama file: huruf kecil, dipisah tanda hubung, stabil, dan
  tidak diganti diam-diam. Perubahan slug harus disertai redirect di
  `public/_redirects`.
- Gunakan `active` dan `order` untuk publikasi dan pengurutan; jangan menghapus
  konten hanya untuk menyembunyikannya. Pemfilteran dan pengurutan dilakukan di
  satu helper (`src/lib/content.ts`), bukan diulang di setiap halaman.
- Simpan nomor WhatsApp dengan format internasional tanpa `+` atau spasi,
  misalnya `628xxxxxxxxxx`, dan validasi formatnya di skema settings.
- Simpan gambar konten di `src/assets/` agar diproses `astro:assets`. Folder
  `public/` hanya untuk file yang harus memakai nama tetap (favicon, OG image,
  robots).
- Beri teks alternatif untuk setiap gambar sebagai field wajib di skema.
- Settings tidak boleh berisi rahasia. Variabel lingkungan yang dibaca klien
  harus berawalan `PUBLIC_` dan dianggap publik.

### Pengelolaan konten

- **Default:** konten diubah melalui file di Git (commit atau pull request).
  Cloudflare Pages membangun dan menerbitkan ulang secara otomatis.
- **Opsional, keputusan terbuka (Tahap 1):** panel web berbasis Git seperti
  Decap CMS di `/admin`, bila pemilik perlu mengedit tanpa menyentuh kode.
  Opsi ini memerlukan backend autentikasi Git (misalnya OAuth GitHub) dan
  menambah kompleksitas. Jangan diimplementasikan sebelum keputusan dicatat.
  Jika dipilih: konfigurasi CMS harus selaras dengan skema Zod, hanya akun yang
  disetujui yang dapat masuk, tidak ada registrasi publik, dan `/admin` tidak
  diindeks mesin pencari.

Laravel, Filament, dan panel admin buatan sendiri tidak digunakan.

## 7. WhatsApp

Gunakan format:

```text
https://wa.me/{nomor_internasional}?text={pesan_ter-encode}
```

- Nomor dan template diambil dari `src/data/site.json` melalui satu helper
  (`src/lib/whatsapp.ts`) dan satu komponen `WhatsAppLink`, tidak ditulis
  permanen di halaman.
- Pesan layanan harus menyertakan nama layanan, contohnya:
  “Halo Wirocode, saya tertarik dengan layanan {nama layanan}.”
- Encode pesan dengan `encodeURIComponent` di helper agar spasi, simbol, dan
  karakter Indonesia tetap valid.
- Sediakan tautan pada navbar, hero, kartu/detail layanan, CTA akhir, dan tombol
  mengambang yang tidak menghalangi konten.
- Tautan eksternal memakai `target="_blank"` bersama `rel="noopener noreferrer"`.
- Tombol memiliki label yang dapat dipahami pembaca layar.
- Catat klik WhatsApp per lokasi/layanan hanya bila analytics yang dipilih
  mendukung event dan sudah dikonfigurasi; jangan mengirim data pribadi ke
  analytics.

## 8. UI, responsivitas, dan aksesibilitas

- Lebar konten maksimum sekitar 1200 px, rata tengah; padding 16 px mobile dan
  24–32 px desktop.
- Jarak antarseksi sekitar 64 px mobile dan 96 px desktop.
- Variasikan permukaan putih dan `surface`; gunakan `brand-dark` untuk hero/CTA
  gelap.
- Breakpoint Tailwind: sm 640, md 768, lg 1024, xl 1280 px. Mulai dari tampilan
  mobile.
- Bangun UI dari komponen `.astro` yang dapat dipakai ulang (tombol, seksi,
  kartu); jangan menyalin blok markup yang sama ke banyak halaman.
- Tombol minimum 44 px, radius `rounded-lg`, status hover, fokus, dan disabled
  yang terlihat.
- Kartu layanan: permukaan putih, border `line`, bayangan ringan, transisi
  seperlunya.
- Bila suatu saat ada form, form memiliki label, validasi, error yang dekat
  dengan field, dan fokus jelas.
- Hormati `prefers-reduced-motion`; transisi sekitar 150–250 ms, tanpa animasi
  yang mengganggu.
- Targetkan WCAG AA: kontras teks, navigasi keyboard, alt text gambar, elemen
  interaktif berlabel, fokus terlihat, HTML semantik, dan satu H1 per halaman.

## 9. SEO dan performa

### SEO

- Setiap halaman mempunyai title unik (sekitar maksimal 60 karakter) dan meta
  description unik (sekitar maksimal 155 karakter).
- Layanan mengambil metadata dari frontmatter; fallback untuk halaman lain tetap
  unik dan masuk akal. Satu komponen SEO di `Base.astro` menangani semuanya.
- Sediakan Open Graph/Twitter Card dengan judul, deskripsi, dan gambar 1200×630.
- Slug huruf kecil, dipisah tanda hubung, stabil, dan tidak berubah diam-diam.
- Atur `site` di `astro.config.mjs` dengan domain final, lalu sediakan
  `sitemap` melalui `@astrojs/sitemap` dan `robots.txt`.
- Deployment pratinjau (preview) tidak boleh terindeks; atur header
  `X-Robots-Tag: noindex` untuk domain `*.pages.dev` melalui `public/_headers`.
- Tambahkan canonical URL, JSON-LD `Organization`/`LocalBusiness` di beranda,
  dan `Service` untuk detail layanan.
- Setelah domain live, daftarkan Search Console, submit sitemap, dan siapkan
  Google Business Profile bila relevan.

### Performa

- Gunakan `<Image>`/`<Picture>` dari `astro:assets` agar gambar menjadi WebP/AVIF
  dengan ukuran sesuai; beri dimensi eksplisit untuk mencegah layout shift.
- Lazy-load gambar non-hero; gambar utama yang tampil di awal memakai
  `loading="eager"` dan `fetchpriority="high"`.
- Host font secara lokal dan minimalkan JavaScript serta library yang tidak
  diperlukan. Halaman statis tanpa island seharusnya tidak mengirim JavaScript
  framework; bila memakai island React, gunakan `client:visible` atau
  `client:idle` alih-alih `client:load` kecuali ada alasan.
- Aset hasil build Astro di `/_astro/` bernama hash; beri cache header jangka
  panjang (`immutable`) melalui `public/_headers`. Kompresi dan CDN ditangani
  Cloudflare.
- Ukur Lighthouse mobile; target lebih dari 90 untuk Performance dan SEO. Catat
  URL, perangkat/profil pengukuran, dan hasil agar perbandingannya konsisten.

## 10. Keamanan dan privasi

### Aplikasi

- Situs statis tidak memproses input pengunjung di server. Tetap hindari
  `set:html` untuk konten yang tidak sepenuhnya dipercaya; Astro meng-escape
  ekspresi secara otomatis, jangan dilewati tanpa alasan.
- Jika konten Markdown/MDX dikelola banyak orang, tinjau perubahan lewat pull
  request sebelum digabung ke branch production.
- Batasi skrip pihak ketiga (analytics, widget) seminimal mungkin dan catat
  setiap penambahan beserta alasannya.
- Tidak ada form kontak pada rilis awal. Bila ditambahkan nanti, bangun sebagai
  modul terpisah dengan validasi, perlindungan spam (misalnya Cloudflare
  Turnstile), dan kebijakan penyimpanan data yang jelas.
- Tidak boleh ada akun, token, atau kredensial contoh di repositori.

### Konfigurasi dan operasi

- Production: HTTPS penuh (otomatis di Cloudflare), redirect HTTP ke HTTPS, dan
  domain utama yang konsisten (dengan/tanpa `www`) melalui satu redirect.
- Jangan commit `.env`, token, password, key, atau data pribadi. Hanya variabel
  `PUBLIC_` yang boleh dipakai di kode klien.
- Atur header keamanan di `public/_headers`: HSTS, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, pembatasan framing
  (`frame-ancestors`/`X-Frame-Options`), dan Content-Security-Policy yang sudah
  diuji agar tidak memblokir skrip dan gaya yang dihasilkan Astro.
- Jalankan `npm audit` secara berkala dan tangani temuan berdasarkan tingkat
  risiko dan kompatibilitas.
- Aktifkan 2FA pada akun GitHub dan Cloudflare; batasi akses repositori dan
  proyek Cloudflare pada orang yang memerlukan. Lindungi branch production
  (wajib pull request bila lebih dari satu kontributor).

## 11. Bahasa dan konten multi-bahasa

Keputusan awal: Bahasa Indonesia. Semua teks UI tetap memakai kamus bahasa di
`src/i18n/ui.ts`, bukan teks yang disebar langsung di komponen.

Jika ID/EN dipilih sebelum konten dibangun, siapkan sejak awal:

- Konfigurasi `i18n` bawaan Astro (`defaultLocale: 'id'`, `locales: ['id', 'en']`,
  tanpa prefiks untuk bahasa default) dan kamus UI per bahasa.
- Struktur konten per bahasa (misalnya subfolder `id/` dan `en/` pada setiap
  collection atau field `lang`) dengan skema yang sama.
- URL bahasa, misalnya `/en/...`, tag `hreflang`, dan pengalih bahasa di navbar.
- Pengujian fallback ketika terjemahan belum tersedia.

Jangan setengah menerapkan pilihan bahasa atau mencampur string UI di komponen.
Catat keputusan bahasa pada [STATUS_PENGERJAAN.md](STATUS_PENGERJAAN.md).

## 12. Tahapan pengerjaan dan kriteria penerimaan

Kerjakan berurutan. Tahap yang bergantung pada data, kredensial, atau keputusan
pemilik tetap berstatus terhambat sampai dependensinya tersedia.

### Tahap 0 — Fondasi dan lingkungan lokal

**Hasil:** proyek Astro dapat dipasang, dibuild, dan dijalankan secara konsisten.

- [ ] Buat proyek Astro baru (TypeScript strict) dan integrasikan Tailwind CSS 4
  melalui `@tailwindcss/vite`. Folder Laravel awal tidak dilanjutkan: arsipkan
  atau hapus, dan catat keputusannya di status.
- [ ] Versi Node dikunci (`.nvmrc`, `engines`) dan dependency terkunci di
  `package-lock.json`.
- [ ] Skrip tersedia: `dev`, `build`, `preview`, dan pemeriksaan tipe
  (`astro check`).
- [ ] `.gitignore` mencakup `node_modules/`, `dist/`, `.astro/`, dan `.env*`;
  repositori privat sudah dibuat.
- [ ] `npm run build` dan `npx astro check` lulus pada proyek awal.
- [ ] Instruksi instalasi dan perintah umum ada di README.

**Terima jika:** pengembang lain dapat clone repositori, menjalankan `npm ci`,
`npm run dev`, dan `npm run build` tanpa mengandalkan file lokal yang tidak
terdokumentasi.

### Tahap 1 — Keputusan produk dan skema konten

**Hasil:** keputusan konten penting dan rancangan skema disetujui sebelum
dibutuhkan publik.

- [ ] Putuskan bahasa rilis, domain/lingkungan target, dan pemilik konten.
- [ ] Putuskan cara pengelolaan konten: edit file via Git saja, atau tambahkan
  CMS web (Decap CMS). Catat alasan dan konsekuensinya.
- [ ] Konfirmasi layanan, deskripsi, harga atau kebijakan “hubungi”, dan urutan.
- [ ] Rancang skema Zod, field wajib/opsional, dan format settings beserta aturan
  fallback untuk konten yang belum ada.
- [ ] Tentukan kebijakan slug, publikasi (`active`), gambar, dan redirect.

**Terima jika:** skema dapat divalidasi, build berhasil dengan collection kosong,
dan tidak ada konten palsu yang dibutuhkan untuk menampilkan halaman kosong
dengan aman.

### Tahap 2 — Skema, konten, dan pengelolaan konten

**Hasil:** semua konten yang dipakai publik dibaca dari collection dan settings
yang tervalidasi.

- [ ] Implementasikan `src/content.config.ts` untuk layanan, portofolio,
  testimoni, dan settings sesuai Bagian 6.
- [ ] Implementasikan helper kueri (`src/lib/content.ts`) yang menyaring `active`
  dan mengurutkan dengan `order`.
- [ ] Masukkan konten nyata hanya setelah dikonfirmasi pemilik; gunakan state
  kosong yang layak sebelum itu.
- [ ] Jika CMS web dipilih: konfigurasi CMS selaras dengan skema, autentikasi
  hanya untuk akun yang disetujui, `/admin` tidak diindeks.
- [ ] Dokumentasikan cara menambah/mengubah/menyembunyikan konten di README.

**Terima jika:** konten yang melanggar skema membuat build gagal dengan pesan
jelas; konten nonaktif tidak muncul di halaman mana pun; perubahan konten
terlihat setelah build; jika CMS dipakai, hanya akun sah yang dapat menulis.

### Tahap 3 — Layout, navbar, footer, dan beranda

**Hasil:** beranda selesai dan seluruh konten yang ditampilkan berasal dari
collection/settings atau komponen UI yang memang statis.

- [ ] Buat `Base.astro` semantik, metadata dasar, navbar, footer, dan CTA.
- [ ] Implementasikan hero, layanan unggulan, keunggulan, portofolio, testimoni
  kondisional, dan ajakan akhir.
- [ ] Terapkan token brand, font lokal, spacing, dan komponen responsif.
- [ ] Uji keadaan kosong, gambar opsional, teks panjang, dan data nonaktif.

**Terima jika:** beranda nyaman pada mobile/tablet/desktop, hanya memiliki satu
H1, tidak menunjukkan testimoni palsu, dan konten dari collection tampil benar.

### Tahap 4 — Halaman publik lainnya

**Hasil:** semua URL pada peta situs berfungsi dengan konten aktif dan state
kosong/404 yang layak.

- [ ] Daftar layanan dan halaman detail berdasarkan slug (`getStaticPaths`).
- [ ] Daftar portofolio dan tautan demo yang aman.
- [ ] Halaman tentang menggunakan profil/keahlian yang sudah dikonfirmasi.
- [ ] Halaman kontak menampilkan hanya kanal kontak yang sudah dikonfirmasi.
- [ ] Halaman `404.astro` yang jelas.
- [ ] Tambahkan FAQ layanan hanya jika kontennya disetujui.

**Terima jika:** setiap route memiliki navigasi, metadata dasar, layout konsisten,
dan status 404 yang benar untuk slug tidak ditemukan atau konten nonaktif.

### Tahap 5 — WhatsApp, SEO, dan analytics

**Hasil:** seluruh CTA siap mengarahkan calon klien dan setiap halaman publik
memiliki kebutuhan SEO dasar.

- [ ] Helper dan komponen WhatsApp mengambil nomor/template dari settings;
  encoding dan pesan layanan sudah diuji.
- [ ] Tempatkan CTA di semua lokasi yang ditentukan, termasuk floating button.
- [ ] Lengkapi title, description, canonical, Open Graph/Twitter, dan alt text.
- [ ] Tambahkan sitemap, robots, JSON-LD, serta hreflang bila multi-bahasa dipilih.
- [ ] Pastikan deployment pratinjau tidak terindeks (`_headers`).
- [ ] Analytics (bila disetujui) aktif hanya setelah properti/consent yang
  diperlukan dikonfigurasi.

**Terima jika:** nomor/pesan yang teruji benar, tautan tetap valid dengan
karakter Indonesia, semua halaman dapat di-crawl sesuai status lingkungan, dan
event tidak membocorkan data pribadi.

### Tahap 6 — Test, aksesibilitas, keamanan, dan performa

**Hasil:** seluruh fungsi utama dan batas keamanan/UX terverifikasi.

- [ ] Tambahkan test (misalnya Vitest) untuk helper WhatsApp, penyaringan dan
  pengurutan konten, skema konten, serta pembuatan slug/404.
- [ ] Jalankan test, `astro check`, `npm run build`, dan `npm audit`.
- [ ] Periksa tautan internal/eksternal pada hasil build; tidak ada tautan mati.
- [ ] Periksa tampilan mobile/tablet/desktop dan navigasi keyboard.
- [ ] Uji label, fokus, alt, kontras WCAG AA, dan reduced motion.
- [ ] Periksa header keamanan dan CSP pada hasil deploy pratinjau.
- [ ] Ukur Lighthouse mobile dan optimalkan gambar/font/JavaScript berdasarkan
  bukti.

**Terima jika:** pemeriksaan lulus tanpa regresi; masalah yang diterima atau
belum selesai ditulis dengan dampak dan mitigasinya. Target Lighthouse mobile
Performance dan SEO di atas 90 harus tercapai atau deviasi disetujui serta dicatat.

### Tahap 7 — Deploy dan kesiapan production

**Hasil:** situs live di Cloudflare Pages melalui konfigurasi aman dan bisa
dipulihkan.

- [ ] Hubungkan repositori Git ke Cloudflare Pages; build command
  `npm run build`, output directory `dist`, versi Node ditetapkan.
- [ ] Tentukan branch production dan pastikan setiap branch/PR lain menghasilkan
  deployment pratinjau yang tidak terindeks.
- [ ] Hubungkan domain kustom, atur DNS, dan pastikan HTTPS serta redirect domain
  utama berfungsi.
- [ ] Terapkan `public/_headers` (keamanan, cache, noindex preview) dan
  `public/_redirects` bila diperlukan.
- [ ] Verifikasi beranda, semua halaman utama, 404, gambar, tombol WhatsApp,
  sitemap, robots, dan status HTTPS di production.
- [ ] Siapkan monitoring uptime dan prosedur rollback; uji rollback ke deployment
  sebelumnya minimal sekali.
- [ ] Dokumentasikan akses (GitHub, Cloudflare, registrar domain) dan prosedur
  perubahan konten untuk pemilik.

**Terima jika:** checklist rilis pada Bagian 13 lulus di production; tidak ada
rahasia di repo; rollback terbukti berhasil; pemilik menerima akses dan prosedur
operasional.

### Tahap 8 — Pascarilis

**Hasil:** situs terindeks dan operasinya dipantau.

- [ ] Daftarkan domain ke Google Search Console dan kirim sitemap.
- [ ] Buat/rapikan Google Business Profile bila relevan dan data telah disetujui.
- [ ] Aktifkan analytics yang disetujui serta pantau event CTA.
- [ ] Pantau uptime, build/deploy, tautan WhatsApp, SSL, dan masa berlaku domain.
- [ ] Tinjau konten dan performa berdasarkan data nyata; catat backlog berikutnya.

**Terima jika:** pemilik mengetahui dashboard, notifikasi, dan cara meminta
perubahan; tindak lanjut mempunyai prioritas dan kriteria selesai.

## 13. Gerbang rilis

Rilis tidak dianggap siap sebelum seluruh kelompok berikut diverifikasi.

### Konten dan tampilan

- [ ] Teks, layanan, harga, dan kontak sudah final dan disetujui.
- [ ] Logo, favicon, dan gambar Open Graph tersedia.
- [ ] Chrome, Safari, dan Firefox diuji pada mobile, tablet, serta desktop.
- [ ] Tidak ada gambar rusak, tautan mati, atau konten placeholder.

### Fungsi

- [ ] Semua tombol WhatsApp menggunakan nomor dan pesan yang benar.
- [ ] Layanan dapat ditambah, diubah, diurutkan, dan disembunyikan melalui
  konten (atau CMS bila dipilih) dan hasilnya terlihat setelah deploy.
- [ ] Route utama, slug invalid/nonaktif, dan state kosong diuji.

### SEO dan performa

- [ ] Title dan description unik tersedia di setiap halaman.
- [ ] Sitemap, robots, canonical, metadata sosial, dan structured data benar.
- [ ] Deployment pratinjau tidak terindeks; domain production dapat diindeks.
- [ ] Lighthouse mobile Performance dan SEO di atas 90 atau deviasinya disetujui.

### Keamanan dan operasi

- [ ] Tidak ada kredensial atau data pribadi di Git; hanya variabel `PUBLIC_`
  yang dipakai di kode klien.
- [ ] HTTPS redirect dan header keamanan aktif.
- [ ] 2FA aktif pada akun GitHub dan Cloudflare.
- [ ] Monitoring uptime aktif dan penerima notifikasi jelas.
- [ ] Prosedur deploy, rollback, dan pemulihan diketahui pemilik/penanggung jawab.
- [ ] Salinan repositori tersedia di lokasi terpisah (mirror atau klon cadangan).

## 14. Deploy dan pemeliharaan

### Lingkungan

| Lingkungan | Penggunaan |
| --- | --- |
| Lokal | Pengembangan (`npm run dev`); tanpa kredensial produksi |
| Preview | Deployment otomatis per branch/PR di Cloudflare Pages; uji penerimaan, tidak diindeks |
| Production | Website publik pada domain utama dari branch production |

### Urutan deploy production

1. Pastikan perubahan ada di Git serta `npm run build`, `astro check`, dan test
   yang relevan lulus.
2. Buka pull request ke branch production dan periksa deployment pratinjau.
3. Gabungkan ke branch production setelah pemeriksaan pratinjau lolos.
4. Cloudflare Pages membangun dan menerbitkan otomatis; pantau hasil build.
5. Jalankan smoke test halaman publik, 404, gambar, sitemap, dan WhatsApp.
6. Pantau uptime; lakukan rollback jika pemeriksaan kritis gagal.

### Rollback

- Cepat: aktifkan kembali deployment sebelumnya yang berhasil dari dashboard
  Cloudflare Pages.
- Permanen: `git revert` pada commit bermasalah, lalu deploy ulang melalui alur
  normal.
- Catat penyebab dan tindakan perbaikan di
  [STATUS_PENGERJAAN.md](STATUS_PENGERJAAN.md).

### Cadangan dan pemantauan

- Repositori Git adalah sumber kebenaran konten dan kode; simpan salinan
  cadangan (mirror atau klon) di lokasi terpisah.
- Dokumentasikan konfigurasi di luar repo (pengaturan Cloudflare Pages, DNS,
  registrar domain) agar dapat dibangun ulang.
- Pantau uptime dengan notifikasi kepada penanggung jawab.
- Pastikan perpanjangan domain dan sertifikat SSL otomatis aktif.

## 15. Pengembangan setelah rilis

Fitur berikut adalah backlog terpisah, bukan syarat rilis company profile:

- Blog/artikel untuk SEO (collection baru di Content Collections).
- Katalog paket website siap pakai dengan demo.
- Form permintaan penawaran (Cloudflare Pages Functions + Turnstile) bila
  benar-benar diperlukan.
- Panel CMS web bila belum dipilih pada rilis awal.
- Login klien, order online, dan integrasi billing sebagai sistem terpisah.
- Bahasa tambahan jika tidak dipilih pada fondasi.
- Chatbot atau WhatsApp API.

Setiap fitur baru memerlukan ruang lingkup, risiko data/keamanan, kriteria
penerimaan, serta keputusan prioritas tersendiri sebelum implementasi.
