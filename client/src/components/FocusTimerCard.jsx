// Timer fokus dan istirahat.
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatTimer } from '../utils.js';
import Icon from './Icon.jsx';

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

export default function FocusTimerCard() {
  const { showToast } = useApp();
  const [mode, setMode] = useState(FOCUS_MINUTES);
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MINUTES * 60);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('Siap untuk sesi fokus 25 menit.');

  // Hitung mundur setiap detik.
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Ganti mode saat waktu habis.
  useEffect(() => {
    if (!running || secondsLeft > 0) return;

    if (mode === FOCUS_MINUTES) {
      setMode(BREAK_MINUTES);
      setSecondsLeft(BREAK_MINUTES * 60);
      setRunning(false);
      setStatus('Sesi fokus selesai. Istirahat 5 menit dimulai.');
      showToast('Sesi fokus selesai. Sesi istirahat 5 menit dimulai.');
    } else {
      setMode(FOCUS_MINUTES);
      setSecondsLeft(FOCUS_MINUTES * 60);
      setRunning(false);
      setStatus('Istirahat selesai. Siap untuk sesi fokus berikutnya.');
      showToast('Sesi istirahat selesai. Sesi fokus 25 menit dimulai.');
    }
  }, [running, secondsLeft, mode, showToast]);

  function selectMode(minutes) {
    setRunning(false);
    setMode(minutes);
    setSecondsLeft(minutes * 60);
    setStatus(minutes === FOCUS_MINUTES ? 'Siap untuk sesi fokus 25 menit.' : 'Siap untuk istirahat 5 menit.');
  }

  function start() {
    if (running) return;
    setRunning(true);
    setStatus(mode === FOCUS_MINUTES ? 'Sesi fokus berjalan.' : 'Sesi istirahat berjalan.');
  }

  function pause() {
    setRunning(false);
    setStatus('Timer dijeda.');
  }

  return (
    <div className="card">
      <div className="card-head">
        <h2>
          <Icon name="timer" /> Timer Fokus
        </h2>
        <div className="seg">
          <button className={`seg-btn ${mode === FOCUS_MINUTES ? 'active' : ''}`} onClick={() => selectMode(FOCUS_MINUTES)}>
            25m
          </button>
          <button className={`seg-btn ${mode === BREAK_MINUTES ? 'active' : ''}`} onClick={() => selectMode(BREAK_MINUTES)}>
            5m Istirahat
          </button>
        </div>
      </div>

      <div className="timer">{formatTimer(secondsLeft)}</div>
      <p id="timer-status" className="muted center">
        {status}
      </p>

      <div className="grid-3">
        <button className="btn btn-primary" onClick={start} disabled={running}>
          <Icon name={running ? 'pause' : 'play'} /> {running ? 'Berjalan' : 'Mulai'}
        </button>
        <button className="btn" onClick={pause} disabled={!running}>
          <Icon name="pause" /> Jeda
        </button>
        <button className="btn" onClick={() => selectMode(mode)}>
          <Icon name="reset" /> Ulang
        </button>
      </div>
    </div>
  );
}
