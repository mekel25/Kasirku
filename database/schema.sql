-- ============================================================================
-- Skema Database PostgreSQL: KasirKu (Sistem Kasir POS & Keuangan Multi-User)
-- Menggunakan PostgreSQL Row-Level Security (RLS) agar setiap user hanya dapat
-- mengakses dan memodifikasi datanya sendiri langsung di level database.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel Pengguna (Users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_name VARCHAR(150) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Master Produk / Menu Kasir (POS)
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sku VARCHAR(64) DEFAULT '',
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Umum',
    cost_price NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    selling_price NUMERIC(15, 2) NOT NULL CHECK (selling_price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_user_name
    ON products (user_id, name);

-- 3. Tabel Transaksi Pemasukan & Pengeluaran
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
    category VARCHAR(100) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(50) NOT NULL DEFAULT 'Tunai',
    description TEXT DEFAULT '',
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indeks B-Tree untuk mempercepat filter rentang tanggal (SARGable date range) per user
CREATE INDEX IF NOT EXISTS idx_transactions_user_date
    ON transactions (user_id, transaction_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_user_type_date
    ON transactions (user_id, type, transaction_date DESC);

-- 4. Tabel Detail Item Transaksi Kasir (POS Receipt Items)
CREATE TABLE IF NOT EXISTS transaction_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(150) NOT NULL,
    qty INTEGER NOT NULL CHECK (qty > 0),
    cost_price NUMERIC(15, 2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    unit_price NUMERIC(15, 2) NOT NULL CHECK (unit_price >= 0),
    subtotal NUMERIC(15, 2) NOT NULL CHECK (subtotal >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transaction_items_tx_id
    ON transaction_items (transaction_id);

-- 5. Trigger otomatis update kolom updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_transactions_updated_at ON transactions;
CREATE TRIGGER trg_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- 6. Isolasi Database per User menggunakan PostgreSQL Row-Level Security (RLS)
-- Catatan: Role non-superuser ('kasir_app') dibuat untuk mode Docker lokal.
-- Pada serverless Postgres (Neon/Supabase), jika pembuatan role tidak diizinkan,
-- blok EXCEPTION akan menangkapnya agar migrasi tetap berjalan mulus.
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'kasir_app') THEN
        CREATE ROLE kasir_app LOGIN PASSWORD 'kasir_secret_123' NOSUPERUSER NOCREATEDB NOCREATEROLE;
    END IF;
    EXECUTE 'GRANT USAGE ON SCHEMA public TO kasir_app';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE users, products, transactions, transaction_items TO kasir_app';
EXCEPTION
    WHEN insufficient_privilege OR undefined_object THEN
        RAISE NOTICE 'Melewati pembuatan role kasir_app (menggunakan user database aktif).';
END
$$;

-- Kebijakan RLS pada tabel transactions
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_isolation_policy ON transactions;
CREATE POLICY user_isolation_policy ON transactions
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

-- Kebijakan RLS pada tabel products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE products FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS product_isolation_policy ON products;
CREATE POLICY product_isolation_policy ON products
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

-- Kebijakan RLS pada tabel transaction_items
ALTER TABLE transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaction_items FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tx_items_isolation_policy ON transaction_items;
CREATE POLICY tx_items_isolation_policy ON transaction_items
    FOR ALL
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

-- 7. (Opsional) Fungsi Provisioning Schema-per-User
CREATE OR REPLACE FUNCTION provision_user_schema(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
    v_schema TEXT := 'tenant_' || replace(p_user_id::text, '-', '_');
BEGIN
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', v_schema);
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I.transactions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            type VARCHAR(20) NOT NULL CHECK (type IN (''income'', ''expense'')),
            category VARCHAR(100) NOT NULL,
            amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
            payment_method VARCHAR(50) NOT NULL DEFAULT ''Tunai'',
            description TEXT DEFAULT '''',
            transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )', v_schema);
END;
$$ LANGUAGE plpgsql;
