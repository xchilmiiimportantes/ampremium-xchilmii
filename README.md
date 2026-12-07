# Xchilmii Alight Motion Panel v8.0

## Fitur Utama
1. **Gratis & Tanpa Batas Kuota**: Semua pengguna langsung dapat membuat dan mengaktifkan Alight Motion VIP Pro tanpa batasan harian, tanpa kode VIP, dan tanpa payment gateway.
2. **Siap Deploy ke Vercel**: Struktur API Serverless (`/api/*`) dan konfigurasi `vercel.json` sudah dioptimalkan untuk deployment instan di Vercel (`*.vercel.app`).

## Cara Deploy ke Vercel
1. **Upload / Push ke GitHub** atau jalankan perintah `vercel --prod` melalui Vercel CLI.
2. **Atur Environment Variables di Dashboard Vercel** (`Settings -> Environment Variables`):
   - `NEXA_API_KEY`: API key Nexa gateway Anda (**Wajib**).
   - `VIP_SECRET_KEY`: Secret key acak untuk signature lisensi (opsional, otomatis memakai `NEXA_API_KEY` jika dikosongkan).
   - `TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY`: Kunci Cloudflare Turnstile (opsional, sudah ada default).
3. **Redeploy** proyek di Vercel setelah menyimpan Environment Variables.
