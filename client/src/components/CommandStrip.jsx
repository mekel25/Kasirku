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
}) {
  return (
    <div className="command-strip no-print">
      <div className="command-strip-inner">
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
  );
}
