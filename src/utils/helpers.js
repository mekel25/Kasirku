const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Mengembalikan tanggal hari ini sesuai timezone lokal server dalam format YYYY-MM-DD
 * (Menghindari bug UTC new Date().toISOString().slice(0, 10) saat pagi hari di WIB/WITA/WIT).
 */
function getLocalTodayStr() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

function normalizeDateStr(dateStr) {
  if (typeof dateStr === 'string' && DATE_REGEX.test(dateStr.trim())) {
    const parsed = new Date(`${dateStr.trim()}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      return dateStr.trim();
    }
  }
  return getLocalTodayStr();
}

/**
 * Membentuk klausa WHERE rentang tanggal yang SARGable (dapat menggunakan B-Tree index
 * pada kolom transaction_date tanpa membungkus kolom dengan TO_CHAR atau EXTRACT).
 */
function buildSargablePeriodClause(period, dateStr, params, column = 'transaction_date') {
  const safeDate = normalizeDateStr(dateStr);

  if (period === 'daily') {
    params.push(safeDate);
    return `${column} = $${params.length}::date`;
  }

  if (period === 'monthly') {
    const monthStart = `${safeDate.slice(0, 7)}-01`;
    params.push(monthStart);
    const idx = params.length;
    return `(${column} >= $${idx}::date AND ${column} < ($${idx}::date + INTERVAL '1 month'))`;
  }

  if (period === 'yearly') {
    const yearStart = `${safeDate.slice(0, 4)}-01-01`;
    params.push(yearStart);
    const idx = params.length;
    return `(${column} >= $${idx}::date AND ${column} < ($${idx}::date + INTERVAL '1 year'))`;
  }

  return 'TRUE';
}

/**
 * Sanitasi nilai sel CSV untuk mencegah CSV Formula Injection di Excel / Google Sheets
 * sekaligus melakukan escaping tanda kutip ganda.
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

module.exports = {
  getLocalTodayStr,
  isValidUuid,
  normalizeDateStr,
  buildSargablePeriodClause,
  escapeCsvCell,
};
