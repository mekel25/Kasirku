# DESIGN.md: KasirKu Visual & Interaction Specification

## Identity & Reference Direction
- **Product**: KasirKu (Aplikasi Kasir POS & Kalkulator HPP Keuntungan Produk)
- **Audience**: Pemilik UMKM, kedai makanan/minuman, warung, dan petugas kasir usia 30+ di Indonesia.
- **Layout Reference**: Mengadopsi ketenangan struktural bergaya *detached card shell* (panel *sidebar* putih membulat di kiri dengan logo di sudut kiri atas dan kartu aksen bergelombang di bawah, bilah atas putih membulat dengan pencarian & profil toko, serta barisan kartu metrik dengan 1 kartu utama bergradasi penuh dan kartu pendamping putih bersih).
- **Color Direction**: Gradasi **Rose-Berry Pink dipadukan sentuhan Kuning Hangat (Warm Honey-Yellow)** di atas kanvas mutiara hangat (`#F6F2F4`) dan kartu putih (`#FFFFFF`).
- **Dial**: ENERGY 2 / RHYTHM 3 / MOTION 2

## Confirmed Brand Mark (R-23)
- **Concept**: Lencana ikon struk nota mengalir (*curved paper receipt*) bergradasi Rose-Pink dengan lipatan sudut kuning hangat (`#FDE047`), berdampingan langsung dengan teks merek **KasirKu**.

## Color System (Verified WCAG AA via contrast-check.py)
- **Core 1 (Rose-Berry Pink)**: `#881337` (`9.57:1` dengan putih), `#9D174D` (`7.88:1` dengan putih), dan `#BE185D` (`6.04:1` dengan putih) untuk kartu sorotan utama, tombol CTA primer, dan kartu gelombang di dasar *sidebar*.
- **Core 2 (Warm Pearl Canvas & Crisp White)**: `#F6F2F4` (kanvas bingkai luar), `#FFFFFF` (permukaan *sidebar*, bilah atas, dan kartu), serta gradasi lembut merah muda ke kuning mentega (`linear-gradient(135deg, #FFF1F5 0%, #FEF9C3 100%)`) untuk sorotan halus permukaan dengan teks gelap `#1C1017` (`> 16.8:1`).
- **Deliberate Warm Yellow Pairing**: `#FDE047` (`8.22:1` di atas `#881337`), `#FBBF24` (`11.07:1` dengan teks `#1C1017`), dan `#B45309` (`5.02:1` di atas `#FFFFFF`) sebagai pasangan gradasi hangat, lipatan logo, indikator progres, serta batang pembanding keuntungan pada grafik.
- **Typography & Border Ink**: Teks utama `#1C1017` (`18.49:1`), teks sekunder `#57414B` (`9.28:1`), dan batas komponen interaktif `#7E626E` (`5.44:1` di atas putih).

## Typography, Radius, & Motion Rules
- **Primary Typeface**: `Plus Jakarta Sans` (500, 600, 700, 800) dengan `font-variant-numeric: tabular-nums` pada seluruh nominal Rupiah, kuantitas, dan waktu.
- **Radius Scale**: `22px` panel utama (*sidebar*, kartu metrik, grafik), `14px` kartu dalam & nota, `999px` tombol aksi utama & kolom pencarian atas (mengikuti referensi), `10px` input formulir, `8px` penanda tabel.
- **Motion**: Transisi keadaan `150ms`–`320ms` sesuai `MOTION 2`, otomatis nonaktif pada `prefers-reduced-motion: reduce`.
