// Server FAV-M.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const crypto = require('crypto');
const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json({ limit: '3mb' })); // Batas ukuran foto.

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

// Izinkan request dari aplikasi dan alamat lain.
app.use('/api', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

const QUADRANTS = ['q1', 'q2', 'q3', 'q4'];

// Hapus emoji dari jawaban AI.
const EMOJI_PATTERN = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu;
function stripEmoji(value) {
  return String(value ?? '').replace(EMOJI_PATTERN, '').replace(/\s{2,}/g, ' ').trim();
}

// Kategori mood yang tersedia.
const MOOD_CATEGORIES = ['Senang', 'Tenang', 'Biasa', 'Lelah', 'Cemas', 'Sedih', 'Kesal'];

// Cocokkan jawaban AI dengan kategori mood.
function pickCategory(value) {
  const text = String(value ?? '').trim().toLowerCase();
  return MOOD_CATEGORIES.find((c) => c.toLowerCase() === text) || 'Biasa';
}

// Gunakan kuadran yang valid.
const QUADRANT_IDS = ['q1', 'q2', 'q3', 'q4'];
function pickQuadrant(value) {
  const text = String(value ?? '').trim().toLowerCase();
  return QUADRANT_IDS.includes(text) ? text : 'q1';
}

// Kata sandi
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(test, 'hex'));
}

// Sesi login
async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, userId);
  return token;
}

// Periksa sesi sebelum membuka route.
const requireLogin = asyncRoute(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const session = await db.prepare('SELECT user_id FROM sessions WHERE token = ?').get(token);
  if (!session) {
    return res.status(401).json({ error: 'Kamu belum masuk. Silakan login dulu.' });
  }
  req.userId = Number(session.user_id);
  req.token = token;
  next();
});

// Ubah data pengguna ke format frontend.
function toUser(row) {
  return {
    id: Number(row.id),
    email: row.email,
    name: row.name,
    birthday: row.birthday,
    school: row.school,
    yearLevel: row.year_level,
    cardColor: row.card_color,
    photo: row.photo
  };
}

function toTask(row) {
  return { id: Number(row.id), text: row.text, quadrant: row.quadrant, done: !!row.done };
}

// Akun
app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 40);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!name || !email) {
    return res.status(400).json({ error: 'Nama dan email wajib diisi.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Kata sandi minimal 8 karakter.' });
  }

  const exists = await db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) {
    return res.status(409).json({ error: 'Email ini sudah terdaftar. Coba masuk aja ya.' });
  }

  const info = await db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?) RETURNING id')
    .run(email, hashPassword(password), name);
  const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);

  res.status(201).json({ token: await createSession(user.id), user: toUser(user) });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const user = await db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user || !checkPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Email atau kata sandi salah.' });
  }
  res.json({ token: await createSession(user.id), user: toUser(user) });
}));

app.post('/api/auth/logout', requireLogin, asyncRoute(async (req, res) => {
  await db.prepare('DELETE FROM sessions WHERE token = ?').run(req.token);
  res.json({ ok: true });
}));

app.get('/api/me', requireLogin, asyncRoute(async (req, res) => {
  const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  res.json({ user: toUser(user) });
}));

// Profil
app.put('/api/profile', requireLogin, asyncRoute(async (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim().slice(0, 40);
  if (!name) {
    return res.status(400).json({ error: 'Nama di kartu wajib diisi.' });
  }

  // Terima foto berformat gambar saja.
  const photo = String(b.photo || '').startsWith('data:image/') ? String(b.photo) : '';

  await db.prepare(`
    UPDATE users
    SET name = ?, birthday = ?, school = ?, year_level = ?, card_color = ?, photo = ?
    WHERE id = ?
  `).run(
    name,
    String(b.birthday || '').slice(0, 20),
    String(b.school || '').slice(0, 60),
    String(b.yearLevel || '').slice(0, 20),
    String(b.cardColor || '#fad1d1').slice(0, 20),
    photo,
    req.userId
  );

  const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  res.json({ user: toUser(user) });
}));

// Tugas
app.get('/api/tasks', requireLogin, asyncRoute(async (req, res) => {
  const rows = await db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC').all(req.userId);
  res.json(rows.map(toTask));
}));

app.post('/api/tasks', requireLogin, asyncRoute(async (req, res) => {
  const text = String(req.body?.text || '').trim().slice(0, 200);
  const quadrant = QUADRANTS.includes(req.body?.quadrant) ? req.body.quadrant : 'q1';
  if (!text) {
    return res.status(400).json({ error: 'Tulis dulu nama tugasnya.' });
  }

  const info = await db.prepare('INSERT INTO tasks (user_id, text, quadrant) VALUES (?, ?, ?) RETURNING id')
    .run(req.userId, text, quadrant);
  const task = await db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(toTask(task));
}));

app.patch('/api/tasks/:id', requireLogin, asyncRoute(async (req, res) => {
  const task = await db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId);
  if (!task) {
    return res.status(404).json({ error: 'Tugas tidak ditemukan.' });
  }

  const b = req.body || {};
  const text = b.text !== undefined ? (String(b.text).trim().slice(0, 200) || task.text) : task.text;
  const quadrant = QUADRANTS.includes(b.quadrant) ? b.quadrant : task.quadrant;
  const done = b.done !== undefined ? (b.done ? 1 : 0) : task.done;

  await db.prepare('UPDATE tasks SET text = ?, quadrant = ?, done = ? WHERE id = ?')
    .run(text, quadrant, done, task.id);
  res.json(toTask({ ...task, text, quadrant, done }));
}));

