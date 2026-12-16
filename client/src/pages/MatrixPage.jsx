// Matriks prioritas; di HP, kuadran dipilih lewat tab.
import { useState } from 'react';
import { QUADRANTS, QUADRANT_INFO, QUADRANT_NAMES, URGENCY_ORDER } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import AddTaskForm from '../components/AddTaskForm.jsx';
import Icon from '../components/Icon.jsx';
import { MatrixTaskItem } from '../components/TaskItems.jsx';

export default function MatrixPage({ hidden }) {
  const { tasks } = useApp();
  const [activeQuad, setActiveQuad] = useState('q1');

  return (
    <section className={`container${hidden ? ' hidden' : ''}`}>
      <div className="card">
        <h1>Prioritas Tugas</h1>
        <p className="muted intro">Pilah tugasmu biar kepala nggak penuh.</p>
        <AddTaskForm placeholder="Tambah tugas baru..." />
      </div>

      <div className="matrix-tabs" role="tablist">
        {URGENCY_ORDER.map((q) => (
          <button
            key={q}
            role="tab"
            aria-selected={activeQuad === q}
            className={`tab-btn ${activeQuad === q ? 'active' : ''}`}
            onClick={() => setActiveQuad(q)}
          >
            <span className="tab-label">
              {QUADRANT_NAMES[q].split(' ').map((word) => (
                <span key={word} className="name-line">{word}</span>
              ))}
            </span>
            <span className="tab-count">{tasks.filter((t) => t.quadrant === q).length}</span>
          </button>
        ))}
      </div>

      <div className="matrix">
        {QUADRANTS.map((q) => {
          const items = tasks.filter((t) => t.quadrant === q);
          return (
            <article key={q} className={`quad quad-${q}${activeQuad === q ? ' is-active' : ''}`}>
              <header>
                <div>
                  <h2 className="quad-title">
                    <Icon name={QUADRANT_INFO[q].icon} />
                    <span>{QUADRANT_NAMES[q]}</span>
                  </h2>
                  <small>{QUADRANT_INFO[q].hint}</small>
                </div>
                <span className="count">{items.length}</span>
              </header>

              <ul className="list">
                {items.length === 0 ? (
                  <li className="empty">Belum ada tugas di sini.</li>
                ) : (
                  items.map((t) => <MatrixTaskItem key={t.id} task={t} />)
                )}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
