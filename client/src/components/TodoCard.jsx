// Daftar tugas dan progresnya di beranda.
import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import AddTaskForm from './AddTaskForm.jsx';
import Icon from './Icon.jsx';
import { DashboardTaskItem } from './TaskItems.jsx';

const PREVIEW_COUNT = 3;

export default function TodoCard({ goTo }) {
  const { tasks } = useApp();
  const [showAll, setShowAll] = useState(false);

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;

  // Tampilkan tugas aktif lebih dulu.
  const sorted = [...tasks].sort((a, b) => Number(a.done) - Number(b.done));
  const visibleTasks = showAll ? sorted : sorted.slice(0, PREVIEW_COUNT);

  return (
    <div className="card">
      <div className="card-head">
        <h2>
          <Icon name="todo" /> To-Do Hari Ini
        </h2>
        <button className="link" onClick={() => goTo('matrix')}>
          Buka prioritas
        </button>
      </div>

      {total > 0 && (
        <div className="todo-progress">
          <div className="todo-progress-text">
            <span>
              {doneCount} dari {total} tugas selesai
            </span>
            <span>{percent}%</span>
          </div>
          <div className="progress-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}

      <AddTaskForm placeholder="Tulis tugasmu di sini..." />

      <ul className="list">
        {total === 0 ? (
          <li className="empty">Belum ada tugas. Mulai dari yang kecil dulu aja!</li>
        ) : (
          visibleTasks.map((t) => <DashboardTaskItem key={t.id} task={t} />)
        )}
      </ul>

      {total > PREVIEW_COUNT && (
        <button className="link show-more" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Tampilkan lebih sedikit' : `Lihat semua (${total})`}
        </button>
      )}
    </div>
  );
}
