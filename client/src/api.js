// Mengatur komunikasi dengan server.

const TOKEN_KEY = 'favm_token';
const API_BASE_KEY = 'favm_api_base';
const DEFAULT_CORDOVA_API_BASE = 'https://fav-m.vercel.app';

function getApiBase() {
  const defaultBase = import.meta.env.MODE === 'cordova' ? DEFAULT_CORDOVA_API_BASE : '';
  return (
    localStorage.getItem(API_BASE_KEY) ||
    import.meta.env.VITE_API_BASE ||
    defaultBase
  ).replace(/\/+$/, '');
}

// Pesan singkat untuk error server.
function friendlyStatusMessage(status) {
  if (status === 401) return 'Sesi kamu sudah habis. Silakan masuk lagi.';
  if (status >= 500) return 'Server sedang bermasalah. Coba lagi beberapa saat lagi.';
  return 'Permintaan belum bisa diproses. Periksa lagi isiannya.';
}

export const api = {
  getApiBase,

  setApiBase(value) {
    const base = value.trim().replace(/\/+$/, '');
    if (base) {
      localStorage.setItem(API_BASE_KEY, base);
    } else {
      localStorage.removeItem(API_BASE_KEY);
    }
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  },

  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  },

  // Kirim request dan sertakan detail jika gagal.
  async request(method, url, body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`${getApiBase()}${url}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
    } catch {
      const error = new Error(
        'Tidak bisa terhubung ke server. Cek koneksi internet dan pastikan server sudah menyala.'
      );
      error.network = true;
      throw error;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || friendlyStatusMessage(res.status));
      error.status = res.status;
      throw error;
    }
    return data;
  }
};
