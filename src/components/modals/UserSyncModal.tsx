import React, { useState, useEffect } from 'react';
import { UserSyncConfig, SyncLogItem, UserSession } from '../../types';
import { UserSyncService } from '../../services/userSyncService';
import { exportData } from '../../utils/exportUtils';

interface UserSyncModalProps {
 isOpen: boolean;
 onClose: () => void;
 currentUser?: UserSession | null;
 onUsersUpdated?: () => void;
}

export const UserSyncModal: React.FC<UserSyncModalProps> = ({
 isOpen,
 onClose,
 currentUser,
 onUsersUpdated,
}) => {
 const [activeTab, setActiveTab] = useState<'status' | 'users' | 'config' | 'logs'>('status');

 // Config & Logs state
 const [config, setConfig] = useState<UserSyncConfig>(UserSyncService.getSyncConfig());
 const [logs, setLogs] = useState<SyncLogItem[]>(UserSyncService.getSyncLogs());
 const [localUsers, setLocalUsers] = useState<UserSession[]>(UserSyncService.getAllLocalUsers());

 // Interactive states
 const [isSyncingAll, setIsSyncingAll] = useState(false);
 const [syncProgress, setSyncProgress] = useState(0);
 const [syncSummary, setSyncSummary] = useState<string | null>(null);

 const [isTestingConn, setIsTestingConn] = useState(false);
 const [testConnResult, setTestConnResult] = useState<{ success: boolean; message: string; pingMs: number } | null>(null);

 const [singleSyncingId, setSingleSyncingId] = useState<string | null>(null);
 const [userSearchQuery, setUserSearchQuery] = useState('');
 const [logSearchQuery, setLogSearchQuery] = useState('');
 const [logFilterAction, setLogFilterAction] = useState<string>('Semua');

 const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

 useEffect(() => {
 if (isOpen) {
 setConfig(UserSyncService.getSyncConfig());
 setLogs(UserSyncService.getSyncLogs());
 setLocalUsers(UserSyncService.getAllLocalUsers());
 }
 }, [isOpen]);

 if (!isOpen) return null;

 const handleSaveConfig = (e: React.FormEvent) => {
 e.preventDefault();
 UserSyncService.saveSyncConfig(config);
 setSaveSuccessMsg('Konfigurasi REST API Sinkronisasi Pengguna Berhasil Disimpan!');
 setTimeout(() => setSaveSuccessMsg(''), 3000);
 };

 const handleTestConnection = async () => {
 setIsTestingConn(true);
 setTestConnResult(null);
 const result = await UserSyncService.testApiConnection();
 setIsTestingConn(false);
 setTestConnResult(result);
 };

 const handleSyncAllNow = async () => {
 setIsSyncingAll(true);
 setSyncProgress(20);
 setSyncSummary(null);

 setTimeout(async () => {
 setSyncProgress(60);
 const res = await UserSyncService.syncAllUsers();
 setSyncProgress(100);

 setTimeout(() => {
 setIsSyncingAll(false);
 setLogs(UserSyncService.getSyncLogs());
 setLocalUsers(UserSyncService.getAllLocalUsers());
 if (onUsersUpdated) onUsersUpdated();

 setSyncSummary(
 `Sinkronisasi Selesai! ${res.totalSynced} akun diproses: ${res.updatedCount} diperbarui, ${res.createdCount} akun baru dibuat, ${res.failedCount} gagal.`
 );
 }, 400);
 }, 600);
 };

 const handleSyncSingleUser = async (user: UserSession) => {
 setSingleSyncingId(user.id);
 const res = await UserSyncService.syncUserData(user, { forceUpdate: config.forceUpdate });
 setSingleSyncingId(null);

 setLogs(UserSyncService.getSyncLogs());
 setLocalUsers(UserSyncService.getAllLocalUsers());
 if (onUsersUpdated) onUsersUpdated();

 alert(res.message);
 };

 const handleExportLogsCsv = () => {
 const formatted = logs.map((log) => ({
 ID: log.id,
 Waktu: log.timestamp,
 'User / Email': log.userIdOrEmail,
 Aksi: log.action,
 Status: log.status,
 Pesan: log.message,
 Detail: log.details || '-',
 API: log.sourceApi || '-',
 }));
 exportData(formatted, `log_sinkronisasi_user_sikadomas_${new Date().toISOString().slice(0, 10)}`, 'csv');
 };

 const handleClearLogs = () => {
 if (confirm('Yakin ingin menghapus seluruh riwayat log sinkronisasi?')) {
 UserSyncService.clearSyncLogs();
 setLogs([]);
 }
 };

 const filteredUsers = localUsers.filter(
 (u) =>
 u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
 u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
 u.username.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
 u.role.toLowerCase().includes(userSearchQuery.toLowerCase())
 );

 const filteredLogs = logs.filter((log) => {
 const matchesSearch =
 log.userIdOrEmail.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
 log.message.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
 (log.details || '').toLowerCase().includes(logSearchQuery.toLowerCase());
 const matchesFilter = logFilterAction === 'Semua' ? true : log.action === logFilterAction;
 return matchesSearch && matchesFilter;
 });

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
 <div className="bg-card text-foreground rounded-3xl shadow-2xl border border-border w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
 
 {/* Modal Header */}
 <div className="p-5 sm:p-6 bg-gradient-to-r from-[#00236f] to-[#1e3a8a] text-white flex items-center justify-between shrink-0">
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
 <span className="material-symbols-outlined text-2xl">sync</span>
 </div>
 <div>
 <div className="flex items-center gap-2">
 <h3 className="text-lg font-bold">Sinkronisasi Data Pengguna REST API</h3>
 <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 uppercase">
 JWT Bearer Enabled
 </span>
 </div>
 <p className="text-xs text-blue-100/80 mt-0.5">
 Integrasi otomatis data akun pengguna dengan server utama &amp; audit trail transaction log
 </p>
 </div>
 </div>
 <button
 onClick={onClose}
 className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-xl">close</span>
 </button>
 </div>

 {/* Navigation Tabs */}
 <div className="flex bg-muted/80 px-4 pt-2 border-b border-border/60 overflow-x-auto gap-2 shrink-0">
 {[
 { id: 'status', label: 'Ringkasan & Sync', icon: 'sync_alt' },
 { id: 'users', label: `Pengguna Lokal (${localUsers.length})`, icon: 'manage_accounts' },
 { id: 'config', label: 'Konfigurasi REST API', icon: 'settings' },
 { id: 'logs', label: `Audit Log (${logs.length})`, icon: 'history' },
 ].map((tab) => (
 <button
 key={tab.id}
 onClick={() => setActiveTab(tab.id as any)}
 className={`flex items-center gap-2 px-4 py-2.5 font-bold text-xs rounded-t-xl transition-all cursor-pointer whitespace-nowrap ${
 activeTab === tab.id
 ? 'bg-card text-primary border-t-2 border-primary shadow-xs'
 : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
 }`}
 >
 <span className="material-symbols-outlined text-base">{tab.icon}</span>
 <span>{tab.label}</span>
 </button>
 ))}
 </div>

 {/* Modal Content Body */}
 <div className="p-6 overflow-y-auto flex-1 space-y-6">

 {/* TAB 1: STATUS & MANUAL SYNC */}
 {activeTab === 'status' && (
 <div className="space-y-6 animate-fade-in">
 {/* Service Banner */}
 <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 /60 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div className="flex items-start gap-3">
 <div className="p-2.5 bg-blue-600 text-white rounded-xl shrink-0 mt-0.5">
 <span className="material-symbols-outlined text-2xl">cloud_sync</span>
 </div>
 <div>
 <h4 className="font-bold text-sm text-primary">
 Sistem Sinkronisasi Terpusat Aktif
 </h4>
 <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
 Server utama:{' '}
 <code className="font-mono bg-card px-1.5 py-0.5 rounded text-[11px] border border-border">
 {config.apiUrl}
 </code>
 </p>
 <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
 <span>
 Last Sync:{' '}
 <strong>
 {config.lastGlobalSync
 ? new Date(config.lastGlobalSync).toLocaleString('id-ID')
 : 'Belum Pernah'}
 </strong>
 </span>
 <span>&bull;</span>
 <span>
 Mode:{' '}
 <strong className="text-emerald-600 dark:text-emerald-400">
 {config.enableSimulatedServer ? 'Simulasi Server Pusat E-Gov' : 'REST API Production'}
 </strong>
 </span>
 </div>
 </div>
 </div>

 <div className="flex items-center gap-2 shrink-0">
 <button
 onClick={handleTestConnection}
 disabled={isTestingConn}
 className="px-3.5 py-2 bg-card border border-border hover:bg-muted text-muted-foreground text-foreground rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
 >
 <span className="material-symbols-outlined text-base">
 {isTestingConn ? 'hourglass_top' : 'wifi_tethering'}
 </span>
 <span>{isTestingConn ? 'Menguji...' : 'Uji Koneksi API'}</span>
 </button>

 <button
 onClick={handleSyncAllNow}
 disabled={isSyncingAll}
 className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
 >
 <span className={`material-symbols-outlined text-base ${isSyncingAll ? 'animate-spin' : ''}`}>
 sync
 </span>
 <span>{isSyncingAll ? 'Proses Sync...' : 'Sinkronkan Semua Data'}</span>
 </button>
 </div>
 </div>

 {/* Ping Result Alert */}
 {testConnResult && (
 <div
 className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 animate-fade-in ${
 testConnResult.success
 ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
 : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
 }`}
 >
 <span className="material-symbols-outlined text-lg shrink-0">
 {testConnResult.success ? 'check_circle' : 'error'}
 </span>
 <div>
 <p className="font-bold">{testConnResult.message}</p>
 <p className="text-[11px] opacity-80 font-mono mt-0.5">Latency Ping: {testConnResult.pingMs}ms</p>
 </div>
 </div>
 )}

 {/* Progress Bar when syncing */}
 {isSyncingAll && (
 <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 rounded-2xl space-y-2">
 <div className="flex justify-between text-xs font-bold text-primary">
 <span>Memproses Sinkronisasi Pengguna...</span>
 <span>{syncProgress}%</span>
 </div>
 <div className="w-full h-2.5 bg-blue-100 dark:bg-blue-900 rounded-full overflow-hidden">
 <div
 className="h-full bg-primary text-primary-foreground dark:bg-blue-400 transition-all duration-300 rounded-full"
 style={{ width: `${syncProgress}%` }}
 />
 </div>
 </div>
 )}

 {/* Sync Summary Result */}
 {syncSummary && (
 <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
 <span className="material-symbols-outlined text-xl text-emerald-600 shrink-0">task_alt</span>
 <div>
 <h5 className="font-bold">Laporan Sinkronisasi Sukses</h5>
 <p className="mt-0.5 leading-relaxed">{syncSummary}</p>
 </div>
 </div>
 )}

 {/* Key Features Quick Cards Grid */}
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
 <div className="p-4 bg-card/80 border border-border/80 rounded-2xl space-y-1.5 shadow-2xs">
 <div className="flex items-center gap-2 text-blue-800 font-bold text-xs">
 <span className="material-symbols-outlined text-lg">verified</span>
 <span>Pencocokan Unik (ID &amp; Email)</span>
 </div>
 <p className="text-[11px] text-gray-600 leading-relaxed">
 Menjamin tidak terjadi duplikasi akun dengan membandingkan NIP/NIK, Email, dan User ID unik secara transaksional.
 </p>
 </div>

 <div className="p-4 bg-card/80 border border-border/80 rounded-2xl space-y-1.5 shadow-2xs">
 <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-bold text-xs">
 <span className="material-symbols-outlined text-lg">signal_wifi_off</span>
 <span>Offline Mode Fallback</span>
 </div>
 <p className="text-[11px] text-gray-600 leading-relaxed">
 Jika REST API gagal atau tidak terjangkau, pengguna tetap dapat login menggunakan cache database lokal.
 </p>
 </div>

 <div className="p-4 bg-card/80 border border-border/80 rounded-2xl space-y-1.5 shadow-2xs">
 <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400 font-bold text-xs">
 <span className="material-symbols-outlined text-lg">replay</span>
 <span>Auto Retry &amp; Force Update</span>
 </div>
 <p className="text-[11px] text-gray-600 leading-relaxed">
 Mencoba kembali hingga {config.retryAttempts} kali jika request terputus, serta dukungan flag <code>force_update</code>.
 </p>
 </div>
 </div>

 {/* Recent Activity Log Preview */}
 <div className="space-y-3 pt-2">
 <div className="flex items-center justify-between">
 <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
 Aktivitas Sinkronisasi Terakhir
 </h4>
 <button
 onClick={() => setActiveTab('logs')}
 className="text-xs font-bold text-primary hover:underline"
 >
 Lihat Semua Log &rarr;
 </button>
 </div>

 <div className="bg-muted/50 rounded-2xl border border-border/60 divide-y divide-border/60 overflow-hidden text-xs">
 {logs.slice(0, 4).length === 0 ? (
 <div className="p-4 text-center text-gray-500 italic">Belum ada riwayat sinkronisasi.</div>
 ) : (
 logs.slice(0, 4).map((log) => (
 <div key={log.id} className="p-3.5 flex items-start justify-between gap-3">
 <div className="flex items-start gap-2.5">
 <span
 className={`p-1 rounded-lg text-white text-xs shrink-0 mt-0.5 ${
 log.status === 'SUCCESS'
 ? 'bg-emerald-600'
 : log.status === 'WARNING'
 ? 'bg-amber-500'
 : 'bg-red-600'
 }`}
 >
 <span className="material-symbols-outlined text-sm">
 {log.status === 'SUCCESS' ? 'check' : 'warning'}
 </span>
 </span>
 <div>
 <p className="font-bold text-foreground">{log.message}</p>
 <p className="text-[11px] text-gray-500 mt-0.5">
 User: <span className="font-mono text-blue-700 ">{log.userIdOrEmail}</span> &bull; Aksi:{' '}
 <span className="font-semibold">{log.action}</span>
 </p>
 </div>
 </div>
 <span className="text-[10px] text-gray-400 font-mono shrink-0 whitespace-nowrap">
 {log.timestamp}
 </span>
 </div>
 ))
 )}
 </div>
 </div>
 </div>
 )}

 {/* TAB 2: LOCAL USERS MANAGEMENT */}
 {activeTab === 'users' && (
 <div className="space-y-4 animate-fade-in">
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
 <div className="relative flex-1">
 <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
 search
 </span>
 <input
 type="text"
 placeholder="Cari nama, email, username, atau role..."
 value={userSearchQuery}
 onChange={(e) => setUserSearchQuery(e.target.value)}
 className="w-full pl-9 pr-3 py-2 bg-muted border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>
 <div className="text-xs text-gray-500 text-right">
 Total: <strong>{filteredUsers.length}</strong> pengguna lokal
 </div>
 </div>

 <div className="border border-border rounded-2xl overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full text-left text-xs border-collapse">
 <thead>
 <tr className="bg-muted/80 border-b border-border text-gray-600 font-bold uppercase text-[10px]">
 <th className="p-3">Pengguna</th>
 <th className="p-3">Role &amp; NIP/NIK</th>
 <th className="p-3">Email</th>
 <th className="p-3">Status Sync</th>
 <th className="p-3 text-center">Aksi Sync</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
 {filteredUsers.map((user) => (
 <tr key={user.id} className="hover:bg-muted text-muted-foreground /40">
 <td className="p-3">
 <div className="flex items-center gap-2.5">
 <img
 src={user.avatarUrl}
 alt={user.name}
 className="w-8 h-8 rounded-full object-cover border border-border shrink-0"
 />
 <div>
 <p className="font-bold text-foreground">{user.name}</p>
 <p className="text-[10px] text-gray-500 font-mono">@{user.username}</p>
 </div>
 </div>
 </td>
 <td className="p-3">
 <span className="inline-block px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-800 font-bold text-[10px]">
 {user.role}
 </span>
 <p className="text-[10px] text-gray-500 font-mono mt-0.5">{user.nip || '-'}</p>
 </td>
 <td className="p-3 font-mono text-gray-600 ">{user.email}</td>
 <td className="p-3 text-[11px]">
 <p className="font-semibold text-muted-foreground">
 {user.lastSync || 'Belum Sync'}
 </p>
 <span className="text-[10px] text-gray-400">
 Updated: {user.updatedAt ? new Date(user.updatedAt).toLocaleDateString('id-ID') : 'Baru'}
 </span>
 </td>
 <td className="p-3 text-center">
 <button
 onClick={() => handleSyncSingleUser(user)}
 disabled={singleSyncingId === user.id}
 className="px-2.5 py-1 bg-primary text-primary-foreground hover:bg-primary/90 text-white rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 mx-auto cursor-pointer disabled:opacity-50"
 >
 <span className={`material-symbols-outlined text-sm ${singleSyncingId === user.id ? 'animate-spin' : ''}`}>
 sync
 </span>
 <span>{singleSyncingId === user.id ? 'Sync...' : 'Sync'}</span>
 </button>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 )}

 {/* TAB 3: REST API CONFIGURATION FORM */}
 {activeTab === 'config' && (
 <form onSubmit={handleSaveConfig} className="space-y-5 animate-fade-in">
 {saveSuccessMsg && (
 <div className="p-3 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 text-xs rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
 <span className="material-symbols-outlined text-emerald-600 text-lg">check_circle</span>
 <span className="font-bold">{saveSuccessMsg}</span>
 </div>
 )}

 <div className="p-4 bg-muted/50 rounded-2xl border border-border/60 space-y-4">
 <h4 className="font-bold text-xs uppercase tracking-wider text-primary">
 Parameter Endpoint REST API
 </h4>

 <div>
 <label className="block text-xs font-bold mb-1">
 REST API Endpoint URL <span className="text-red-500">*</span>
 </label>
 <input
 type="url"
 required
 value={config.apiUrl}
 onChange={(e) => setConfig({ ...config, apiUrl: e.target.value })}
 className="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs font-mono"
 placeholder="https://api.pemerintah.go.id/v1/users/sync"
 />
 <p className="text-[11px] text-gray-500 mt-1">
 API ini harus menerima GET/POST request dengan query/payload identifier (User ID / Email / NIK).
 </p>
 </div>

 <div>
 <label className="block text-xs font-bold mb-1">
 Authorization Token (JWT Bearer Token / API Key) <span className="text-red-500">*</span>
 </label>
 <textarea
 rows={2}
 required
 value={config.bearerToken}
 onChange={(e) => setConfig({ ...config, bearerToken: e.target.value })}
 className="w-full px-3 py-2 bg-card border border-border rounded-xl text-xs font-mono"
 placeholder="Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 />
 </div>
 </div>

 {/* Toggles & Behavior */}
 <div className="p-4 bg-muted/50 rounded-2xl border border-border/60 space-y-3">
 <h4 className="font-bold text-xs uppercase tracking-wider text-primary">
 Aturan &amp; Perilaku Sinkronisasi
 </h4>

 <label className="flex items-center gap-3 cursor-pointer text-xs font-medium">
 <input
 type="checkbox"
 checked={config.enableSimulatedServer}
 onChange={(e) => setConfig({ ...config, enableSimulatedServer: e.target.checked })}
 className="w-4 h-4 rounded text-primary"
 />
 <div>
 <span className="font-bold">Gunakan Server Simulasi Master E-Gov (Rekomendasi Demo)</span>
 <p className="text-[11px] text-gray-500">
 Mensimulasikan respons instan server pusat e-government dengan dataset pengguna terverifikasi.
 </p>
 </div>
 </label>

 <label className="flex items-center gap-3 cursor-pointer text-xs font-medium">
 <input
 type="checkbox"
 checked={config.autoSyncOnLogin}
 onChange={(e) => setConfig({ ...config, autoSyncOnLogin: e.target.checked })}
 className="w-4 h-4 rounded text-primary"
 />
 <div>
 <span className="font-bold">Otomatis Sinkronkan Data Saat User Login</span>
 <p className="text-[11px] text-gray-500">
 Memeriksa dan memperbarui field pengguna di database lokal begitu pengguna berhasil masuk.
 </p>
 </div>
 </label>

 <label className="flex items-center gap-3 cursor-pointer text-xs font-medium">
 <input
 type="checkbox"
 checked={config.forceUpdate}
 onChange={(e) => setConfig({ ...config, forceUpdate: e.target.checked })}
 className="w-4 h-4 rounded text-primary"
 />
 <div>
 <span className="font-bold">Paksa Timpa Data Lokal (force_update = true)</span>
 <p className="text-[11px] text-gray-500">
 Akan selalu menimpa perubahan data lokal dengan versi server utama sekalipun data lokal lebih baru.
 </p>
 </div>
 </label>

 <div className="pt-2 border-t border-border flex items-center gap-4">
 <label className="text-xs font-bold shrink-0">Jumlah Percobaan Ulang (Retry Attempts):</label>
 <select
 value={config.retryAttempts}
 onChange={(e) => setConfig({ ...config, retryAttempts: Number(e.target.value) })}
 className="px-3 py-1.5 bg-card border border-border rounded-xl text-xs font-bold"
 >
 <option value={1}>1 Kali</option>
 <option value={2}>2 Kali</option>
 <option value={3}>3 Kali (Standard)</option>
 <option value={5}>5 Kali</option>
 </select>
 </div>
 </div>

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 type="submit"
 className="px-5 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2"
 >
 <span className="material-symbols-outlined text-base">save</span>
 <span>Simpan Konfigurasi REST API</span>
 </button>
 </div>
 </form>
 )}

 {/* TAB 4: AUDIT LOGS */}
 {activeTab === 'logs' && (
 <div className="space-y-4 animate-fade-in">
 <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
 <div className="flex items-center gap-2 flex-1">
 <div className="relative flex-1">
 <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
 search
 </span>
 <input
 type="text"
 placeholder="Cari log email, pesan, atau detail..."
 value={logSearchQuery}
 onChange={(e) => setLogSearchQuery(e.target.value)}
 className="w-full pl-9 pr-3 py-2 bg-muted border border-border rounded-xl text-xs"
 />
 </div>

 <select
 value={logFilterAction}
 onChange={(e) => setLogFilterAction(e.target.value)}
 className="px-3 py-2 bg-muted border border-border rounded-xl text-xs font-semibold"
 >
 <option value="Semua">Semua Aksi</option>
 <option value="SYNCED">SYNCED</option>
 <option value="UPDATED_LOCAL">UPDATED_LOCAL</option>
 <option value="CREATED_LOCAL">CREATED_LOCAL</option>
 <option value="OFFLINE_LOGIN">OFFLINE_LOGIN</option>
 <option value="FAILED">FAILED</option>
 </select>
 </div>

 <div className="flex items-center gap-2">
 <button
 onClick={handleExportLogsCsv}
 className="px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
 >
 <span className="material-symbols-outlined text-base">download</span>
 <span>Ekspor CSV</span>
 </button>

 <button
 onClick={handleClearLogs}
 className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
 >
 <span className="material-symbols-outlined text-base">delete</span>
 <span>Hapus Log</span>
 </button>
 </div>
 </div>

 {/* Logs Table */}
 <div className="border border-border rounded-2xl overflow-hidden">
 <div className="overflow-x-auto max-h-[400px]">
 <table className="w-full text-left text-xs border-collapse">
 <thead className="sticky top-0 bg-muted border-b border-border text-gray-600 font-bold uppercase text-[10px] z-10">
 <tr>
 <th className="p-3">Waktu</th>
 <th className="p-3">User / Identifier</th>
 <th className="p-3">Aksi</th>
 <th className="p-3">Status</th>
 <th className="p-3">Pesan &amp; Detail Field</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
 {filteredLogs.length === 0 ? (
 <tr>
 <td colSpan={5} className="p-8 text-center text-gray-500 italic">
 Tidak ada riwayat log sinkronisasi yang sesuai.
 </td>
 </tr>
 ) : (
 filteredLogs.map((log) => (
 <tr key={log.id} className="hover:bg-muted text-muted-foreground /40">
 <td className="p-3 font-mono text-[10px] text-gray-500 whitespace-nowrap">
 {log.timestamp}
 </td>
 <td className="p-3 font-mono font-bold text-primary">
 {log.userIdOrEmail}
 </td>
 <td className="p-3">
 <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-gray-200 text-foreground">
 {log.action}
 </span>
 </td>
 <td className="p-3">
 <span
 className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
 log.status === 'SUCCESS'
 ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
 : log.status === 'WARNING'
 ? 'bg-amber-100 text-amber-800 border-amber-300'
 : 'bg-red-100 text-red-800 border-red-300'
 }`}
 >
 {log.status}
 </span>
 </td>
 <td className="p-3 space-y-0.5">
 <p className="font-semibold text-foreground">{log.message}</p>
 {log.changedFields && log.changedFields.length > 0 && (
 <p className="text-[10px] text-blue-600 font-mono">
 Field: {log.changedFields.join(', ')}
 </p>
 )}
 {log.details && (
 <p className="text-[10px] text-gray-500 italic">{log.details}</p>
 )}
 </td>
 </tr>
 ))
 )}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 )}

 </div>

 {/* Modal Footer */}
 <div className="p-4 bg-muted/80 border-t border-border/60 flex items-center justify-between text-xs text-gray-500 shrink-0">
 <div className="flex items-center gap-2">
 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
 <span>SIKADOMAS User Sync Gateway Engine v3.0</span>
 </div>
 <button
 onClick={onClose}
 className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 font-bold text-foreground rounded-xl transition-all cursor-pointer"
 >
 Tutup
 </button>
 </div>

 </div>
 </div>
 );
};
