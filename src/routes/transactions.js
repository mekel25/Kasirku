const express = require('express');
const { withUserContext } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { isValidUuid, normalizeDateStr, buildSargablePeriodClause } = require('../utils/helpers');

const router = express.Router();
const MAX_AMOUNT = 999999999999;
const MAX_POS_ITEMS = 100;

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const { period = 'monthly', date, type = 'all', search = '', page = '1', limit = '50' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const data = await withUserContext(req.user.id, async (client) => {
      const params = [req.user.id];
      const conditions = [
        't.user_id = $1',
        buildSargablePeriodClause(period, date, params, 't.transaction_date'),
      ];

      if (type === 'income' || type === 'expense') {
        params.push(type);
        conditions.push(`t.type = $${params.length}`);
      }

      if (typeof search === 'string' && search.trim()) {
        params.push(`%${search.trim().slice(0, 100)}%`);
        conditions.push(
          `(t.category ILIKE $${params.length} OR t.description ILIKE $${params.length} OR t.payment_method ILIKE $${params.length})`
        );
      }

      const whereSql = conditions.join(' AND ');

      const countRes = await client.query(
        `SELECT COUNT(*)::int AS total FROM transactions t WHERE ${whereSql}`,
        params
      );
      const total = countRes.rows[0].total;

      const queryParams = [...params, limitNum, offset];
      const sql = `
        SELECT t.id, t.type, t.category,
               ROUND(t.amount, 2)::float8 AS amount,
               t.payment_method, t.description,
               TO_CHAR(t.transaction_date, 'YYYY-MM-DD') AS transaction_date,
               t.created_at,
               COALESCE(
                 (SELECT json_agg(
                    json_build_object(
                      'id', ti.id,
                      'productId', ti.product_id,
                      'productName', ti.product_name,
                      'qty', ti.qty,
                      'unitPrice', ROUND(ti.unit_price, 2)::float8,
                      'subtotal', ROUND(ti.subtotal, 2)::float8
                    )
                  )
                  FROM transaction_items ti
                  WHERE ti.transaction_id = t.id AND ti.user_id = $1),
                 '[]'::json
               ) AS items
        FROM transactions t
        WHERE ${whereSql}
        ORDER BY t.transaction_date DESC, t.created_at DESC
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}
      `;
      const result = await client.query(sql, queryParams);

      return {
        transactions: result.rows,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.max(1, Math.ceil(total / limitNum)),
        },
      };
    });

    return res.json(data);
  } catch (err) {
    console.error('Get transactions error:', err.message);
    return res.status(500).json({ error: 'Gagal mengambil daftar transaksi.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      type,
      category,
      amount,
      paymentMethod = 'Tunai',
      description = '',
      transactionDate,
    } = req.body || {};

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Jenis transaksi tidak valid.' });
    }
    if (typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ error: 'Kategori wajib diisi.' });
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
      return res.status(400).json({ error: 'Nominal transaksi tidak valid.' });
    }

    const txDate = normalizeDateStr(transactionDate);
    const safeMethod =
      typeof paymentMethod === 'string' && paymentMethod.trim() ? paymentMethod.trim() : 'Tunai';
    const safeDesc = typeof description === 'string' ? description.trim().slice(0, 500) : '';

    const created = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        `INSERT INTO transactions (user_id, type, category, amount, payment_method, description, transaction_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, type, category, ROUND(amount, 2)::float8 AS amount, payment_method, description,
                   TO_CHAR(transaction_date, 'YYYY-MM-DD') AS transaction_date, created_at`,
        [
          req.user.id,
          type,
          category.trim().slice(0, 100),
          numericAmount,
          safeMethod.slice(0, 50),
          safeDesc,
          txDate,
        ]
      );
      return result.rows[0];
    });

    return res.status(201).json({ transaction: created });
  } catch (err) {
    console.error('Create transaction error:', err.message);
    return res.status(500).json({ error: 'Gagal menyimpan transaksi.' });
  }
});

