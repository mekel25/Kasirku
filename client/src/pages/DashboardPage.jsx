import React, { useMemo, useState } from 'react';
import { formatRupiah } from '../utils/formatters';
import { ArrowUpRightGlyph, SearchGlyph } from '../components/Icons';
import InteractiveBarChart from '../components/InteractiveBarChart';

export default function DashboardPage({
  periodLabel,
  summary,
  products,
  transactions,
  pagination,
  txSearch,
  setTxSearch,
  onDeleteTx,
  onChangePage,
  onNavigate,
}) {
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState(null);

  const topProfitProduct = useMemo(() => {
    let best = null;
    for (const p of products) {
      const qty = Number(p.sold_qty) || 0;
      const prof = Number(p.sold_profit) || 0;
      if (qty > 0 && (!best || prof > Number(best.sold_profit))) {
        best = p;
      }
    }
    return best;
  }, [products]);

  const scrollToTable = () => {
    document.getElementById('riwayat-penjualan-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleConfirmDelete = async (id) => {
    await onDeleteTx(id);
    setConfirmDeleteTxId(null);
  };

  return (
    <div className="section-stack view-reveal">
      <section aria-label="Ringkasan akumulasi keuntungan" className="fernly-kpi-grid">
        <div className="kpi-card-spotlight">
          <div className="kpi-card-head">
            <h2 className="kpi-title-light">Akumulasi Keuntungan</h2>
            <button
              type="button"
              aria-label="Lihat tabel riwayat keuntungan"
              onClick={scrollToTable}
              className="kpi-corner-btn kpi-corner-btn-solid"
            >
              <ArrowUpRightGlyph />
            </button>
          </div>

          <p className="kpi-big-num-light tabular-nums">{formatRupiah(summary.netProfit)}</p>

          <div className="kpi-foot-row tabular-nums">
            <span className="kpi-delta-chip-gold">{summary.profitMargin}%</span>
            <span className="kpi-foot-text-light">Margin bersih ({periodLabel})</span>
          </div>
        </div>

        <div className="kpi-card-clean">
          <div className="kpi-card-head">
            <h2 className="kpi-title-dark">Total Harga Jual</h2>
            <button
              type="button"
              aria-label="Buka halaman Kasir POS"
              onClick={() => onNavigate('pos')}
              className="kpi-corner-btn kpi-corner-btn-outline"
            >
              <ArrowUpRightGlyph />
            </button>
          </div>

          <p className="kpi-big-num-dark tabular-nums">{formatRupiah(summary.totalRevenue)}</p>

          <div className="kpi-foot-row">
            <span className="kpi-delta-chip-soft">Omzet</span>
            <span className="kpi-foot-text-dark">Nilai jual periode {periodLabel}</span>
          </div>
        </div>

        <div className="kpi-card-clean">
          <div className="kpi-card-head">
            <h2 className="kpi-title-dark">Total Modal HPP</h2>
            <button
              type="button"
              aria-label="Buka halaman Menu dan HPP"
              onClick={() => onNavigate('products')}
              className="kpi-corner-btn kpi-corner-btn-outline"
            >
              <ArrowUpRightGlyph />
            </button>
          </div>

          <p className="kpi-big-num-dark tabular-nums">{formatRupiah(summary.totalCost)}</p>

          <div className="kpi-foot-row">
            <span className="kpi-delta-chip-soft">HPP</span>
            <span className="kpi-foot-text-dark">Modal {summary.totalItemsSold} porsi terjual</span>
          </div>
        </div>

        <div className="kpi-card-clean">
          <div className="kpi-card-head">
            <h2 className="kpi-title-dark">Pesanan Selesai</h2>
            <button
              type="button"
              aria-label="Gulir ke daftar pesanan"
              onClick={scrollToTable}
              className="kpi-corner-btn kpi-corner-btn-outline"
            >
              <ArrowUpRightGlyph />
            </button>
          </div>

          <p className="kpi-big-num-dark tabular-nums">{summary.totalTransactions}</p>

          <div className="kpi-foot-row tabular-nums">
            <span className="kpi-foot-text-dark">{summary.totalItemsSold} porsi menu terjual</span>
          </div>
        </div>
      </section>

      <div className="fernly-analytics-grid">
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
                <span className="swatch-dot swatch-gold" aria-hidden="true" />
                <span>Akumulasi Keuntungan: {formatRupiah(summary.netProfit)}</span>
              </span>
            </div>
          </div>

          <InteractiveBarChart
            totalRevenue={summary.totalRevenue}
            netProfit={summary.netProfit}
            periodLabel={periodLabel}
          />
        </section>

        <section className="highlight-reminder-card" aria-labelledby="sorotan-menu-heading">
          <div>
            <h2 id="sorotan-menu-heading" className="panel-title">
              Sorotan Menu Terbaik
            </h2>
            <p className="panel-desc">Produk penyumbang keuntungan tertinggi periode {periodLabel}.</p>

            {topProfitProduct ? (
              <div style={{ marginTop: '20px' }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: '1.32rem',
                    fontWeight: 800,
                    lineHeight: 1.25,
                    color: 'var(--ink-cobalt)',
                  }}
                >
                  {topProfitProduct.name}
                </p>
                <p
                  className="tabular-nums"
                  style={{ margin: '8px 0 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}
                >
                  Terjual <strong>{topProfitProduct.sold_qty} porsi</strong> • Total untung{' '}
                  <strong style={{ color: 'var(--ink-primary)' }}>
                    {formatRupiah(topProfitProduct.sold_profit)}
                  </strong>
                </p>

                <div
                  className="tabular-nums"
                  style={{
                    marginTop: '14px',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    background: 'var(--bg-warm-wash)',
                    border: '1px solid var(--border-blue)',
                    fontSize: '0.82rem',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  Harga Jual {formatRupiah(topProfitProduct.selling_price)} − HPP{' '}
                  {formatRupiah(topProfitProduct.cost_price)} ={' '}
                  <strong style={{ color: 'var(--ink-cobalt-deep)' }}>
                    {formatRupiah(topProfitProduct.unit_profit)} / porsi
                  </strong>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: '20px' }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: '1.12rem',
                    fontWeight: 800,
                    color: 'var(--ink-cobalt)',
                  }}
                >
                  Belum ada penjualan tercatat
                </p>
                <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                  Pastikan HPP tiap menu sudah terisi, lalu catat pesanan pelanggan di halaman Kasir POS.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="btn-primary"
            style={{ width: '100%' }}
          >
            Kelola Menu &amp; HPP
          </button>
        </section>
      </div>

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
                Saring Nama Menu / Pembeli
              </label>
              <div className="search-input-wrap">
                <SearchGlyph />
                <input
                  id="tx-filter-search"
                  type="search"
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                  className="input-control"
                  style={{ minHeight: '44px', borderRadius: '999px' }}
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
