// Halaman beranda; di HP, konten dibagi menjadi tab.
import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatLongDate } from '../utils.js';
import BreathingCard from '../components/BreathingCard.jsx';
import FocusTimerCard from '../components/FocusTimerCard.jsx';
import Icon from '../components/Icon.jsx';
import IdStrip from '../components/IdStrip.jsx';
import MicroTaskCard from '../components/MicroTaskCard.jsx';
import MoodCard from '../components/MoodCard.jsx';
import TodoCard from '../components/TodoCard.jsx';

const DASH_TABS = [
  { id: 'mood', label: 'Mood' },
  { id: 'todo', label: 'To-Do' },
  { id: 'focus', label: 'Fokus' }
];

export default function DashboardPage({ hidden, goTo }) {
  const { user, tasks, stats } = useApp();
  const [today] = useState(() => new Date());
  const [tab, setTab] = useState('mood');

  const panelClass = (id) => `dash-section${tab === id ? ' is-active' : ''}`;
  const activeTasks = tasks.filter((t) => !t.done).length;

  return (
    <section className={`container${hidden ? ' hidden' : ''}`}>
      <div className="card hero">
        <div>
          <h1>
            Hai, <span id="greet-name">{user.name}</span> <Icon name="hello" />
          </h1>
          <p id="greet-date" className="muted">
            {formatLongDate(today)}
          </p>
        </div>

        <IdStrip name={user.name} school={user.school} color={user.cardColor} photo={user.photo} />

        <button className="link" onClick={() => goTo('profile')}>
          Edit Profil
        </button>
      </div>

      <div className="summary-row">
        <div className="summary-card">
          <strong>{activeTasks}</strong>
          <span>Tugas aktif</span>
        </div>
        <div className="summary-card">
          <strong>{stats.moodCount}</strong>
          <span>Total mood dicatat</span>
        </div>
      </div>

      <div className="dash-tabs" role="tablist" aria-label="Bagian beranda">
        {DASH_TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="dash-grid">
        <div className="stack">
          <div id="panel-mood" role="tabpanel" aria-labelledby="tab-mood" className={panelClass('mood')}>
            <MoodCard />
          </div>
          <div id="panel-todo" role="tabpanel" aria-labelledby="tab-todo" className={panelClass('todo')}>
            <TodoCard goTo={goTo} />
          </div>
        </div>

        <div className="stack">
          <div id="panel-focus" role="tabpanel" aria-labelledby="tab-focus" className={panelClass('focus')}>
            <FocusTimerCard />
            <MicroTaskCard />
            <BreathingCard />
          </div>
        </div>
      </div>
    </section>
  );
}
