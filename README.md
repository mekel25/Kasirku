# KasirKu — Sistem Kasir POS & Pencatatan Keuangan Full-Stack (PostgreSQL RLS)

Aplikasi web full-stack untuk **Kasir Point of Sale (POS)**, **Manajemen Produk & Stok**, serta pencatatan **pemasukan & pengeluaran** (Harian, Bulanan, Tahunan) dengan **perhitungan keuntungan otomatis** dan **isolasi data per pengguna** menggunakan fitur [PostgreSQL Row-Level Security (RLS)](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

## Fitur Utama
- **Autentikasi Multi-User (JWT + bcrypt + Rate Limiter):** Setiap pengguna dapat mendaftar, login, dan mengelola usaha sendiri dengan proteksi brute-force.
- **Isolasi Database per User (PostgreSQL RLS):** Setiap kueri pada tabel `transactions`, `products`, dan `transaction_items` dibungkus dalam `SET LOCAL app.current_user_id` dengan kebijakan `FORCE ROW LEVEL SECURITY` di PostgreSQL.
- **Kasir Point of Sale (POS) & Cetak Struk Thermal:**
  - Katalog produk dengan SKU, harga modal (HPP), harga jual, dan stok otomatis berkurang saat checkout.
  - Keranjang kasir interaktif dengan perhitungan uang diterima, kembalian otomatis, pencatatan HPP otomatis, dan cetak struk thermal 58mm/80mm.
- **Pemasukan, Pengeluaran & Keuntungan Otomatis:** Menghitung total pemasukan, total pengeluaran, keuntungan bersih (`Pemasukan - Pengeluaran`), dan margin keuntungan (`%`) secara real-time dengan kueri rentang tanggal yang terindeks (*SARGable B-Tree Index*).
- **Laporan Harian, Bulanan, & Tahunan:** Filter berdasarkan periode & jenis transaksi, fitur **Edit & Hapus Transaksi**, pagination, grafik batang interaktif, dan ekspor CSV yang aman dari *CSV Formula Injection*.

## Pilihan Database PostgreSQL Gratis
1. **Lokal (Docker):** Jalankan langsung dengan `docker compose up -d` (100% gratis di komputer Anda).
2. **[Neon Serverless Postgres](https://neon.com/pricing):** Paket Free $0/bulan.
3. **[Supabase Postgres](https://supabase.com/pricing):** Paket Free $0/bulan.

## Cara Menjalankan Secara Lokal
1. Masuk ke folder proyek:
   ```bash
   cd sistem-kasir-fullstack
   ```
2. Salin file konfigurasi lingkungan:
   ```bash
   cp .env.example .env
   ```
3. Jalankan PostgreSQL via Docker (otomatis mengeksekusi `database/schema.sql`):
   ```bash
   docker compose up -d
   ```
   *(Jika database lokal sudah pernah dibuat sebelumnya atau memakai Neon/Supabase, jalankan `npm run db:init` untuk menerapkan migrasi tabel terbaru).*
4. Install dependensi dan jalankan server:
   ```bash
   npm install
   npm start
   ```
5. Buka browser di `http://localhost:3000`.
