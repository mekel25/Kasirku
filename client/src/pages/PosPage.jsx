import React, { useMemo, useState } from 'react';
import { formatRupiah } from '../utils/formatters';
import { PrintGlyph, SearchGlyph } from '../components/Icons';

export default function PosPage({
  products,
  allCategories,
  cart,
  cartCount,
  cartTotal,
  onAddToCart,
  onUpdateCartQty,
  onClearCart,
  posNote,
  setPosNote,
  onSubmitPosCheckout,
  submittingPos,
  completedOrder,
  onOpenReceipt,
  onDismissCompletedOrder,
  onGoToProducts,
}) {
  const [posSearch, setPosSearch] = useState('');
  const [posCategoryFilter, setPosCategoryFilter] = useState('Semua');

  const filteredPosProducts = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = posCategoryFilter === 'Semua' || p.category === posCategoryFilter;
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, posSearch, posCategoryFilter]);

  return (
    <div className="pos-work-grid view-reveal">
      <section className="panel-card" aria-labelledby="pos-katalog-heading">
        <div className="panel-head">
          <div>
            <h2 id="pos-katalog-heading" className="panel-title">
              Pilih Menu yang Dibeli Pelanggan
            </h2>
            <p className="panel-desc">
              Ketuk kartu menu untuk menambah porsi ke nota pesanan di sebelah kanan.
            </p>
          </div>

          <div className="toolbar-field" style={{ minWidth: '230px', flex: '0 1 280px' }}>
            <label htmlFor="pos-menu-search" className="toolbar-label">
              Cari Nama Menu
            </label>
            <div className="search-input-wrap">
              <SearchGlyph />
              <input
                id="pos-menu-search"
                type="search"
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
                className="input-control"
                style={{ minHeight: '44px' }}
                placeholder="Ketik nama makanan / minuman..."
              />
            </div>
          </div>
        </div>

        <div className="category-bar" role="group" aria-label="Saring kategori menu">
          {['Semua', ...allCategories].map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={posCategoryFilter === cat}
              onClick={() => setPosCategoryFilter(cat)}
              className={`cat-filter-btn ${posCategoryFilter === cat ? 'cat-filter-btn-active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredPosProducts.length === 0 ? (
          <div className="cart-empty-slot">
            <div className="empty-state-box">
              <p className="empty-title">
                {products.length === 0
                  ? 'Belum ada menu terdaftar di toko Anda'
                  : 'Menu yang dicari tidak ditemukan'}
              </p>
              <p className="empty-desc">
                {products.length === 0
                  ? 'Tambahkan daftar makanan atau minuman terlebih dahulu agar bisa dipilih saat melayani pembeli.'
                  : 'Ubah kata kunci pencarian atau pilih kategori Semua untuk melihat seluruh menu.'}
              </p>
              {products.length === 0 ? (
                <button type="button" onClick={onGoToProducts} className="btn-primary">
                  Buka Menu &amp; Terjual
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPosSearch('');
                    setPosCategoryFilter('Semua');
                  }}
                  className="btn-secondary"
                >
                  Tampilkan Semua Menu
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredPosProducts.map((p) => {
              const inCart = cart.find((c) => c.productId === p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onAddToCart(p)}
                  className={`menu-tile ${inCart ? 'menu-tile-selected' : ''}`}
                >
                  <div>
                    <div className="menu-tile-top">
                      <span className="menu-cat-tag">{p.category}</span>
                      <span className="menu-sold-meta tabular-nums">{p.sold_qty}x terjual</span>
                    </div>
                    <p className="menu-name">{p.name}</p>
                  </div>

                  <div className="menu-tile-bottom">
                    <span className="menu-price">{formatRupiah(p.selling_price)}</span>
                    <span className="menu-pick-cue tabular-nums">
                      {inCart ? `${inCart.qty} dipilih` : '+ Pilih'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <aside
        id="pos-cart-panel"
        className="ticket-slip ticket-slip-sticky"
        aria-labelledby="nota-pesanan-heading"
      >
        <div className="ticket-header">
          <div>
            <h2 id="nota-pesanan-heading" className="ticket-title">
              Nota Pesanan Pelanggan
            </h2>
            <p className="ticket-subtitle">
              {cartCount > 0 ? `${cartCount} porsi dalam pesanan aktif` : 'Siap mencatat pesanan baru'}
            </p>
          </div>
          {cart.length > 0 && (
            <button type="button" onClick={onClearCart} className="btn-clear-ticket">
              Kosongkan
            </button>
          )}
        </div>

        <div className="ticket-body">
          <div className="cart-list">
            {cart.length === 0 ? (
              <div className="cart-empty-slot">
                <p className="empty-title">Belum ada menu dipilih</p>
                <p className="empty-desc" style={{ marginTop: '4px' }}>
                  Ketuk salah satu menu di daftar sebelah kiri untuk mulai menghitung total belanja.
                </p>
              </div>
            ) : (
              cart.map((c) => (
                <div key={c.productId} className="cart-row">
                  <div className="cart-item-info">
                    <p className="cart-item-name">{c.name}</p>
                    <p className="cart-item-calc">
                      {formatRupiah(c.price)} × {c.qty} ={' '}
                      <strong>{formatRupiah(c.price * c.qty)}</strong>
                    </p>
                  </div>

                  <div className="qty-stepper">
                    <button
                      type="button"
                      aria-label={`Kurangi jumlah ${c.name}`}
                      onClick={() => onUpdateCartQty(c.productId, -1)}
                      className="qty-btn"
                    >
                      −
                    </button>
                    <span className="qty-count">{c.qty}</span>
                    <button
                      type="button"
                      aria-label={`Tambah jumlah ${c.name}`}
                      onClick={() => onUpdateCartQty(c.productId, 1)}
                      className="qty-btn"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="ticket-perforation" aria-hidden="true" />

          {completedOrder ? (
            <div className="form-stack view-reveal">
              <div className="completed-order-box">
                <p style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
                  Pesanan Berhasil Disimpan
                </p>
                <p
                  className="tabular-nums"
                  style={{
                    margin: '6px 0 0',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: 'var(--ink-cobalt-deep)',
                  }}
                >
                  No. Struk #{completedOrder.receiptNumber} • Total{' '}
                  {formatRupiah(completedOrder.totalAmount)}
                </p>
                <p style={{ margin: '8px 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  Pilih apakah Anda ingin mencetak struk untuk pelanggan ini:
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenReceipt(completedOrder)}
                className="btn-primary"
                style={{ width: '100%' }}
              >
                <PrintGlyph />
                <span>Cetak Struk</span>
              </button>

              <button
                type="button"
                onClick={onDismissCompletedOrder}
                className="btn-secondary"
                style={{ width: '100%' }}
              >
                Tidak Perlu Cetak (Selesai)
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmitPosCheckout} className="form-stack">
              <div className="ticket-total-box">
                <span className="ticket-total-label">TOTAL PENJUALAN</span>
                <span className="ticket-total-value">{formatRupiah(cartTotal)}</span>
              </div>

              <div className="field-group">
                <label htmlFor="pos-buyer-note" className="field-label">
                  Nama Pembeli / Nomor Meja (Opsional)
                </label>
                <input
                  id="pos-buyer-note"
                  type="text"
                  value={posNote}
                  onChange={(e) => setPosNote(e.target.value)}
                  className="input-control"
                  placeholder="Contoh: Ibu Rina / Meja 2 / Bungkus"
                />
              </div>

              <button
                type="submit"
                disabled={submittingPos || cart.length === 0}
                className="btn-primary"
                style={{ width: '100%' }}
              >
                {submittingPos ? 'Menyimpan Pesanan...' : 'Pesanan Selesai'}
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
