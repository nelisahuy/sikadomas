import { ArsipItem, PendudukItem, AgendaItem, ActivityItem, NotificationItem, KelembagaanItem, KepegawaianItem } from '../types';

export const initialArsipList: ArsipItem[] = [
 {
 id: 'arsip-sm-01',
 namaLengkap: 'Dinas Kependudukan & Pencatatan Sipil Kab. Pandeglang',
 nik: '005/DISDUK/VII/2026',
 nomorSurat: '005/DISDUK/VII/2026',
 nomorRegister: 'REG/SM/001/2026',
 jenisKelamin: 'Laki-laki',
 alamatLengkap: 'Jl. Raya Labuan - Pandeglang',
 category: 'Surat Masuk',
 status: 'Aktif',
 dateCreated: '2026-07-24',
 tanggalSurat: '2026-07-24',
 description: 'Undangan Rapat Koordinasi Penerapan Sistem Pelayanan Administrasi Kependudukan Terpadu.',
 tindakLanjut: 'Diteruskan kepada Kasi Pemerintahan untuk menghadiri rapat dan menyiapkan laporan kelurahan.',
 author: 'Operator Kelurahan',
 historyLogs: [
 {
 id: 'log-sm-01',
 user: 'Operator Kelurahan',
 timestamp: '24 Jul 2026, 09.00',
 field: 'Registrasi Surat',
 oldValue: '-',
 newValue: 'No. Reg: REG/SM/001/2026 | Disposisi Kasi Pemerintahan',
 },
 ],
 },
 {
 id: 'arsip-sk-01',
 namaLengkap: 'Camat Pandeglang',
 nik: '470/012/KDM/2026',
 nomorSurat: '470/012/KDM/2026',
 nomorRegister: 'REG/SK/001/2026',
 jenisKelamin: 'Laki-laki',
 alamatLengkap: 'Kantor Kecamatan Pandeglang',
 category: 'Surat Keluar',
 status: 'Aktif',
 dateCreated: '2026-07-25',
 tanggalSurat: '2026-07-25',
 description: 'Laporan Rekapitulasi Pelayanan Administrasi Kependudukan Kelurahan Kadomas Bulan Juli 2026.',
 tindakLanjut: 'Surat telah dikirim ke Kantor Kecamatan Pandeglang. Arsip fisik disimpan di lemari A-1.',
 author: 'Lurah Kadomas',
 historyLogs: [
 {
 id: 'log-sk-01',
 user: 'Lurah Kadomas',
 timestamp: '25 Jul 2026, 10.30',
 field: 'Registrasi Surat',
 oldValue: '-',
 newValue: 'No. Reg: REG/SK/001/2026 | Dikirim ke Kecamatan',
 },
 ],
 },
];

export const initialPendudukList: PendudukItem[] = [];

export const initialAgendaList: AgendaItem[] = [
 {
 id: 'agenda-1',
 title: 'Rapat Koordinasi Persiapan HUT RI & Pelayanan RT/RW',
 category: 'RAPAT',
 date: '2026-07-25',
 time: '08:30 - 11:00 WIB',
 location: 'Aula Kantor Kelurahan Kadomas',
 description: 'Koordinasi bersama para Ketua RT dan RW se-Kelurahan Kadomas mengenai persiapan peringatan HUT RI dan optimalisasi pelayanan digital.'
 },
 {
 id: 'agenda-2',
 title: 'Pelayanan Posyandu Melati & Imunisasi Balita',
 category: 'WARGA',
 date: '2026-07-25',
 time: '09:00 - 12:00 WIB',
 location: 'Posyandu Melati RW 02 Kadomas',
 description: 'Pemeriksaan kesehatan balita, penimbangan rutin, dan pembagian makanan tambahan (PMT).'
 },
 {
 id: 'agenda-3',
 title: 'Rapat Evaluasi Administrasi & Pelayanan Surat Kelurahan',
 category: 'RAPAT',
 date: '2026-07-28',
 time: '13:00 - 15:30 WIB',
 location: 'Ruang Rapat Lurah Kadomas',
 description: 'Evaluasi kinerja aparatur kelurahan dalam pemrosesan berkas pelayanan permohonan surat warga.'
 },
 {
 id: 'agenda-4',
 title: 'Peninjauan Lapangan & Kerja Bakti Kebersihan Lingkungan',
 category: 'LAINNYA',
 date: '2026-08-01',
 time: '07:00 - 10:00 WIB',
 location: 'Wilayah RW 01 & RW 03 Kadomas',
 description: 'Kegiatan gotong royong pembersihan drainase dan fasilitas umum kelurahan.'
 }
];

export const initialActivities: ActivityItem[] = [];

export const initialNotifications: NotificationItem[] = [];

export const avatarUrl = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop';

export const initialKelembagaanList: KelembagaanItem[] = [];

export const initialKepegawaianList: KepegawaianItem[] = [];
