// Mengatur halaman dan navigasi aplikasi.
import { useEffect, useState } from 'react';
import { useApp } from './context/AppContext.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import Icon from './components/Icon.jsx';
import Footer from './components/Footer.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MatrixPage from './pages/MatrixPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

const LOGO_SRC = `${import.meta.env.BASE_URL}assets/logo.png`;

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Beranda', icon: 'home' },
  { id: 'matrix', label: 'Prioritas', icon: 'tasks' },
  { id: 'profile', label: 'Profil', icon: 'user' }
];

function getPageFromHash() {
  const page = window.location.hash.replace(/^#\/?/, '');
  return NAV_ITEMS.some((item) => item.id === page) ? page : 'dashboard';
}

function AppShell({ theme, setTheme }) {
  const [page, setPage] = useState(getPageFromHash);

  useEffect(() => {
    function syncPageFromHash() {
      setPage(getPageFromHash());
    }
    window.addEventListener('hashchange', syncPageFromHash);
    return () => window.removeEventListener('hashchange', syncPageFromHash);
  }, []);

  function goTo(name) {
    if (!NAV_ITEMS.some((item) => item.id === name)) return;
    setPage(name);
    window.location.hash = `/${name}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div id="app-shell">
      <header className="topbar">
        <div className="brand">
          <img src={LOGO_SRC} alt="Logo FAV-M" className="logo-img" />
          <div>
            <strong>FAV-M</strong>
            <small>Focus &amp; Analysis Vibe Manager</small>
          </div>
        </div>
        <ThemeToggle theme={theme} onChange={setTheme} />
      </header>

      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => goTo(item.id)}
          >
            <Icon name={item.icon} />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Sembunyikan halaman agar timer tidak ter-reset saat berpindah. */}
      <DashboardPage hidden={page !== 'dashboard'} goTo={goTo} />
      <MatrixPage hidden={page !== 'matrix'} />
      <ProfilePage hidden={page !== 'profile'} />
      <Footer />
    </div>
  );
}

export default function App() {
  const { user, booting, isOnline, toasts } = useApp();
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('favm_theme') === 'dark' ? 'dark' : 'light'
  ));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('favm_theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#1c1717' : '#fdf2f2'
    );
  }, [theme]);

  let content = null;
  if (booting) {
    content = (
      <div className="boot-screen" role="status" aria-label="Memuat aplikasi">
        <div className="boot-mark">
          <img src={LOGO_SRC} alt="" className="logo-big" />
          <span className="boot-orbit" aria-hidden="true" />
        </div>
        <strong>FAV-M</strong>
        <span>Memuat mood &amp; fokusmu...</span>
        <div className="loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  } else {
    content = user
      ? <AppShell theme={theme} setTheme={setTheme} />
      : <AuthScreen theme={theme} setTheme={setTheme} />;
  }

  return (
    <>
      {!isOnline && (
        <div className="offline-banner" role="status">
          Tidak ada koneksi. Beberapa perubahan mungkin belum tersimpan.
        </div>
      )}
      {content}
      <div className={`toast-wrap${user ? ' with-nav' : ''}`}>
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}
