import React from 'react';

export default function KasirKuLogo({ size = 'md' }) {
  const isLarge = size === 'lg';
  const iconSize = isLarge ? 44 : 38;

  return (
    <div className={`kasirku-brandmark ${isLarge ? 'kasirku-brandmark-lg' : ''}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="kasirku-receipt-svg"
      >
        <path
          d="M15.5 9.5C15.5 7.29 17.29 5.5 19.5 5.5H34.5C36.71 5.5 38.5 7.29 38.5 9.5V36.8C38.5 38.22 36.9 39.05 35.73 38.23L33.2 36.45L30.4 38.4C29.45 39.06 28.18 39.06 27.23 38.4L24.5 36.5"
          fill="#BAE6FD"
          fillOpacity="0.28"
          transform="rotate(5 27 22)"
        />
        <g transform="rotate(-4 23 24)">
          <path
            d="M10.5 10.5C10.5 7.739 12.739 5.5 15.5 5.5H28.8L35.5 12.2V37.6C35.5 39.18 33.71 40.09 32.42 39.17L29.8 37.3C28.96 36.7 27.84 36.7 27 37.3L24.65 38.98C23.81 39.58 22.69 39.58 21.85 38.98L19.5 37.3C18.66 36.7 17.54 36.7 16.7 37.3L14.08 39.17C12.79 40.09 11 39.18 11 37.6L10.5 10.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M28.8 5.5L35.5 12.2H30.8C29.695 12.2 28.8 11.305 28.8 10.2V5.5Z"
            fill="#FDE047"
          />
          <path
            d="M16 17.5H26.5M16 22.5H29.5"
            stroke="#1D4ED8"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect x="15.5" y="27.2" width="14.5" height="5.4" rx="2.7" fill="#EBF3FF" />
          <circle cx="27.2" cy="29.9" r="1.9" fill="#0F3A8A" />
        </g>
      </svg>

      <span className="kasirku-wordmark">
        <span className="kasirku-word-kasir">Kasir</span>
        <span className="kasirku-word-ku">
          Ku
          <svg className="kasirku-ku-wave" viewBox="0 0 34 6" fill="none" aria-hidden="true">
            <path
              d="M2 3.8C9.5 1.2 22.5 1.2 32 3.8"
              stroke="#FDE047"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </span>
    </div>
  );
}
