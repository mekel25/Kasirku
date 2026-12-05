# KasirKu: Sistem Kasir POS & Pencatatan Keuangan Full-Stack

Aplikasi web *full-stack* berbasis **React 19 + Vite**, **Express.js**, dan **PostgreSQL** untuk **Kasir Point of Sale (POS)**, **Manajemen Katalog Menu & HPP Produk**, serta **Laporan Akumulasi Keuntungan Produk** (Harian, Bulanan, Tahunan) dengan isolasi data berlapis antar-akun usaha.

---

## Fitur Utama & Keamanan Arsitektur

### 1. Keamanan Berlapis (Application + Database Isolation)
- **Autentikasi JWT (`HS256`) + `bcrypt`**: Kata sandi di-*hash* menggunakan `bcryptjs` (10 *salt rounds*), token diverifikasi dengan algoritma `HS256` terikat serta validasi format UUID pengguna.
- **Isolasi Data Ganda (SQL `user_id` + PostgreSQL RLS)**: Seluruh kueri `SELECT`, `INSERT`, `UPDATE`, dan `DELETE` memfilter `user_id` secara eksplisit di lapisan aplikasi sekaligus mengaktifkan transaksi `SET LOCAL app.current_user_id` untuk kebijakan [PostgreSQL Row-Level Security (RLS)](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Pendekatan ini menjamin data tiap akun usaha tetap terisolasi rapat baik pada role terbatas Docker (`kasir_app`) maupun koneksi *Session Pooler* Supabase (`postgres`).
- **Proteksi HTTP & Sanitasi Ekspor**: Dilengkapi *Rate Limiter* berbasis memori terukur, *Content-Security-Policy (CSP)*, penonaktifan *header* `X-Powered-By`, pembatasan ukuran *payload* JSON (`256kb`), serta sanitasi anti-*CSV Formula Injection* saat mengunduh laporan ke Excel.

### 2. Kasir Point of Sale (POS) Dua Langkah
- Pilih menu berdasarkan kategori atau pencarian instan ke dalam **Nota Pesanan Pelanggan**.
- Simpan pesanan terlebih dahulu lewat tombol **Pesanan Selesai**, kemudian pilih secara terpisah antara **Cetak Struk** (pratinjau struk 58mm/80mm) atau **Tidak Perlu Cetak (Selesai)**.

### 3. Laporan Akumulasi Keuntungan & Grafik Perbandingan
- Menghitung **Akumulasi Keuntungan Bersih** murni dari selisih **Harga Jual per produk dikurangi HPP per produk** dikali jumlah porsi terjual, tanpa pencatatan uang masuk dan uang keluar terpisah.
- Menampilkan **Akumulasi Keuntungan**, **Total Harga Jual (Omzet)**, **Total Modal HPP**, grafik perbandingan 2 batang besar (Chart.js), dan tabel riwayat keuntungan setiap pesanan POS.
- Mendukung filter periode **Harian**, **Bulanan**, dan **Tahunan** menggunakan klausa rentang tanggal *SARGable* yang ramah indeks B-Tree PostgreSQL, lengkap dengan unduhan CSV.

### 4. Katalog Menu, HPP & Keuntungan Tiap Produk
- Isi **Nama Menu**, **Kategori** (`Makanan`, `Minuman`, `Jajanan`, atau kategori baru kustom), **Harga Modal / HPP per Produk (Rp)**, dan **Harga Jual per Produk (Rp)** dengan pratinjau untung per porsi secara langsung.
- Menghitung otomatis untung per produk (`Harga Jual - HPP`), total porsi terjual, akumulasi keuntungan per menu, serta menyoroti **Penyumbang Untung Tertinggi** sesuai periode aktif.

---

## Struktur Proyek

```text
sistem-kasir-fullstack/
├── client/                         # Kode sumber Frontend (React 19 + Vite)
│   ├── index.html                  # Template HTML utama
│   ├── public/
│   │   └── favicon.svg             # Favicon ikon struk mengalir KasirKu
│   └── src/
│       ├── components/             # Komponen UI reusable
│       │   ├── AppHeader.jsx       # Header utama dengan logo KasirKu & info toko
│       │   ├── AppSidebar.jsx      # Sidebar kiri (collapsible) & laci menu mobile
│       │   ├── CommandStrip.jsx    # Judul halaman & kontrol periode/tanggal/CSV
│       │   ├── AppFooter.jsx       # Footer, navigasi bawah HP, & bar nota cepat
│       │   ├── Icons.jsx           # Simbol SVG fungsional aksesibel
│       │   ├── InteractiveBarChart.jsx # Grafik perbandingan 2 batang Chart.js
│       │   ├── KasirKuLogo.jsx     # Logo SVG struk mengalir & wordmark KasirKu
│       │   ├── ReceiptModal.jsx    # Dialog pratinjau & cetak struk kasir
│       │   └── ToastContainer.jsx  # Notifikasi status & galat
│       ├── constants/
│       │   └── catalog.js          # Konstanta kategori, label periode, & nominal cepat
│       ├── pages/                  # Halaman utama aplikasi
│       │   ├── AuthPage.jsx        # Halaman Masuk & Daftar Usaha Baru
│       │   ├── DashboardPage.jsx   # Halaman Laporan Keuangan & Buku Kas
│       │   ├── PosPage.jsx         # Halaman Kasir Pelayanan Pelanggan (POS)
│       │   └── ProductsPage.jsx    # Halaman Katalog Harga Menu & Rekap Terjual
│       ├── services/
│       │   └── apiClient.js        # Klien HTTP terpusat & pengunduh laporan CSV
│       ├── styles/                 # Arsitektur CSS modular
│       │   ├── tokens.css          # Variabel warna, tipografi, fokus, & aturan cetak
│       │   ├── layout.css          # Grid responsif 1 layar penuh desktop & HP
│       │   └── components.css      # Gaya komponen kartu, tabel, form, & tiket nota
│       ├── utils/
│       │   └── formatters.js       # Pemformat Rupiah, tanggal lokal, & inisial toko
│       ├── App.jsx                 # Pengelola state utama & perutean tampilan
│       └── main.jsx                # Entry point aplikasi React
├── database/
│   └── schema.sql                  # Skema tabel PostgreSQL, indeks, & kebijakan RLS
├── public/                         # Hasil kompilasi produksi statis dari Vite (otomatis)
├── src/                            # Kode sumber Backend (Express.js API)
│   ├── config/
│   │   └── env.js                  # Validasi terpusat variabel environment (.env)
│   ├── middleware/
│   │   ├── auth.js                 # Verifikasi JWT HS256 & validasi UUID pengguna
│   │   └── security.js             # Rate limiter terukur & HTTP Security Headers (CSP)
│   ├── routes/
│   │   ├── auth.js                 # Endpoint Register, Login, & Profil (/api/auth)
│   │   ├── products.js             # Endpoint Katalog Menu & Rekap Terjual (/api/products)
│   │   ├── transactions.js         # Endpoint Buku Kas & Checkout POS (/api/transactions)
│   │   └── reports.js              # Endpoint Ringkasan Laba Rugi & CSV (/api/reports)
│   ├── utils/
│   │   └── helpers.js              # Normalisasi tanggal, klausa SARGable, & sanitasi CSV
│   ├── db.js                       # Pool PostgreSQL & transaksi RLS (withUserContext)
│   ├── initDb.js                   # Skrip inisialisasi skema database
│   └── server.js                   # Konfigurasi aplikasi & server Express.js
├── .env.example                    # Contoh variabel konfigurasi environment
├── DESIGN.md                       # Spesifikasi identitas visual, logo, & palet
├── docker-compose.yml              # Konfigurasi PostgreSQL lokal via Docker
├── vite.config.mjs                 # Konfigurasi bundler Vite
└── package.json
```

---

## Cara Menjalankan Aplikasi

### 1. Instal Dependensi
```bash
npm install
```

### 2. Atur File `.env`
Salin `.env.example` menjadi `.env` (`Copy-Item .env.example .env` di PowerShell), lalu sesuaikan `DATABASE_URL` dan `JWT_SECRET` (minimal 16 karakter):

- **Opsi A: Cloud PostgreSQL (Supabase Session Pooler IPv4 / Neon)**
  ```env
  DATABASE_URL=postgresql://postgres.xxxx:PASSWORD_ANDA@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
  PG_SSL=true
  PG_SSL_REJECT_UNAUTHORIZED=false
  ```
- **Opsi B: Docker Lokal**
  ```bash
  docker compose up -d
  ```
  ```env
  DATABASE_URL=postgresql://kasir_app:kasir_secret_123@localhost:5432/kasirku_db
  PG_SSL=false
  ```

### 3. Inisialisasi Skema Database (Satu Kali)
```bash
npm run db:init
```

### 4. Build Frontend & Jalankan Server
Jika mengubah kode di `client/`, jalankan build terlebih dahulu:
```bash
npm run build
```
Lalu jalankan server utama:
```bash
npm start
```

Buka browser di **`http://localhost:3000`**.
