const express = require('express');
const { withUserContext } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { isValidUuid, normalizeDateStr, buildSargablePeriodClause } = require('../utils/helpers');

const router = express.Router();
router.use(authenticateToken);

// GET /api/products?search=&period=daily|monthly|yearly&date=YYYY-MM-DD
router.get('/', async (req, res) => {
  try {
    const { search = '', period = 'monthly', date } = req.query;
    const safePeriod = ['daily', 'monthly', 'yearly'].includes(period) ? period : 'monthly';
    const safeDate = normalizeDateStr(date);

    const products = await withUserContext(req.user.id, async (client) => {
      const params = [];
      const periodClause = buildSargablePeriodClause(safePeriod, safeDate, params, 't.transaction_date');

      let searchClause = 'TRUE';
      if (typeof search === 'string' && search.trim()) {
        params.push(`%${search.trim()}%`);
        searchClause = `(p.name ILIKE $${params.length} OR p.category ILIKE $${params.length})`;
      }

      const result = await client.query(
        `SELECT p.id, p.name, p.category,
                ROUND(p.selling_price, 2)::float8 AS selling_price,
                COALESCE(SUM(CASE WHEN t.id IS NOT NULL THEN ti.qty ELSE 0 END), 0)::int AS sold_qty,
                ROUND(COALESCE(SUM(CASE WHEN t.id IS NOT NULL THEN ti.subtotal ELSE 0 END), 0), 2)::float8 AS sold_revenue,
                p.created_at, p.updated_at
         FROM products p
         LEFT JOIN transaction_items ti ON ti.product_id = p.id
         LEFT JOIN transactions t ON t.id = ti.transaction_id AND t.type = 'income' AND ${periodClause}
         WHERE ${searchClause}
         GROUP BY p.id
         ORDER BY sold_qty DESC, p.name ASC`,
        params
      );
      return result.rows;
    });

    res.json({ products, period: safePeriod, referenceDate: safeDate });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Gagal mengambil daftar produk.' });
  }
});

// POST /api/products
router.post('/', async (req, res) => {
  try {
    const { name, category = 'Menu Utama', sellingPrice } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama produk wajib diisi.' });
    }
    const numSelling = Number(sellingPrice);
    if (!Number.isFinite(numSelling) || numSelling <= 0) {
      return res.status(400).json({ error: 'Harga produk harus lebih besar dari 0.' });
    }

    const created = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        `INSERT INTO products (user_id, sku, name, category, cost_price, selling_price, stock)
         VALUES ($1, '', $2, $3, 0, $4, 0)
         RETURNING id, name, category,
                   ROUND(selling_price, 2)::float8 AS selling_price,
                   created_at`,
        [
          req.user.id,
          name.trim().slice(0, 150),
          String(category || 'Menu Utama').trim().slice(0, 100) || 'Menu Utama',
          numSelling,
        ]
      );
      return result.rows[0];
    });

    res.status(201).json({ product: created });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Gagal menambahkan produk.' });
  }
});

// PUT /api/products/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const { name, category = 'Menu Utama', sellingPrice } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama produk wajib diisi.' });
    }
    const numSelling = Number(sellingPrice);
    if (!Number.isFinite(numSelling) || numSelling <= 0) {
      return res.status(400).json({ error: 'Harga produk harus lebih besar dari 0.' });
    }

    const updated = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        `UPDATE products
         SET name = $1, category = $2, selling_price = $3
         WHERE id = $4
         RETURNING id, name, category,
                   ROUND(selling_price, 2)::float8 AS selling_price,
                   updated_at`,
        [
          name.trim().slice(0, 150),
          String(category || 'Menu Utama').trim().slice(0, 100) || 'Menu Utama',
          numSelling,
          id,
        ]
      );
      return result.rows[0];
    });

    if (!updated) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    res.json({ product: updated });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Gagal memperbarui produk.' });
  }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) {
      return res.status(400).json({ error: 'ID produk tidak valid.' });
    }

    const deleted = await withUserContext(req.user.id, async (client) => {
      const result = await client.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
      return result.rows[0];
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    res.json({ message: 'Produk berhasil dihapus.', id: deleted.id });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Gagal menghapus produk.' });
  }
});

module.exports = router;
