
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string;
  status?: number;
}

export type NavTab = 'dashboard' | 'arsip' | 'pelayanan' | 'penduduk' | 'kelembagaan' | 'kepegawaian' | 'agenda' | 'lainnya' | 'statistik';

export type KepegawaianJabatan =
 | 'CAMAT'
 | 'LURAH'
 | 'SEKRETARIS LURAH'
 | 'KEPALA SEKSI PEMERINTAHAN'
 | 'KEPALA SEKSI PEMBANGUNAN'
 | 'KEPALA SEKSI KESEJAHTERAAN SOSIAL'
 | 'STAF SEKRETARIS LURAH'
 | 'STAF KASI PEMERINTAHAN'
 | 'STAF KASI PEMBANGUNAN'
 | 'STAF KASI KESOS'
 | 'PELAKSANA'
 | 'PRAMU KEBERSIHAN DAN STAF';

export interface KepegawaianItem {
 id: string;
 name: string;
 nip: string;
 jabatan: KepegawaianJabatan;
 golongan?: string;
 phone: string;
 email: string;
 address: string;
 status: 'PNS' | 'PPPK' | 'PPPKPW' | 'Honorer/Non-ASN' | 'Plt.';
 photoUrl?: string;
 education?: string;
 skNumber?: string;
}

export type ArsipCategory = 'Surat Masuk' | 'Surat Keluar' | 'Pelayanan' | 'Kepegawaian' | 'Kelembagaan' | 'RT/RW' | 'Pembangunan' | 'Lainnya';
export type ArsipStatus = 'Aktif' | 'Inaktif' | 'Musnah';

export interface ArsipHistoryLog {
 id: string;
 user: string;
 timestamp: string;
 field: string;
 oldValue: string;
 newValue: string;
}

export type KelembagaanCategory = 'RT' | 'RW' | 'LPM' | 'PKK' | 'KARANG TARUNA' | 'KADER POSYANDU' | 'LINMAS';

export interface KelembagaanItem {
 id: string;
 name: string;
 nik?: string;
 category: KelembagaanCategory;
 position: string;
 rw: string;
 rt?: string;
 phone: string;
 address: string;
 status: 'Aktif' | 'Non-Aktif';
 skNumber?: string;
}

export interface ArsipItem {
 id: string;
 namaLengkap: string;
 nik: string;
 jenisKelamin: 'Laki-laki' | 'Perempuan';
 alamatLengkap: string;
 category: ArsipCategory;
 status: ArsipStatus;
 dateCreated: string;
 description?: string;
 author?: string;
 kodeKlasifikasi?: string;
 nomorSurat?: string;
 nomorRegister?: string;
 tindakLanjut?: string;
 tanggalSurat?: string;
 tahunSurat?: string;
 jenisSurat?: string;
 historyLogs?: ArsipHistoryLog[];
}

export type MaritalStatus = 'KAWIN' | 'BELUM KAWIN' | 'CERAI MATI' | 'CERAI HIDUP';

export type FamilyRelation =
 | 'KEPALA KELUARGA'
 | 'ISTRI'
 | 'ANAK'
 | 'CUCU'
 | 'ORANGTUA'
 | 'MERTUA'
 | 'MENANTU'
 | 'PEMBANTU'
 | 'FAMILI LAIN';

export type Religion =
 | 'ISLAM'
 | 'KRISTEN'
 | 'KATHOLIK'
 | 'HINDU'
 | 'BUDDHA'
 | 'KHONGHUCU'
 | 'LAINNYA';

export type Education =
 | 'TIDAK / BELUM SEKOLAH'
 | 'SD / SEDERAJAT'
 | 'SMP / SEDERAJAT'
 | 'SMA / SMK / SEDERAJAT'
 | 'DIPLOMA (D1-D4)'
 | 'SARJANA (S1)'
 | 'MAGISTER (S2)'
 | 'DOKTOR (S3)';

