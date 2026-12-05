import React, { useState } from 'react';

export default function AuthPage({ authError, setAuthError, authLoading, onLogin, onRegister }) {
  const [authTab, setAuthTab] = useState('login');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    onLogin({
      email: form.get('email'),
      password: form.get('password'),
    });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    onRegister({
      businessName: form.get('businessName'),
      fullName: form.get('fullName'),
      email: form.get('email'),
      password: form.get('password'),
    });
  };

  return (
    <main id="konten-utama" className="auth-shell">
      <section className="auth-brand-pane">
        <div>
          <div className="brand-cluster" style={{ marginBottom: '24px' }}>
            <span className="store-monogram" aria-hidden="true">
              KK
            </span>
            <div>
              <p className="brand-name" style={{ fontSize: '1.25rem' }}>
                KasirKu
              </p>
              <p className="brand-cashier">Kasir POS &amp; Kalkulator Keuntungan Produk</p>
            </div>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(1.65rem, 2.8vw, 2.35rem)',
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            Catat pesanan pelanggan dan pantau akumulasi keuntungan produk dalam satu layar.
          </h1>
          <p style={{ marginTop: '12px', fontSize: '0.96rem', color: '#eff6ff', maxWidth: '52ch' }}>
            Dirancang khusus untuk pemilik kedai, warung, dan toko agar rekap penjualan dan untung per produk selalu jelas di komputer maupun handphone.
          </p>
        </div>

        <ul className="auth-feature-list">
          <li className="auth-feature-item">
            <p className="auth-feature-title">1. HPP &amp; Untung Tiap Produk Otomatis</p>
            <p className="auth-feature-desc">
              Cukup isi HPP dan harga jual per menu, sistem langsung menghitung untung per porsi beserta akumulasinya.
            </p>
          </li>
          <li className="auth-feature-item">
            <p className="auth-feature-title">2. Kasir POS Cepat &amp; Struk Opsional</p>
            <p className="auth-feature-desc">
              Pilih menu, klik Pesanan Selesai, lalu tentukan apakah pelanggan perlu struk cetak atau langsung lanjut.
            </p>
          </li>
          <li className="auth-feature-item">
            <p className="auth-feature-title">3. Rekap Keuntungan Harian, Bulanan, dan Tahunan</p>
            <p className="auth-feature-desc">
              Pantau perbandingan total harga jual dan akumulasi keuntungan bersih lewat grafik dua batang dan tabel pesanan.
            </p>
          </li>
        </ul>
      </section>

      <section className="auth-form-pane">
        <div className="auth-card view-reveal">
          <h2 style={{ margin: '0 0 6px', fontSize: '1.32rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
            {authTab === 'login' ? 'Masuk ke Akun Usaha' : 'Daftarkan Usaha Baru'}
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            {authTab === 'login'
              ? 'Masukkan email dan kata sandi yang terdaftar untuk membuka kasir.'
              : 'Buat akun baru untuk mengelola katalog HPP dan penjualan usaha Anda.'}
          </p>

          <div className="auth-tabs" role="tablist" aria-label="Pilih masuk atau daftar">
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'login'}
              onClick={() => {
                setAuthTab('login');
                setAuthError('');
              }}
              className={`segmented-btn ${authTab === 'login' ? 'segmented-btn-active' : ''}`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'register'}
              onClick={() => {
                setAuthTab('register');
                setAuthError('');
              }}
              className={`segmented-btn ${authTab === 'register' ? 'segmented-btn-active' : ''}`}
            >
              Daftar Usaha
            </button>
          </div>

          {authError && (
            <div className="state-banner state-banner-error" role="alert" style={{ marginBottom: '16px' }}>
              <span>{authError}</span>
            </div>
          )}

          {authTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="form-stack">
              <div className="field-group">
                <label htmlFor="login-email" className="field-label">
                  Alamat Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  className="input-control"
                  placeholder="contoh@gmail.com"
                />
              </div>

              <div className="field-group">
                <label htmlFor="login-password" className="field-label">
                  Kata Sandi
                </label>
                <input
                  id="login-password"
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  className="input-control"
                  placeholder="Masukkan kata sandi"
                />
              </div>

              <button type="submit" disabled={authLoading} className="btn-primary" style={{ width: '100%' }}>
                {authLoading ? 'Sedang Membuka Akun...' : 'Buka Kasir Usaha'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="form-stack">
              <div className="field-group">
                <label htmlFor="reg-business" className="field-label">
                  Nama Usaha / Kedai / Toko
                </label>
                <input
                  id="reg-business"
                  type="text"
                  name="businessName"
                  autoComplete="organization"
                  required
                  className="input-control"
                  placeholder="Contoh: Kedai Mamah"
                />
              </div>

              <div className="field-group">
                <label htmlFor="reg-fullname" className="field-label">
                  Nama Pemilik / Kasir
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  name="fullName"
                  autoComplete="name"
                  required
                  className="input-control"
                  placeholder="Contoh: Ibu Dewi"
                />
              </div>

              <div className="field-group">
                <label htmlFor="reg-email" className="field-label">
                  Alamat Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  className="input-control"
                  placeholder="contoh@gmail.com"
                />
              </div>

              <div className="field-group">
                <label htmlFor="reg-password" className="field-label">
                  Kata Sandi (Minimal 6 karakter)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="input-control"
                  placeholder="Minimal 6 karakter"
                />
              </div>

              <button type="submit" disabled={authLoading} className="btn-primary" style={{ width: '100%' }}>
                {authLoading ? 'Menyiapkan Akun...' : 'Simpan & Buka Akun Usaha'}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
