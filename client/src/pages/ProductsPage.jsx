import React, { useMemo, useState } from 'react';
import { formatRupiah, formatThousandDots, parseRupiahNumber } from '../utils/formatters';

export default function ProductsPage({
  periodLabel,
  products,
  prodSearch = '',
  allCategories,
  prodForm,
  setProdForm,
  onResetProdForm,
  onSubmitProduct,
  submittingProd,
  onAddCustomCategory,
  onDeleteProduct,
}) {
  const [showNewCatBox, setShowNewCatBox] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState(null);

  const liveUnitProfit = useMemo(() => {
    const sell = parseRupiahNumber(prodForm.sellingPrice);
    const cost = parseRupiahNumber(prodForm.costPrice);
    return sell - cost;
  }, [prodForm.sellingPrice, prodForm.costPrice]);

  const hasTypedPrices = prodForm.sellingPrice !== '' || prodForm.costPrice !== '';

  const soldSummary = useMemo(() => {
    let topProduct = null;
    const totals = products.reduce(
      (acc, p) => {
        const qty = Number(p.sold_qty) || 0;
        const rev = Number(p.sold_revenue) || 0;
        const profit = Number(p.sold_profit) || 0;
        if (qty > 0 && (!topProduct || profit > Number(topProduct.sold_profit))) {
          topProduct = p;
        }
        return {
          qty: acc.qty + qty,
          rev: acc.rev + rev,
          profit: acc.profit + profit,
        };
      },
      { qty: 0, rev: 0, profit: 0 }
    );
    return { ...totals, topProduct };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const handleCreateCategory = () => {
    const added = onAddCustomCategory(newCategoryInput);
    if (added) {
      setNewCategoryInput('');
      setShowNewCatBox(false);
    }
  };

  const handleConfirmDelete = async (id) => {
    await onDeleteProduct(id);
    setConfirmDeleteProdId(null);
  };

  return (
    <div className="catalog-work-grid view-reveal">
      <section className="panel-card" aria-labelledby="form-menu-heading">
        <div className="panel-head">
          <div>
            <h2 id="form-menu-heading" className="panel-title">
              {prodForm.editId ? 'Ubah Menu & HPP' : 'Tambah Menu & HPP Produk'}
            </h2>
            <p className="panel-desc">
              Masukkan harga modal (HPP) dan harga jual untuk menghitung keuntungan bersih per porsi secara otomatis.
            </p>
          </div>
          {prodForm.editId && (
            <button
              type="button"
              onClick={() => {
                onResetProdForm();
                setShowNewCatBox(false);
              }}
              className="btn-secondary"
            >
              Batal
            </button>
          )}
        </div>

        <form onSubmit={onSubmitProduct} className="form-stack">
          <div className="field-group">
            <label htmlFor="prod-name" className="field-label">
              Nama Menu / Produk
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={prodForm.name}
              onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))}
              className="input-control"
              placeholder="Contoh: Nasi Ayam Geprek"
            />
          </div>

          <div className="field-group">
            <div className="field-label-row">
              <label htmlFor="prod-category" className="field-label">
                Kategori Menu
              </label>
              <button
                type="button"
                onClick={() => setShowNewCatBox((v) => !v)}
                className="btn-secondary"
                style={{ minHeight: '44px', padding: '6px 12px', fontSize: '0.8rem' }}
              >
                {showNewCatBox ? 'Tutup Kategori Baru' : '+ Kategori Baru'}
              </button>
            </div>

            <select
              id="prod-category"
              value={prodForm.category}
              onChange={(e) => setProdForm((p) => ({ ...p, category: e.target.value }))}
              className="select-control"
            >
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {showNewCatBox && (
              <div className="new-cat-drawer">
                <label htmlFor="prod-new-category" className="field-label" style={{ fontSize: '0.8rem' }}>
                  Nama Kategori Baru
                </label>
                <div className="new-cat-inline">
                  <input
                    id="prod-new-category"
                    type="text"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    className="input-control"
                    placeholder="Contoh: Paket Hemat / Kopi"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCategory}
                    className="btn-primary"
                    style={{ flexShrink: 0 }}
                  >
                    Tambah
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="prod-cost" className="field-label">
              Harga Modal / HPP per Produk (Rp)
            </label>
            <input
              id="prod-cost"
              type="text"
              inputMode="numeric"
              value={prodForm.costPrice}
              onChange={(e) =>
                setProdForm((p) => ({
                  ...p,
                  costPrice: e.target.value === '0' ? '0' : formatThousandDots(e.target.value),
                }))
              }
              className="input-control input-amount"
              placeholder="Contoh: 9.000 (kosongkan jika 0)"
            />
          </div>

          <div className="field-group">
            <label htmlFor="prod-price" className="field-label">
              Harga Jual per Produk (Rp)
            </label>
            <input
              id="prod-price"
              type="text"
              inputMode="numeric"
              required
              value={prodForm.sellingPrice}
              onChange={(e) =>
                setProdForm((p) => ({
                  ...p,
                  sellingPrice: formatThousandDots(e.target.value),
                }))
              }
              className="input-control input-amount"
              placeholder="Contoh: 15.000"
            />
          </div>

          {hasTypedPrices && (
            <div
              className="ticket-total-box"
              style={{
                background: liveUnitProfit >= 0 ? 'var(--bg-tint)' : 'var(--rose-tint)',
                borderColor: liveUnitProfit >= 0 ? 'var(--border-blue)' : 'var(--rose-border)',
              }}
            >
              <div>
                <span className="ticket-total-label" style={{ display: 'block' }}>
                  Untung per Produk
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  {liveUnitProfit >= 0
                    ? 'Harga Jual dikurangi HPP'
                    : 'Perhatian: HPP melebihi Harga Jual'}
                </span>
              </div>
              <span
                className="tabular-nums"
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: liveUnitProfit >= 0 ? 'var(--ink-cobalt)' : 'var(--rose-ink)',
                }}
              >
                {formatRupiah(liveUnitProfit)}
              </span>
            </div>
          )}

          <button type="submit" disabled={submittingProd} className="btn-primary">
            {submittingProd
              ? 'Menyimpan Menu...'
              : prodForm.editId
                ? 'Simpan Perubahan Menu'
                : 'Simpan Menu & HPP'}
          </button>
        </form>
      </section>

      <div className="section-stack">
        <section aria-label="Ringkasan keuntungan produk" className="sales-pulse-grid">
          <div className="pulse-tile">
            <h2 className="metric-label">Total Porsi Terjual ({periodLabel})</h2>
            <p className="metric-amount metric-amount-in tabular-nums">{soldSummary.qty} Porsi</p>
            <p className="metric-note tabular-nums">
              Total nilai jual: {formatRupiah(soldSummary.rev)}
            </p>
          </div>

          <div className="pulse-tile">
            <h2 className="metric-label">Akumulasi Keuntungan ({periodLabel})</h2>
            <p
              className={`metric-amount tabular-nums ${
                soldSummary.profit >= 0 ? 'metric-amount-in' : 'metric-amount-out'
              }`}
            >
              {formatRupiah(soldSummary.profit)}
            </p>
            <p className="metric-note">Total (Harga Jual − HPP) seluruh produk terjual.</p>
          </div>

          <div className="pulse-tile pulse-tile-highlight">
            <h2 className="focal-kicker">Penyumbang Untung Tertinggi ({periodLabel})</h2>
            {soldSummary.topProduct ? (
              <>
                <p style={{ margin: '6px 0 0', fontSize: '1.28rem', fontWeight: 800, color: '#ffffff' }}>
                  {soldSummary.topProduct.name}
                </p>
                <p
                  className="tabular-nums"
                  style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#eff6ff' }}
                >
                  Terjual {soldSummary.topProduct.sold_qty}x • Untung{' '}
                  {formatRupiah(soldSummary.topProduct.sold_profit)}
                </p>
              </>
            ) : (
              <>
                <p style={{ margin: '6px 0 0', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                  Belum ada penjualan menu
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#eff6ff' }}>
                  Data keuntungan produk akan muncul otomatis setelah transaksi di Kasir POS.
                </p>
              </>
            )}
          </div>
        </section>

        <section className="table-card" aria-labelledby="tabel-menu-heading">
          <div className="table-toolbar">
            <div>
              <h2 id="tabel-menu-heading" className="panel-title">
                Daftar Produk, HPP &amp; Keuntungan ({periodLabel})
              </h2>
              <p className="panel-desc">
                Akumulasi keuntungan setiap produk dihitung dari (Harga Jual − HPP) dikali jumlah terjual.
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="clean-table">
              <thead>
                <tr>
                  <th scope="col">Nama Produk</th>
                  <th scope="col">Kategori</th>
                  <th scope="col" className="col-right">
                    HPP / Produk
                  </th>
                  <th scope="col" className="col-right">
                    Harga Jual
                  </th>
                  <th scope="col" className="col-right">
                    Untung / Produk
                  </th>
                  <th scope="col" className="col-center">
                    Terjual
                  </th>
                  <th scope="col" className="col-right">
                    Akumulasi Untung
                  </th>
                  <th scope="col" className="col-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="empty-cell">
                      <div className="empty-state-box">
                        <p className="empty-title">
                          {products.length === 0
                            ? 'Daftar menu masih kosong'
                            : 'Menu yang dicari tidak ditemukan'}
                        </p>
                        <p className="empty-desc">
                          {products.length === 0
                            ? 'Tambahkan nama produk, HPP, dan harga jual melalui formulir di sebelah kiri.'
                            : 'Hapus kata kunci di kolom pencarian atas untuk melihat seluruh menu.'}
                        </p>
                        {products.length === 0 && (
                          <button
                            type="button"
                            onClick={() => document.getElementById('prod-name')?.focus()}
                            className="btn-secondary"
                          >
                            Isi Menu Pertama
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => {
                    const isConfirming = confirmDeleteProdId === p.id;
                    const unitProfit = Number(p.unit_profit ?? p.selling_price - p.cost_price);
                    const totalProfit = Number(p.sold_profit) || 0;
                    return (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 700 }}>{p.name}</td>
                        <td style={{ color: 'var(--ink-secondary)' }}>{p.category}</td>
                        <td
                          className="col-right tabular-nums"
                          style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}
                        >
                          {formatRupiah(p.cost_price)}
                        </td>
                        <td className="col-right tabular-nums" style={{ fontWeight: 700 }}>
                          {formatRupiah(p.selling_price)}
                        </td>
                        <td
                          className="col-right tabular-nums"
                          style={{
                            fontWeight: 700,
                            color: unitProfit >= 0 ? 'var(--ink-cobalt-deep)' : 'var(--rose-ink)',
                          }}
                        >
                          {formatRupiah(unitProfit)}
                        </td>
                        <td className="col-center tabular-nums">
                          <span
                            className={`badge-type ${
                              Number(p.sold_qty) > 0 ? 'badge-income' : 'badge-neutral'
                            }`}
                          >
                            {p.sold_qty}x
                          </span>
                        </td>
                        <td
                          className="col-right tabular-nums"
                          style={{
                            fontWeight: 800,
                            color: totalProfit >= 0 ? 'var(--ink-cobalt)' : 'var(--rose-ink)',
                          }}
                        >
                          {formatRupiah(totalProfit)}
                        </td>
                        <td className="col-center" style={{ whiteSpace: 'nowrap' }}>
                          <div className="row-actions">
                            {isConfirming ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleConfirmDelete(p.id)}
                                  className="btn-danger-soft"
                                >
                                  Ya, Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProdId(null)}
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
                                    setProdForm({
                                      editId: p.id,
                                      name: p.name,
                                      category: p.category,
                                      costPrice:
                                        Number(p.cost_price) > 0
                                          ? formatThousandDots(Math.round(Number(p.cost_price)))
                                          : '0',
                                      sellingPrice: formatThousandDots(
                                        Math.round(Number(p.selling_price))
                                      ),
                                    });
                                    document
                                      .getElementById('form-menu-heading')
                                      ?.scrollIntoView({ behavior: 'smooth' });
                                  }}
                                  className="btn-row-edit"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProdId(p.id)}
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
        </section>
      </div>
    </div>
  );
}
