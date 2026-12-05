function resolveApiUrl(url) {
  if (!url.startsWith('/api')) return url;
  if (typeof window === 'undefined') return url;

  const { hostname, port, protocol } = window.location;
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';

  // Jika dibuka lewat Live Server (misal port 5500) atau file lokal, arahkan otomatis ke Express port 3000
  if (protocol === 'file:' || (isLocalHost && port && port !== '3000' && port !== '5173')) {
    return `http://localhost:3000${url}`;
  }
  return url;
}

export async function apiRequest(url, { token, onUnauthorized, ...options } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(resolveApiUrl(url), { ...options, headers });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server KasirKu (port 3000). Pastikan server sudah dijalankan dengan perintah npm start.'
    );
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json().catch(() => ({}))
    : {};

  if (res.status === 401 || res.status === 403) {
    if (token && typeof onUnauthorized === 'function') {
      onUnauthorized('Sesi masuk Anda telah berakhir. Silakan masuk kembali.');
    }
    throw new Error(data.error || 'Akses ditolak.');
  }

  if (!res.ok) {
    if (!contentType.includes('application/json')) {
      throw new Error(
        'Server API belum merespons di port 3000. Pastikan Anda menjalankan npm start dan membuka http://localhost:3000.'
      );
    }
    throw new Error(data.error || 'Terjadi kendala saat menghubungi server.');
  }

  return data;
}

export async function downloadReportCsv({ period, date, token, onUnauthorized }) {
  let res;
  try {
    res = await fetch(resolveApiUrl(`/api/reports/export?period=${period}&date=${date}`), {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server KasirKu (port 3000). Pastikan server sudah dijalankan.'
    );
  }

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
  anchor.download = `laporan-keuntungan-${period}-${date}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
