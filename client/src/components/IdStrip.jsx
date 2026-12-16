// Kartu identitas ringkas di beranda.
import { DEFAULT_COLOR, DEFAULT_PHOTO, getLevel } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import MoodChip from './MoodChip.jsx';

export default function IdStrip({ name, school, color, photo }) {
  const { latestMood, stats } = useApp();
  const { level, badge } = getLevel(stats);

  return (
    <div className="id-strip" style={{ background: color || DEFAULT_COLOR }}>
      <span className="id-strip-photo">
        <img src={photo || DEFAULT_PHOTO} alt="Foto profil" />
      </span>

      <span className="id-strip-info">
        <strong className="id-strip-name">{name}</strong>
        <span className="id-strip-meta">{school || 'Sekolah belum diisi'}</span>
      </span>

      <span className="id-strip-side">
        <MoodChip category={latestMood?.moodLabel} />
        <span className="id-strip-level">
          LV {level} · {badge}
        </span>
      </span>
    </div>
  );
}
