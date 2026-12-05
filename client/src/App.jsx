import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { DEFAULT_CATEGORIES, PERIOD_LABELS } from './constants/catalog';
import { getLocalToday, parseRupiahNumber } from './utils/formatters';
import { apiRequest, downloadReportCsv } from './services/apiClient';
import AppHeader from './components/AppHeader';
import AppSidebar from './components/AppSidebar';
import CommandStrip from './components/CommandStrip';
import AppFooter from './components/AppFooter';
import ToastContainer from './components/ToastContainer';
import ReceiptModal from './components/ReceiptModal';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import PosPage from './pages/PosPage';
import ProductsPage from './pages/ProductsPage';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('kasirku_token') || null);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kasirku_user') || 'null');
    } catch {
      return null;
    }
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeNav, setActiveNav] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuTriggerRef = useRef(null);
  const [period, setPeriod] = useState('monthly');
  const [selectedDate, setSelectedDate] = useState(getLocalToday);
  const [clock, setClock] = useState({ dateStr: '', timeStr: '' });

  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [submittingProd, setSubmittingProd] = useState(false);
  const [submittingPos, setSubmittingPos] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);

  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalCost: 0,
    netProfit: 0,
    profitMargin: 0,
    totalTransactions: 0,
    totalItemsSold: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [txSearch, setTxSearch] = useState('');
  const [posSearch, setPosSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');

  const [products, setProducts] = useState([]);
  const [customCategories, setCustomCategories] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kasirku_custom_categories') || '[]');
    } catch {
      return [];
    }
  });
  const [prodForm, setProdForm] = useState({
    editId: '',
    name: '',
    category: 'Makanan',
    costPrice: '',
    sellingPrice: '',
  });

  const [cart, setCart] = useState([]);
  const [posNote, setPosNote] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock({
        dateStr: now.toLocaleDateString('id-ID', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        timeStr: now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = useCallback((msg) => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('kasirku_token');
    localStorage.removeItem('kasirku_user');
    if (msg) setAuthError(msg);
  }, []);

  const apiFetch = useCallback(
    (url, options = {}) =>
      apiRequest(url, {
        ...options,
        token,
        onUnauthorized: handleLogout,
      }),
    [token, handleLogout]
  );

  const fetchSummary = useCallback(async () => {
    if (!token) return;
    const data = await apiFetch(`/api/reports/summary?period=${period}&date=${selectedDate}`);
    setSummary(data);
  }, [token, period, selectedDate, apiFetch]);

  const fetchTransactions = useCallback(
    async (pageNum = 1) => {
      if (!token) return;
      const data = await apiFetch(
        `/api/transactions?period=${period}&date=${selectedDate}&page=${pageNum}&limit=25&search=${encodeURIComponent(
          txSearch.trim()
        )}`
      );
      setTransactions(data.transactions || []);
      if (data.pagination) setPagination(data.pagination);
    },
    [token, period, selectedDate, txSearch, apiFetch]
  );

  const fetchProducts = useCallback(async () => {
    if (!token) return;
    const data = await apiFetch(`/api/products?period=${period}&date=${selectedDate}`);
    setProducts(data.products || []);
  }, [token, period, selectedDate, apiFetch]);

  const refreshAll = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    setDataError('');
    try {
      await Promise.all([fetchSummary(), fetchTransactions(1), fetchProducts()]);
    } catch (err) {
      setDataError(err.message || 'Gagal memuat data keuntungan.');
    } finally {
      setDataLoading(false);
    }
  }, [token, fetchSummary, fetchTransactions, fetchProducts]);

  useEffect(() => {
    if (token) {
      refreshAll();
    }
  }, [token, period, selectedDate, refreshAll]);

  useEffect(() => {
    if (!token) return undefined;
    const t = setTimeout(() => {
      fetchTransactions(1).catch((err) => setDataError(err.message));
    }, 250);
    return () => clearTimeout(t);
  }, [token, txSearch, fetchTransactions]);

  const allCategories = useMemo(() => {
    const fromDb = products.map((p) => p.category).filter(Boolean);
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...customCategories, ...fromDb]));
  }, [products, customCategories]);

  const cartTotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.qty, 0),
    [cart]
  );
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);

  const handleLogin = async ({ email, password }) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('kasirku_token', data.token);
      localStorage.setItem('kasirku_user', JSON.stringify(data.user));
      addToast(`Selamat bekerja kembali, ${data.user.fullName}.`);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async ({ businessName, fullName, email, password }) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ businessName, fullName, email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('kasirku_token', data.token);
      localStorage.setItem('kasirku_user', JSON.stringify(data.user));
      addToast(`Akun kasir untuk ${data.user.businessName} siap digunakan.`);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDeleteTx = async (id) => {
    try {
      await apiFetch(`/api/transactions/${id}`, { method: 'DELETE' });
      addToast('Riwayat penjualan berhasil dihapus.');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddCustomCategory = (rawCategory) => {
    const clean = String(rawCategory || '').trim();
    if (!clean) {
      addToast('Ketik nama kategori baru terlebih dahulu.', 'error');
      return false;
    }
    if (!allCategories.includes(clean)) {
      const updated = [...customCategories, clean];
      setCustomCategories(updated);
      localStorage.setItem('kasirku_custom_categories', JSON.stringify(updated));
    }
    setProdForm((prev) => ({ ...prev, category: clean }));
    addToast(`Kategori "${clean}" siap dipilih.`);
    return true;
  };

  const resetProdForm = () => {
    setProdForm({
      editId: '',
      name: '',
      category: 'Makanan',
      costPrice: '',
      sellingPrice: '',
    });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const parsedSelling = parseRupiahNumber(prodForm.sellingPrice);
    const parsedCost = parseRupiahNumber(prodForm.costPrice);

    if (parsedSelling <= 0) {
      addToast('Harga jual produk harus lebih besar dari Rp 0.', 'error');
      return;
    }

    setSubmittingProd(true);
    const payload = {
      name: prodForm.name,
      category: prodForm.category,
      costPrice: parsedCost,
      sellingPrice: parsedSelling,
    };
    try {
      if (prodForm.editId) {
        await apiFetch(`/api/products/${prodForm.editId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        addToast('Data menu dan HPP berhasil diperbarui.');
      } else {
        await apiFetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        addToast('Menu baru beserta HPP berhasil disimpan.');
      }
      resetProdForm();
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingProd(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
      addToast('Menu berhasil dihapus dari daftar.');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const addToCart = (product) => {
    if (completedOrder) {
      setCompletedOrder(null);
    }
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.productId === product.id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.selling_price,
          qty: 1,
        },
      ];
    });
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handlePosCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      addToast('Pilih minimal 1 menu sebelum menyelesaikan pesanan.', 'error');
      return;
    }
    setSubmittingPos(true);
    try {
      const res = await apiFetch('/api/transactions/pos-checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.productId, qty: c.qty })),
          cashReceived: cartTotal,
          description: posNote,
          transactionDate: selectedDate,
        }),
      });
      setCart([]);
      setPosNote('');
      setCompletedOrder(res.receipt);
      addToast('Pesanan selesai dan keuntungan produk telah terakumulasi.');
      await refreshAll();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingPos(false);
    }
  };

  const handleExportCsv = async () => {
    setExportingCsv(true);
    try {
      await downloadReportCsv({
        period,
        date: selectedDate,
        token,
        onUnauthorized: handleLogout,
      });
      addToast('Laporan keuntungan CSV berhasil diunduh.');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setExportingCsv(false);
    }
  };

  const handleCloseMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    setTimeout(() => {
      menuTriggerRef.current?.focus();
    }, 0);
  }, []);

  if (!token || !user) {
    return (
      <AuthPage
        authError={authError}
        setAuthError={setAuthError}
        authLoading={authLoading}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  const periodLabel = PERIOD_LABELS[period] || 'Bulanan';
  const pageTitle =
    activeNav === 'dashboard'
      ? 'Laporan Keuntungan'
      : activeNav === 'pos'
        ? 'Kasir Pelayanan Pelanggan'
        : 'Katalog Menu & HPP';

  const pageSubtitle =
    activeNav === 'dashboard'
      ? ` Seluruh akumulasi harga jual dan keuntungan produk ${user.businessName} dalam satu layar tenang.`
      : activeNav === 'pos'
        ? 'Ketuk menu pilihan pelanggan untuk menghitung pesanan dan mencetak struk.'
        : `Atur modal HPP serta harga jual tiap menu dan pantau porsi terjual periode ${periodLabel}.`;

  const activeSearchValue =
    activeNav === 'dashboard' ? txSearch : activeNav === 'pos' ? posSearch : prodSearch;
  const handleActiveSearchChange = (val) => {
    if (activeNav === 'dashboard') setTxSearch(val);
    else if (activeNav === 'pos') setPosSearch(val);
    else setProdSearch(val);
  };
  const activeSearchPlaceholder =
    activeNav === 'dashboard'
      ? 'Cari pesanan atau nama pembeli...'
      : 'Cari nama makanan atau minuman...';

  return (
    <div className="app-shell">
      <a href="#konten-utama" className="skip-link no-print">
        Langsung ke konten utama
      </a>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className={`fernly-frame ${sidebarCollapsed ? 'fernly-frame-collapsed' : ''}`}>
        <AppSidebar
          activeNav={activeNav}
          onSelectNav={setActiveNav}
          cartCount={cartCount}
          periodLabel={periodLabel}
          totalItemsSold={summary.totalItemsSold}
          profitMargin={summary.profitMargin}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={handleCloseMobileMenu}
          onExportCsv={handleExportCsv}
          onLogout={handleLogout}
        />

        <div className="workspace-column">
          <AppHeader
            user={user}
            clock={clock}
            onLogout={handleLogout}
            searchQuery={activeSearchValue}
            onSearchChange={handleActiveSearchChange}
            searchPlaceholder={activeSearchPlaceholder}
            mobileMenuOpen={mobileMenuOpen}
            onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
            menuTriggerRef={menuTriggerRef}
          />

          <main id="konten-utama" className="workspace-surface no-print">
            <CommandStrip
              pageTitle={pageTitle}
              pageSubtitle={pageSubtitle}
              period={period}
              onChangePeriod={setPeriod}
              selectedDate={selectedDate}
              onChangeDate={setSelectedDate}
              exportingCsv={exportingCsv}
              onExportCsv={handleExportCsv}
              activeNav={activeNav}
              onNavigate={setActiveNav}
            />

            {dataLoading && (
              <div className="state-banner state-banner-loading" role="status" aria-live="polite">
                <span>Memuat data penjualan dan keuntungan periode {periodLabel}...</span>
              </div>
            )}

            {dataError && (
              <div className="state-banner state-banner-error" role="alert">
                <span>Kendala memuat data: {dataError}</span>
                <button type="button" onClick={refreshAll} className="btn-secondary">
                  Muat Ulang Data
                </button>
              </div>
            )}

            {activeNav === 'dashboard' && (
              <DashboardPage
                periodLabel={periodLabel}
                summary={summary}
                products={products}
                transactions={transactions}
                pagination={pagination}
                txSearch={txSearch}
                setTxSearch={setTxSearch}
                onDeleteTx={handleDeleteTx}
                onChangePage={fetchTransactions}
                onNavigate={setActiveNav}
              />
            )}

            {activeNav === 'pos' && (
              <PosPage
                products={products}
                allCategories={allCategories}
                posSearch={posSearch}
                setPosSearch={setPosSearch}
                cart={cart}
                cartCount={cartCount}
                cartTotal={cartTotal}
                onAddToCart={addToCart}
                onUpdateCartQty={updateCartQty}
                onClearCart={() => setCart([])}
                posNote={posNote}
                setPosNote={setPosNote}
                onSubmitPosCheckout={handlePosCheckout}
                submittingPos={submittingPos}
                completedOrder={completedOrder}
                onOpenReceipt={(order) => {
                  setReceiptModal(order);
                  setCompletedOrder(null);
                }}
                onDismissCompletedOrder={() => setCompletedOrder(null)}
                onGoToProducts={() => setActiveNav('products')}
              />
            )}

            {activeNav === 'products' && (
              <ProductsPage
                periodLabel={periodLabel}
                products={products}
                prodSearch={prodSearch}
                allCategories={allCategories}
                prodForm={prodForm}
                setProdForm={setProdForm}
                onResetProdForm={resetProdForm}
                onSubmitProduct={handleProductSubmit}
                submittingProd={submittingProd}
                onAddCustomCategory={handleAddCustomCategory}
                onDeleteProduct={handleDeleteProduct}
              />
            )}
          </main>

          <AppFooter
            businessName={user.businessName}
            periodLabel={periodLabel}
            selectedDate={selectedDate}
            activeNav={activeNav}
            onSelectNav={setActiveNav}
            cartCount={cartCount}
            cartTotal={cartTotal}
            completedOrder={completedOrder}
          />
        </div>
      </div>

      <ReceiptModal
        receipt={receiptModal}
        businessName={user.businessName}
        onClose={() => setReceiptModal(null)}
      />
    </div>
  );
}
