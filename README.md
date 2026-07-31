# SIKADOMAS - Sistem Informasi Kelurahan Kadomas

![SIKADOMAS Logo](public/icon-192.png)

**SIKADOMAS** adalah aplikasi Sistem Informasi Administrasi, Kependudukan, dan Pelayanan Digital Terpadu untuk Kelurahan Kadomas, Kecamatan Pandeglang, Kabupaten Pandeglang.

Aplikasi ini dirancang untuk memudahkan tata kelola data penduduk, pelayanan surat-menyurat warga, pencatatan arsip digital, kepegawaian, kelembagaan RT/RW, agenda kegiatan, serta riwayat audit kependudukan secara cepat, akurat, dan responsif.

---

## 🚀 Fitur Utama

- **Dashboard Statistik & Visualisasi**: Grafik distribusi penduduk per RW, ringkasan pelayanan surat, dan statistik kependudukan real-time.
- **Master Data Kependudukan**: Pengelolaan data warga lengkap (NIK, No KK, Nama, Tempat/Tgl Lahir, Jenis Kelamin, Agama, Pekerjaan, RT/RW, Status Perkawinan) dilengkapi fitur filter, pencarian, cetak rekapitulasi, dan ekspor.
- **Master Data Kepegawaian**: Pencatatan data lurah dan perangkat kelurahan (NIP, Jabatan, Golongan, Status).
- **Master Data Kelembagaan (RT / RW)**: Manajemen ketua RT dan RW se-Kelurahan Kadomas beserta wilayah kerjanya.
- **Pelayanan Surat Digital**: Pembuatan & cetak otomatis berbagai jenis surat keterangan resmi kelurahan:
  - Surat Keterangan Usaha (SKU)
  - Surat Keterangan Domisili
  - Surat Keterangan Tidak Mampu (SKTM)
  - Surat Keterangan Belum Menikah
  - Surat Pengantar SKCK / KTP / KK
  - Custom Surat Keterangan Umum
- **Registrasi Surat Masuk & Surat Keluar**: Pencatatan penomor sistematis dan disposisi surat.
- **Manajemen Arsip Digital**: Penyimpanan berkas dan penelusuran arsip kependudukan.
- **Agenda & Jadwal Kegiatan**: Kalender jadwal rapat, kegiatan warga, dan posyandu kelurahan.
- **Riwayat Audit Log (History)**: Tracking otomatis setiap aktivitas penambahan, pembaruan, dan penghapusan data.
- **Pengaturan Instansi & Kop Surat**: Penyesuaian nama instansi, nama lurah/pimpinan, NIP, alamat, logo, serta penandatanganan surat.

---

## 🛠️ Teknologi yang Digunakan

