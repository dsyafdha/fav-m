// Menyimpan data bersama untuk seluruh aplikasi.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

const AppContext = createContext(null);

const EMPTY_STATS = { moodCount: 0, doneCount: 0 };

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [moods, setMoods] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [toasts, setToasts] = useState([]);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  // Tampilkan splash singkat saat aplikasi memeriksa sesi.
  const [booting, setBooting] = useState(true);
  const toastCounter = useRef(0);
  const bootStartedAt = useRef(Date.now());

  const showToast = useCallback((message) => {
    const id = ++toastCounter.current;
    setToasts((list) => [...list, { id, message }]);
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      showToast('Koneksi kembali tersedia.');
    }
    function handleOffline() {
      setIsOnline(false);
      showToast('Kamu sedang offline.');
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  const loadTasks = useCallback(async () => {
    setTasks(await api.request('GET', '/api/tasks'));
  }, []);

  const loadMoods = useCallback(async () => {
    setMoods(await api.request('GET', '/api/moods'));
  }, []);

  const loadStats = useCallback(async () => {
    try {
      setStats(await api.request('GET', '/api/stats'));
    } catch {
      // Pertahankan angka sebelumnya jika gagal.
    }
  }, []);

  const enterApp = useCallback(async () => {
    const data = await api.request('GET', '/api/me');
    setUser(data.user);
    await Promise.all([loadTasks(), loadMoods(), loadStats()]);
    return data.user;
  }, [loadTasks, loadMoods, loadStats]);

  useEffect(() => {
    let cancelled = false;
    let finishTimer;
    const finishBoot = () => {
      if (cancelled) return;
      const remaining = Math.max(0, 450 - (Date.now() - bootStartedAt.current));
      finishTimer = setTimeout(() => {
        if (!cancelled) setBooting(false);
      }, remaining);
    };

    if (!api.getToken()) {
      finishBoot();
      return () => {
        cancelled = true;
        clearTimeout(finishTimer);
      };
    }

    enterApp()
      .catch((err) => {
        if (err.status === 401) {
          api.clearToken(); // Hapus sesi yang sudah berakhir.
        } else {
          // Simpan sesi agar pengguna tidak perlu masuk ulang.
          showToast(err.message);
        }
      })
      .finally(finishBoot);
    return () => {
      cancelled = true;
      clearTimeout(finishTimer);
    };
  }, [enterApp, showToast]);

  const createTask = useCallback(async (text, quadrant) => {
    const task = await api.request('POST', '/api/tasks', { text, quadrant });
    setTasks((list) => [task, ...list]);
  }, []);

  const updateTask = useCallback(
    async (id, changes) => {
      try {
        const updated = await api.request('PATCH', `/api/tasks/${id}`, changes);
        setTasks((list) => list.map((t) => (t.id === id ? updated : t)));
        if (changes.done !== undefined) loadStats();
      } catch (err) {
        showToast(err.message);
      }
    },
    [loadStats, showToast]
  );

  const deleteTask = useCallback(
    async (id) => {
      try {
        await api.request('DELETE', `/api/tasks/${id}`);
        setTasks((list) => list.filter((t) => t.id !== id));
        loadStats();
      } catch (err) {
        showToast(err.message);
      }
    },
    [loadStats, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await api.request('POST', '/api/auth/logout');
    } catch {
      // Tetap keluar dari aplikasi jika server gagal.
    }
    api.clearToken();
    setUser(null);
    setTasks([]);
    setMoods([]);
    setStats(EMPTY_STATS);
    showToast('Berhasil keluar dari akun.');
  }, [showToast]);

  const value = {
    user,
    setUser,
    tasks,
    moods,
    latestMood: moods[0] || null,
    stats,
    booting,
    isOnline,
    toasts,
    showToast,
    enterApp,
    createTask,
    updateTask,
    deleteTask,
    loadMoods,
    loadStats,
    logout
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider');
  return ctx;
}
