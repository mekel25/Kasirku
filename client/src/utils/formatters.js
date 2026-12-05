export function getLocalToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatRupiah(n) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

// Mengambil hanya digit angka agar input seperti "15.000" atau "Rp 15.000" selalu terbaca 15000
export function extractDigits(raw) {
  if (raw === null || raw === undefined) return '';
  const str = String(raw).trim();
  // Jika berasal dari nilai float database seperti "8000.00", buang desimal .00 terlebih dahulu
  const withoutTrailingCents = str.replace(/[.,]00$/, '');
  return withoutTrailingCents.replace(/\D/g, '');
}

export function parseRupiahNumber(raw) {
  const digits = extractDigits(raw);
  if (!digits) return 0;
  return Number(digits) || 0;
}

export function formatThousandDots(raw) {
  const digits = extractDigits(raw);
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
}

export function getBusinessInitials(name) {
  if (!name || typeof name !== 'string') return 'KK';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
