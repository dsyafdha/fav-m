// Label mood dengan warna kategori.
import { DEFAULT_CATEGORY, MOOD_CATEGORIES } from '../constants.js';

export default function MoodChip({ category }) {
  if (!category) {
    return <span className="mood-chip mood-chip-empty">Belum dicatat</span>;
  }
  const bg = MOOD_CATEGORIES[category] || MOOD_CATEGORIES[DEFAULT_CATEGORY];
  return (
    <span className="mood-chip" style={{ background: bg }}>
      {category}
    </span>
  );
}
