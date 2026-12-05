import React from 'react';
import { PERIOD_LABELS } from '../constants/catalog';
import { getBusinessInitials, getLocalToday } from '../utils/formatters';
import { DownloadGlyph } from './Icons';

export default function AppHeader({
  user,
  activeNav,
  onSelectNav,
  cartCount,
  clock,
  onLogout,
  pageTitle,
  pageSubtitle,
  period,
  onChangePeriod,
  selectedDate,
  onChangeDate,
  exportingCsv,
  onExportCsv,
}) {
  return (
    <>
      <header className="masthead no-print">
        <div className="fluid-container masthead-inner">
          <div className="brand-cluster">
            <span className="store-monogram" aria-hidden="true">
              {getBusinessInitials(user.businessName)}
            </span>
            <div className="brand-meta">
              <div className="brand-title-row">
                <p className="brand-name">{user.businessName}</p>
                <span className="brand-tag">KasirKu</span>
              </div>
              <p className="brand-cashier">Petugas: {user.fullName}</p>
            </div>
          </div>

          <nav aria-label="Menu utama aplikasi" className="desktop-nav">
            <button
              type="button"
              aria-current={activeNav === 'dashboard' ? 'page' : undefined}
              onClick={() => onSelectNav('dashboard')}
              className={`nav-tab ${activeNav === 'dashboard' ? 'nav-tab-active' : ''}`}
            >
              <span>Laporan Keuangan</span>
            </button>

            <button
              type="button"
              aria-current={activeNav === 'pos' ? 'page' : undefined}
              onClick={() => onSelectNav('pos')}
              className={`nav-tab ${activeNav === 'pos' ? 'nav-tab-active' : ''}`}
            >
              <span>Buka Kasir (POS)</span>
              {cartCount > 0 && (
                <span key={cartCount} className="amber-counter counter-pop">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-current={activeNav === 'products' ? 'page' : undefined}
              onClick={() => onSelectNav('products')}
              className={`nav-tab ${activeNav === 'products' ? 'nav-tab-active' : ''}`}
            >
              <span>Menu &amp; Terjual</span>
            </button>
          </nav>

          <div className="masthead-actions">
            {clock.dateStr && (
              <div className="clock-readout" aria-label="Waktu lokal kasir">
                <p className="clock-date">{clock.dateStr}</p>
                <p className="clock-time tabular-nums">{clock.timeStr} WIB</p>
              </div>
            )}
            <button type="button" onClick={() => onLogout()} className="btn-logout">
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="command-strip no-print">
        <div className="fluid-container command-strip-inner">
          <div className="page-heading-group">
            <h1 className="page-title">{pageTitle}</h1>
            <p className="page-subtitle">{pageSubtitle}</p>
          </div>

          <div className="period-toolbar">
            <div className="toolbar-field">
              <span className="toolbar-label" id="period-group-label">
                Periode Rekap
              </span>
              <div className="segmented-group" role="group" aria-labelledby="period-group-label">
                {['daily', 'monthly', 'yearly'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={period === p}
                    onClick={() => onChangePeriod(p)}
                    className={`segmented-btn ${period === p ? 'segmented-btn-active' : ''}`}
                  >
                    {PERIOD_LABELS[p]}
                  </button>
                ))}
              </div>
            </div>

            <div className="toolbar-field">
              <label htmlFor="global-date-input" className="toolbar-label">
                Tanggal Acuan
              </label>
              <input
                id="global-date-input"
                type="date"
                value={selectedDate}
                onChange={(e) => onChangeDate(e.target.value || getLocalToday())}
                className="input-control tabular-nums"
                style={{ minHeight: '44px', paddingBlock: '8px', width: 'auto' }}
              />
            </div>

            <button
              type="button"
              onClick={onExportCsv}
              disabled={exportingCsv}
              className="btn-secondary"
              style={{ minHeight: '44px' }}
            >
              <DownloadGlyph />
              <span>{exportingCsv ? 'Mengunduh...' : 'Unduh CSV'}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
