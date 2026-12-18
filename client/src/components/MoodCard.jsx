// Catatan mood, analisis AI, saran, dan riwayat.
import { useState } from 'react';
import { api } from '../api.js';
import { DEFAULT_CATEGORY, MOOD_CATEGORIES, MOOD_TASK_IDEAS, QUADRANT_NAMES } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import { formatDate } from '../utils.js';
import Icon from './Icon.jsx';
import MoodChip from './MoodChip.jsx';

const QUICK_MOODS = [
  { icon: 'sad', label: 'Lagi capek', text: 'Lumayan capek, tapi aku tetap mau nyicil tugas pelan-pelan' },
  { icon: 'dizzy', label: 'Pusing banget', text: 'Cemas karena deadline numpuk dan bingung harus mulai dari mana' },
  { icon: 'wink', label: 'Lagi adem', text: 'Cukup tenang dan siap fokus ngerjain prioritas hari ini' }
];

export default function MoodCard() {
  const { moods, createTask, showToast, loadMoods, loadStats } = useApp();
  const [text, setText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [addedIdeas, setAddedIdeas] = useState([]);
  const [adviceAdded, setAdviceAdded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  async function analyze() {
    const moodText = text.trim();
    if (!moodText) {
      showToast('Isi catatan mood terlebih dahulu sebelum dianalisis.');
      return;
    }

    // Beri tanda saat analisis berjalan lama.
    setAnalyzing(true);
    setSeconds(0);
    const startedAt = Date.now();
    const timer = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    try {
      const data = await api.request('POST', '/api/mood/analyze', { moodText });
      setResult(data);
      setIdeas(MOOD_TASK_IDEAS[data.moodLabel] || MOOD_TASK_IDEAS[DEFAULT_CATEGORY]);
      setAddedIdeas([]);
      setAdviceAdded(false);
      setText('');
      await Promise.all([loadMoods(), loadStats()]);
    } catch (err) {
      showToast(`Analisis mood gagal. ${err.message}`);
    } finally {
      clearInterval(timer);
      setAnalyzing(false);
    }
  }

  // Tambahkan saran ke daftar tugas.
  async function addIdea(index) {
    try {
      await createTask(ideas[index].text, ideas[index].quadrant);
      setAddedIdeas((list) => [...list, index]);
      showToast('Tugas berhasil ditambahkan ke To-Do.');
    } catch (err) {
      showToast(err.message);
    }
  }

  // Tambahkan langkah kecil dari AI ke daftar tugas.
  async function addAdvice() {
    if (!result?.actionAdvice) return;
    try {
      await createTask(result.actionAdvice.slice(0, 200), result.actionQuadrant || 'q1');
      setAdviceAdded(true);
      showToast('Saran AI berhasil ditambahkan ke To-Do.');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <div className="card">
      <div className="card-head">
        <h2>
          <Icon name="flower" /> Catat Mood
        </h2>
        <span className="pill">AI</span>
      </div>

      <div className="chips">
        {QUICK_MOODS.map((m) => (
          <button key={m.label} className="chip" onClick={() => setText(m.text)}>
            <Icon name={m.icon} /> {m.label}
          </button>
        ))}
      </div>

      <textarea
        rows={3}
        placeholder="Lagi ngerasa gimana hari ini? Cerita aja di sini."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="row-between">
        <small className="muted">Catatanmu cuma bisa kamu lihat.</small>
        <button className="btn btn-primary" disabled={analyzing} onClick={analyze}>
          {analyzing ? (
            <>
              <span className="loading-activity" aria-hidden="true"><span /><span /><span /></span>
              Menganalisis... {seconds} dtk
            </>
          ) : 'Lihat Analisis'}
        </button>
      </div>

      {result && (
        <div className="result">
          <div className="row-between">
            <span
              className="pill mood-result-chip"
              style={{ background: MOOD_CATEGORIES[result.moodLabel] || MOOD_CATEGORIES[DEFAULT_CATEGORY] }}
            >
              {result.moodLabel}
            </span>
            <span className="muted">Energi: {result.energyLevel}</span>
          </div>
          <p>{result.reflection}</p>
          <div className="advice">
            <small>Langkah kecil yang bisa kamu coba:</small>
            <p>{result.actionAdvice}</p>
            <small className="idea-q">
              Disarankan masuk: {QUADRANT_NAMES[result.actionQuadrant] || QUADRANT_NAMES.q1}
            </small>
            <button id="btn-advice-todo" className="mini" disabled={adviceAdded} onClick={addAdvice}>
              {adviceAdded ? 'Ditambahkan ✓' : '+ Jadikan To-Do'}
            </button>
          </div>

          <h3 className="sub">Rekomendasi tugas buat kondisimu</h3>
          <ul className="list">
            {ideas.map((idea, i) => {
              const added = addedIdeas.includes(i);
              return (
                <li key={idea.text} className="task rec-item">
                  <span className="idea-text">
                    {idea.text}
                    <small className="idea-q">{QUADRANT_NAMES[idea.quadrant]}</small>
                  </span>
                  <button className="mini" disabled={added} onClick={() => addIdea(i)}>
                    {added ? 'Ditambahkan ✓' : '+ To-Do'}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="disclaimer">
        <Icon name="danger" /> Hasil AI cuma buat bantu kamu refleksi, bukan diagnosis. Kalau kamu merasa kewalahan
        terus, ngobrol sama konselor atau orang terdekat, ya.
      </p>

      <div className="history-head">
        <h3 className="sub">Riwayat mood</h3>
        <button
          className="link"
          aria-expanded={showHistory}
          disabled={moods.length === 0}
          onClick={() => setShowHistory((v) => !v)}
        >
          {moods.length === 0 ? 'Belum ada' : showHistory ? 'Tutup' : `Buka (${moods.length})`}
        </button>
      </div>

      {showHistory && (
        <ul className="list">
          {moods.map((m, i) => (
            <li key={i} className="history-item">
              <MoodChip category={m.moodLabel} />
              <span className="muted">
                {' '}
                · Energi {m.energyLevel} · {formatDate(m.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}