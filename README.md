# MARFIN HAPP GET KEY

Sistem kode akses MARFIN STORE berbasis Vercel Functions + Upstash Redis.

## Environment Variables di Vercel
Tambahkan:
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `ADMIN_TOKEN` (buat token acak yang panjang dan rahasiakan)

Jangan memasukkan token ke file HTML atau mengunggah `.env` berisi rahasia ke GitHub.

## Deploy
1. Upload seluruh isi ZIP ini ke repository GitHub baru.
2. Import repository ke Vercel.
3. Tambahkan tiga Environment Variables di atas.
4. Deploy ulang.
5. Buka `/admin.html` untuk membuat key dan `/` untuk halaman pengguna.

## Batasan
Ini adalah sistem verifikasi kode akses website. Key tidak menghasilkan konfigurasi, akun, atau server proxy Happ. Agar dapat terhubung ke layanan Happ, pengguna tetap memerlukan konfigurasi/layanan dari penyedia yang sah. Verifikasi key pada website juga tidak otomatis mengunci akses di dalam aplikasi Happ.
