import { exportData } from '../../utils/exportUtils';
import React, { useState } from 'react';
import { avatarUrl } from '../../data/mockData';
import { ArsipItem, PendudukItem, KelembagaanItem, AgendaItem, KepegawaianItem, UserSession, AppConfig, JenisSuratItem, PelayananItem } from '../../types';
import { UserProfileCard } from '../views/UserProfileCard';
import { EditUserModal } from '../modals/EditUserModal';
import { ClearDatabaseModal } from '../modals/ClearDatabaseModal';
import { EditVillageInfoModal, VillageInfo } from '../modals/EditVillageInfoModal';
import { EditKopSuratModal } from '../modals/EditKopSuratModal';
import { TemplateSuratModal } from '../modals/TemplateSuratModal';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';



interface LainnyaViewProps {
 onOpenNotifications: () => void;
 onOpenAddArsip: () => void;
 onOpenAddPenduduk: () => void;
 onOpenAddAgenda: () => void;
  onUpdateAgenda: (item: AgendaItem) => void;
  onDeleteAgenda: (id: string) => void;
 arsipList: ArsipItem[];
 pendudukList: PendudukItem[];
 kelembagaanList: KelembagaanItem[];
 kepegawaianList?: KepegawaianItem[];
 agendaList: AgendaItem[];
 pelayananList?: PelayananItem[];
 onClearAllData?: () => void;
 onResetDefaultData?: () => void;
 currentUser?: UserSession | null;
 onLogout?: () => void;
 appConfig: AppConfig;
 onUpdateAppConfig: (config: AppConfig) => void;
 onUpdateUser: (user: UserSession) => void;
 jenisSuratList: JenisSuratItem[];
 onUpdateJenisSurat: (item: JenisSuratItem) => void;
 themeMode?: 'system' | 'light' | 'dark';
 onSetThemeMode?: (mode: 'system' | 'light' | 'dark') => void;
 isDarkMode?: boolean;
 onToggleDarkMode?: () => void;
}

