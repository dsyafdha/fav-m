// Menampilkan ide tugas ringan.
import { useState } from 'react';
import { MICRO_TASKS } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icon.jsx';

// Pilih ide acak selain ide saat ini.
function pickDifferent(current) {
  const options = MICRO_TASKS.filter((t) => t !== current);
  return options[Math.floor(Math.random() * options.length)];
}

export default function MicroTaskCard() {
  const { createTask, showToast } = useApp();
  const [current, setCurrent] = useState(() => pickDifferent(''));

  async function addToTodo() {
    try {
      await createTask(current, 'q1');
      showToast('Tugas berhasil ditambahkan ke To-Do.');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <div className="card">
      <h2>
        <Icon name="maple" /> Tugas Ringan
      </h2>
      <p className="muted intro">Lagi capek? Mulai dari yang paling gampang dulu.</p>
      <div className="micro-box">{current}</div>
      <div className="row-gap">
        <button className="btn btn-ghost-soft" onClick={() => setCurrent(pickDifferent(current))}>
          <Icon name="dice" /> Ganti ide
        </button>
        <button className="btn btn-primary" onClick={addToTodo}>
          + Masukkan ke To-Do
        </button>
      </div>
    </div>
  );
}
