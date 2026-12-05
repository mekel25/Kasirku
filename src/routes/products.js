const express = require('express');
const { withUserContext } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { isValidUuid, normalizeDateStr, buildSargablePeriodClause } = require('../utils/helpers');

const router = express.Router();
const MAX_PRICE = 999999999999;

function parseMoneyInput(val, fallback = NaN) {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') return val;
  const str = String(val).trim();
  if (/^\d{1,3}(\.\d{3})+$/.test(str)) {
    return Number(str.replace(/\./g, ''));
  }
  const cleaned = str.replace(/[^0-9.-]/g, '');
  return cleaned === '' ? fallback : Number(cleaned);
}

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const { search = '', period = 'monthly', date } = req.query;
    const safePeriod = ['daily', 'monthly', 'yearly'].includes(period) ? period : 'monthly';
    const safeDate = normalizeDateStr(date);

    const products = await withUserContext(req.user.id, async (client) => {
      const params = [req.user.id];
      const periodClause = buildSargablePeriodClause(safePeriod, safeDate, params, 't.transaction_date');

      let searchClause = 'TRUE';
      if (typeof search === 'string' && search.trim()) {
        params.push(`%${search.trim().slice(0, 100)}%`);
        searchClause = `(p.name ILIKE $${params.length} OR p.category ILIKE $${params.length})`;
      }

      const result = await client.query(
        `SELECT p.id, p.name, p.category,
                ROUND(p.cost_price, 2)::float8 AS cost_price,
                ROUND(p.selling_price, 2)::float8 AS selling_price,
                ROUND(p.selling_price - p.cost_price, 2)::float8 AS unit_profit,
                COALESCE(SUM(CASE WHEN t.id IS NOT NULL THEN ti.qty ELSE 0 END), 0)::int AS sold_qty,
                ROUND(COALESCE(SUM(CASE WHEN t.id IS NOT NULL THEN ti.subtotal ELSE 0 END), 0), 2)::float8 AS sold_revenue,
                ROUND(COALESCE(SUM(CASE WHEN t.id IS NOT NULL THEN (p.cost_price * ti.qty) ELSE 0 END), 0), 2)::float8 AS sold_cost,
                ROUND(COALESCE(SUM(CASE WHEN t.id IS NOT NULL THEN (ti.subtotal - (p.cost_price * ti.qty)) ELSE 0 END), 0), 2)::float8 AS sold_profit,
                p.created_at, p.updated_at
         FROM products p
         LEFT JOIN transaction_items ti
           ON ti.product_id = p.id AND ti.user_id = $1
         LEFT JOIN transactions t
           ON t.id = ti.transaction_id AND t.user_id = $1 AND t.type = 'income' AND ${periodClause}
         WHERE p.user_id = $1 AND ${searchClause}
         GROUP BY p.id
         ORDER BY sold_profit DESC, sold_qty DESC, p.name ASC`,
        params
      );
      return result.rows;
    });

    return res.json({ products, period: safePeriod, referenceDate: safeDate });
  } catch (err) {
    console.error('Get products error:', err.message);
    return res.status(500).json({ error: 'Gagal mengambil daftar produk.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, category = 'Makanan', costPrice = 0, sellingPrice } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama produk wajib diisi.' });
    }
    const numCost = parseMoneyInput(costPrice, 0);
    if (!Number.isFinite(numCost) || numCost < 0 || numCost > MAX_PRICE) {
      return res.status(400).json({ error: 'Harga HPP produk tidak valid.' });
    }
    const numSelling = parseMoneyInput(sellingPrice, NaN);
    if (!Number.isFinite(numSelling) || numSelling <= 0 || numSelling > MAX_PRICE) {
      return res.status(400).json({ error: 'Harga jual produk harus lebih besar dari 0.' });
    }

    const created = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        `INSERT INTO products (user_id, sku, name, category, cost_price, selling_price, stock)
         VALUES ($1, '', $2, $3, $4, $5, 0)
         RETURNING id, name, category,
                   ROUND(cost_price, 2)::float8 AS cost_price,
                   ROUND(selling_price, 2)::float8 AS selling_price,
                   ROUND(selling_price - cost_price, 2)::float8 AS unit_profit,
                   created_at`,
        [
          req.user.id,
          name.trim().slice(0, 150),
          String(category || 'Makanan').trim().slice(0, 100) || 'Makanan',
          numCost,
          numSelling,
        ]
      );
      return result.rows[0];
    });

    return res.status(201).json({ product: created });
  } catch (err) {
    console.error('Create product error:', err.message);
    return res.status(500).json({ error: 'Gagal menambahkan produk.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const { name, category = 'Makanan', costPrice = 0, sellingPrice } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama produk wajib diisi.' });
    }
    const numCost = parseMoneyInput(costPrice, 0);
    if (!Number.isFinite(numCost) || numCost < 0 || numCost > MAX_PRICE) {
      return res.status(400).json({ error: 'Harga HPP produk tidak valid.' });
    }
    const numSelling = parseMoneyInput(sellingPrice, NaN);
    if (!Number.isFinite(numSelling) || numSelling <= 0 || numSelling > MAX_PRICE) {
      return res.status(400).json({ error: 'Harga jual produk harus lebih besar dari 0.' });
    }

    const updated = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        `UPDATE products
         SET name = $1, category = $2, cost_price = $3, selling_price = $4
         WHERE id = $5 AND user_id = $6
         RETURNING id, name, category,
                   ROUND(cost_price, 2)::float8 AS cost_price,
                   ROUND(selling_price, 2)::float8 AS selling_price,
                   ROUND(selling_price - cost_price, 2)::float8 AS unit_profit,
                   updated_at`,
        [
          name.trim().slice(0, 150),
          String(category || 'Makanan').trim().slice(0, 100) || 'Makanan',
          numCost,
          numSelling,
          id,
          req.user.id,
        ]
      );

      if (result.rows[0]) {
        // Sinkronkan snapshot cost_price pada item lama yang sebelumnya bernilai 0
        await client.query(
          `UPDATE transaction_items
           SET cost_price = $1
           WHERE product_id = $2 AND user_id = $3 AND cost_price = 0`,
          [numCost, id, req.user.id]
        );
      }

      return result.rows[0];
    });

    if (!updated) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    return res.json({ product: updated });
  } catch (err) {
    console.error('Update product error:', err.message);
    return res.status(500).json({ error: 'Gagal memperbarui produk.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const deleted = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        'DELETE FROM products WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, req.user.id]
      );
      return result.rows[0];
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    return res.json({ message: 'Produk berhasil dihapus.', id: deleted.id });
  } catch (err) {
    console.error('Delete product error:', err.message);
    return res.status(500).json({ error: 'Gagal menghapus produk.' });
  }
});

module.exports = router;
