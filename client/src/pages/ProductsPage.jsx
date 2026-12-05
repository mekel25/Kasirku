import React, { useMemo, useState } from 'react';
import { formatRupiah } from '../utils/formatters';

export default function ProductsPage({
  periodLabel,
  products,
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

  const soldSummary = useMemo(() => {
    let topProduct = null;
    const totals = products.reduce(
      (acc, p) => {
        const qty = Number(p.sold_qty) || 0;
        const rev = Number(p.sold_revenue) || 0;
        if (qty > 0 && (!topProduct || qty > Number(topProduct.sold_qty))) {
          topProduct = p;
        }
        return { qty: acc.qty + qty, rev: acc.rev + rev };
      },
      { qty: 0, rev: 0 }
    );
    return { ...totals, topProduct };
  }, [products]);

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
              {prodForm.editId ? 'Ubah Data Menu' : 'Tambah Menu Baru'}
            </h2>
            <p className="panel-desc">
              Isi nama menu, kategori, dan harga jual satuan tanpa perlu menghitung stok gudang.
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
            <label htmlFor="prod-price" className="field-label">
              Harga Jual Satuan (Rp)
            </label>
            <input
              id="prod-price"
              type="number"
              required
              min={1}
              step="any"
              value={prodForm.sellingPrice}
              onChange={(e) => setProdForm((p) => ({ ...p, sellingPrice: e.target.value }))}
              className="input-control input-amount"
              placeholder="Contoh: 15000"
            />
          </div>

          <button type="submit" disabled={submittingProd} className="btn-primary">
            {submittingProd
              ? 'Menyimpan Menu...'
              : prodForm.editId
                ? 'Simpan Perubahan Menu'
                : 'Simpan ke Daftar Menu'}
          </button>
        </form>
      </section>

      <div className="section-stack">
        <section aria-label="Ringkasan penjualan menu" className="sales-pulse-grid">
          <div className="pulse-tile">
            <h2 className="metric-label">Total Porsi Terjual ({periodLabel})</h2>
            <p className="metric-amount metric-amount-in tabular-nums">{soldSummary.qty} Porsi</p>
            <p className="metric-note">Akumulasi seluruh menu yang terjual lewat Kasir POS.</p>
          </div>

          <div className="pulse-tile">
            <h2 className="metric-label">Hasil Penjualan Menu ({periodLabel})</h2>
            <p className="metric-amount metric-amount-in tabular-nums">
              {formatRupiah(soldSummary.rev)}
            </p>
            <p className="metric-note">Total omzet dari menu terdaftar pada periode ini.</p>
          </div>

          <div className="pulse-tile pulse-tile-highlight">
            <h2 className="focal-kicker">Menu Paling Laris ({periodLabel})</h2>
            {soldSummary.topProduct ? (
              <>
                <p style={{ margin: '6px 0 0', fontSize: '1.3rem', fontWeight: 800, color: '#ffffff' }}>
                  {soldSummary.topProduct.name}
                </p>
                <p
                  className="tabular-nums"
                  style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#eff6ff' }}
                >
                  Terjual {soldSummary.topProduct.sold_qty}x •{' '}
                  {formatRupiah(soldSummary.topProduct.sold_revenue)}
                </p>
              </>
            ) : (
              <>
                <p style={{ margin: '6px 0 0', fontSize: '1.05rem', fontWeight: 800, color: '#ffffff' }}>
                  Belum ada penjualan menu
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#eff6ff' }}>
                  Data menu terlaris akan muncul otomatis setelah transaksi POS pertama.
                </p>
              </>
            )}
          </div>
        </section>

        <section className="table-card" aria-labelledby="tabel-menu-heading">
          <div className="table-toolbar">
            <div>
              <h2 id="tabel-menu-heading" className="panel-title">
                Daftar Produk &amp; Jumlah Terjual ({periodLabel})
              </h2>
              <p className="panel-desc">
                Urutan produk beserta jumlah terjual dan omzet per menu.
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
                    Harga Jual
                  </th>
                  <th scope="col" className="col-center">
                    Terjual
                  </th>
                  <th scope="col" className="col-right">
                    Total Omzet
                  </th>
                  <th scope="col" className="col-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      <div className="empty-state-box">
                        <p className="empty-title">Daftar menu masih kosong</p>
                        <p className="empty-desc">
                          Tambahkan nama makanan atau minuman beserta harga jualnya melalui formulir di samping.
                        </p>
                        <button
                          type="button"
                          onClick={() => document.getElementById('prod-name')?.focus()}
                          className="btn-secondary"
                        >
                          Isi Nama Menu Pertama
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const isConfirming = confirmDeleteProdId === p.id;
                    return (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 700 }}>{p.name}</td>
                        <td style={{ color: 'var(--ink-secondary)' }}>{p.category}</td>
                        <td className="col-right tabular-nums" style={{ fontWeight: 700 }}>
                          {formatRupiah(p.selling_price)}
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
                          style={{ fontWeight: 800, color: 'var(--ink-cobalt)' }}
                        >
                          {formatRupiah(p.sold_revenue)}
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
                                      sellingPrice: String(p.selling_price),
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
