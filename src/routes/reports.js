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
      const periodClause = buildSargablePeriodClause(safePeriod, safeDate, params);
      const whereClause = `user_id = $1 AND ${periodClause}`;

      let seriesQuery = '';
      if (safePeriod === 'daily') {
        seriesQuery = `
          SELECT category AS label,
                 ROUND(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0), 2)::float8 AS income,
                 ROUND(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0), 2)::float8 AS expense
          FROM transactions
          WHERE ${whereClause}
          GROUP BY category
          ORDER BY SUM(amount) DESC
        `;
      } else if (safePeriod === 'monthly') {
        seriesQuery = `
          SELECT TO_CHAR(transaction_date, 'DD') AS label,
                 ROUND(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0), 2)::float8 AS income,
                 ROUND(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0), 2)::float8 AS expense
          FROM transactions
          WHERE ${whereClause}
          GROUP BY TO_CHAR(transaction_date, 'DD')
          ORDER BY label ASC
        `;
      } else {
        seriesQuery = `
          SELECT TO_CHAR(transaction_date, 'MM') AS label,
                 ROUND(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0), 2)::float8 AS income,
                 ROUND(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0), 2)::float8 AS expense
          FROM transactions
          WHERE ${whereClause}
          GROUP BY TO_CHAR(transaction_date, 'MM')
          ORDER BY label ASC
        `;
      }

      const totalsRes = await client.query(
        `SELECT
           ROUND(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0), 2)::float8 AS total_income,
           ROUND(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0), 2)::float8 AS total_expense,
           COUNT(*)::int AS total_transactions
         FROM transactions
         WHERE ${whereClause}`,
        params
      );

      const seriesRes = await client.query(seriesQuery, params);
      const totals = totalsRes.rows[0];
      const netProfit = Number((totals.total_income - totals.total_expense).toFixed(2));
      const profitMargin =
        totals.total_income > 0 ? Number(((netProfit / totals.total_income) * 100).toFixed(2)) : 0;

      return {
        period: safePeriod,
        referenceDate: safeDate,
        totalIncome: totals.total_income,
        totalExpense: totals.total_expense,
        netProfit,
        profitMargin,
        totalTransactions: totals.total_transactions,
        series: seriesRes.rows.map((r) => ({
          label: r.label,
          income: r.income,
          expense: r.expense,
          profit: Number((r.income - r.expense).toFixed(2)),
        })),
      };
    });

    return res.json(data);
  } catch (err) {
    console.error('Report summary error:', err.message);
    return res.status(500).json({ error: 'Gagal menghitung ringkasan laporan.' });
  }
});

router.get('/export', async (req, res) => {
  try {
    const { period = 'monthly', date } = req.query;
    const safePeriod = ['daily', 'monthly', 'yearly'].includes(period) ? period : 'monthly';
    const safeDate = normalizeDateStr(date);

    const rows = await withUserContext(req.user.id, async (client) => {
      const params = [req.user.id];
      const periodClause = buildSargablePeriodClause(safePeriod, safeDate, params);

      const result = await client.query(
        `SELECT TO_CHAR(transaction_date, 'YYYY-MM-DD') AS tanggal,
                CASE WHEN type = 'income' THEN 'Pemasukan' ELSE 'Pengeluaran' END AS jenis,
                category AS kategori,
                ROUND(amount, 2)::float8 AS nominal,
                payment_method AS metode_pembayaran,
                description AS keterangan
         FROM transactions
         WHERE user_id = $1 AND ${periodClause}
         ORDER BY transaction_date DESC, created_at DESC`,
        params
      );
      return result.rows;
    });

    const header = 'Tanggal,Jenis,Kategori,Nominal,Metode Pembayaran,Keterangan\n';
    const csvRows = rows
      .map((r) =>
        [
          escapeCsvCell(r.tanggal),
          escapeCsvCell(r.jenis),
          escapeCsvCell(r.kategori),
          r.nominal,
          escapeCsvCell(r.metode_pembayaran),
          escapeCsvCell(r.keterangan || ''),
        ].join(',')
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="laporan-kasir-${safePeriod}-${safeDate}.csv"`
    );
    return res.send('\uFEFF' + header + csvRows);
  } catch (err) {
    console.error('Export CSV error:', err.message);
    return res.status(500).json({ error: 'Gagal mengekspor laporan CSV.' });
  }
});

module.exports = router;
