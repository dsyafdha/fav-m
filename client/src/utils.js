// Fungsi format tanggal dan waktu.

// Format timestamp SQL atau ISO dari server ke waktu lokal perangkat.
export function formatDate(value) {
  const timestamp = value instanceof Date
    ? value
    : typeof value === 'string'
      ? value.trim().replace(' ', 'T')
      : '';
  const hasTimezone = typeof timestamp === 'string' && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(timestamp);
  const date = timestamp instanceof Date
    ? timestamp
    : new Date(hasTimezone ? timestamp : `${timestamp}Z`);

  if (Number.isNaN(date.getTime())) return 'Waktu tidak tersedia';

  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatLongDate(date) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// Ubah detik ke format mm:ss.
export function formatTimer(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}
