import React, { useMemo, useState } from 'react';
import { formatRupiah } from '../utils/formatters';
import { SearchGlyph } from '../components/Icons';
import InteractiveBarChart from '../components/InteractiveBarChart';

export default function DashboardPage({
  periodLabel,
  selectedDate,
  summary,
  transactions,
  pagination,
  txSearch,
  setTxSearch,
  onDeleteTx,
  onChangePage,
  onNavigate,
}) {
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState(null);

  const profitBarPct = useMemo(() => {
    const rev = Math.max(0, Number(summary.totalRevenue) || 0);
    const prof = Math.max(0, Number(summary.netProfit) || 0);
    if (rev === 0) return 0;
    return Math.min(100, Math.max(4, Math.round((prof / rev) * 100)));
  }, [summary.totalRevenue, summary.netProfit]);

  const handleConfirmDelete = async (id) => {
    await onDeleteTx(id);
    setConfirmDeleteTxId(null);
  };

  return (
    <div className="section-stack view-reveal">
      <section aria-label="Ringkasan akumulasi keuntungan" className="ledger-hero-grid">
        <div className="focal-profit-card">
          <div className="focal-top-row">
            <div>
              <h2 className="focal-kicker">Akumulasi Keuntungan ({periodLabel})</h2>
              <p className="focal-value tabular-nums">{formatRupiah(summary.netProfit)}</p>
            </div>
            <span
              className={`focal-status-pill ${
                summary.netProfit >= 0 ? 'focal-status-positive' : 'focal-status-negative'
              }`}
            >
              {summary.netProfit >= 0 ? 'Harga Jual > HPP' : 'HPP Melebihi Harga Jual'}
            </span>
          </div>

          <div className="cashflow-meter-box">
            <div className="cashflow-meter-labels tabular-nums">
              <span>Margin Keuntungan: {summary.profitMargin}%</span>
              <span>Terjual: {summary.totalItemsSold} porsi</span>
            </div>
            <div className="cashflow-meter-track" aria-hidden="true">
              <div className="cashflow-meter-fill-in" style={{ width: `${profitBarPct}%` }} />
            </div>
          </div>

          <div className="focal-meta-strip tabular-nums">
            <span>
              Pesanan Selesai: <strong>{summary.totalTransactions} transaksi POS</strong>
            </span>
            <span>
              Tanggal Acuan: <strong>{selectedDate}</strong>
            </span>
          </div>
        </div>

        <div className="metric-panel">
          <div>
            <div className="metric-header">
              <h2 className="metric-label">Total Harga Jual (Omzet)</h2>
              <span className="metric-tag metric-tag-in">Penjualan</span>
            </div>
            <p className="metric-amount metric-amount-in tabular-nums">
              {formatRupiah(summary.totalRevenue)}
            </p>
            <p className="metric-note">
              Total nilai jual seluruh menu yang dibeli pelanggan pada periode {periodLabel}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="metric-jump-btn"
          >
            <span>Buka Kasir POS untuk catat pesanan</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="metric-panel">
          <div>
            <div className="metric-header">
              <h2 className="metric-label">Total Modal HPP Produk</h2>
              <span className="metric-tag badge-neutral">Modal HPP</span>
            </div>
            <p className="metric-amount tabular-nums" style={{ color: 'var(--ink-secondary)' }}>
              {formatRupiah(summary.totalCost)}
            </p>
            <p className="metric-note">
              Akumulasi HPP dari {summary.totalItemsSold} porsi menu yang terjual pada periode ini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="metric-jump-btn"
          >
            <span>Kelola HPP &amp; harga tiap produk</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <section className="panel-card chart-panel" aria-labelledby="chart-untung-heading">
        <div>
          <div className="panel-head">
            <div>
              <h2 id="chart-untung-heading" className="panel-title">
                Seberapa besar penjualan menjadi keuntungan bersih? ({periodLabel})
              </h2>
              <p className="panel-desc">
                Perbandingan langsung antara total nilai jual produk dan akumulasi keuntungan setelah dikurangi HPP.
              </p>
            </div>
          </div>

          <div className="chart-legend-summary tabular-nums">
            <span className="chart-pill">
              <span className="swatch-dot swatch-in" aria-hidden="true" />
              <span>Total Harga Jual: {formatRupiah(summary.totalRevenue)}</span>
            </span>
            <span className="chart-pill">
              <span
                className="swatch-dot"
                style={{ background: summary.netProfit >= 0 ? '#0369a1' : '#be123c' }}
                aria-hidden="true"
              />
              <span>Akumulasi Keuntungan: {formatRupiah(summary.netProfit)}</span>
            </span>
            <span className="chart-pill">
              <span>Total Modal HPP: {formatRupiah(summary.totalCost)}</span>
            </span>
          </div>
        </div>

        <InteractiveBarChart
          totalRevenue={summary.totalRevenue}
          netProfit={summary.netProfit}
          periodLabel={periodLabel}
        />
      </section>

      <section
        id="riwayat-penjualan-panel"
        className="table-card"
        aria-labelledby="tabel-penjualan-heading"
      >
        <div className="table-toolbar">
          <div>
            <h2 id="tabel-penjualan-heading" className="panel-title">
              Riwayat Penjualan &amp; Keuntungan Pesanan ({periodLabel})
            </h2>
            <p className="panel-desc">
              Rincian setiap pesanan Kasir POS beserta total harga jual, HPP, dan keuntungan bersihnya.
            </p>
          </div>

          <div className="table-filters">
            <div className="toolbar-field" style={{ minWidth: '250px', flex: '1 1 250px' }}>
              <label htmlFor="tx-filter-search" className="toolbar-label">
                Cari Nama Menu / Pembeli
              </label>
              <div className="search-input-wrap">
                <SearchGlyph />
                <input
                  id="tx-filter-search"
                  type="search"
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                  className="input-control"
                  style={{ minHeight: '44px' }}
                  placeholder="Ketik nama menu atau catatan pembeli..."
                />
              </div>
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="clean-table">
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col">Rincian Pesanan</th>
                <th scope="col" className="col-center">
                  Porsi
                </th>
                <th scope="col" className="col-right">
                  Total Harga Jual
                </th>
                <th scope="col" className="col-right">
                  Total HPP
                </th>
                <th scope="col" className="col-right">
                  Keuntungan
                </th>
                <th scope="col" className="col-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    <div className="empty-state-box">
                      <p className="empty-title">
                        {txSearch.trim()
                          ? 'Tidak ada pesanan yang cocok dengan pencarian'
                          : 'Belum ada penjualan produk pada periode ini'}
                      </p>
                      <p className="empty-desc">
                        {txSearch.trim()
                          ? 'Hapus kata kunci pencarian untuk melihat seluruh riwayat pesanan.'
                          : 'Setiap pesanan selesai di Kasir POS akan otomatis terakumulasi keuntungannya di sini.'}
                      </p>
                      {txSearch.trim() ? (
                        <button
                          type="button"
                          onClick={() => setTxSearch('')}
                          className="btn-secondary"
                        >
                          Tampilkan Semua Pesanan
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('pos')}
                          className="btn-primary"
                        >
                          Buka Kasir POS
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const isConfirming = confirmDeleteTxId === t.id;
                  const profit = Number(t.total_profit) || 0;
                  return (
                    <tr key={t.id}>
                      <td className="tabular-nums" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                        {t.transaction_date}
                      </td>
                      <td style={{ fontWeight: 600 }}>{t.description || '-'}</td>
                      <td className="col-center tabular-nums">
                        <span className="badge-type badge-income">{t.total_qty}x</span>
                      </td>
                      <td className="col-right tabular-nums" style={{ whiteSpace: 'nowrap', fontWeight: 700 }}>
                        {formatRupiah(t.total_revenue)}
                      </td>
                      <td
                        className="col-right tabular-nums"
                        style={{ whiteSpace: 'nowrap', color: 'var(--ink-secondary)', fontWeight: 600 }}
                      >
                        {formatRupiah(t.total_cost)}
                      </td>
                      <td
                        className="col-right tabular-nums"
                        style={{
                          whiteSpace: 'nowrap',
                          fontWeight: 800,
                          color: profit >= 0 ? 'var(--ink-cobalt)' : 'var(--rose-ink)',
                        }}
                      >
                        {formatRupiah(profit)}
                      </td>
                      <td className="col-center" style={{ whiteSpace: 'nowrap' }}>
                        <div className="row-actions">
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(t.id)}
                                className="btn-danger-soft"
                              >
                                Ya, Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTxId(null)}
                                className="btn-secondary"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTxId(t.id)}
                              className="btn-row-delete"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer tabular-nums">
          <span>
            Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} pesanan)
          </span>
          <div className="pagination-controls">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => onChangePage(pagination.page - 1)}
              className="btn-secondary"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onChangePage(pagination.page + 1)}
              className="btn-secondary"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
