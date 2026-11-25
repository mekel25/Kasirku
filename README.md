# KasirKu — Sistem Kasir POS & Pencatatan Keuangan Full-Stack (PostgreSQL RLS)

Aplikasi web full-stack untuk **Kasir Point of Sale (POS)**, **Manajemen Produk & Rekap Penjualan**, serta pencatatan **Pemasukan & Pengeluaran** (Harian, Bulanan, Tahunan) dengan **perhitungan keuntungan otomatis** dan **isolasi data multi-user** menggunakan fitur [PostgreSQL Row-Level Security (RLS)](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

---

## Fitur Utama

### 1. Autentikasi Multi-User & Keamanan Berlapis
- **JWT + bcrypt:** Setiap pengguna dapat mendaftar, login, dan mengelola akun usaha/tokonya masing-masing.
- **Rate Limiter & Security Headers:** Proteksi otomatis terhadap *brute-force login* dan *payload spam*, dilengkapi sanitasi anti-XSS di frontend dan anti-*CSV Formula Injection* saat ekspor laporan.
- **Isolasi Database per User (PostgreSQL RLS):** Setiap kueri pada tabel `transactions`, `products`, dan `transaction_items` dibungkus dalam transaksi `SET LOCAL app.current_user_id` dengan kebijakan `FORCE ROW LEVEL SECURITY` langsung di level database PostgreSQL.

### 2. Produk & Rekap Penjualan (Harian, Bulanan, Tahunan)
- **Input Produk Praktis (Tanpa Ribet Stok):** Cukup masukkan **Nama Produk / Menu**, pilih **Kategori**, dan **Harga Produk (Rp)**.
- **Dropdown Kategori Kustom:** Tersedia pilihan kategori bawaan (**Makanan**, **Minuman**, **Jajanan**) serta tombol **`+ Tambah Kategori`** untuk menambahkan kategori baru sesuai kebutuhan usaha pengguna.
- **Rekap Otomatis Produk Terjual:** Menghitung berapa kali setiap produk terjual (`...x`) beserta total omzet per produk secara otomatis mengikuti filter periode **Harian**, **Bulanan**, atau **Tahunan** yang sedang dipilih.

### 3. Kasir Point of Sale (POS) & Cetak Struk Thermal
- **Katalog Menu Interaktif:** Klik kartu produk untuk menambahkan pesanan ke keranjang kasir tanpa batas stok, lengkap dengan indikator jumlah terjual pada periode aktif.
- **Hitung Kembalian & Metode Pembayaran:** Mendukung pembayaran **Tunai**, **QRIS**, **Transfer Bank**, dan **Debit/Kredit** beserta perhitungan uang kembalian otomatis.
- **Cetak Struk Kasir (Thermal Receipt):** Menampilkan struk belanja yang siap dicetak (*Print* 58mm/80mm) setelah transaksi disimpan, dan otomatis tercatat sebagai pemasukan di laporan keuangan.

### 4. Laporan Arus Kas & Laba Rugi Real-Time
- **KPI Keuangan Otomatis:** Menghitung **Total Pemasukan**, **Total Pengeluaran**, **Keuntungan Bersih (`Pemasukan - Pengeluaran`)**, dan **Margin Keuntungan (`%`)**.
- **Performa Kueri Terindeks (SARGable Date Range):** Filter rentang tanggal Harian, Bulanan, dan Tahunan dioptimalkan agar memanfaatkan B-Tree Index PostgreSQL secara maksimal.
- **Manajemen Transaksi Lengkap:** Mendukung tambah transaksi kas manual, **Edit Transaksi**, **Hapus Transaksi**, filter jenis transaksi (Semua / Pemasukan / Pengeluaran), pencarian dengan *debounce*, *pagination*, grafik batang interaktif (Chart.js), dan **Ekspor CSV** (kompatibel penuh dengan Microsoft Excel).

---

## Struktur Proyek

```text
sistem-kasir-fullstack/
├── database/
│   └── schema.sql            # Skema tabel PostgreSQL & kebijakan Row-Level Security (RLS)
├── public/
│   └── index.html            # Single-Page Application (Tailwind CSS + Chart.js + POS & Laporan)
├── src/
│   ├── middleware/
│   │   ├── auth.js           # Verifikasi token JWT
│   │   └── security.js       # Rate limiter & HTTP security headers
│   ├── routes/
│   │   ├── auth.js           # Endpoint Register, Login, & Profil (/api/auth)
│   │   ├── products.js       # Endpoint Produk & Rekap Produk Terjual (/api/products)
│   │   ├── transactions.js   # Endpoint Arus Kas & Checkout Kasir POS (/api/transactions)
│   │   └── reports.js        # Endpoint Ringkasan Laba Rugi & Ekspor CSV (/api/reports)
│   ├── utils/
│   │   └── helpers.js        # Helper tanggal lokal, SARGable date filter, & sanitasi CSV
│   ├── db.js                 # Koneksi Pool PostgreSQL & wrapper transaksi RLS (withUserContext)
│   ├── initDb.js             # Script migrasi skema database otomatis
│   └── server.js             # Entry point Express.js server
├── .env.example              # Contoh konfigurasi environment
├── docker-compose.yml        # Konfigurasi PostgreSQL lokal via Docker
└── package.json
```

---

## Cara Menjalankan Aplikasi

### 1. Clone Repository & Install Dependensi
```bash
git clone https://github.com/mekel25/Kasirku.git
cd Kasirku
npm install
```

### 2. Konfigurasi File `.env`
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
*(Di Windows PowerShell: `Copy-Item .env.example .env`)*

Pilih salah satu koneksi database PostgreSQL berikut di dalam file `.env`:

#### Opsi A: Menggunakan Supabase / Neon (Cloud PostgreSQL Gratis — Tanpa Install Docker)
1. Buat project gratis di [Supabase](https://supabase.com) atau [Neon](https://neon.tech).
2. Untuk **Supabase pada jaringan IPv4**, salin **Session Pooler Connection String** (port `5432`, host `aws-0-....pooler.supabase.com`) dan masukkan ke `.env`:
   ```env
   DATABASE_URL=postgresql://postgres.xxxx:PASSWORD_ANDA@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   PG_SSL=true
   PG_SSL_REJECT_UNAUTHORIZED=false
   ```

#### Opsi B: Menggunakan Docker Desktop (Lokal)
1. Jalankan container PostgreSQL:
   ```bash
   docker compose up -d
   ```
2. Pastikan konfigurasi `.env` menggunakan URL lokal:
   ```env
   DATABASE_URL=postgresql://kasir_app:kasir_secret_123@localhost:5432/kasirku_db
   PG_SSL=false
   ```

### 3. Jalankan Migrasi Database
Jalankan perintah berikut satu kali untuk membuat tabel dan mengaktifkan kebijakan PostgreSQL RLS:
```bash
npm run db:init
```

### 4. Jalankan Server
```bash
npm start
```
*(Atau `npm run dev` untuk mode pengembangan dengan auto-reload).*

Buka browser dan akses: **`http://localhost:3000`**
