const express = require('express');
const { withUserContext } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { isValidUuid, normalizeDateStr, buildSargablePeriodClause } = require('../utils/helpers');

const router = express.Router();
const MAX_POS_ITEMS = 100;

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const { period = 'monthly', date, search = '', page = '1', limit = '25' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 25));
    const offset = (pageNum - 1) * limitNum;

    const data = await withUserContext(req.user.id, async (client) => {
      const params = [req.user.id];
      const conditions = [
        't.user_id = $1',
        "t.type = 'income'",
        'EXISTS (SELECT 1 FROM transaction_items ti_chk WHERE ti_chk.transaction_id = t.id AND ti_chk.user_id = $1)',
        buildSargablePeriodClause(period, date, params, 't.transaction_date'),
      ];

      if (typeof search === 'string' && search.trim()) {
        params.push(`%${search.trim().slice(0, 100)}%`);
        const sIdx = params.length;
        conditions.push(
          `(t.description ILIKE $${sIdx} OR EXISTS (
            SELECT 1 FROM transaction_items ti_s
            WHERE ti_s.transaction_id = t.id AND ti_s.user_id = $1 AND ti_s.product_name ILIKE $${sIdx}
          ))`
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
        SELECT t.id,
               t.description,
               TO_CHAR(t.transaction_date, 'YYYY-MM-DD') AS transaction_date,
               t.created_at,
               COALESCE(agg.total_qty, 0)::int AS total_qty,
               ROUND(COALESCE(agg.total_revenue, t.amount), 2)::float8 AS total_revenue,
               ROUND(COALESCE(agg.total_cost, 0), 2)::float8 AS total_cost,
               ROUND(COALESCE(agg.total_profit, 0), 2)::float8 AS total_profit,
               COALESCE(agg.items, '[]'::json) AS items
        FROM transactions t
        LEFT JOIN LATERAL (
          SELECT
            SUM(ti.qty)::int AS total_qty,
            SUM(ti.subtotal) AS total_revenue,
            SUM(COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty) AS total_cost,
            SUM(ti.subtotal - (COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty)) AS total_profit,
            json_agg(
              json_build_object(
                'id', ti.id,
                'productId', ti.product_id,
                'productName', ti.product_name,
                'qty', ti.qty,
                'costPrice', ROUND(COALESCE(p.cost_price, ti.cost_price, 0), 2)::float8,
                'unitPrice', ROUND(ti.unit_price, 2)::float8,
                'subtotal', ROUND(ti.subtotal, 2)::float8,
                'profit', ROUND(ti.subtotal - (COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty), 2)::float8
              )
            ) AS items
          FROM transaction_items ti
          LEFT JOIN products p ON p.id = ti.product_id AND p.user_id = $1
          WHERE ti.transaction_id = t.id AND ti.user_id = $1
        ) agg ON TRUE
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
    return res.status(500).json({ error: 'Gagal mengambil riwayat penjualan.' });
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
      let totalCost = 0;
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
        const itemCostTotal = Number((unitCost * qty).toFixed(2));

        totalAmount = Number((totalAmount + subtotal).toFixed(2));
        totalCost = Number((totalCost + itemCostTotal).toFixed(2));

        resolvedItems.push({
          productId: prod.id,
          productName: prod.name,
          qty,
          costPrice: unitCost,
          unitPrice,
          subtotal,
          profit: Number((subtotal - itemCostTotal).toFixed(2)),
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
      const totalProfit = Number((totalAmount - totalCost).toFixed(2));

      return {
        transaction: {
          ...saleTx,
          totalCost,
          totalProfit,
          items: resolvedItems,
        },
        receipt: {
          receiptNumber: saleTx.id.slice(0, 8).toUpperCase(),
          transactionDate: saleTx.transaction_date,
          createdAt: saleTx.created_at,
          items: resolvedItems,
          totalAmount,
          totalCost,
          totalProfit,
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
    return res.json({ message: 'Riwayat penjualan berhasil dihapus.', id: deleted.id });
  } catch (err) {
    console.error('Delete transaction error:', err.message);
    return res.status(500).json({ error: 'Gagal menghapus riwayat penjualan.' });
  }
});

module.exports = router;
