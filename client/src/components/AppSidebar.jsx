import React, { useEffect, useRef } from 'react';
import {
  DownloadGlyph,
  LogoutDoorGlyph,
  MenuTagGlyph,
  PosTicketGlyph,
  ProfitChartGlyph,
} from './Icons';
import KasirKuLogo from './KasirKuLogo';

export default function AppSidebar({
  activeNav,
  onSelectNav,
  cartCount,
  periodLabel,
  totalItemsSold,
  profitMargin,
  collapsed,
  onToggleCollapse,
  mobileMenuOpen,
  onCloseMobileMenu,
  onExportCsv,
  onLogout,
}) {
  const closeSheetBtnRef = useRef(null);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    closeSheetBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCloseMobileMenu();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, onCloseMobileMenu]);

  const handleMobilePick = (navKey) => {
    onSelectNav(navKey);
    onCloseMobileMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clampedMargin = Math.min(100, Math.max(8, Math.round(Number(profitMargin) || 0)));

  return (
    <>
      <aside
        className={`desktop-sidebar no-print ${collapsed ? 'desktop-sidebar-collapsed' : ''}`}
        aria-label="Navigasi samping aplikasi"
      >
        <div className="sidebar-sticky-inner">
          <div style={{ width: '100%' }}>
            <div className="sidebar-brand-row">
              <KasirKuLogo iconOnly={collapsed} />
              <button
                type="button"
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Lebarkan bilah menu samping' : 'Kecilkan bilah menu samping'}
                title={collapsed ? 'Lebarkan menu' : 'Kecilkan menu'}
                onClick={onToggleCollapse}
                className="btn-collapse-rail"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  {collapsed ? (
                    <path
                      d="M7.5 5l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : (
                    <path
                      d="M12.5 5l-5 5 5 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>
              </button>
            </div>

            <div className="sidebar-group-block">
              {!collapsed && (
                <p className="sidebar-section-label" id="sidebar-nav-heading">
                  Menu
                </p>
              )}

              <nav
                aria-label={collapsed ? 'Menu Utama' : undefined}
                aria-labelledby={collapsed ? undefined : 'sidebar-nav-heading'}
                className="sidebar-nav-list"
              >
                <button
                  type="button"
                  aria-current={activeNav === 'dashboard' ? 'page' : undefined}
                  aria-label={collapsed ? 'Laporan Keuntungan' : undefined}
                  title={collapsed ? 'Laporan Keuntungan' : undefined}
                  onClick={() => onSelectNav('dashboard')}
                  className={`sidebar-nav-item ${
                    activeNav === 'dashboard' ? 'sidebar-nav-item-active' : ''
                  }`}
                >
                  <span className="sidebar-active-pill" aria-hidden="true" />
                  <span className="sidebar-nav-icon">
                    <ProfitChartGlyph />
                  </span>
                  {!collapsed && (
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Laporan Keuntungan</span>
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  aria-current={activeNav === 'pos' ? 'page' : undefined}
                  aria-label={
                    collapsed
                      ? `Buka Kasir POS${cartCount > 0 ? `, ${cartCount} porsi dipilih` : ''}`
                      : undefined
                  }
                  title={collapsed ? 'Buka Kasir (POS)' : undefined}
                  onClick={() => onSelectNav('pos')}
                  className={`sidebar-nav-item ${
                    activeNav === 'pos' ? 'sidebar-nav-item-active' : ''
                  }`}
                >
                  <span className="sidebar-active-pill" aria-hidden="true" />
                  <span className="sidebar-nav-icon">
                    <PosTicketGlyph />
                    {collapsed && cartCount > 0 && (
                      <span className="berry-counter sidebar-collapsed-badge">{cartCount}</span>
                    )}
                  </span>
                  {!collapsed && (
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Buka Kasir (POS)</span>
                      {cartCount > 0 && (
                        <span key={cartCount} className="berry-counter counter-pop">
                          {cartCount}
                        </span>
                      )}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  aria-current={activeNav === 'products' ? 'page' : undefined}
                  aria-label={collapsed ? 'Menu dan HPP' : undefined}
                  title={collapsed ? 'Menu & HPP' : undefined}
                  onClick={() => onSelectNav('products')}
                  className={`sidebar-nav-item ${
                    activeNav === 'products' ? 'sidebar-nav-item-active' : ''
                  }`}
                >
                  <span className="sidebar-active-pill" aria-hidden="true" />
                  <span className="sidebar-nav-icon">
                    <MenuTagGlyph />
                  </span>
                  {!collapsed && (
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Menu &amp; HPP</span>
                    </span>
                  )}
                </button>
              </nav>
            </div>

            <div className="sidebar-group-block">
              {!collapsed && <p className="sidebar-section-label">Umum</p>}
              <div className="sidebar-nav-list">
                <button
                  type="button"
                  aria-label={collapsed ? 'Unduh Laporan CSV' : undefined}
                  title={collapsed ? 'Unduh CSV' : undefined}
                  onClick={onExportCsv}
                  className="sidebar-nav-item"
                >
                  <span className="sidebar-nav-icon">
                    <DownloadGlyph />
                  </span>
                  {!collapsed && (
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Unduh Laporan CSV</span>
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  aria-label={collapsed ? 'Keluar Akun' : undefined}
                  title={collapsed ? 'Keluar Akun' : undefined}
                  onClick={() => onLogout()}
                  className="sidebar-nav-item"
                >
                  <span className="sidebar-nav-icon">
                    <LogoutDoorGlyph />
                  </span>
                  {!collapsed && (
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Keluar Akun</span>
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          {!collapsed && (
            <div className="sidebar-wave-card">
              <svg
                className="wave-contour-svg"
                viewBox="0 0 240 180"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M-20 40C40 10 110 85 260 20M-20 85C55 45 125 125 260 60M-20 135C65 95 140 165 260 105"
                  stroke="rgba(254, 240, 138, 0.2)"
                  strokeWidth="1.5"
                />
              </svg>
              <div className="wave-card-inner">
                <span className="wave-icon-circle" aria-hidden="true">
                  <PosTicketGlyph />
                </span>
                <div>
                  <p className="wave-card-title">Rekap {periodLabel}</p>
                  <p className="wave-card-meta tabular-nums">
                    {totalItemsSold} porsi terjual • Margin {profitMargin}%
                  </p>
                </div>
                <div className="wave-progress-track" aria-hidden="true">
                  <div className="wave-progress-fill" style={{ width: `${clampedMargin}%` }} />
                </div>
                <button
                  type="button"
                  onClick={() => onSelectNav(activeNav === 'pos' ? 'dashboard' : 'pos')}
                  className="wave-cta-btn"
                >
                  {activeNav === 'pos' ? 'Lihat Laporan Untung' : 'Buka Kasir POS'}
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          className="mobile-sheet-backdrop no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobileMenu();
          }}
        >
          <div
            id="mobile-nav-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi KasirKu"
            className="mobile-sheet-panel view-reveal"
          >
            <div>
              <div className="mobile-sheet-header">
                <KasirKuLogo />
                <button
                  ref={closeSheetBtnRef}
                  type="button"
                  onClick={onCloseMobileMenu}
                  className="btn-secondary"
                >
                  Tutup
                </button>
              </div>

              <div className="sidebar-group-block" style={{ marginTop: '16px' }}>
                <p className="sidebar-section-label">Menu</p>
                <nav aria-label="Menu navigasi layar kecil" className="sidebar-nav-list">
                  <button
                    type="button"
                    aria-current={activeNav === 'dashboard' ? 'page' : undefined}
                    onClick={() => handleMobilePick('dashboard')}
                    className={`sidebar-nav-item ${
                      activeNav === 'dashboard' ? 'sidebar-nav-item-active' : ''
                    }`}
                  >
                    <span className="sidebar-active-pill" aria-hidden="true" />
                    <span className="sidebar-nav-icon">
                      <ProfitChartGlyph />
                    </span>
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Laporan Keuntungan</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-current={activeNav === 'pos' ? 'page' : undefined}
                    onClick={() => handleMobilePick('pos')}
                    className={`sidebar-nav-item ${
                      activeNav === 'pos' ? 'sidebar-nav-item-active' : ''
                    }`}
                  >
                    <span className="sidebar-active-pill" aria-hidden="true" />
                    <span className="sidebar-nav-icon">
                      <PosTicketGlyph />
                    </span>
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Buka Kasir (POS)</span>
                      {cartCount > 0 && <span className="berry-counter">{cartCount}</span>}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-current={activeNav === 'products' ? 'page' : undefined}
                    onClick={() => handleMobilePick('products')}
                    className={`sidebar-nav-item ${
                      activeNav === 'products' ? 'sidebar-nav-item-active' : ''
                    }`}
                  >
                    <span className="sidebar-active-pill" aria-hidden="true" />
                    <span className="sidebar-nav-icon">
                      <MenuTagGlyph />
                    </span>
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Menu &amp; HPP</span>
                    </span>
                  </button>
                </nav>
              </div>
            </div>

            <div className="sidebar-wave-card">
              <div className="wave-card-inner">
                <p className="wave-card-title">Rekap {periodLabel}</p>
                <p className="wave-card-meta tabular-nums">
                  {totalItemsSold} porsi terjual • Margin {profitMargin}%
                </p>
                <button
                  type="button"
                  onClick={() => handleMobilePick(activeNav === 'pos' ? 'dashboard' : 'pos')}
                  className="wave-cta-btn"
                >
                  {activeNav === 'pos' ? 'Lihat Laporan Untung' : 'Buka Kasir POS'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
