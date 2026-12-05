import React, { useMemo, useState } from 'react';
import { QUICK_NOMINALS } from '../constants/catalog';
import { formatRupiah } from '../utils/formatters';
import { SearchGlyph } from '../components/Icons';
import InteractiveBarChart from '../components/InteractiveBarChart';

export default function DashboardPage({
  periodLabel,
  selectedDate,
  summary,
  transactions,
  pagination,
  txTypeFilter,
  setTxTypeFilter,
  txSearch,
  setTxSearch,
  txForm,
  setTxForm,
  onResetTxForm,
  onSubmitTx,
  submittingTx,
  onDeleteTx,
  onChangePage,
}) {
  const [confirmDeleteTxId, setConfirmDeleteTxId] = useState(null);

  const incomeSharePct = useMemo(() => {
    const inc = Math.max(0, Number(summary.totalIncome) || 0);
    const exp = Math.max(0, Number(summary.totalExpense) || 0);
    const combined = inc + exp;
    if (combined === 0) return 50;
    return Math.min(100, Math.max(6, Math.round((inc / combined) * 100)));
  }, [summary.totalIncome, summary.totalExpense]);

  const jumpToTransactions = (filterType) => {
    setTxTypeFilter(filterType);
    document.getElementById('riwayat-transaksi-panel')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleConfirmDelete = async (id) => {
    await onDeleteTx(id);
    setConfirmDeleteTxId(null);
  };

  return (
    <div className="section-stack view-reveal">
      <section aria-label="Ringkasan arus kas" className="ledger-hero-grid">
        <div className="focal-profit-card">
          <div className="focal-top-row">
            <div>
              <h2 className="focal-kicker">Untung Bersih ({periodLabel})</h2>
              <p className="focal-value tabular-nums">{formatRupiah(summary.netProfit)}</p>
            </div>
            <span
              className={`focal-status-pill ${
                summary.netProfit >= 0 ? 'focal-status-positive' : 'focal-status-negative'
              }`}
            >
              {summary.netProfit >= 0 ? 'Arus Kas Surplus' : 'Biaya Melebihi Omzet'}
            </span>
          </div>

          <div className="cashflow-meter-box">
            <div className="cashflow-meter-labels tabular-nums">
              <span>Porsi Pemasukan: {incomeSharePct}%</span>
              <span>Margin Bersih: {summary.profitMargin}%</span>
            </div>
            <div className="cashflow-meter-track" aria-hidden="true">
              <div className="cashflow-meter-fill-in" style={{ width: `${incomeSharePct}%` }} />
            </div>
          </div>

          <div className="focal-meta-strip tabular-nums">
            <span>
              Total Catatan: <strong>{summary.totalTransactions} transaksi</strong>
            </span>
            <span>
              Tanggal Acuan: <strong>{selectedDate}</strong>
            </span>
          </div>
        </div>

        <div className="metric-panel">
          <div>
            <div className="metric-header">
              <h2 className="metric-label">Uang Masuk (Omzet)</h2>
              <span className="metric-tag metric-tag-in">Pemasukan</span>
            </div>
            <p className="metric-amount metric-amount-in tabular-nums">
              {formatRupiah(summary.totalIncome)}
            </p>
            <p className="metric-note">
              Gabungan penjualan kasir POS dan pemasukan manual pada periode {periodLabel}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => jumpToTransactions('income')}
            className="metric-jump-btn"
          >
            <span>Lihat rincian pemasukan</span>
            <span aria-hidden="true">↓</span>
          </button>
        </div>

        <div className="metric-panel">
          <div>
            <div className="metric-header">
              <h2 className="metric-label">Uang Keluar (Biaya)</h2>
              <span className="metric-tag metric-tag-out">Pengeluaran</span>
            </div>
            <p className="metric-amount metric-amount-out tabular-nums">
              {formatRupiah(summary.totalExpense)}
            </p>
            <p className="metric-note">
              Belanja bahan baku, operasional harian, dan biaya toko lainnya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => jumpToTransactions('expense')}
            className="metric-jump-btn"
          >
            <span>Lihat rincian pengeluaran</span>
            <span aria-hidden="true">↓</span>
          </button>
        </div>
      </section>

      <div className="dashboard-work-grid">
        <section className="panel-card" aria-labelledby="form-kas-heading">
          <div className="panel-head">
            <div>
              <h2 id="form-kas-heading" className="panel-title">
                {txForm.editId ? 'Ubah Catatan Keuangan' : 'Catat Uang Masuk / Keluar'}
              </h2>
              <p className="panel-desc">
                Gunakan formulir ini untuk mencatat belanja bahan dapur, listrik, atau pemasukan di luar kasir.
              </p>
            </div>
            {txForm.editId && (
              <button type="button" onClick={onResetTxForm} className="btn-secondary">
                Batalkan Ubah
              </button>
            )}
          </div>

          <form onSubmit={onSubmitTx} className="form-stack">
            <div className="field-group">
              <span className="field-label" id="tx-type-label">
                Jenis Catatan
              </span>
              <div className="type-switch-grid" role="group" aria-labelledby="tx-type-label">
                <button
                  type="button"
                  aria-pressed={txForm.type === 'income'}
                  onClick={() => setTxForm((p) => ({ ...p, type: 'income' }))}
                  className={`type-option-btn ${
                    txForm.type === 'income' ? 'type-option-income-active' : ''
                  }`}
                >
                  + Uang Masuk
                </button>
                <button
                  type="button"
                  aria-pressed={txForm.type === 'expense'}
                  onClick={() => setTxForm((p) => ({ ...p, type: 'expense' }))}
                  className={`type-option-btn ${
                    txForm.type === 'expense' ? 'type-option-expense-active' : ''
                  }`}
                >
                  − Uang Keluar
                </button>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="tx-amount" className="field-label">
                Nominal Uang (Rp)
              </label>
              <input
                id="tx-amount"
                type="number"
                required
                min={1}
                step="any"
                value={txForm.amount}
                onChange={(e) => setTxForm((p) => ({ ...p, amount: e.target.value }))}
                className="input-control input-amount"
                placeholder="Contoh: 50000"
              />
              <div className="quick-chip-row" aria-label="Pilihan nominal cepat">
                {QUICK_NOMINALS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTxForm((p) => ({ ...p, amount: String(val) }))}
                    className="quick-chip-btn"
                  >
                    {formatRupiah(val)}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="tx-category" className="field-label">
                Keperluan / Kategori
              </label>
              <input
                id="tx-category"
                type="text"
                required
                value={txForm.category}
                onChange={(e) => setTxForm((p) => ({ ...p, category: e.target.value }))}
                className="input-control"
                placeholder="Contoh: Belanja Bahan Dapur atau Bayar Listrik"
              />
            </div>

            <div className="field-group">
              <label htmlFor="tx-date" className="field-label">
                Tanggal Transaksi
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={txForm.transactionDate}
                onChange={(e) => setTxForm((p) => ({ ...p, transactionDate: e.target.value }))}
                className="input-control tabular-nums"
              />
            </div>

            <div className="field-group">
              <label htmlFor="tx-desc" className="field-label">
                Keterangan Tambahan (Opsional)
              </label>
              <input
                id="tx-desc"
                type="text"
                value={txForm.description}
                onChange={(e) => setTxForm((p) => ({ ...p, description: e.target.value }))}
                className="input-control"
                placeholder="Contoh: Beli beras 10 kg dan minyak goreng"
              />
            </div>

            <button type="submit" disabled={submittingTx} className="btn-primary">
              {submittingTx
                ? 'Menyimpan...'
                : txForm.editId
                  ? 'Simpan Perubahan Catatan'
                  : 'Simpan ke Buku Kas'}
            </button>
          </form>
        </section>

        <section className="panel-card chart-panel" aria-labelledby="chart-kas-heading">
          <div>
            <div className="panel-head">
              <div>
                <h2 id="chart-kas-heading" className="panel-title">
                  Grafik Pemasukan vs Pengeluaran ({periodLabel})
                </h2>
                <p className="panel-desc">
                  Perbandingan langsung dua komponen arus kas utama usaha Anda pada periode terpilih.
                </p>
              </div>
            </div>

            <div className="chart-legend-summary tabular-nums">
              <span className="chart-pill">
                <span className="swatch-dot swatch-in" aria-hidden="true" />
                <span>Pemasukan: {formatRupiah(summary.totalIncome)}</span>
              </span>
              <span className="chart-pill">
                <span className="swatch-dot swatch-out" aria-hidden="true" />
                <span>Pengeluaran: {formatRupiah(summary.totalExpense)}</span>
              </span>
            </div>
          </div>

          <InteractiveBarChart
            totalIncome={summary.totalIncome}
            totalExpense={summary.totalExpense}
            periodLabel={periodLabel}
          />
        </section>
      </div>

      <section
        id="riwayat-transaksi-panel"
        className="table-card"
        aria-labelledby="tabel-transaksi-heading"
      >
        <div className="table-toolbar">
          <div>
            <h2 id="tabel-transaksi-heading" className="panel-title">
              Riwayat Transaksi ({periodLabel})
            </h2>
            <p className="panel-desc">
              Daftar lengkap uang masuk dan uang keluar yang tercatat pada periode ini.
            </p>
          </div>

          <div className="table-filters">
            <div className="toolbar-field">
              <label htmlFor="tx-filter-type" className="toolbar-label">
                Jenis Transaksi
              </label>
              <select
                id="tx-filter-type"
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                className="select-control"
                style={{ minHeight: '44px', width: 'auto' }}
              >
                <option value="all">Semua Jenis</option>
                <option value="income">Hanya Pemasukan</option>
                <option value="expense">Hanya Pengeluaran</option>
              </select>
            </div>

            <div className="toolbar-field" style={{ minWidth: '230px', flex: '1 1 230px' }}>
              <label htmlFor="tx-filter-search" className="toolbar-label">
                Cari Kategori / Keterangan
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
                  placeholder="Ketik kata kunci..."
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
                <th scope="col">Jenis</th>
                <th scope="col">Kategori</th>
                <th scope="col">Catatan</th>
                <th scope="col" className="col-right">
                  Nominal
                </th>
                <th scope="col" className="col-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    <div className="empty-state-box">
                      <p className="empty-title">
                        {txSearch.trim() || txTypeFilter !== 'all'
                          ? 'Tidak ada transaksi yang cocok dengan pencarian'
                          : 'Belum ada transaksi pada periode ini'}
                      </p>
                      <p className="empty-desc">
                        {txSearch.trim() || txTypeFilter !== 'all'
                          ? 'Coba tampilkan kembali semua jenis transaksi atau hapus kata kunci pencarian.'
                          : 'Mulai catat penjualan dari Kasir POS atau tambahkan catatan kas manual di atas.'}
                      </p>
                      {txSearch.trim() || txTypeFilter !== 'all' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTxTypeFilter('all');
                            setTxSearch('');
                          }}
                          className="btn-secondary"
                        >
                          Tampilkan Semua Transaksi
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => document.getElementById('tx-amount')?.focus()}
                          className="btn-secondary"
                        >
                          Isi Catatan Kas Pertama
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const isIncome = t.type === 'income';
                  const isConfirming = confirmDeleteTxId === t.id;
                  return (
                    <tr key={t.id}>
                      <td className="tabular-nums" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                        {t.transaction_date}
                      </td>
                      <td>
                        <span className={`badge-type ${isIncome ? 'badge-income' : 'badge-expense'}`}>
                          {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>{t.category}</td>
                      <td style={{ color: 'var(--ink-muted)' }}>{t.description || '-'}</td>
                      <td
                        className="col-right tabular-nums"
                        style={{
                          whiteSpace: 'nowrap',
                          fontWeight: 800,
                          color: isIncome ? 'var(--ink-cobalt)' : 'var(--rose-ink)',
                        }}
                      >
                        {isIncome ? '+' : '−'}
                        {formatRupiah(t.amount)}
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
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setTxForm({
                                    editId: t.id,
                                    type: t.type,
                                    amount: String(t.amount),
                                    category: t.category,
                                    paymentMethod: t.payment_method || 'Tunai',
                                    transactionDate: t.transaction_date,
                                    description: t.description || '',
                                  });
                                  document
                                    .getElementById('form-kas-heading')
                                    ?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="btn-row-edit"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTxId(t.id)}
                                className="btn-row-delete"
                              >
                                Hapus
                              </button>
                            </>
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
            Halaman {pagination.page} dari {pagination.totalPages} ({pagination.total} catatan)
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
