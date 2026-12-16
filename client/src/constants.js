// Data tetap yang dipakai di berbagai halaman.

export const QUADRANTS = ['q1', 'q2', 'q3', 'q4'];

// Urutan tab dari tugas paling mendesak.
export const URGENCY_ORDER = ['q1', 'q3', 'q2', 'q4'];

export const QUADRANT_NAMES = {
  q1: 'Kerjain Sekarang',
  q2: 'Atur Jadwal',
  q3: 'Minta Bantuan',
  q4: 'Nanti Aja'
};

export const QUADRANT_INFO = {
  q1: { icon: 'fire', hint: 'Penting dan mendesak' },
  q2: { icon: 'schedule', hint: 'Penting, tapi bisa nanti' },
  q3: { icon: 'handshake', hint: 'Nggak penting, tapi mendesak' },
  q4: { icon: 'leaf', hint: 'Nggak penting dan bisa dilewati' }
};

// Pilihan warna kartu. Warna pertama menjadi warna awal.
export const CARD_COLORS = [
  { name: 'Pink', hex: '#fad1d1' },
  { name: 'Biru', hex: '#cfe6fb' },
  { name: 'Mint', hex: '#d3f1e1' },
  { name: 'Kuning', hex: '#fdf0b5' },
  { name: 'Lavender', hex: '#e2d6f7' },
  { name: 'Peach', hex: '#ffdcc7' },
  { name: 'Abu-abu', hex: '#e4e4e8' }
];
export const DEFAULT_COLOR = CARD_COLORS[0].hex;

// Foto yang dipakai sebelum pengguna mengunggah foto.
export const DEFAULT_PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<rect width="100" height="100" fill="#ffffff"/>' +
      '<circle cx="50" cy="40" r="18" fill="#431919"/>' +
      '<path d="M22 100 Q50 52 78 100 Z" fill="#431919"/>' +
      '</svg>'
  );

// Kategori mood dan warnanya.
export const MOOD_CATEGORIES = {
  Senang: '#fdf0b5',
  Tenang: '#d3f1e1',
  Biasa: '#e4e4e8',
  Lelah: '#e2d6f7',
  Cemas: '#cfe6fb',
  Sedih: '#d2d6f7',
  Kesal: '#ffd3c9'
};
export const DEFAULT_CATEGORY = 'Biasa';

// Ide tugas berdasarkan mood.
export const MOOD_TASK_IDEAS = {
  Senang: [
    { text: 'Kerjakan satu tugas yang paling kamu suka dulu', quadrant: 'q1' },
    { text: 'Pakai energi ini untuk menyicil tugas yang deadline-nya masih jauh', quadrant: 'q2' }
  ],
  Tenang: [
    { text: 'Susun jadwal belajar untuk 3 hari ke depan', quadrant: 'q2' },
    { text: 'Rapikan catatan kuliah minggu ini', quadrant: 'q2' }
  ],
  Biasa: [
    { text: 'Cek ulang satu tugas yang deadline-nya paling dekat', quadrant: 'q1' },
    { text: 'Balas satu pesan yang tertunda', quadrant: 'q3' }
  ],
  Lelah: [
    { text: 'Atur jadwal istirahat 10 menit tanpa HP', quadrant: 'q2' },
    { text: 'Kerjakan satu tugas paling kecil dulu', quadrant: 'q1' }
  ],
  Cemas: [
    { text: 'Tulis 3 hal yang bikin cemas, lalu pilih 1 untuk dikerjakan', quadrant: 'q1' },
    { text: 'Atur napas 4-4-4 sebelum mulai', quadrant: 'q2' }
  ],
  Sedih: [
    { text: 'Hubungi satu teman atau keluarga', quadrant: 'q2' },
    { text: 'Lakukan satu hal kecil yang bikin kamu nyaman', quadrant: 'q2' }
  ],
  Kesal: [
    { text: 'Jalan kaki sebentar tanpa HP', quadrant: 'q2' },
    { text: 'Tulis keluh kesalmu di kertas, lalu lanjut tugas', quadrant: 'q2' }
  ]
};

export const MICRO_TASKS = [
  'Minum air putih, lalu tarik napas dalam 3 kali.',
  'Buka dokumen tugasmu dan tulis judulnya aja.',
  'Rapikan 3 benda di atas meja belajarmu.',
  'Peregangan bahu dan leher selama 1 menit.',
  'Tutup tab browser yang nggak kepakai.',
  'Tulis 1 hal kecil yang kamu syukuri hari ini.'
];

export const BADGES = ['Pemula', 'Penyicil', 'Konsisten', 'Fokus Master', 'Sahabat Mood'];

// Angka ganjil menjadi batang barcode, angka genap menjadi celah.
// Angka 1, 2, dan 3 menentukan panjang batang.
export const BARCODE_PATTERN = [2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 1, 2, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 3, 1, 2, 1];

// Level naik setiap 5 poin mood dan tugas selesai.
export function getLevel(stats) {
  const points = stats.moodCount + stats.doneCount;
  const level = 1 + Math.floor(points / 5);
  const badge = BADGES[Math.min(level - 1, BADGES.length - 1)];
  return { level, badge };
}
