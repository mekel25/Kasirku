# DESIGN.md: KasirKu Visual & Interaction Specification

## Identity & Audience
- **Product**: KasirKu (Aplikasi Kasir POS & Kalkulator HPP Keuntungan Produk)
- **Audience**: Pemilik UMKM, kedai makanan/minuman, warung, dan petugas kasir usia 30+ di Indonesia.
- **Personality**: Terang, tepercaya, hangat, tidak kaku, dan langsung mudah dipahami dalam sekali lihat.
- **Dial**: ENERGY 2 / RHYTHM 3 / MOTION 2

## Confirmed Brand Mark (R-23)
- **Concept**: Ikon lembaran struk nota mengalir (*curved paper receipt*) dengan lipatan sudut hangat dan gelombang bawah halus (tidak kaku/kotak), berdampingan langsung dengan teks merek **KasirKu** tanpa bingkai kaku atau teks tambahan yang ramai.
- **Wordmark**: `Kasir` (`#FFFFFF`) disambung lembut dengan `Ku` (`#FDE047`) serta garis lengkung halus di bawah `Ku` yang menyambung irama gelombang struk.

## Color System (Verified WCAG AA via contrast-check.py)
- **Core 1 (Royal & Cobalt Blue)**: `#0F3A8A` (Royal) dan `#1D4ED8` (Cobalt) untuk masthead, sorotan utama keuntungan, dan navigasi aktif.
- **Core 2 (Daylight Paper & Ice Tint)**: `#F2F7FF` (kanvas kerja), `#FFFFFF` (permukaan panel/kartu), `#EBF3FF` (aksen latar lembut), dan `#0369A1` (batang grafik keuntungan, `5.93:1` di atas putih).
- **Deliberate Focal Accent**: Kuning hangat kasir (`#FBBF24` untuk lencana angka pada teks gelap `#0B192C` `10.57:1`, serta `#FDE047` untuk aksen teks `Ku` di atas biru kobalt `5.08:1`–`7.99:1`).
- **Semantic Alert**: `#BE123C` (`6.29:1` di atas putih) khusus tindakan hapus dan peringatan rugi (`HPP > Harga Jual`).
- **Boundaries & Focus**: Batas kontrol interaktif `#64748B` (`4.76:1` di atas putih) dan fokus `:focus-visible` `3px solid`.

## Typography & Hierarchy
- **Primary Typeface**: `Plus Jakarta Sans` (500, 600, 700, 800) dipilih karena bentuk huruf terbuka yang ramah dibaca pengguna dewasa pada layar laptop maupun handphone.
- **Numeric Discipline**: `font-variant-numeric: tabular-nums` wajib pada seluruh nominal Rupiah, kuantitas porsi, jam, dan tabel agar digit sejajar vertikal.
- **Receipt Print**: `ui-monospace` khusus area pratinjau kertas struk cetak.

## Layout, Radius, & Motion Rules
- **Shell**: Header penuh di atas dengan logo `KasirKu` di tengah, *sidebar* kiri yang dapat diperkecil (*collapsible icon rail*) di layar lebar, serta laci menu (*mobile sheet* dengan `Escape` + fokus kembali) dan bilah bawah di layar kecil.
- **Radius Scale**: `18px` panel utama, `12px` kartu & nota, `10px` tombol & input, `6px` label status.
- **Identity Motif**: Potongan kertas struk kasir (*perforated receipt*) pada logo, panel Nota Pesanan POS, dan pratinjau struk.
- **Motion**: Transisi terukur `150ms`–`320ms` mengikuti `MOTION 2`, berhenti penuh pada `prefers-reduced-motion: reduce`.
