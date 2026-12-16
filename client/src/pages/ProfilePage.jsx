// Halaman profil, kartu identitas, dan pengaturan akun.
import { useState } from 'react';
import { api } from '../api.js';
import { CARD_COLORS, DEFAULT_COLOR } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icon.jsx';
import IdCard from '../components/IdCard.jsx';

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;

export default function ProfilePage({ hidden }) {
  const { user, setUser, showToast, logout } = useApp();
  const [form, setForm] = useState({
    name: user.name || '',
    birthday: user.birthday || '',
    school: user.school || '',
    yearLevel: user.yearLevel || ''
  });
  const [color, setColor] = useState(user.cardColor || DEFAULT_COLOR);
  const [photo, setPhoto] = useState(user.photo || '');
  const [saving, setSaving] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(
    () => localStorage.getItem('favm_reminder') === 'enabled'
  );

  async function enableReminder() {
    try {
      if (window.cordova) {
        const notifications = window.cordova.plugins?.notification?.local;
        if (!notifications) {
          showToast('Plugin notifikasi Cordova belum tersedia.');
          return;
        }

        const granted = await notifications.requestPermission();
        if (!granted) {
          showToast('Izin notifikasi belum diberikan.');
          return;
        }

        const firstAt = new Date();
        firstAt.setHours(20, 0, 0, 0);
        if (firstAt <= new Date()) firstAt.setDate(firstAt.getDate() + 1);

        await notifications.schedule({
          id: 1001,
          title: 'Waktunya refleksi',
          text: 'Catat mood dan cek tugasmu hari ini.',
          trigger: { every: 'day', firstAt },
          androidAllowWhileIdle: true
        });
      } else {
        if (!('Notification' in window)) {
          showToast('Browser ini belum mendukung pengingat.');
          return;
        }
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          showToast('Izin notifikasi belum diberikan.');
          return;
        }
      }
      localStorage.setItem('favm_reminder', 'enabled');
      setReminderEnabled(true);
      showToast('Pengingat harian pukul 20.00 sudah aktif.');
    } catch {
      showToast('Pengingat belum bisa diaktifkan.');
    }
  }

  async function disableReminder() {
    try {
      if (window.cordova) {
        const notifications = window.cordova.plugins?.notification?.local;
        if (!notifications) {
          showToast('Plugin notifikasi Cordova belum tersedia.');
          return;
        }
        await notifications.cancel(1001);
      }
      localStorage.removeItem('favm_reminder');
      setReminderEnabled(false);
      showToast('Pengingat harian dinonaktifkan.');
    } catch {
      showToast('Pengingat belum bisa dinonaktifkan.');
    }
  }

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > MAX_PHOTO_BYTES) {
      showToast('Ukuran foto maksimal 1,5 MB. Pilih foto yang lebih kecil.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api.request('PUT', '/api/profile', {
        name: form.name.trim(),
        birthday: form.birthday.trim(),
        school: form.school.trim(),
        yearLevel: form.yearLevel.trim(),
        cardColor: color,
        photo
      });
      setUser(data.user);
      showToast('Profil berhasil disimpan.');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={`container${hidden ? ' hidden' : ''}`}>
      <div className="card">
        <h1>Profil</h1>
        <IdCard
          name={(form.name.trim() || 'Kamu').toUpperCase()}
          birthday={form.birthday.trim()}
          school={form.school.trim()}
          yearLevel={form.yearLevel.trim()}
          color={color}
          photo={photo}
        />
      </div>

      <form className="card form-grid" onSubmit={handleSave}>
        <h2 className="full">Ubah Profil</h2>

        <label>
          Nama di kartu (NAME)
          <input
            placeholder="Contoh: Aulia"
            autoComplete="name"
            enterKeyHint="next"
            maxLength={40}
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </label>
        <label>
          Tanggal lahir (BIRTHDAY)
          <input
            placeholder="dd-mm-yyyy"
            inputMode="numeric"
            enterKeyHint="next"
            maxLength={20}
            value={form.birthday}
            onChange={(e) => setForm((f) => ({ ...f, birthday: e.target.value }))}
          />
        </label>
        <label>
          Sekolah / kampus (SCHOOL)
          <input
            placeholder="Contoh: SMA Negeri 1"
            autoComplete="organization"
            enterKeyHint="next"
            maxLength={60}
            value={form.school}
            onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))}
          />
        </label>
        <label>
          Tingkat / semester (YEAR LEVEL)
          <input
            placeholder="Contoh: Kelas 12"
            enterKeyHint="done"
            maxLength={20}
            value={form.yearLevel}
            onChange={(e) => setForm((f) => ({ ...f, yearLevel: e.target.value }))}
          />
        </label>

        <div className="full">
          <span className="label-text">Warna kartu</span>
          <div className="swatches">
            {CARD_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                className={`swatch ${c.hex === color ? 'selected' : ''}`}
                style={{ background: c.hex }}
                title={c.name}
                aria-label={`Warna ${c.name}`}
                onClick={() => setColor(c.hex)}
              />
            ))}
          </div>
        </div>

        <div className="full row-between">
          <label className="btn file-btn">
            <Icon name="photo" /> Ganti foto
            <input type="file" accept="image/*" hidden onChange={handlePhoto} />
          </label>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>

      <div className="card">
        <h2>Pengingat harian</h2>
        <p className="muted intro">
          {reminderEnabled
            ? 'Pengingat aktif setiap hari pukul 20.00.'
            : 'Aktifkan pengingat untuk refleksi mood dan tugas setiap malam.'}
        </p>
        <button
          type="button"
          className={`btn btn-block ${reminderEnabled ? 'btn-ghost' : 'btn-primary'}`}
          onClick={reminderEnabled ? disableReminder : enableReminder}
        >
          {reminderEnabled ? 'Matikan pengingat' : 'Aktifkan pengingat'}
        </button>
      </div>

      <div className="card">
        <h2>Akun</h2>
        <p className="muted intro">Keluar dari akun di perangkat ini. Data kamu tetap tersimpan.</p>
        <button className="btn btn-ghost btn-block" onClick={logout}>
          Keluar dari akun
        </button>
      </div>
    </section>
  );
}