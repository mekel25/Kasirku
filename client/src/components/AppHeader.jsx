import React from 'react';
import { getBusinessInitials } from '../utils/formatters';
import { ClockDialGlyph, LogoutDoorGlyph, SearchGlyph } from './Icons';

export default function AppHeader({
  user,
  clock,
  onLogout,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  mobileMenuOpen,
  onToggleMobileMenu,
  menuTriggerRef,
}) {
  return (
    <header className="top-utility-bar no-print">
      <div className="top-bar-left">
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

        <div className="top-search-pill">
          <label htmlFor="global-top-search" className="top-search-label">
            <SearchGlyph />
            <span>Cari</span>
          </label>
          <input
            id="global-top-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="top-search-input"
            placeholder={searchPlaceholder}
          />
        </div>
      </div>

      <div className="top-bar-right">
        {clock.dateStr && (
          <div className="clock-pill-light" aria-label="Waktu lokal kasir">
            <ClockDialGlyph />
            <span className="tabular-nums">{clock.timeStr} WIB</span>
            <span aria-hidden="true">•</span>
            <span>{clock.dateStr}</span>
          </div>
        )}

        <div className="profile-chip">
          <span className="store-avatar-circle" aria-hidden="true">
            {getBusinessInitials(user.businessName)}
          </span>
          <div className="profile-meta">
            <p className="profile-store-name">{user.businessName}</p>
            <p className="profile-cashier-sub">Petugas: {user.fullName}</p>
          </div>
        </div>

        <button type="button" onClick={() => onLogout()} className="btn-logout-top">
          <LogoutDoorGlyph />
          <span>Keluar</span>
        </button>
      </div>
    </header>
  );
}
