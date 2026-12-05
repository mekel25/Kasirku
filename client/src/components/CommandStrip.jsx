import React from 'react';
import { PERIOD_LABELS } from '../constants/catalog';
import { getLocalToday } from '../utils/formatters';
import { DownloadGlyph } from './Icons';

export default function CommandStrip({
  pageTitle,
  pageSubtitle,
  period,
  onChangePeriod,
  selectedDate,
  onChangeDate,
  exportingCsv,
  onExportCsv,
  activeNav,
  onNavigate,
}) {
  return (
    <div className="fernly-page-bar no-print">
      <div>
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
            style={{ minHeight: '46px', paddingBlock: '8px', borderRadius: '999px', width: 'auto' }}
          />
        </div>

        {activeNav !== 'pos' ? (
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="btn-pill-primary"
          >
            + Pesanan Baru
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="btn-pill-primary"
          >
            + Tambah Menu
          </button>
        )}

        <button
          type="button"
          onClick={onExportCsv}
          disabled={exportingCsv}
          className="btn-pill-outline"
        >
          <DownloadGlyph />
          <span>{exportingCsv ? 'Mengunduh...' : 'Unduh CSV'}</span>
        </button>
      </div>
    </div>
  );
}
