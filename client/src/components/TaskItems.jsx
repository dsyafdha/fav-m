// Baris tugas untuk beranda dan prioritas.
import { FaTimes } from 'react-icons/fa';
import { QUADRANT_NAMES, URGENCY_ORDER } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';

function CheckLabel({ task }) {
  const { updateTask } = useApp();
  return (
    <label className="task-check">
      <input
        type="checkbox"
        checked={task.done}
        onChange={(e) => updateTask(task.id, { done: e.target.checked })}
      />
      <span>{task.text}</span>
    </label>
  );
}

export function DashboardTaskItem({ task }) {
  const { deleteTask } = useApp();
  return (
    <li className={`task ${task.done ? 'is-done' : ''}`}>
      <CheckLabel task={task} />
      <span className={`tag tag-${task.quadrant}`}>{QUADRANT_NAMES[task.quadrant]}</span>
      <button className="icon-btn" title="Hapus" onClick={() => deleteTask(task.id)}>
        <FaTimes />
      </button>
    </li>
  );
}

export function MatrixTaskItem({ task }) {
  const { deleteTask, updateTask } = useApp();
  const otherQuadrants = URGENCY_ORDER.filter((q) => q !== task.quadrant);

  return (
    <li className={`task ${task.done ? 'is-done' : ''}`}>
      <CheckLabel task={task} />
      <button className="icon-btn" title="Hapus" onClick={() => deleteTask(task.id)}>
        <FaTimes />
      </button>
      <div className="move">
        <small className="muted">Pindah ke:</small>
        {otherQuadrants.map((q) => (
          <button key={q} className={`mini mini-${q}`} onClick={() => updateTask(task.id, { quadrant: q })}>
            {QUADRANT_NAMES[q]}
          </button>
        ))}
      </div>
    </li>
  );
}