router.post('/pos-checkout', async (req, res) => {
  try {
    const {
      items,
      paymentMethod = 'Tunai',
      cashReceived = 0,
      description = '',
      transactionDate,
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0 || items.length > MAX_POS_ITEMS) {
      return res.status(400).json({ error: 'Daftar pesanan kasir tidak valid.' });
    }

    const txDate = normalizeDateStr(transactionDate);
    const safeMethod =
      typeof paymentMethod === 'string' && paymentMethod.trim() ? paymentMethod.trim() : 'Tunai';

    const checkoutResult = await withUserContext(req.user.id, async (client) => {
      let totalAmount = 0;
      const resolvedItems = [];

      for (const rawItem of items) {
        const productId = rawItem?.productId;
        const qty = parseInt(rawItem?.qty, 10);

        if (!isValidUuid(productId) || !Number.isInteger(qty) || qty <= 0 || qty > 10000) {
          const err = new Error('Item pesanan tidak valid.');
          err.statusCode = 400;
          throw err;
        }

        const prodRes = await client.query(
          `SELECT id, name, category, cost_price, selling_price
           FROM products
           WHERE id = $1 AND user_id = $2`,
          [productId, req.user.id]
        );

        if (prodRes.rows.length === 0) {
          const err = new Error('Salah satu menu tidak ditemukan pada akun usaha Anda.');
          err.statusCode = 404;
          throw err;
        }

        const prod = prodRes.rows[0];
        const unitPrice = Number(prod.selling_price);
        const unitCost = Number(prod.cost_price) || 0;
        const subtotal = Number((unitPrice * qty).toFixed(2));

        totalAmount = Number((totalAmount + subtotal).toFixed(2));

        resolvedItems.push({
          productId: prod.id,
          productName: prod.name,
          qty,
          costPrice: unitCost,
          unitPrice,
          subtotal,
        });
      }

      const cleanNote = typeof description === 'string' ? description.trim().slice(0, 200) : '';
      const summaryNote =
        (cleanNote ? `${cleanNote}: ` : '') +
        resolvedItems.map((i) => `${i.productName} x${i.qty}`).join(', ');

      const txRes = await client.query(
        `INSERT INTO transactions (user_id, type, category, amount, payment_method, description, transaction_date)
         VALUES ($1, 'income', 'Penjualan Kasir (POS)', $2, $3, $4, $5)
         RETURNING id, type, category, ROUND(amount, 2)::float8 AS amount, payment_method, description,
                   TO_CHAR(transaction_date, 'YYYY-MM-DD') AS transaction_date, created_at`,
        [req.user.id, totalAmount, safeMethod.slice(0, 50), summaryNote.slice(0, 1000), txDate]
      );

      const saleTx = txRes.rows[0];

      for (const item of resolvedItems) {
        await client.query(
          `INSERT INTO transaction_items
             (transaction_id, user_id, product_id, product_name, qty, cost_price, unit_price, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            saleTx.id,
            req.user.id,
            item.productId,
            item.productName,
            item.qty,
            item.costPrice,
            item.unitPrice,
            item.subtotal,
          ]
        );
      }

      const numCash = Number(cashReceived) || totalAmount;
      const changeAmount = Math.max(0, Number((numCash - totalAmount).toFixed(2)));

      return {
        transaction: {
          ...saleTx,
          items: resolvedItems,
        },
        receipt: {
          receiptNumber: saleTx.id.slice(0, 8).toUpperCase(),
          transactionDate: saleTx.transaction_date,
          createdAt: saleTx.created_at,
          paymentMethod: saleTx.payment_method,
          items: resolvedItems,
          totalAmount,
          cashReceived: numCash,
          changeAmount,
        },
      };
    });

    return res.status(201).json(checkoutResult);
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    console.error('POS checkout error:', err.message);
    return res.status(500).json({ error: 'Gagal memproses transaksi kasir POS.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) {
      return res.status(400).json({ error: 'Format ID transaksi tidak valid.' });
    }

    const {
      type,
      category,
      amount,
      paymentMethod = 'Tunai',
      description = '',
      transactionDate,
    } = req.body || {};

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Jenis transaksi tidak valid.' });
    }
    if (typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ error: 'Kategori wajib diisi.' });
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
      return res.status(400).json({ error: 'Nominal transaksi tidak valid.' });
    }

    const txDate = normalizeDateStr(transactionDate);
    const safeMethod =
      typeof paymentMethod === 'string' && paymentMethod.trim() ? paymentMethod.trim() : 'Tunai';
    const safeDesc = typeof description === 'string' ? description.trim().slice(0, 500) : '';

    const updated = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        `UPDATE transactions
         SET type = $1, category = $2, amount = $3, payment_method = $4, description = $5, transaction_date = $6
         WHERE id = $7 AND user_id = $8
         RETURNING id, type, category, ROUND(amount, 2)::float8 AS amount, payment_method, description,
                   TO_CHAR(transaction_date, 'YYYY-MM-DD') AS transaction_date, updated_at`,
        [
          type,
          category.trim().slice(0, 100),
          numericAmount,
          safeMethod.slice(0, 50),
          safeDesc,
          txDate,
          id,
          req.user.id,
        ]
      );
      return result.rows[0];
    });

    if (!updated) {
      return res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
    }
    return res.json({ transaction: updated });
  } catch (err) {
    console.error('Update transaction error:', err.message);
    return res.status(500).json({ error: 'Gagal memperbarui transaksi.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidUuid(id)) {
      return res.status(400).json({ error: 'Format ID transaksi tidak valid.' });
    }

    const deleted = await withUserContext(req.user.id, async (client) => {
      const result = await client.query(
        'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, req.user.id]
      );
      return result.rows[0];
    });

    if (!deleted) {
      return res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
    }
    return res.json({ message: 'Transaksi berhasil dihapus.', id: deleted.id });
  } catch (err) {
    console.error('Delete transaction error:', err.message);
    return res.status(500).json({ error: 'Gagal menghapus transaksi.' });
  }
});

module.exports = router;
