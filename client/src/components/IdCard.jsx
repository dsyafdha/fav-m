// Kartu identitas untuk beranda dan profil.
import { BARCODE_PATTERN, DEFAULT_COLOR, DEFAULT_PHOTO, getLevel } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import MoodChip from './MoodChip.jsx';

// Hitung posisi batang barcode satu kali.
const BARCODE_TOTAL = BARCODE_PATTERN.reduce((sum, w) => sum + w, 0);
const BARCODE_BARS = (() => {
  let x = 0;
  const bars = [];
  BARCODE_PATTERN.forEach((width, i) => {
    if (i % 2 === 0) bars.push({ x, width });
    x += width;
  });
  return bars;
})();

function Barcode() {
  return (
    <div className="sid-barcode">
      <svg
        viewBox={`0 0 ${BARCODE_TOTAL} 10`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        fill="currentColor"
        aria-hidden="true"
      >
        {BARCODE_BARS.map((bar) => (
          <rect key={bar.x} x={bar.x} y={0} width={bar.width} height={10} />
        ))}
      </svg>
    </div>
  );
}

export default function IdCard({ name, birthday, school, yearLevel, color, photo }) {
  const { latestMood, stats } = useApp();
  const { level, badge } = getLevel(stats);
  const val = (v) => v || '-';

  return (
    <div className="card-wrap">
      <div className="sid-card" style={{ background: color || DEFAULT_COLOR }}>
        <div className="sid-inner">
          <div className="sid-left">
            <div className="sid-photo">
              <img src={photo || DEFAULT_PHOTO} alt="Foto profil" />
            </div>
            <Barcode />
          </div>

          <div className="sid-right">
            <div className="sid-title-wrap">
              <h2 className="sid-title">Student ID</h2>
            </div>

            <div className="sid-mood">
              <small>MOOD TERAKHIR</small>
              <MoodChip category={latestMood?.moodLabel} />
              <span className="sid-badge">
                LV {level} · {badge}
              </span>
            </div>

            <div className="sid-line" />

            <div className="sid-grid">
              <div>
                <small>NAME</small>
                <strong>{val(name)}</strong>
              </div>
              <div>
                <small>BIRTHDAY</small>
                <strong>{val(birthday)}</strong>
              </div>
              <div>
                <small>SCHOOL</small>
                <strong>{val(school)}</strong>
              </div>
              <div>
                <small>YEAR LEVEL</small>
                <strong>{val(yearLevel)}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
