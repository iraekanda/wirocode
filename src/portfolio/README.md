# Modul Portofolio Wirocode (`src/portfolio`)

Seluruh kode, data metadata, dan aset gambar portofolio kini tersentralisasi rapi agar mudah ditambah, diubah, atau dihapus:

## Struktur Folder

- **`src/portfolio/`**
  - `types.ts` — Definisi tipe `PortfolioDemoMeta`, `PortfolioDemo`, dan `PortfolioProject`.
  - `metas.ts` — Auto-discovery metadata `items/*/meta.ts` (aman untuk client & admin panel).
  - `index.ts` — Auto-discovery route demo lengkap (`meta.ts` + `Demo.astro`) untuk `/demo/<slug>/`.
  - `renderer.ts` — Renderer kartu portofolio + filter kategori di homepage (`renderPortfolio`).
  - `items/<slug>/`
    - `meta.ts` — Slug, brand, judul, kategori, urutan, path gambar pratinjau, dan URL demo.
    - `Demo.astro` — Halaman live demo interaktif khusus proyek tersebut.
- **`public/portfolio/<slug>/`**
  - `preview.webp` — Tangkapan layar utama (desktop card preview).
  - `preview-mobile.webp` — Tangkapan layar mobile (mockup HP di pojok kartu).
  - Gambar tambahan di dalam halaman demo (mis. `hero.webp`, `office.webp`, dst.).

## Cara Menambah Portofolio Baru

1. **Buat folder aset:** `public/portfolio/<slug-baru>/` lalu isi `preview.webp`, `preview-mobile.webp`, dan foto pendukung demo.
2. **Buat folder kode:** `src/portfolio/items/<slug-baru>/` berisi `meta.ts` dan `Demo.astro`.
   - `index.ts` dan halaman `/demo/[slug]` akan otomatis mendeteksi folder baru tersebut saat build tanpa perlu mengedit routing manual.
3. **Publikasikan di beranda:** Buka `/admin` → menu **Portofolio** → klik tombol preset dari **"Preset Demo Terdaftar"** untuk mengisi judul, kategori, URL gambar, dan URL demo dalam 1 klik, lalu simpan.
