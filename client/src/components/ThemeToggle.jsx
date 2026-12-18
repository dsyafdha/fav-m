import Icon from './Icon.jsx';

export default function ThemeToggle({ theme, onChange }) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Ganti ke mode ${nextTheme === 'dark' ? 'gelap' : 'terang'}`}
      title={`Ganti ke mode ${nextTheme === 'dark' ? 'gelap' : 'terang'}`}
      onClick={() => onChange(nextTheme)}
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
    </button>
  );
}
