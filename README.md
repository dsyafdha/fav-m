# FAV-M — Focus & Analysis Vibe Manager

FAV-M membantu kamu mencatat mood, mengatur tugas, dan menjaga fokus. Ada analisis mood dengan AI, timer, latihan napas, serta profil berbentuk kartu identitas.

## Yang bisa kamu lakukan

- Buat akun dan masuk dengan aman.
- Catat mood dan lihat analisis, refleksi, serta saran dari AI.
- Atur tugas lewat matriks prioritas empat kuadran.
- Kelola daftar tugas, rekomendasi, dan ide tugas ringan.
- Gunakan timer fokus 25 menit dan istirahat 5 menit.
- Ikuti latihan napas 4-4-4.
- Atur kartu profil, foto, warna, level, dan badge.

## Teknologi

- **Frontend:** React dan Vite (`client/`)
- **Aplikasi Android:** Apache Cordova (`client/cordova/`)
- **Backend:** Node.js dan Express sebagai Vercel Function (`api/`, `server/`)
- **Database:** PostgreSQL hosted, misalnya Neon
- **Analisis mood:** Groq API

## Deployment ke Vercel

Proyek ini memakai root workspace untuk build frontend dan API. Pilih root repository sebagai project root di Vercel.

1. Buat database PostgreSQL di Neon dan salin pooled connection string.
2. Tambahkan environment variables di Vercel:
   - `DATABASE_URL`: connection string PostgreSQL dari Neon.
   - `GROQ_API_KEY`: API key Groq.
   - `GROQ_MODEL` (opsional): model Groq; default `openai/gpt-oss-20b`.
3. Siapkan tabel sebelum memakai aplikasi. Untuk database baru jalankan `npm run db:setup` dengan `DATABASE_URL` tersebut. Untuk memindahkan database SQLite lokal, ikuti bagian migrasi di bawah.
4. Import repository ke Vercel dan deploy. Build command dan output directory sudah diatur di `vercel.json`.

## Migrasi data lokal SQLite

Migrasi menyalin akun, sesi, tugas, dan catatan mood ke PostgreSQL. File `server/data/favm.db` tidak diubah. Database tujuan harus kosong; migrasi berhenti jika tabel tujuan sudah berisi data.

1. Isi `DATABASE_URL` pada `server/.env` dengan pooled connection string Neon. File `.env` tidak boleh di-commit.
2. Pastikan database SQLite lokal ada di `server/data/favm.db`.
3. Dari root project jalankan:

   ```bash
   npm install
   npm run db:migrate
   ```

Script menyiapkan tabel dan menyalin data dalam satu transaksi. Jika berhasil, deploy aplikasi ke Vercel. Jika database tujuan bukan database baru, jangan jalankan migrasi sebelum menentukan cara menggabungkan datanya.

## Menjalankan aplikasi lokal

Pastikan Node.js versi **22.13 atau lebih baru** dan PostgreSQL hosted sudah tersedia.

1. Jalankan `npm install` dari root project.
2. Salin `server/.env.example` menjadi `server/.env`, lalu isi `DATABASE_URL` dan `GROQ_API_KEY`.
3. Siapkan tabel dengan `npm run db:setup` jika database masih kosong.
4. Jalankan API dengan `npm start` dari root project.
5. Di terminal lain jalankan `npm run dev --workspace client`, lalu buka [http://localhost:5173](http://localhost:5173).

## Mode pengembangan

Vite meneruskan request `/api` ke Express di port 3000. Untuk menjalankan API saja, gunakan `npm start` dari root.

## Membuat APK Android

FAV-M memakai Cordova untuk membuat APK. API harus sudah online di Vercel atau hosting lain yang bisa diakses HP.

Siapkan Node.js **22.13 atau lebih baru**, JDK yang didukung Cordova Android, dan Android SDK. Build memakai Gradle Wrapper dari platform Cordova, jadi tidak perlu memasang Gradle global.

1. Pastikan API sudah online.
2. Jika platform Android belum ditambahkan, jalankan sekali dari folder `client/`:

   ```bash
   npm run cordova:platform:add
   ```

3. Build APK dari folder `client/`:

   ```bash
   npm run cordova:build
   ```

5. APK debug akan ada di `client/cordova/platforms/android/app/build/outputs/apk/debug/app-debug.apk`. Pindahkan file itu ke HP untuk dipasang.

Saat pertama membuka APK, tekan **Atur alamat server** di halaman masuk dan masukkan URL deployment Vercel, misalnya `https://nama-aplikasi.vercel.app`.

## Catatan

- Analisis AI hanya untuk refleksi, bukan diagnosis medis.
- Jangan bagikan atau commit file `.env` atau connection string database.
- Folder database lokal `server/data/`, `node_modules/`, dan hasil build `client/dist/` tidak perlu dimasukkan ke repository.

## Struktur folder

```text
client/
  public/       aset dan file PWA
  src/          kode React, halaman, komponen, dan gaya
  cordova/      project Cordova dan platform Android
api/
  [...path].js  entry point Vercel Function
server/
  server.js     endpoint API
  db.js         koneksi PostgreSQL
  schema.sql    skema PostgreSQL
  data/         sumber database SQLite lokal untuk migrasi
```
