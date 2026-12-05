import React from 'react';
import { getBusinessInitials } from '../utils/formatters';
import { ClockDialGlyph, LogoutDoorGlyph } from './Icons';
import KasirKuLogo from './KasirKuLogo';

export default function AppHeader({
  user,
  clock,
  onLogout,
  mobileMenuOpen,
  onToggleMobileMenu,
  menuTriggerRef,
}) {
  return (
    <header className="masthead no-print">
      <div className="fluid-container masthead-grid">
        <div className="masthead-left">
          <button
            ref={menuTriggerRef}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-sheet"
            onClick={onToggleMobileMenu}
            className="btn-mobile-menu"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3.5 5.5h13M3.5 10h13M3.5 14.5h9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Menu</span>
          </button>

          <div className="brand-cluster desktop-store-cluster">
            <span className="store-monogram" aria-hidden="true">
              {getBusinessInitials(user.businessName)}
            </span>
            <div className="brand-meta">
              <p className="brand-name">{user.businessName}</p>
              <p className="brand-cashier">Petugas: {user.fullName}</p>
            </div>
          </div>
        </div>

        <div className="masthead-center-logo" aria-label="KasirKu">
          <KasirKuLogo />
        </div>

        <div className="masthead-actions">
          {clock.dateStr && (
            <div className="clock-readout" aria-label="Waktu lokal kasir">
              <span className="clock-icon-chip">
                <ClockDialGlyph />
              </span>
              <span className="clock-time tabular-nums">{clock.timeStr} WIB</span>
              <span className="clock-sep" aria-hidden="true" />
              <span className="clock-date">{clock.dateStr}</span>
            </div>
          )}

          <button type="button" onClick={() => onLogout()} className="btn-logout">
            <LogoutDoorGlyph />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
