// Halaman masuk dan pendaftaran.
import { useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../context/AppContext.jsx';
import Footer from './Footer.jsx';
import Icon from './Icon.jsx';

const LOGO_SRC = `${import.meta.env.BASE_URL}assets/logo.png`;

export default function AuthScreen() {
  const { enterApp, showToast } = useApp();
  const [tab, setTab] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showServerSettings, setShowServerSettings] = useState(false);
  const [serverBase, setServerBase] = useState(api.getApiBase());
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '' });

  function switchTab(next) {
    setTab(next);
    setError('');
  }

  function saveServerAddress(e) {
    e.preventDefault();
    const value = serverBase.trim().replace(/\/+$/, '');
    if (value) {
      try {
        const parsed = new URL(value);
        if (!['http:', 'https:'].includes(parsed.protocol) || parsed.pathname !== '/') {
          throw new Error();
        }
      } catch {
        setError('Masukkan alamat server yang valid, misalnya http://192.168.1.10:3000.');
        return;
      }
    }

    api.setApiBase(value);
    setError('');
    setShowServerSettings(false);
    showToast(value ? 'Alamat server tersimpan.' : 'Alamat server dihapus.');
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.request('POST', '/api/auth/login', loginForm);
      api.setToken(data.token);
      const user = await enterApp();
      showToast(`Berhasil masuk. Selamat datang kembali, ${user.name}.`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.request('POST', '/api/auth/register', signupForm);
      api.setToken(data.token);
      const user = await enterApp();
      showToast(`Akun berhasil dibuat. Selamat datang, ${user.name}.`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-screen">
      <div className="card auth-card">
        <div className="auth-head">
          <img src={LOGO_SRC} alt="Logo FAV-M" className="logo-big" />
          <h1 className="auth-brand-name">FAV-M</h1>
          <p className="auth-tagline">Focus &amp; Analysis Vibe Manager</p>
        </div>

        <hr className="auth-divider" />

        <ul className="auth-features">
          <li>
            <span className="auth-feature-ico">
              <Icon name="flower" />
            </span>
            Catat mood dan dapatkan refleksi singkat dari AI
          </li>
          <li>
            <span className="auth-feature-ico">
              <Icon name="tasks" />
            </span>
            Pilah tugas dengan matriks Eisenhower
          </li>
          <li>
            <span className="auth-feature-ico">
              <Icon name="timer" />
            </span>
            Timer fokus 25 menit dan latihan napas
          </li>
        </ul>

        <button
          type="button"
          className="btn btn-ghost btn-block"
          onClick={() => setShowServerSettings((show) => !show)}
        >
          {showServerSettings ? 'Tutup pengaturan server' : 'Atur alamat server'}
        </button>

        {showServerSettings && (
          <form className="auth-form server-settings" onSubmit={saveServerAddress}>
            <label>
              Alamat server API
              <input
                type="url"
                inputMode="url"
                placeholder="http://192.168.1.10:3000"
                value={serverBase}
                onChange={(e) => setServerBase(e.target.value)}
              />
            </label>
            <small className="muted">
              Kosongkan untuk memakai alamat yang sama dengan aplikasi. Untuk HP dan komputer di Wi-Fi yang sama,
              masukkan IP komputer yang menjalankan server.
            </small>
            <button type="submit" className="btn btn-primary btn-block">Simpan alamat server</button>
          </form>
        )}

        <div className="tabs">
          <button className={`tab ${tab === 'login' ? 'active' : ''}`} onClick={() => switchTab('login')}>
            Masuk
          </button>
          <button className={`tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => switchTab('signup')}>
            Daftar
          </button>
        </div>

        {tab === 'login' ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <label>
              Email
              <input
                type="email"
                placeholder="nama@email.com"
                inputMode="email"
                autoComplete="email"
                enterKeyHint="next"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
              />
            </label>
            <label>
              Kata sandi
              <input
                type="password"
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                enterKeyHint="go"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
              />
            </label>
            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleSignup}>
            <label>
              Nama panggilan
              <input
                type="text"
                placeholder="Nama panggilanmu"
                autoComplete="given-name"
                enterKeyHint="next"
                maxLength={40}
                required
                value={signupForm.name}
                onChange={(e) => setSignupForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                placeholder="nama@email.com"
                inputMode="email"
                autoComplete="email"
                enterKeyHint="next"
                required
                value={signupForm.email}
                onChange={(e) => setSignupForm((f) => ({ ...f, email: e.target.value }))}
              />
            </label>
            <label>
              Kata sandi (minimal 8 karakter)
              <input
                type="password"
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                enterKeyHint="go"
                minLength={8}
                required
                value={signupForm.password}
                onChange={(e) => setSignupForm((f) => ({ ...f, password: e.target.value }))}
              />
            </label>
            <button className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Memproses...' : 'Buat akun'}
            </button>
          </form>
        )}

        <p className="error-text" role="alert">
          {error}
        </p>
      </div>
      </section>
      <Footer />
    </div>
  );
}
