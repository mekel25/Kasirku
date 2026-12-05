const express = require('express');
const { withUserContext } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { normalizeDateStr, buildSargablePeriodClause, escapeCsvCell } = require('../utils/helpers');

const router = express.Router();
router.use(authenticateToken);

router.get('/summary', async (req, res) => {
  try {
    const { period = 'monthly', date } = req.query;
    const safePeriod = ['daily', 'monthly', 'yearly'].includes(period) ? period : 'monthly';
    const safeDate = normalizeDateStr(date);

    const data = await withUserContext(req.user.id, async (client) => {
      const params = [req.user.id];
      const periodClause = buildSargablePeriodClause(safePeriod, safeDate, params, 't.transaction_date');

      const totalsRes = await client.query(
        `SELECT
           ROUND(COALESCE(SUM(ti.subtotal), 0), 2)::float8 AS total_revenue,
           ROUND(COALESCE(SUM(COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty), 0), 2)::float8 AS total_cost,
           ROUND(COALESCE(SUM(ti.subtotal - (COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty)), 0), 2)::float8 AS net_profit,
           COUNT(DISTINCT t.id)::int AS total_transactions,
           COALESCE(SUM(ti.qty), 0)::int AS total_items_sold
         FROM transactions t
         INNER JOIN transaction_items ti
           ON ti.transaction_id = t.id AND ti.user_id = $1
         LEFT JOIN products p
           ON p.id = ti.product_id AND p.user_id = $1
         WHERE t.user_id = $1 AND t.type = 'income' AND ${periodClause}`,
        params
      );

      const totals = totalsRes.rows[0];
      const profitMargin =
        totals.total_revenue > 0
          ? Number(((totals.net_profit / totals.total_revenue) * 100).toFixed(2))
          : 0;

      return {
        period: safePeriod,
        referenceDate: safeDate,
        totalRevenue: totals.total_revenue,
        totalCost: totals.total_cost,
        netProfit: totals.net_profit,
        profitMargin,
        totalTransactions: totals.total_transactions,
        totalItemsSold: totals.total_items_sold,
      };
    });

    return res.json(data);
  } catch (err) {
    console.error('Report summary error:', err.message);
    return res.status(500).json({ error: 'Gagal menghitung ringkasan keuntungan.' });
  }
});

router.get('/export', async (req, res) => {
  try {
    const { period = 'monthly', date } = req.query;
    const safePeriod = ['daily', 'monthly', 'yearly'].includes(period) ? period : 'monthly';
    const safeDate = normalizeDateStr(date);

    const rows = await withUserContext(req.user.id, async (client) => {
      const params = [req.user.id];
      const periodClause = buildSargablePeriodClause(safePeriod, safeDate, params, 't.transaction_date');

      const result = await client.query(
        `SELECT TO_CHAR(t.transaction_date, 'YYYY-MM-DD') AS tanggal,
                t.description AS rincian_pesanan,
                COALESCE(SUM(ti.qty), 0)::int AS jumlah_porsi,
                ROUND(COALESCE(SUM(ti.subtotal), 0), 2)::float8 AS total_harga_jual,
                ROUND(COALESCE(SUM(COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty), 0), 2)::float8 AS total_hpp,
                ROUND(COALESCE(SUM(ti.subtotal - (COALESCE(p.cost_price, ti.cost_price, 0) * ti.qty)), 0), 2)::float8 AS keuntungan_bersih
         FROM transactions t
         INNER JOIN transaction_items ti
           ON ti.transaction_id = t.id AND ti.user_id = $1
         LEFT JOIN products p
           ON p.id = ti.product_id AND p.user_id = $1
         WHERE t.user_id = $1 AND t.type = 'income' AND ${periodClause}
         GROUP BY t.id
         ORDER BY t.transaction_date DESC, t.created_at DESC`,
        params
      );
      return result.rows;
    });

    const header = 'Tanggal,Rincian Pesanan,Jumlah Porsi,Total Harga Jual,Total HPP,Keuntungan Bersih\n';
    const csvRows = rows
      .map((r) =>
        [
          escapeCsvCell(r.tanggal),
          escapeCsvCell(r.rincian_pesanan || ''),
          r.jumlah_porsi,
          r.total_harga_jual,
          r.total_hpp,
          r.keuntungan_bersih,
        ].join(',')
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="laporan-keuntungan-${safePeriod}-${safeDate}.csv"`
    );
    return res.send('\uFEFF' + header + csvRows);
  } catch (err) {
    console.error('Export CSV error:', err.message);
    return res.status(500).json({ error: 'Gagal mengekspor laporan CSV.' });
  }
});

module.exports = router;
