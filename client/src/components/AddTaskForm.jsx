// Form untuk menambah tugas.
import { useState } from 'react';
import { QUADRANT_NAMES, URGENCY_ORDER } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';

export default function AddTaskForm({ placeholder }) {
  const { createTask, showToast } = useApp();
  const [text, setText] = useState('');
  const [quadrant, setQuadrant] = useState('q1');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await createTask(text.trim(), quadrant);
      setText('');
      showToast('Tugas berhasil ditambahkan.');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        maxLength={200}
        required
      />
      <select value={quadrant} onChange={(e) => setQuadrant(e.target.value)}>
        {URGENCY_ORDER.map((q) => (
          <option key={q} value={q}>
            {QUADRANT_NAMES[q]}
          </option>
        ))}
      </select>
      <button className="btn btn-dark">+ Tambah</button>
    </form>
  );
}
