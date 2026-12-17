// Halaman profil, kartu identitas, dan pengaturan akun.
import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { CARD_COLORS, DEFAULT_COLOR } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icon.jsx';
import IdCard from '../components/IdCard.jsx';

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
const MAX_PHOTO_DIMENSION = 1280;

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
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [saveError, setSaveError] = useState('');
  const photoInput = useRef(null);
  const [reminderEnabled, setReminderEnabled] = useState(
    () => localStorage.getItem('favm_reminder') === 'enabled'
  );

  useEffect(() => {
    setForm({
      name: user.name || '',
      birthday: user.birthday || '',
      school: user.school || '',
      yearLevel: user.yearLevel || ''
    });
    setColor(user.cardColor || DEFAULT_COLOR);
    setPhoto(user.photo || '');
  }, [user]);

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

  async function handlePhoto(e) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (file.type && !file.type.startsWith('image/')) {
      showToast('Pilih file gambar untuk foto profil.');
      input.value = '';
      return;
    }

    setLoadingPhoto(true);
    try {
      const objectUrl = URL.createObjectURL(file);
      try {
        const image = await new Promise((resolve, reject) => {
          const element = new Image();
          element.onload = () => resolve(element);
          element.onerror = () => reject(new Error('Foto tidak bisa dibuka. Pilih gambar JPG atau PNG.'));
          element.src = objectUrl;
        });

        let width = image.naturalWidth;
        let height = image.naturalHeight;
        const scale = Math.min(1, MAX_PHOTO_DIMENSION / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Foto tidak bisa diproses di perangkat ini.');

        let imageData = '';
        for (let attempt = 0; attempt < 5; attempt += 1) {
          canvas.width = width;
          canvas.height = height;
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);
          imageData = canvas.toDataURL('image/jpeg', 0.84 - attempt * 0.1);
          const encoded = imageData.split(',')[1] || '';
          const bytes = Math.floor(encoded.length * 3 / 4);
          if (bytes <= MAX_PHOTO_BYTES) break;
          width = Math.max(1, Math.round(width * 0.75));
          height = Math.max(1, Math.round(height * 0.75));
        }

        const encoded = imageData.split(',')[1] || '';
        if (Math.floor(encoded.length * 3 / 4) > MAX_PHOTO_BYTES) {
          throw new Error('Foto terlalu besar untuk diproses. Pilih foto lain.');
        }

        setPhoto(imageData);
        showToast('Preview foto diperbarui. Tekan Simpan untuk menyimpan profil.');
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingPhoto(false);
      input.value = '';
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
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
      setSaveError(err.message);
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
        {saveError && <p className="error-text full" role="alert">{saveError}</p>}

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
          <div className="photo-picker">
            <input
              ref={photoInput}
              className="photo-input"
              type="file"
              accept="image/*"
              aria-label="Pilih foto profil"
              onChange={handlePhoto}
            />
            <button
              type="button"
              className="btn file-btn"
              disabled={loadingPhoto || saving}
              onClick={() => photoInput.current?.click()}
            >
              {loadingPhoto ? <><span className="loading-activity" aria-hidden="true"><span /><span /><span /></span> Memuat foto...</> : <><Icon name="photo" /> Ganti foto</>}
            </button>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving || loadingPhoto}>
            {saving ? <><span className="loading-activity" aria-hidden="true"><span /><span /><span /></span> Menyimpan...</> : 'Simpan'}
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