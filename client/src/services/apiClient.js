export async function apiRequest(url, { token, onUnauthorized, ...options } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    if (token && typeof onUnauthorized === 'function') {
      onUnauthorized('Sesi masuk Anda telah berakhir. Silakan masuk kembali.');
    }
    throw new Error(data.error || 'Akses ditolak.');
  }

  if (!res.ok) {
    throw new Error(data.error || 'Terjadi kendala saat menghubungi server.');
  }

  return data;
}

export async function downloadReportCsv({ period, date, token, onUnauthorized }) {
  const res = await fetch(`/api/reports/export?period=${period}&date=${date}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401 || res.status === 403) {
    if (typeof onUnauthorized === 'function') {
      onUnauthorized('Sesi masuk Anda telah berakhir. Silakan masuk kembali.');
    }
    throw new Error('Sesi masuk telah berakhir.');
  }

  if (!res.ok) {
    throw new Error('Gagal mengunduh file laporan CSV.');
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `laporan-kasir-${period}-${date}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