export const LainnyaView: React.FC<LainnyaViewProps> = ({
 onOpenNotifications,
 onOpenAddArsip,
 onOpenAddPenduduk,
 onOpenAddAgenda,
 arsipList,
 pendudukList,
 kelembagaanList,
 kepegawaianList = [],
 agendaList,
 pelayananList = [],
 onClearAllData,
 onResetDefaultData,
 currentUser,
 onLogout,
 appConfig,
 onUpdateAppConfig,
 onUpdateUser,
 jenisSuratList,
 onUpdateJenisSurat,
 themeMode = 'system',
 onSetThemeMode,
 isDarkMode = false,
 onToggleDarkMode,
}) => {

 const [darkMode, setDarkMode] = useState(false);
 const [notificationsEnabled, setNotificationsEnabled] = useState(true);
 const [downloadSuccess, setDownloadSuccess] = useState(false);
 const [isClearModalOpen, setIsClearModalOpen] = useState(false);
 
 const [recapType, setRecapType] = useState<'penduduk' | 'kelembagaan' | 'kepegawaian' | 'dashboard' | 'arsip'>('dashboard');
 const [isProfileExpanded, setIsProfileExpanded] = useState(false);
 const [isEditVillageInfoOpen, setIsEditVillageInfoOpen] = useState(false);
 const [isEditKopSuratOpen, setIsEditKopSuratOpen] = useState(false);
 const [isTemplateSuratModalOpen, setIsTemplateSuratModalOpen] = useState(false);
 const [dbChecking, setDbChecking] = useState(false);
 const [dbStatus, setDbStatus] = useState<Record<string, { status: 'success' | 'error' | 'unchecked'; errorMsg?: string }>>({
  users: { status: 'unchecked' },
  penduduk: { status: 'unchecked' },
  pelayanan: { status: 'unchecked' },
  arsip: { status: 'unchecked' },
  agenda: { status: 'unchecked' },
  kelembagaan: { status: 'unchecked' },
  kepegawaian: { status: 'unchecked' },
  audit_logs: { status: 'unchecked' },
  activity_logs: { status: 'unchecked' },
  app_config: { status: 'unchecked' },
 });
 const [showSqlInstructions, setShowSqlInstructions] = useState(false);

 const handleCheckDatabase = async () => {
  if (!isSupabaseConfigured()) return;
  setDbChecking(true);
  const tables = [
   'users',
   'penduduk',
   'pelayanan',
   'arsip',
   'agenda',
   'kelembagaan',
   'kepegawaian',
   'audit_logs',
   'activity_logs',
   'app_config'
  ];
  
  const results: Record<string, { status: 'success' | 'error' | 'unchecked'; errorMsg?: string }> = {};
  
  await Promise.all(
   tables.map(async (table) => {
    try {
     const { error } = await supabase.from(table).select('*').limit(1);
     if (error) {
      results[table] = { status: 'error', errorMsg: error.message };
     } else {
      results[table] = { status: 'success' };
     }
    } catch (err: any) {
     results[table] = { status: 'error', errorMsg: err.message || 'Error' };
    }
   })
  );
  
  setDbStatus(results);
  setDbChecking(false);
 };
 const [villageInfo, setVillageInfo] = useState<VillageInfo>(() => {
 if (typeof window !== 'undefined') {
 const saved = localStorage.getItem('sikadomas_village_info');
 if (saved) {
 try {
 return JSON.parse(saved);
 } catch {}
 }
 }
 return {
 name: 'Kelurahan Kadomas',
 kecamatan: 'Pandeglang',
 kabupaten: 'Pandeglang, Banten',
 luas: '4.25 km²',
 jumlahRtRw: '29 RT / 8 RW',
 kontak: '(0253) 201-987'
 };
 });

 const handleSaveVillageInfo = (data: VillageInfo) => {
 setVillageInfo(data);
 localStorage.setItem('sikadomas_village_info', JSON.stringify(data));
 };

 
  const handleExportCSVPenduduk = () => {
    exportData(pendudukList, `backup_penduduk_${new Date().toISOString().split('T')[0]}`, 'csv');
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 5000);
  };
  
  const handleExportCSVArsip = () => {
    exportData(arsipList, `backup_arsip_${new Date().toISOString().split('T')[0]}`, 'csv');
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 5000);
  };

  

 return (
 <div className="space-y-6 pb-28 md:pb-8 animate-fade-in max-w-4xl mx-auto">
 {/* Header Profile Banner */}
 <div className="bg-primary text-primary-foreground text-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
 <div className="flex items-center gap-4 relative z-10">
 <img
 src={currentUser?.avatarUrl || avatarUrl}
 alt="Profil Operator"
 className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md shrink-0"
 />
 <div>
 <div className="flex items-center gap-2">
 <h2 className="text-xl font-bold">{currentUser?.name || 'Admin Utama SIKADOMAS'}</h2>
 <span className="px-2.5 py-0.5 bg-white/20 text-white font-mono text-[10px] font-bold rounded-full backdrop-blur-xs">
 {currentUser?.role || 'Admin Kelurahan'}
 </span>
 </div>
 <p className="text-xs text-primary-foreground/70 mt-1">
 NIP: {currentUser?.nip || '19850412 201001 1 002'} &bull; Email: {currentUser?.email || 'admin@kadomas.go.id'}
 </p>
 <p className="text-xs text-white/80 mt-0.5">{villageInfo.name}, Kecamatan {villageInfo.kecamatan}, {villageInfo.kabupaten}</p>
 </div>
 </div>

 <div className="flex items-center gap-2.5 relative z-10">
 <button
 onClick={onOpenNotifications}
 className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer flex items-center gap-2"
 >
 <span className="material-symbols-outlined text-sm">notifications</span>
 Pemberitahuan
 </button>
 <button
 onClick={() => setIsProfileExpanded(prev => !prev)}
 className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer flex items-center gap-2"
 >
 <span className="material-symbols-outlined text-sm">edit</span>
 Profil
 </button>
 {onLogout && (
 <button
 onClick={onLogout}
 className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-sm">logout</span>
 Keluar
 </button>
 )}
 </div>
 </div>

 {isProfileExpanded && (
 <UserProfileCard 
 currentUser={currentUser} 
 onUpdateUser={onUpdateUser} 
 themeMode={themeMode}
 onSetThemeMode={onSetThemeMode}
 />
 )}

 {/* Kelurahan Profile & Info */}
 <div className="grid grid-cols-1 gap-4">
 <div className="soft-card p-5 space-y-3">
 <div className="flex items-center justify-between">
 <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">location_city</span>
 Informasi {villageInfo.name}
 </h3>
 <button
 onClick={() => setIsEditVillageInfoOpen(true)}
 className="p-1.5 rounded-lg hover:bg-gray-100 text-primary transition-colors cursor-pointer"
 title="Ubah Informasi"
 >
 <span className="material-symbols-outlined text-[18px]">edit</span>
 </button>
 </div>
 <div className="space-y-2 text-xs text-muted-foreground pt-1">
 <div className="flex justify-between py-1 border-b border-border">
 <span className="text-muted-foreground">Kecamatan:</span>
 <span className="font-semibold text-foreground">{villageInfo.kecamatan}</span>
 </div>
 <div className="flex justify-between py-1 border-b border-border">
 <span className="text-muted-foreground">Kabupaten / Provinsi:</span>
 <span className="font-semibold text-foreground">{villageInfo.kabupaten}</span>
 </div>
 <div className="flex justify-between py-1 border-b border-border">
 <span className="text-muted-foreground">Luas Wilayah:</span>
 <span className="font-semibold text-foreground">{villageInfo.luas}</span>
 </div>
 <div className="flex justify-between py-1 border-b border-border">
 <span className="text-muted-foreground">Jumlah RT / RW:</span>
 <span className="font-semibold text-foreground">{villageInfo.jumlahRtRw}</span>
 </div>
 <div className="flex justify-between py-1">
 <span className="text-muted-foreground">Kontak Pelayanan:</span>
 <span className="font-semibold text-primary">{villageInfo.kontak}</span>
 </div>
 </div>
 </div>
 </div>

 
 {/* Pengaturan Kop Surat */}
 <div className="soft-card p-5 space-y-4">
 <div className="flex justify-between items-start">
 <div>
 <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">business</span>
 Pengaturan Kop Surat & Instansi
 </h3>
 <p className="text-xs text-muted-foreground mt-0.5">Konfigurasi nama instansi, alamat, dan pejabat penandatangan otomatis.</p>
 </div>
 <button
 onClick={() => setIsEditKopSuratOpen(true)}
 className="px-3.5 py-2 bg-background soft-shadow border-none text-primary text-xs font-bold rounded-xl hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer"
 >
 Ubah
 </button>
 </div>
 <div className="space-y-2 text-xs text-muted-foreground pt-1">
 <div className="flex justify-between py-1 border-b border-border">
 <span className="text-muted-foreground">Instansi:</span>
 <span className="font-semibold text-foreground">{appConfig.namaInstansi}</span>
 </div>
 <div className="flex justify-between py-1 border-b border-border">
 <span className="text-muted-foreground">Pejabat:</span>
 <span className="font-semibold text-foreground">{appConfig.namaPimpinan}</span>
 </div>
 </div>
 </div>

 {/* Supabase Database Connection & Setup Status Card */}
 <div className="soft-card p-5 space-y-4">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
 <div>
 <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">cloud</span>
 Status Koneksi & Integrasi Supabase
 </h3>
 <p className="text-xs text-muted-foreground mt-0.5">
 Kelola sinkronisasi real-time data aplikasi SIKADOMAS ke database cloud Supabase.
 </p>
 </div>

 <div className="flex items-center">
 {isSupabaseConfigured() ? (
 <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 text-xs font-bold rounded-full">
 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
 Terhubung ke Supabase
 </span>
 ) : (
 <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 text-xs font-bold rounded-full">
 <span className="w-2 h-2 rounded-full bg-amber-500"></span>
 Local Storage Mode (Offline)
 </span>
 )}
 </div>
 </div>

 {/* Table Verification Grid */}
 {isSupabaseConfigured() && (
 <div className="space-y-4 pt-1">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-muted/40 p-3 rounded-xl border border-border">
 <div>
 <p className="text-xs font-bold text-foreground">Pemeriksaan Ketersediaan Tabel Database</p>
 <p className="text-[11px] text-muted-foreground mt-0.5">Uji apakah semua tabel skema web management telah dibuat di Supabase.</p>
 </div>
 <button
 onClick={handleCheckDatabase}
 disabled={dbChecking}
 className="px-4 py-2 bg-primary text-white hover:bg-primary-hover text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs disabled:opacity-50 shrink-0 flex items-center gap-1.5"
 >
 <span className={`material-symbols-outlined text-sm ${dbChecking ? 'animate-spin' : ''}`}>
 {dbChecking ? 'sync' : 'database'}
 </span>
 <span>{dbChecking ? 'Memeriksa...' : 'Uji Koneksi Tabel'}</span>
 </button>
 </div>

 <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
 {Object.entries(dbStatus).map(([tableName, stateVal]) => {
 const state = stateVal as { status: 'success' | 'error' | 'unchecked'; errorMsg?: string };
 return (
 <div key={tableName} className="bg-background border border-border p-2.5 rounded-xl text-center space-y-1.5">
 <p className="text-[11px] font-mono font-semibold text-foreground truncate" title={tableName}>{tableName}</p>
 {state.status === 'success' && (
 <span className="inline-flex items-center justify-center gap-0.5 px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 text-[10px] font-bold rounded-md w-full">
 <span className="material-symbols-outlined text-[10px] font-bold">check</span> Ready
 </span>
 )}
 {state.status === 'error' && (
 <span className="inline-flex items-center justify-center gap-0.5 px-2 py-0.5 bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400 text-[10px] font-bold rounded-md w-full" title={state.errorMsg}>
 <span className="material-symbols-outlined text-[10px] font-bold">close</span> Belum Ada
 </span>
 )}
 {state.status === 'unchecked' && (
 <span className="inline-flex items-center justify-center gap-0.5 px-2 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400 text-[10px] font-bold rounded-md w-full">
 <span className="material-symbols-outlined text-[10px]">help_outline</span> Belum Dicek
 </span>
 )}
 </div>
 );
 })}
 </div>
 </div>
 )}

 {/* SQL Setup Instructions */}
 <div className="bg-primary/5 rounded-xl p-4 border border-primary/10 space-y-3">
 <div className="flex items-center justify-between">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary text-lg">info</span>
 <p className="text-xs font-bold text-foreground">Panduan Inisialisasi SQL Tabel di Supabase Dashboard</p>
 </div>
 <button
 onClick={() => setShowSqlInstructions(prev => !prev)}
 className="text-primary hover:text-primary-hover text-xs font-bold flex items-center gap-0.5"
 >
 <span>{showSqlInstructions ? 'Tutup Panduan' : 'Buka Panduan'}</span>
 <span className="material-symbols-outlined text-sm">
 {showSqlInstructions ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
 </span>
 </button>
 </div>

 {(showSqlInstructions || !isSupabaseConfigured()) && (
 <div className="text-xs text-muted-foreground space-y-3 pt-2 border-t border-primary/10 animate-fade-in">
 <p>
 Untuk memastikan semua data penduduk, pelayanan surat, arsip, agenda, kelembagaan, dan kepegawaian dapat disimpan secara permanen di cloud, Anda perlu membuat struktur tabel di Supabase menggunakan file skema SQL yang telah kami sediakan:
 </p>
 <ol className="list-decimal list-inside space-y-2 pl-1">
 <li>
 Buka <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold inline-flex items-center gap-0.5">Supabase Dashboard <span className="material-symbols-outlined text-[10px]">open_in_new</span></a> dan pilih proyek Anda.
 </li>
 <li>
 Pilih menu <strong className="text-foreground">SQL Editor</strong> di bilah navigasi kiri, lalu klik <strong className="text-foreground">New Query</strong>.
 </li>
 <li>
 Salin seluruh teks SQL dari file <code className="px-1.5 py-0.5 bg-muted rounded text-foreground font-mono">supabase_schema.sql</code> yang terletak di direktori utama (root) proyek ini. Kami telah menyiapkan tabel, relasi, indeks performa tinggi, trigger pembaruan waktu otomatis, dan aturan Row Level Security (RLS) yang lengkap.
 </li>
 <li>
 Tempel teks SQL tersebut ke dalam editor kueri Supabase, kemudian klik tombol <strong className="text-foreground bg-primary/10 px-1.5 py-0.5 rounded text-primary">Run</strong> di pojok kanan bawah.
 </li>
 <li>
 Setelah proses pembuatan sukses, silakan klik tombol <strong className="text-foreground font-semibold">Uji Koneksi Tabel</strong> di atas untuk memverifikasi ketersediaan tabel secara real-time!
 </li>
 </ol>
 <div className="p-3 bg-[#fef3c7] dark:bg-amber-950/20 text-[#92400e] dark:text-amber-400 rounded-lg text-[11px] leading-relaxed border border-[#fde68a] dark:border-amber-950/30">
 <strong>⚠️ Catatan Konfigurasi .env:</strong> Pastikan Anda telah memasukkan kredensial <code className="font-bold">VITE_SUPABASE_URL</code> dan <code className="font-bold">VITE_SUPABASE_ANON_KEY</code> Anda di dalam menu pengaturan variabel lingkungan/secrets AI Studio agar aplikasi ini dapat berkomunikasi langsung dengan database Supabase Anda.
 </div>
 </div>
 )}
 </div>
 </div>

 {/* Database Backup & Export Card */}
 <div className="soft-card p-5 space-y-4">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
 <div>
 <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">database</span>
 Ekspor Data (CSV)
 </h3>
 <p className="text-xs text-muted-foreground mt-0.5">
 Unduh data penduduk dan arsip dalam format CSV.
 </p>
 </div>

 
              <div className="flex gap-2">
                
                <button
                  onClick={handleExportCSVPenduduk}
                  className="px-4 py-2.5 bg-gradient-to-tl from-success to-[#2dcecc] text-white hover:shadow-lg text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs shrink-0"
                >
                  <span className="material-symbols-outlined text-base">table_view</span>
                  <span>CSV Penduduk</span>
                </button>
                <button
                  onClick={handleExportCSVArsip}
                  className="px-4 py-2.5 bg-gradient-to-tl from-info to-[#1171ef] text-white hover:shadow-lg text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs shrink-0"
                >
                  <span className="material-symbols-outlined text-base">table_view</span>
                  <span>CSV Arsip</span>
                </button>
              </div>

 </div>

 {/* Database Summary Badges */}
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-border">
 <div className="bg-background text-foreground p-2.5 rounded-xl soft-shadow text-center border-none">
 <p className="text-[10px] text-muted-foreground font-semibold uppercase">Data Arsip</p>
 <p className="text-sm font-black text-primary">{arsipList.length} Item</p>
 </div>
 <div className="bg-background text-foreground p-2.5 rounded-xl soft-shadow text-center border-none">
 <p className="text-[10px] text-muted-foreground font-semibold uppercase">Data Penduduk</p>
 <p className="text-sm font-black text-primary">{pendudukList.length} Warga</p>
 </div>
 <div className="bg-background text-foreground p-2.5 rounded-xl soft-shadow text-center border-none">
 <p className="text-[10px] text-muted-foreground font-semibold uppercase">Kelembagaan</p>
 <p className="text-sm font-black text-primary">{kelembagaanList.length} Pengurus</p>
 </div>
 <div className="bg-background text-foreground p-2.5 rounded-xl soft-shadow text-center border-none">
 <p className="text-[10px] text-muted-foreground font-semibold uppercase">Data Agenda</p>
 <p className="text-sm font-black text-primary">{agendaList.length} Agenda</p>
 </div>
 </div>

 {downloadSuccess && (
 <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
 <span className="material-symbols-outlined text-base">check_circle</span>
 <span>Database berhasil diekspor! File backup JSON telah diunduh ke perangkat Anda.</span>
 </div>
 )}

 {/* Action: Clear Database */}
 <div className="pt-3 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
 <div>
 <p className="text-xs font-bold text-red-700 flex items-center gap-1.5">
 <span className="material-symbols-outlined text-base">delete_sweep</span>
 Kosongkan Semua Data Sistem
 </p>
 <p className="text-[11px] text-muted-foreground mt-0.5">
 Menghapus seluruh rekaman data (arsip, penduduk, kelembagaan, agenda) atau reset ke awal.
 </p>
 </div>

 <button
 onClick={() => setIsClearModalOpen(true)}
 className="px-3.5 py-2 bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs shrink-0"
 >
 <span className="material-symbols-outlined text-sm">delete_forever</span>
 <span>Kosongkan / Reset Data</span>
 </button>
 </div>
 </div>

 {/* Clear Database Modal */}
 <ClearDatabaseModal
 isOpen={isClearModalOpen}
 onClose={() => setIsClearModalOpen(false)}
 onConfirmClearAll={() => onClearAllData && onClearAllData()}
 onConfirmResetDefault={() => onResetDefaultData && onResetDefaultData()}
 totalRecords={arsipList.length + pendudukList.length + kelembagaanList.length + agendaList.length}
 />
 <EditVillageInfoModal
 isOpen={isEditVillageInfoOpen}
 onClose={() => setIsEditVillageInfoOpen(false)}
 initialData={villageInfo}
 onSave={handleSaveVillageInfo}
 />
 <EditKopSuratModal
 isOpen={isEditKopSuratOpen}
 onClose={() => setIsEditKopSuratOpen(false)}
 initialData={appConfig}
 onSave={onUpdateAppConfig}
 />

 {/* Preferences & Settings */}
 <div className="soft-card p-5 space-y-4">
 <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">settings</span>
 Pengaturan Aplikasi
 </h3>

 <div className="space-y-3 text-xs md:text-sm">
 <div className="flex justify-between items-center py-2 border-b border-border">
 <div>
 <p className="font-semibold text-foreground">Notifikasi Realtime</p>
 <p className="text-xs text-muted-foreground">Terima pengingat agenda & verifikasi surat</p>
 </div>
 <input
 type="checkbox"
 checked={notificationsEnabled}
 onChange={(e) => setNotificationsEnabled(e.target.checked)}
 className="w-5 h-5 accent-[#00236f] cursor-pointer"
 />
 </div>

 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 border-b border-border">
 <div>
 <p className="font-semibold text-foreground">Tema Tampilan (Sistem / Terang / Gelap)</p>
 <p className="text-xs text-muted-foreground">Pilih mode tampilan atau otomatis mengikuti preferensi sistem perangkat Anda</p>
 </div>
 <div className="flex items-center gap-1.5 shrink-0">
 <button
 type="button"
 onClick={() => onSetThemeMode?.('system')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
 themeMode === 'system'
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'bg-muted text-muted-foreground hover:bg-gray-200 '
 }`}
 >
 <span className="material-symbols-outlined text-sm">desktop_windows</span>
 <span>Sistem</span>
 </button>
 <button
 type="button"
 onClick={() => onSetThemeMode?.('light')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
 themeMode === 'light'
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'bg-muted text-muted-foreground hover:bg-gray-200 '
 }`}
 >
 <span className="material-symbols-outlined text-sm">light_mode</span>
 <span>Terang</span>
 </button>
 <button
 type="button"
 onClick={() => onSetThemeMode?.('dark')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
 themeMode === 'dark'
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'bg-muted text-muted-foreground hover:bg-gray-200 '
 }`}
 >
 <span className="material-symbols-outlined text-sm">dark_mode</span>
 <span>Gelap</span>
 </button>
 </div>
 </div>

 <div className="flex justify-between items-center py-2 border-b border-border">
 <div>
 <p className="font-semibold text-foreground">Tampilan Mode Gelap Aktif</p>
 <p className="text-xs text-muted-foreground">Sakelar cepat mode gelap / terang</p>
 </div>
 <input
 type="checkbox"
 checked={isDarkMode}
 onChange={() => onToggleDarkMode?.()}
 className="w-5 h-5 accent-[#00236f] cursor-pointer"
 />
 </div>

 <div className="flex justify-between items-center py-2">
 <div>
 <p className="font-semibold text-foreground">Versi SIKADOMAS</p>
 <p className="text-xs text-muted-foreground">Versi 2.4.0 (Build Stable Cloud)</p>
 </div>
 <span className="text-xs font-mono font-bold text-[#166534] bg-[#dcfce7] px-2.5 py-0.5 rounded-full">
 ONLINE
 </span>
 </div>
 </div>
 </div>
 
 
 </div>
 );
};
