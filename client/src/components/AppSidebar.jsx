import React, { useEffect, useRef } from 'react';
import { getBusinessInitials } from '../utils/formatters';
import { MenuTagGlyph, PosTicketGlyph, ProfitChartGlyph } from './Icons';

export default function AppSidebar({
  user,
  activeNav,
  onSelectNav,
  cartCount,
  periodLabel,
  selectedDate,
  collapsed,
  onToggleCollapse,
  mobileMenuOpen,
  onCloseMobileMenu,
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

  return (
    <>
      <aside
        className={`desktop-sidebar no-print ${collapsed ? 'desktop-sidebar-collapsed' : ''}`}
        aria-label="Navigasi samping aplikasi"
      >
        <div className="sidebar-sticky-inner">
          <div>
            <div className="sidebar-top-row">
              {!collapsed && (
                <p className="sidebar-section-label" id="sidebar-nav-heading">
                  Menu Utama
                </p>
              )}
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
                  <span className="sidebar-nav-text">
                    <span className="sidebar-nav-title">Laporan Keuntungan</span>
                    <span className="sidebar-nav-sub">Akumulasi untung &amp; grafik</span>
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
                <span className="sidebar-nav-icon sidebar-icon-pos-wrap">
                  <PosTicketGlyph />
                  {collapsed && cartCount > 0 && (
                    <span className="amber-counter sidebar-collapsed-badge">{cartCount}</span>
                  )}
                </span>
                {!collapsed && (
                  <span className="sidebar-nav-text">
                    <span className="sidebar-nav-title-row">
                      <span className="sidebar-nav-title">Buka Kasir (POS)</span>
                      {cartCount > 0 && (
                        <span key={cartCount} className="amber-counter counter-pop">
                          {cartCount}
                        </span>
                      )}
                    </span>
                    <span className="sidebar-nav-sub">Catat pesanan &amp; cetak struk</span>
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
                  <span className="sidebar-nav-text">
                    <span className="sidebar-nav-title">Menu &amp; HPP</span>
                    <span className="sidebar-nav-sub">Input modal HPP &amp; harga jual</span>
                  </span>
                )}
              </button>
            </nav>
          </div>

          {!collapsed && (
            <div className="sidebar-period-card">
              <p className="sidebar-period-kicker">Periode Aktif</p>
              <p className="sidebar-period-val">{periodLabel}</p>
              <p className="sidebar-period-date tabular-nums">Acuan: {selectedDate}</p>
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
            aria-labelledby="mobile-sheet-title"
            className="mobile-sheet-panel view-reveal"
          >
            <div className="mobile-sheet-header">
              <div className="brand-cluster">
                <span className="store-monogram store-monogram-cobalt" aria-hidden="true">
                  {getBusinessInitials(user.businessName)}
                </span>
                <div className="brand-meta">
                  <p id="mobile-sheet-title" className="mobile-sheet-store">
                    {user.businessName}
                  </p>
                  <p className="mobile-sheet-cashier">Petugas: {user.fullName}</p>
                </div>
              </div>

              <button
                ref={closeSheetBtnRef}
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={onCloseMobileMenu}
                className="btn-secondary"
                style={{ minWidth: '44px', paddingInline: '12px' }}
              >
                Tutup
              </button>
            </div>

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
                <span className="sidebar-nav-text">
                  <span className="sidebar-nav-title">Laporan Keuntungan</span>
                  <span className="sidebar-nav-sub">Akumulasi untung &amp; grafik</span>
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
                <span className="sidebar-nav-text">
                  <span className="sidebar-nav-title-row">
                    <span className="sidebar-nav-title">Buka Kasir (POS)</span>
                    {cartCount > 0 && <span className="amber-counter">{cartCount}</span>}
                  </span>
                  <span className="sidebar-nav-sub">Catat pesanan &amp; cetak struk</span>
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
                <span className="sidebar-nav-text">
                  <span className="sidebar-nav-title">Menu &amp; HPP</span>
                  <span className="sidebar-nav-sub">Input modal HPP &amp; harga jual</span>
                </span>
              </button>
            </nav>

            <div className="sidebar-period-card">
              <p className="sidebar-period-kicker">Periode Aktif</p>
              <p className="sidebar-period-val">{periodLabel}</p>
              <p className="sidebar-period-date tabular-nums">Acuan: {selectedDate}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
