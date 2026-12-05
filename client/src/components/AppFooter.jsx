import React from 'react';
import { formatRupiah } from '../utils/formatters';

export default function AppFooter({
  businessName,
  periodLabel,
  selectedDate,
  activeNav,
  onSelectNav,
  cartCount,
  cartTotal,
  completedOrder,
}) {
  const selectMobileTab = (tab) => {
    onSelectNav(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="app-footer no-print">
        <div className="fluid-container app-footer-inner">
          <span>
            <strong>{businessName}</strong> • Rekap keuntungan periode {periodLabel} ({selectedDate})
          </span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="btn-secondary"
          >
            Kembali ke Atas
          </button>
        </div>
      </footer>

      {activeNav === 'pos' && (cartCount > 0 || completedOrder) && (
        <div className="mobile-order-bar no-print">
          <button
            type="button"
            onClick={() => {
              document.getElementById('pos-cart-panel')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mobile-order-btn"
          >
            <span>
              {completedOrder
                ? 'Pesanan Selesai: Ketuk untuk Pilihan Struk'
                : `Lihat Nota Pesanan (${cartCount} item)`}
            </span>
            <span className="amber-counter">
              {completedOrder ? 'Struk ↓' : `${formatRupiah(cartTotal)} ↓`}
            </span>
          </button>
        </div>
      )}

      <nav aria-label="Navigasi bawah layar kecil" className="mobile-bottom-nav no-print">
        <div className="mobile-nav-grid">
          <button
            type="button"
            aria-current={activeNav === 'dashboard' ? 'page' : undefined}
            onClick={() => selectMobileTab('dashboard')}
            className={`mobile-nav-btn ${activeNav === 'dashboard' ? 'mobile-nav-btn-active' : ''}`}
          >
            <span>Keuntungan</span>
          </button>

          <button
            type="button"
            aria-current={activeNav === 'pos' ? 'page' : undefined}
            onClick={() => selectMobileTab('pos')}
            className={`mobile-nav-btn ${activeNav === 'pos' ? 'mobile-nav-btn-active' : ''}`}
          >
            <span>Kasir POS</span>
            {cartCount > 0 && <span className="amber-counter">{cartCount}</span>}
          </button>

          <button
            type="button"
            aria-current={activeNav === 'products' ? 'page' : undefined}
            onClick={() => selectMobileTab('products')}
            className={`mobile-nav-btn ${activeNav === 'products' ? 'mobile-nav-btn-active' : ''}`}
          >
            <span>Menu &amp; HPP</span>
          </button>
        </div>
      </nav>
    </>
  );
}