export interface PendudukItem {
  id: string;
  nik: string;
  name: string;
  gender: 'Laki-laki' | 'Perempuan';
  rt: string;
  rw: string;
  address: string;
  kkNumber: string;
  birthPlace?: string;
  birthDate?: string;
  occupation?: string;
  maritalStatus?: MaritalStatus;
  familyRelation?: FamilyRelation;
  religion?: Religion;
  education?: Education;
  fatherName?: string;
  motherName?: string;
  status: 'Tetap' | 'Pindah' | 'Meninggal';
  citizenship?: 'WNI' | 'WNA';
  bloodType?: 'A' | 'B' | 'AB' | 'O' | '-' | string;
  statusHidup?: 'Hidup' | 'Meninggal';
  disability?: 'Tidak' | 'Fisik' | 'Intelektual' | 'Mental' | 'Sensorik' | string;
  phone?: string;
  email?: string;
  postalCode?: string;
  dusun?: string;
  photoUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  isDeleted?: boolean;
}

export interface AgendaItem {
 id: string;
 title: string;
 category: 'RAPAT' | 'WARGA' | 'LAINNYA';
 date: string; // e.g. "2026-10-07" or "2026-07-24"
 time: string;
 location: string;
 description?: string;
}

export interface ActivityItem {
 id: string;
 title: string;
 description: string;
 time: string;
 type: 'arsip' | 'penduduk' | 'agenda' | 'pelayanan';
}

export interface NotificationItem {
 id: string;
 title: string;
 message: string;
 time: string;
 read: boolean;
}

export type UserRole = 'Administrator' | 'Lurah' | 'Sekretaris' | 'Kasi' | 'Staff' | 'RT/RW' | 'Masyarakat' | 'Admin Kelurahan' | 'Lurah Kadomas' | 'Operator RT/RW' | 'Petugas Pelayanan' | 'Warga';

export interface UserSession {
 id: string;
 username: string;
 name: string;
 role: UserRole;
 nip: string;
 email: string;
 avatarUrl: string;
 password?: string;
 phone?: string;
 address?: string;
 jabatan?: string;
 unitKerja?: string;
 createdAt?: string;
 lastLogin?: string;
 loginAttempts?: number;
 lockUntil?: string;
 status?: 'Aktif' | 'Non-Aktif' | 'Ditangguhkan';
 token?: string;
 lastSync?: string;
 updatedAt?: string;
 externalUserId?: string;
}

export type AuditActionType =
 | 'LOGIN'
 | 'LOGOUT'
 | 'FAILED_LOGIN'
 | 'CHANGE_PASSWORD'
 | 'RESET_PASSWORD'
 | 'RESET_ADMIN_LOGIN'
 | 'CREATE_USER'
 | 'EDIT_USER'
 | 'DELETE_USER'
 | 'ROLE_CHANGE'
 | 'EDIT_SURAT';

export interface AuditLogItem {
 id: string;
 userName: string;
 userEmail?: string;
 role?: string;
 timestamp: string;
 ipAddress: string;
 browser: string;
 activity: string;
 action: AuditActionType;
 status: 'SUCCESS' | 'FAILED' | 'WARNING';
 details?: string;
}

export interface SyncLogItem {
 id: string;
 timestamp: string;
 userIdOrEmail: string;
 action: 'SYNCED' | 'CREATED_LOCAL' | 'UPDATED_LOCAL' | 'OFFLINE_LOGIN' | 'FAILED' | 'FORCE_UPDATE';
 status: 'SUCCESS' | 'WARNING' | 'ERROR';
 message: string;
 details?: string;
 changedFields?: string[];
 sourceApi?: string;
}

export interface UserSyncConfig {
 apiUrl: string;
 bearerToken: string;
 autoSyncOnLogin: boolean;
 autoSyncOnRegister: boolean;
 forceUpdate: boolean;
 retryAttempts: number;
 syncIntervalMinutes: number;
 lastGlobalSync?: string;
 enableSimulatedServer: boolean;
}

export interface SyncResponse {
 success: boolean;
 status: 'SYNCED' | 'CREATED_LOCAL' | 'UPDATED_LOCAL' | 'LOCAL_NEWER' | 'OFFLINE_FALLBACK' | 'FAILED';
 message: string;
 timestamp: string;
 changedFields?: string[];
 user?: UserSession;
 syncLogItem?: SyncLogItem;
}