app.delete('/api/tasks/:id', requireLogin, asyncRoute(async (req, res) => {
  await db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ ok: true });
}));

// Ulangi request jika Groq sibuk atau koneksi gagal.
async function fetchWithRetry(url, options, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(30000) // Batas 30 detik per percobaan.
      });

      const shouldRetry = [429, 500, 502, 503, 504].includes(response.status);
      if (!shouldRetry || attempt === maxAttempts) {
        return response;
      }
      console.log(`Groq sibuk (status ${response.status}), mencoba lagi...`);
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      console.log(`Koneksi ke Groq gagal (${err.name}), mencoba lagi...`);
    }

    // Tunggu lebih lama sebelum percobaan berikutnya.
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
}

// Analisis mood dengan Groq
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

app.post('/api/mood/analyze', requireLogin, asyncRoute(async (req, res) => {
  const moodText = String(req.body?.moodText || '').trim().slice(0, 2000);
  if (!moodText) {
    return res.status(400).json({ error: 'Catatan mood masih kosong.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY belum diisi di server/.env' });
  }

  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  try {
    const startedAt = Date.now();

    const response = await fetchWithRetry(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 600,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'Kamu adalah teman ngobrol yang hangat dan suportif untuk mahasiswa. Jangan pernah memberi diagnosis medis atau psikologis. Jangan gunakan emoji atau emotikon apa pun. Balas HANYA dengan JSON berisi 5 properti: "moodLabel" (pilih SALAH SATU kategori ini persis: Senang, Tenang, Biasa, Lelah, Cemas, Sedih, Kesal), "energyLevel" (Rendah, Sedang, atau Tinggi), "reflection" (2 kalimat yang menenangkan dan memvalidasi perasaan, pakai bahasa Indonesia sehari-hari yang santai seperti ngobrol dengan teman, hindari kata baku yang kaku), "actionAdvice" (1 langkah kecil yang gampang dilakukan, juga dengan bahasa santai), dan "actionQuadrant" (pilih SALAH SATU persis: q1 kalau langkah ini penting dan harus dikerjakan sekarang, q2 kalau penting tapi bisa dijadwalkan nanti termasuk istirahat dan kebiasaan sehat, q3 kalau mendesak tapi tidak terlalu penting, q4 kalau sebenarnya bisa dilewati).'
          },
          {
            role: 'user',
            content: `Analisis catatan suasana hati pelajar/mahasiswa berikut: "${moodText}"`
          }
        ]
      })
    });

    console.log(`Groq selesai dalam ${((Date.now() - startedAt) / 1000).toFixed(1)} detik`);

    const data = await response.json();

    if (!response.ok) {
      console.error('Groq menolak permintaan:', data);
      const busy = response.status === 503 || response.status === 429;
      return res.status(busy ? 503 : 502).json({
        error: busy
          ? 'Layanan AI lagi sibuk atau kuota pemakaian habis. Coba lagi beberapa menit lagi ya.'
          : data?.error?.message || `Groq mengembalikan status ${response.status}`
      });
    }

    const rawText = data?.choices?.[0]?.message?.content;
    if (!rawText) {
      return res.status(502).json({ error: 'Respon AI kosong. Coba lagi ya.' });
    }

    const result = JSON.parse(rawText);
    const saved = {
      moodLabel: pickCategory(result.moodLabel),
      energyLevel: String(result.energyLevel ?? ''),
      reflection: stripEmoji(result.reflection),
      actionAdvice: stripEmoji(result.actionAdvice),
      actionQuadrant: pickQuadrant(result.actionQuadrant)
    };

    await db.prepare(`
      INSERT INTO moods (user_id, mood_text, mood_label, energy_level, reflection, action_advice)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.userId, moodText, saved.moodLabel, saved.energyLevel, saved.reflection, saved.actionAdvice);

    res.json(saved);
  } catch (err) {
    console.error('Error analisis mood:', err);
    res.status(500).json({
      error: 'Gagal memproses analisis. Cek koneksi internet dan terminal server, lalu coba lagi.'
    });
  }
}));

app.get('/api/moods', requireLogin, asyncRoute(async (req, res) => {
  const rows = await db.prepare(`
    SELECT mood_label, energy_level, reflection, action_advice, created_at
    FROM moods WHERE user_id = ? ORDER BY id DESC LIMIT 5
  `).all(req.userId);

  res.json(rows.map((r) => ({
    moodLabel: r.mood_label,
    energyLevel: r.energy_level,
    reflection: r.reflection,
    actionAdvice: r.action_advice,
    createdAt: r.created_at
  })));
}));

// Statistik untuk level dan badge.
app.get('/api/stats', requireLogin, asyncRoute(async (req, res) => {
  const moodCount = Number((await db.prepare('SELECT COUNT(*) AS n FROM moods WHERE user_id = ?').get(req.userId)).n);
  const doneCount = Number((await db.prepare('SELECT COUNT(*) AS n FROM tasks WHERE user_id = ? AND done = 1').get(req.userId)).n);
  res.json({ moodCount, doneCount });
}));

app.use((err, req, res, next) => {
  console.error('Error API:', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Server sedang bermasalah. Coba lagi beberapa saat lagi.' });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`FAV-M API jalan di http://localhost:${PORT}`);
  });
}

module.exports = app;