- **Framework**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animation**: [Motion](https://motion.dev/)
- **Icons**: [Lucide React](https://lucide.dev/) & Material Symbols
- **Notifications**: [SweetAlert2](https://sweetalert2.github.io/)

---

## 💻 Persyaratan Sistem (System Requirements)

Sebelum menjalankan project di komputer lokal, pastikan perangkat Anda telah terinstall:

1. **Node.js**: versi `18.x` atau yang lebih baru (Rekomendasi: Node.js v20 LTS).
   - Cek versi: `node -v`
2. **npm** (Package Manager) versi `9.x` atau lebih baru.
   - Cek versi: `npm -v`
3. **Git**: untuk mengelola versi kode dan repositori GitHub.
   - Cek versi: `git --version`

---

## ⚙️ Cara Instalasi & Menjalankan di Komputer Lokal

Ikuti langkah-langkah berikut untuk menjalankan project di lingkungan lokal:

### 1. Clone Repositori

```bash
git clone https://github.com/USERNAME/NAMA-REPOSITORY.git
cd NAMA-REPOSITORY
```

### 2. Install Dependensi

Jalankan perintah berikut untuk menginstall seluruh library yang dibutuhkan:

```bash
npm install
```

### 3. Konfigurasi Environment Variable

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

*(Opsional)* Buka file `.env` dan sesuaikan variabel jika diperlukan.

### 4. Jalankan Server Pengembang (Development Server)

```bash
npm run dev
```

Server pengembang dikonfigurasi untuk binding ke `0.0.0.0:3000` sehingga dapat diakses langsung melalui:
- **Localhost**: `http://localhost:3000`
- **Jaringan Lokal (Wi-Fi/LAN)**: `http://<IP-KOMPUTER>:3000` (contoh: `http://192.168.1.10:3000`)
- **Internet / Domain**: alamat IP publik atau domain yang telah diarahkan ke server.

### 5. Build untuk Produksi

Untuk mengompilasi aplikasi menjadi kode produksi siap deploy:

```bash
npm run build
```

Hasil kompilasi akan tersimpan di dalam folder `dist/`.

---

## 📁 Struktur Folder Project

```text
SIKADOMAS/
├── public/                 # Asset statis (favicon, logo, manifest, icon pwa)
├── src/
│   ├── components/         # Komponen UI React
│   │   ├── modals/         # Modal form (Tambah/Edit Penduduk, Pegawai, Surat, dll)
│   │   ├── views/          # Halaman tampilan utama (Dashboard, Penduduk, Pelayanan, Arsip, dll)
│   │   ├── BottomNavBar.tsx
│   │   ├── DesktopSidebar.tsx
│   │   └── TopAppBar.tsx
│   ├── data/               # Seed data awal & data acuan (RT/RW, Jabatan)
│   ├── services/           # Service penyimpanan data (LocalStorage/Persistence)
│   ├── utils/              # Helper pencetakan, format tanggal ID, ekspor Excel/PDF
│   ├── types.ts            # Definisi Interface & Type TypeScript
│   ├── App.tsx             # Komponen Utama & Routing Aplikasi
│   ├── main.tsx            # Entry Point Aplikasi React
│   └── index.css           # Styling Global & Tailwind Directives
├── .editorconfig           # Konfigurasi konsistensi editor
├── .env.example            # Contoh variabel lingkungan
├── .gitignore              # Daftar file/folder yang diabaikan oleh Git
├── index.html              # Template HTML Utama
├── LICENSE                 # Lisensi MIT Project
├── package.json            # Manifest Dependensi & Script npm
├── tsconfig.json           # Konfigurasi TypeScript
├── vite.config.ts          # Konfigurasi Build Vite
└── README.md               # Dokumentasi Project
```

---

## 🔗 Hubungkan ke Repositori GitHub

Jika Anda ingin menyimpan project ini di akun GitHub Anda:

### 1. Inisialisasi Git Lokal (Jika belum dilakukan)

```bash
git init
git add .
git commit -m "Initial commit: SIKADOMAS Kelurahan Kadomas"
```

### 2. Hubungkan ke Remote GitHub

Buat repositori baru di [GitHub](https://github.com/new), lalu hubungkan repositori lokal Anda:

```bash
git remote add origin https://github.com/USERNAME/NAMA-REPOSITORY.git
git branch -M main
git push -u origin main
```

*(Catatan: Ganti `USERNAME` dan `NAMA-REPOSITORY` sesuai dengan akun GitHub Anda).*

Jika remote origin sudah pernah ditambahkan sebelumnya dan ingin diperbarui:

```bash
git remote set-url origin https://github.com/USERNAME/NAMA-REPOSITORY.git
git push -u origin main
```

---

## 🔄 Git Workflow (Cara Update & Push Perubahan)

Saat melakukan pengembangan dan ingin memperbarui kode di GitHub:

### Membawa Perubahan Terbaru dari GitHub (Pull)
```bash
git pull origin main
```

### Mengirimkan Perubahan Baru ke GitHub (Push)
```bash
# 1. Cek status perubahan
git status

# 2. Tambahkan seluruh perubahan ke staging
git add .

# 3. Buat commit pesan perubahan
git commit -m "Fitur: Menambahkan pencatatan riwayat penduduk"

# 4. Push ke GitHub
git push origin main
```

---

## 🌐 Cara Deploy ke Cloud / Hosting

Aplikasi SIKADOMAS dibangun berbasis SPA (Single Page Application) statis dan dapat dideploy dengan mudah ke berbagai platform hosting gratis maupun berbayar:

### Deploy ke Vercel / Netlify
1. Hubungkan akun GitHub Anda ke Vercel / Netlify.
2. Impor repositori SIKADOMAS.
3. Set **Framework Preset**: `Vite`.
4. Set **Build Command**: `npm run build`.
5. Set **Output Directory**: `dist`.
6. Klik **Deploy**.

---

## 📄 Lisensi

Project ini dilindungi di bawah lisensi [MIT License](LICENSE).

---

**Dikelola oleh Tim Teknologi Informasi Kelurahan Kadomas, Kecamatan Pandeglang, Kabupaten Pandeglang.**