export interface AppConfig {
 namaInstansi: string;
 alamatInstansi: string;
 namaPimpinan: string;
 nipPimpinan: string;
 jabatanPimpinan: string;
 logoUrl: string; // Used as fallback or Kelurahan Logo
 
 logoPemdaUrl?: string;
 logoKabupatenUrl?: string;
 logoKecamatanUrl?: string;
 faviconUrl?: string;
 logoLoginUrl?: string;
 logoDashboardUrl?: string;
 
 namaPemda?: string;
 namaKecamatan?: string;
 namaKabupaten?: string;
 teleponInstansi?: string;
 emailInstansi?: string;
 websiteInstansi?: string;
 kodePos?: string;
 
 judulWebsite?: string;
 namaAplikasi?: string;
 footerWebsite?: string;
 
 ttdDigitalUrl?: string;
 stempelUrl?: string;
 qrCodeUrl?: string;
 barcodeUrl?: string;
 
 formatNomorSurat?: string;
 capUrl?: string;
 ttdUrl?: string;
}

export type PelayananStatus = 'Menunggu Verifikasi' | 'Sedang Diproses' | 'Menunggu Tanda Tangan' | 'Selesai' | 'Ditolak';
export type PelayananTahapan = 'Operator' | 'Kasi' | 'Sekretaris' | 'Lurah' | 'Selesai' | 'Ditolak';

export type StatusVerifikasiBerkas = 'Menunggu Verifikasi' | 'Lengkap' | 'Tidak Lengkap' | 'Perlu Perbaikan';

export interface BerkasPersyaratanItem {
 id: string;
 namaBerkas: string;
 statusUpload: 'Sudah Diunggah' | 'Belum Diunggah';
 fileName?: string;
 fileType?: string; // 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp' etc.
 fileUrl?: string; // base64 data URL or URL
 fileSize?: string;
 statusVerifikasi: StatusVerifikasiBerkas;
 catatanVerifikasi?: string;
 uploadedAt?: string;
}

export interface PelayananItem {
 id: string;
 pendudukId?: string;
 nomorPermohonan: string;
 nomorSurat?: string;
 isManualSurat?: boolean;
 kodeKlasifikasi?: string;
 tanggalSurat?: string;
 tahunSurat?: string;
 dateRequested: string;
 nik: string;
 nomorKk: string;
 nama: string;
 tempatLahir: string;
 tanggalLahir: string;
 jenisKelamin: string;
 agama: string;
 statusPerkawinan: string;
 pendidikan: string;
 pekerjaan: string;
 alamat: string;
 rt: string;
 rw: string;
 kelurahan: string;
 kecamatan: string;
 kabupatenKota: string;
 nomorHp: string;
 email: string;
 jenisSurat: string;
 keperluan: string;
 persyaratan: string[]; // URLs or IDs of uploaded files
 berkasPersyaratan?: BerkasPersyaratanItem[];
 status: PelayananStatus;
 tahapan: PelayananTahapan;
 catatan?: string;
 petugas?: string;
}

export interface JenisSuratItem {
 id: string;
 kode: string;
 nama: string;
 aktif: boolean;
 kodeKlasifikasi?: string;
 nomorSurat?: number | string;
 tahun?: number;
 autoIncrementNomor?: boolean;
 templateHtml?: string;
 templateHistory?: {
 date: string;
 user: string;
 templateHtml: string;
 }[];
}

export interface TemplateSuratWordItem {
 id: string;
 jenisSuratId: string;
 jenisSuratNama: string;
 namaTemplate: string;
 namaFile: string;
 pathFile?: string;
 fileBase64?: string;
 templateHtml: string;
 versi: number;
 status: 'Aktif' | 'Nonaktif';
 createdAt: string;
 updatedAt: string;
 uploadedBy: string;
}

export interface TemplateSuratHistoryItem {
 id: string;
 templateId: string;
 versi: number;
 namaFile: string;
 fileBase64?: string;
 templateHtml: string;
 uploadedBy: string;
 createdAt: string;
}





