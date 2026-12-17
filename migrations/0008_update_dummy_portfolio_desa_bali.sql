UPDATE portfolio
SET
  title = 'Portal Desa Sukamaju — Informasi Publik & Potensi Desa',
  image_url = '/portfolio/desa-sukamaju/preview.webp',
  demo_url = '/demo/desa-sukamaju/',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = '0a1b2c3d-0002-4000-8000-000000000002';

UPDATE portfolio
SET
  title = 'Bali Horizon — Katalog Paket Wisata & Booking Itinerary',
  description = 'Katalog agen wisata Bali modern dengan tampilan destinasi Nusa Penida, Ubud, dan Uluwatu, rincian itinerary per hari, serta tombol pemesanan cepat via WhatsApp.',
  image_url = '/portfolio/bali-horizon/preview.webp',
  demo_url = '/demo/bali-horizon/',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = '0a1b2c3d-0004-4000-8000-000000000004';
