// Fungsi format tanggal dan waktu.

// Ubah waktu UTC dari SQLite ke waktu lokal.
export function formatDate(sqlDate) {
  const date = new Date(sqlDate.replace(' ', 'T') + 'Z');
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
