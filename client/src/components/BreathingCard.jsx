// Latihan napas dengan pola 4-4-4.
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

const PHASES = [
  { text: 'Tarik napas', cls: 'inhale' },
  { text: 'Tahan', cls: 'hold' },
  { text: 'Buang napas', cls: 'exhale' }
];

export default function BreathingCard() {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);

  // Ganti fase setiap 4 detik.
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setStep((s) => s + 1), 4000);
    return () => clearInterval(id);
  }, [active]);

  const phase = active ? PHASES[step % PHASES.length] : null;

  function toggle() {
    setStep(0);
    setActive((on) => !on);
  }

  return (
    <div className="card">
      <div className="card-head">
        <h2>
          <Icon name="breath" /> Latihan Napas
        </h2>
        <span className="muted">4-4-4</span>
      </div>

      <div className="breath-wrap">
        <div className="breath-ring" />
        <div className={`breath-circle ${phase ? phase.cls : ''}`}>
          <span>{phase ? `${phase.text} (4 dtk)` : 'Siap?'}</span>
        </div>
      </div>

      <button className="btn btn-dark btn-block" onClick={toggle}>
        {active ? 'Berhenti' : 'Mulai'}
      </button>
    </div>
  );
}
