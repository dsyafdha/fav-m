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

Proyek ini memakai root workspace untuk build frontend dan API. Push repository ke GitHub, lalu import repository itu di Vercel. Pastikan **Root Directory** adalah root repository, bukan `client/` atau `server/`.

1. Buat database PostgreSQL di Neon. Salin **pooled connection string** dan simpan dengan aman.
2. Dari halaman project Vercel, buka **Settings → Environment Variables** dan tambahkan:
   - `DATABASE_URL`: pooled connection string Neon.
   - `GROQ_API_KEY`: API key Groq.
   - `GROQ_MODEL` (opsional): model Groq; default `openai/gpt-oss-20b`.
3. Siapkan tabel database sekali dari komputer lokal. Salin `server/.env.example` menjadi `server/.env` (PowerShell: `Copy-Item server/.env.example server/.env`), isi `DATABASE_URL` dan `GROQ_API_KEY`, lalu jalankan dari root repository:

   ```bash
   npm install
   npm run db:setup
   ```

   Jika ingin mempertahankan data lokal, jalankan `npm run db:migrate` sebagai gantinya. Baca bagian migrasi sebelum menjalankannya.
4. Di Vercel, gunakan build command `npm run build` dan output directory `client/dist` (keduanya sudah dicantumkan di `vercel.json`), lalu deploy. Setelah deployment, cek `https://URL-PROJECT/api/health`; hasilnya harus `{"ok":true}`.

Jangan isi `VITE_API_BASE` di Vercel: situs web dan API memakai domain yang sama. Jangan masukkan connection string atau API key ke file frontend.

## Migrasi data lokal SQLite

Migrasi menyalin akun, sesi, tugas, dan catatan mood ke PostgreSQL. File `server/data/favm.db` tidak diubah. Database tujuan harus kosong; migrasi berhenti jika tabel tujuan sudah berisi data.

1. Isi `DATABASE_URL` pada `server/.env` dengan pooled connection string database Neon yang masih kosong. File `.env` tidak boleh di-commit.
2. Pastikan sumber data ada di `server/data/favm.db`. File SQLite asli tidak diubah oleh migrasi.
3. Dari root repository jalankan:

   ```bash
   npm install
   npm run db:migrate
   ```

Script menyiapkan tabel dan menyalin data dalam satu transaksi. Jika berhasil, deploy aplikasi ke Vercel. Script berhenti jika tabel database tujuan sudah berisi data.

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

Siapkan Node.js **22.13 atau lebih baru**, JDK 17 atau yang didukung Cordova Android, dan Android SDK. Build memakai Gradle Wrapper Cordova; Gradle global tidak diperlukan.

1. Pastikan API sudah ter-deploy di Vercel dan siapkan URL-nya, misalnya `https://fav-m.vercel.app`.
2. Buat file `client/.env.cordova` dari contoh `client/.env.cordova.example`, lalu ganti `VITE_API_BASE` dengan URL Vercel. URL ini bukan rahasia; jangan taruh API key atau connection string di file ini.
3. Pasang dependensi project dari root repository:

   ```bash
   npm install
   ```

4. Jika Android belum pernah ditambahkan, jalankan perintah ini sekali dari root. Perintah ini juga memasang dependensi Cordova:

   ```bash
   npm run cordova:platform:add
   ```

5. Untuk membuat atau memperbarui APK, jalankan:

   ```bash
   npm run cordova:build
   ```

   Perintah ini memasang atau menyelaraskan dependensi Cordova. APK debug ada di `client/cordova/platforms/android/app/build/outputs/apk/debug/app-debug.apk`. Pindahkan file tersebut ke HP untuk dipasang. Alamat API Vercel sudah disertakan dari `client/.env.cordova`; menu **Atur alamat server** tetap tersedia untuk menggantinya.

## Catatan

- Analisis AI hanya untuk refleksi, bukan diagnosis medis.
- Jangan bagikan atau commit file `.env` atau connection string database.
- `client/.env.cordova` hanya menyimpan URL publik Vercel untuk APK; API key dan database URL hanya boleh disimpan sebagai environment variables di Vercel atau `server/.env` lokal.
- Folder database lokal `server/data/`, `node_modules/`, dan hasil build `client/dist/` tidak perlu dimasukkan ke repository.

## Struktur folder

```text
client/
  public/       aset dan file PWA
  src/          kode React, halaman, komponen, dan gaya
  scripts/      persiapan aset dan build Android Cordova
  cordova/      project Cordova dan platform Android
api/
  [...path].js  entry point Vercel Function
server/
  server.js     endpoint API
  db.js         koneksi PostgreSQL
  schema.sql    skema PostgreSQL
  data/         sumber database SQLite lokal untuk migrasi
```
