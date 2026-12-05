import React from 'react';

export default function KasirKuLogo({ size = 'md', variant = 'dark', iconOnly = false }) {
  const isLarge = size === 'lg';
  const svgDim = isLarge ? 30 : 26;

  return (
    <div
      className={`kasirku-brandmark ${isLarge ? 'kasirku-brandmark-lg' : ''} ${
        variant === 'light' ? 'kasirku-brandmark-light' : ''
      }`}
    >
      <span className="kasirku-badge-box" aria-hidden="true">
        <svg width={svgDim} height={svgDim} viewBox="0 0 36 36" fill="none">
          <g transform="rotate(-4 18 18)">
            <path
              d="M7.5 7.5C7.5 5.29 9.29 3.5 11.5 3.5H22.2L28.5 9.8V30.4C28.5 31.85 26.86 32.68 25.69 31.83L23.45 30.2C22.7 29.66 21.7 29.66 20.95 30.2L18.95 31.65C18.2 32.2 17.2 32.2 16.45 31.65L14.45 30.2C13.7 29.66 12.7 29.66 11.95 30.2L9.71 31.83C8.54 32.68 6.9 31.85 6.9 30.4L7.5 7.5Z"
              fill="#FFFFFF"
            />
            <path
              d="M22.2 3.5L28.5 9.8H24.2C23.095 9.8 22.2 8.905 22.2 7.8V3.5Z"
              fill="#FDE047"
            />
            <path
              d="M12 14.5H21.5M12 19H24"
              stroke="#BE185D"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <rect x="11.5" y="23.2" width="12.5" height="4.6" rx="2.3" fill="#FEF3C7" />
            <circle cx="21.6" cy="25.5" r="1.6" fill="#9D174D" />
          </g>
        </svg>
      </span>

      {!iconOnly && (
        <span className="kasirku-wordmark">
          <span className="kasirku-word-kasir">Kasir</span>
          <span className="kasirku-word-ku">
            Ku
            <svg className="kasirku-ku-wave" viewBox="0 0 34 6" fill="none" aria-hidden="true">
              <path
                d="M2 3.8C9.5 1.2 22.5 1.2 32 3.8"
                stroke="#FBBF24"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </span>
      )}
    </div>
  );
}
