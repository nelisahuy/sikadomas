import { UserSession, UserSyncConfig, SyncLogItem, SyncResponse } from '../types';
import { DEMO_USERS } from '../components/views/LoginView';

const STORAGE_USERS_KEY = 'sikadomas_all_users';
const STORAGE_SYNC_CONFIG_KEY = 'sikadomas_sync_config';
const STORAGE_SYNC_LOGS_KEY = 'sikadomas_sync_logs';

const getEnvApiUrl = (): string => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) {
    const envUrl = import.meta.env.VITE_API_URL;
    if (envUrl && !envUrl.includes('supabase.co')) {
      return envUrl;
    }
  }
  return 'https://api.pemerintah.go.id/v3/users/sync';
};

export const DEFAULT_SYNC_CONFIG: UserSyncConfig = {
 apiUrl: getEnvApiUrl(),
 bearerToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoic2lrYWRvbWFzLWdydyIsImlhdCI6MTc2NzIwMDAwMH0.signature',
 autoSyncOnLogin: true,
 autoSyncOnRegister: true,
 forceUpdate: false,
 retryAttempts: 3,
 syncIntervalMinutes: 30,
 lastGlobalSync: new Date().toISOString(),
 enableSimulatedServer: true,
};

// Simulated Remote Central E-Gov Master User Directory database
const SIMULATED_EXTERNAL_DATABASE: UserSession[] = [
 {
 id: 'ext-user-admin',
 externalUserId: 'GOV-ADM-2026-88',
 username: 'admin',
 name: 'Nelis Ahuy, S.STP, M.Si', // Remote updated title
 role: 'Administrator',
 nip: '19850412 201001 1 002',
 email: 'nelisahuy@gmail.com',
 avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
 phone: '0812-9876-5432',
 address: 'Jl. Salmin No. 12, Kel. Kadomas, Pandeglang',
 status: 'Aktif',
 updatedAt: new Date().toISOString(),
 },
 {
 id: 'ext-user-lurah',
 externalUserId: 'GOV-LUR-2026-11',
 username: 'lurah',
 name: 'TIEN KARTINI, S.IP',
 role: 'Lurah',
 nip: '19841116 201001 2 013',
 email: 'lurah@kadomas.pandeglangkab.go.id',
 avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
 phone: '0813-1122-3344',
 address: 'Kompleks Pemda Pandeglang Block B',
 status: 'Aktif',
 updatedAt: new Date().toISOString(),
 },
 {
 id: 'ext-user-warga',
 externalUserId: 'GOV-WRG-3601-900',
 username: 'warga',
 name: 'Ahmad Warga Supriadi',
 role: 'Masyarakat',
 nip: '3601011204900001',
 email: 'ahmad.warga@email.com',
 avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
 phone: '0857-1234-5678',
 address: 'Kampung Kadomas RT 02/RW 03',
 status: 'Aktif',
 updatedAt: new Date().toISOString(),
 },
 {
 id: 'ext-user-kasi-pem',
 externalUserId: 'GOV-KAS-2026-42',
 username: 'kasi.pem',
 name: 'Dedi Kusnadi, S.Sos',
 role: 'Admin Kelurahan',
 nip: '19820510 200801 1 015',
 email: 'kasi.pem@kadomas.pandeglangkab.go.id',
 avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
 phone: '0812-3344-5566',
 address: 'Jl. Raya Labuan KM 3 Kadomas',
 status: 'Aktif',
 updatedAt: new Date().toISOString(),
 },
];

export class UserSyncService {
 // Config Management
 static getSyncConfig(): UserSyncConfig {
 const envUrl = getEnvApiUrl();
 if (typeof window === 'undefined') return { ...DEFAULT_SYNC_CONFIG, apiUrl: envUrl };
 const saved = localStorage.getItem(STORAGE_SYNC_CONFIG_KEY);
 if (!saved) return { ...DEFAULT_SYNC_CONFIG, apiUrl: envUrl };
 try {
 const parsed = JSON.parse(saved);
 const apiUrl = parsed.apiUrl || envUrl;
 return { ...DEFAULT_SYNC_CONFIG, ...parsed, apiUrl };
 } catch {
 return { ...DEFAULT_SYNC_CONFIG, apiUrl: envUrl };
 }
 }

 static saveSyncConfig(config: UserSyncConfig): void {
 if (typeof window === 'undefined') return;
 localStorage.setItem(STORAGE_SYNC_CONFIG_KEY, JSON.stringify(config));
 }

 // Sync Logs Management
 static getSyncLogs(): SyncLogItem[] {
 if (typeof window === 'undefined') return [];
 const saved = localStorage.getItem(STORAGE_SYNC_LOGS_KEY);
 if (!saved) return [];
 try {
 return JSON.parse(saved);
 } catch {
 return [];
 }
 }

 static addSyncLog(log: Omit<SyncLogItem, 'id' | 'timestamp'>): SyncLogItem {
 const logs = this.getSyncLogs();
 const newLog: SyncLogItem = {
 ...log,
 id: `log-sync-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
 timestamp: new Date().toLocaleString('id-ID', {
 dateStyle: 'medium',
 timeStyle: 'medium',
 }),
 };
 const updated = [newLog, ...logs].slice(0, 100); // keep last 100
 if (typeof window !== 'undefined') {
 localStorage.setItem(STORAGE_SYNC_LOGS_KEY, JSON.stringify(updated));
 }
 return newLog;
 }

 static clearSyncLogs(): void {
 if (typeof window !== 'undefined') {
 localStorage.removeItem(STORAGE_SYNC_LOGS_KEY);
 }
 }

 // Local Users Storage
 static getAllLocalUsers(): UserSession[] {
 if (typeof window === 'undefined') return DEMO_USERS;
 const saved = localStorage.getItem(STORAGE_USERS_KEY);
 if (!saved) {
 this.saveLocalUsers(DEMO_USERS);
 return DEMO_USERS;
 }
 try {
 const parsed = JSON.parse(saved);
 if (Array.isArray(parsed) && parsed.length > 0) {
 // Non-destructive merge: Ensure DEMO_USERS and registered users are safely combined
 const userMap = new Map<string, UserSession>();
 
 // Load default demo accounts
 DEMO_USERS.forEach((u) => {
 userMap.set(u.username.toLowerCase(), u);
 });

 // Overlay & add saved local users without dropping existing accounts
 parsed.forEach((u: UserSession) => {
 if (u && (u.username || u.email || u.id)) {
 const key = (u.username || u.email || u.id).toLowerCase();
 const existing = userMap.get(key);
 userMap.set(key, existing ? { ...existing, ...u } : u);
 }
 });

 const mergedList = Array.from(userMap.values());
 return mergedList;
 }
 return DEMO_USERS;
 } catch {
 return DEMO_USERS;
 }
 }

 static saveLocalUsers(users: UserSession[]): void {
 if (typeof window === 'undefined') return;
 localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
 }

 static saveLocalUser(user: UserSession): void {
 const allUsers = this.getAllLocalUsers();
 const index = allUsers.findIndex((u) => u.id === user.id || u.username.toLowerCase() === user.username.toLowerCase());
 
 if (index >= 0) {
 allUsers[index] = { ...allUsers[index], ...user, updatedAt: new Date().toISOString() };
 } else {
 allUsers.push({ ...user, createdAt: user.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() });
 }

 this.saveLocalUsers(allUsers);
 }

 static resetAdminAccount(): UserSession {
 const adminDefaults: UserSession = {
 id: 'user-admin',
 username: 'admin',
 name: 'Nelis Ahuy, S.STP',
 role: 'Administrator',
 nip: '19850412 201001 1 002',
 email: 'nelisahuy@gmail.com',
 avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
 password: 'admin123',
 phone: '0812-9876-5432',
 address: 'Jl. Salmin No. 12, Kel. Kadomas, Pandeglang',
 jabatan: 'Kepala Bagian IT & Administrasi',
 unitKerja: 'Kantor Kelurahan Kadomas',
 createdAt: '2026-01-01T08:00:00.000Z',
 updatedAt: new Date().toISOString(),
 status: 'Aktif',
 loginAttempts: 0,
 lockUntil: undefined,
 };

 this.saveLocalUser(adminDefaults);

 return adminDefaults;
 }

 static createUserWithValidation(userData: Partial<UserSession>): { success: boolean; message: string; user?: UserSession } {
 const allUsers = this.getAllLocalUsers();

 const usernameClean = (userData.username || '').trim();
 const emailClean = (userData.email || '').trim().toLowerCase();
 const nipClean = (userData.nip || '').trim().replace(/\s+/g, '');

 if (!usernameClean) {
 return { success: false, message: 'Username wajib diisi.' };
 }
 if (!emailClean) {
 return { success: false, message: 'Email wajib diisi.' };
 }

 // Unique username validation
 const usernameExists = allUsers.some((u) => u.username.toLowerCase() === usernameClean.toLowerCase());
 if (usernameExists) {
 return { success: false, message: `Username '${usernameClean}' sudah digunakan. Silakan pilih username lain.` };
 }

 // Unique email validation
 const emailExists = allUsers.some((u) => (u.email || '').toLowerCase() === emailClean);
 if (emailExists) {
 return { success: false, message: `Email '${emailClean}' sudah terdaftar pada pengguna lain.` };
 }

 // Unique NIP/NIK validation
 if (nipClean) {
 const nipExists = allUsers.some((u) => (u.nip || '').replace(/\s+/g, '') === nipClean);
 if (nipExists) {
 return { success: false, message: `NIP / NIK '${nipClean}' sudah terdaftar pada akun lain.` };
 }
 }

 const nowIso = new Date().toISOString();
 const newUser: UserSession = {
 id: userData.id || `user-${Date.now()}`,
 username: usernameClean,
 name: (userData.name || usernameClean).trim(),
 role: userData.role || 'Masyarakat',
 nip: userData.nip || '',
 email: emailClean,
 avatarUrl: userData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
 phone: userData.phone || '',
 address: userData.address || '',
 jabatan: userData.jabatan || 'Staf Kelurahan',
 unitKerja: userData.unitKerja || 'Kelurahan Kadomas',
 status: userData.status || 'Aktif',
 password: userData.password || '$sha256$default123',
 createdAt: nowIso,
 updatedAt: nowIso,
 token: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.user.${Date.now()}`,
 };

 allUsers.push(newUser);
 this.saveLocalUsers(allUsers);

 return {
 success: true,
 message: `Pengguna '${newUser.name}' berhasil ditambahkan dengan status '${newUser.status}'!`,
 user: newUser,
 };
 }

 static updateUserWithValidation(userId: string, updates: Partial<UserSession>): { success: boolean; message: string; user?: UserSession } {
 const allUsers = this.getAllLocalUsers();
 const existingIndex = allUsers.findIndex((u) => u.id === userId);

 if (existingIndex < 0) {
 return { success: false, message: 'Pengguna tidak ditemukan.' };
 }

 const currentUser = allUsers[existingIndex];

 // Check unique username
 if (updates.username && updates.username.toLowerCase() !== currentUser.username.toLowerCase()) {
 const usernameExists = allUsers.some(
 (u) => u.id !== userId && u.username.toLowerCase() === updates.username!.toLowerCase()
 );
 if (usernameExists) {
 return { success: false, message: `Username '${updates.username}' sudah digunakan oleh akun lain.` };
 }
 }

 // Check unique email
 if (updates.email && updates.email.toLowerCase() !== currentUser.email.toLowerCase()) {
 const emailExists = allUsers.some(
 (u) => u.id !== userId && (u.email || '').toLowerCase() === updates.email!.toLowerCase()
 );
 if (emailExists) {
 return { success: false, message: `Email '${updates.email}' sudah terdaftar pada pengguna lain.` };
 }
 }

 // Check unique NIP/NIK
 if (updates.nip) {
 const nipClean = updates.nip.replace(/\s+/g, '');
 const nipExists = allUsers.some(
 (u) => u.id !== userId && (u.nip || '').replace(/\s+/g, '') === nipClean
 );
 if (nipExists) {
 return { success: false, message: `NIP / NIK '${updates.nip}' sudah digunakan oleh pengguna lain.` };
 }
 }

 const updatedUser: UserSession = {
 ...currentUser,
 ...updates,
 updatedAt: new Date().toISOString(),
 };

 allUsers[existingIndex] = updatedUser;
 this.saveLocalUsers(allUsers);

 return {
 success: true,
 message: `Data pengguna '${updatedUser.name}' berhasil diperbarui.`,
 user: updatedUser,
 };
 }

 static deleteLocalUser(userId: string): { success: boolean; message: string } {
 const allUsers = this.getAllLocalUsers();
 const user = allUsers.find((u) => u.id === userId);

 if (!user) {
 return { success: false, message: 'Pengguna tidak ditemukan.' };
 }

 const filtered = allUsers.filter((u) => u.id !== userId);
 this.saveLocalUsers(filtered);

 return {
 success: true,
 message: `Pengguna '${user.name}' (${user.username}) telah berhasil dihapus dari sistem.`,
 };
 }

 static getUserStats() {
 const allUsers = this.getAllLocalUsers();
 const totalUsers = allUsers.length;
 const activeUsers = allUsers.filter((u) => !u.status || u.status === 'Aktif').length;
 const inactiveUsers = allUsers.filter((u) => u.status === 'Non-Aktif' || u.status === 'Ditangguhkan').length;
 const onlineUsers = Math.max(1, Math.ceil(activeUsers * 0.6)); // Simulated active online sessions

 // Stats for logins today
 const todayStr = new Date().toISOString().split('T')[0];
 const loginsToday = allUsers.filter((u) => u.lastLogin && u.lastLogin.startsWith(todayStr)).length || activeUsers;

 // Find most recent login
 const sortedLogins = [...allUsers]
 .filter((u) => u.lastLogin)
 .sort((a, b) => new Date(b.lastLogin!).getTime() - new Date(a.lastLogin!).getTime());
 
 const lastLogin = sortedLogins.length > 0 ? sortedLogins[0].lastLogin : new Date().toISOString();

 return {
 totalUsers,
 activeUsers,
 inactiveUsers,
 onlineUsers,
 loginsToday,
 lastLogin,
 };
 }

 // Test REST API Connection
 static async testApiConnection(): Promise<{ success: boolean; message: string; pingMs: number }> {
 const config = this.getSyncConfig();
 const start = Date.now();

 // If using custom external URL
 if (config.apiUrl && !config.enableSimulatedServer) {
 let attempts = 0;
 while (attempts < config.retryAttempts) {
 attempts++;
 try {
 const res = await fetch(config.apiUrl, {
 method: 'GET',
 headers: {
 'Authorization': `Bearer ${config.bearerToken}`,
 'Content-Type': 'application/json',
 },
 });
 const pingMs = Date.now() - start;
 if (res.ok) {
 return {
 success: true,
 message: `Koneksi REST API Server Utama Berhasil (200 OK, Attempt ${attempts}/${config.retryAttempts})`,
 pingMs,
 };
 }
 } catch (err: any) {
 if (attempts >= config.retryAttempts) {
 return {
 success: false,
 message: `Gagal terhubung ke REST API setelah ${attempts} kali percobaan: ${err.message || 'Network error'}`,
 pingMs: Date.now() - start,
 };
 }
 await new Promise((r) => setTimeout(r, 500 * attempts));
 }
 }
 }

 // Default / Simulated Mode
 await new Promise((r) => setTimeout(r, 400));
 return {
 success: true,
 message: 'Koneksi API Simulasi Server Pusat E-Gov (Pemerintah) Aktif & Valid',
 pingMs: Date.now() - start,
 };
 }

 /**
 * Main User Sync Logic:
 * Called during Login, Registration, or Manual Sync
 */
 static async syncUserData(
 inputUser: Partial<UserSession>,
 options?: { forceUpdate?: boolean; isRegistration?: boolean }
 ): Promise<SyncResponse> {
 const config = this.getSyncConfig();
 const forceUpdate = options?.forceUpdate ?? config.forceUpdate;
 const nowIso = new Date().toISOString();
 const localUsers = this.getAllLocalUsers();

 // Key lookup identifiers
 const searchEmail = (inputUser.email || '').trim().toLowerCase();
 const searchUsername = (inputUser.username || '').trim().toLowerCase();
 const searchNip = (inputUser.nip || '').trim().replace(/\s+/g, '').toLowerCase();

 let remoteMatch: UserSession | null = null;
 let fetchError: string | null = null;

 // 1. Fetch from Real REST API if not simulated
 if (config.apiUrl && !config.enableSimulatedServer) {
 let attempts = 0;
 let success = false;

 while (attempts < config.retryAttempts && !success) {
 attempts++;
 try {
 const response = await fetch(`${config.apiUrl}?email=${encodeURIComponent(searchEmail)}&username=${encodeURIComponent(searchUsername)}`, {
 method: 'GET',
 headers: {
 'Authorization': `Bearer ${config.bearerToken}`,
 'Content-Type': 'application/json',
 },
 });

 if (response.ok) {
 const data = await response.json();
 if (data && (data.user || data.email)) {
 remoteMatch = data.user || data;
 success = true;
 }
 }
 } catch (err: any) {
 fetchError = err.message || 'Gagal terhubung ke REST API server utama';
 if (attempts < config.retryAttempts) {
 await new Promise((r) => setTimeout(r, 300 * attempts));
 }
 }
 }
 } else {
 // 2. Simulated REST API lookup
 await new Promise((r) => setTimeout(r, 600)); // Simulating network latency
 remoteMatch = SIMULATED_EXTERNAL_DATABASE.find((u) => {
 if (searchEmail && u.email.toLowerCase() === searchEmail) return true;
 if (searchUsername && u.username.toLowerCase() === searchUsername) return true;
 if (searchNip && u.nip.replace(/\s+/g, '').toLowerCase() === searchNip) return true;
 return false;
 }) || null;
 }

 // 3. Find matching local user record
 const localIndex = localUsers.findIndex((u) => {
 if (inputUser.id && u.id === inputUser.id) return true;
 if (searchEmail && u.email.toLowerCase() === searchEmail) return true;
 if (searchUsername && u.username.toLowerCase() === searchUsername) return true;
 if (searchNip && u.nip.replace(/\s+/g, '').toLowerCase() === searchNip) return true;
 return false;
 });

 const localMatch = localIndex !== -1 ? localUsers[localIndex] : null;

 // SCENARIO A: Fetch failed / Offline mode fallback
 if (fetchError && !remoteMatch) {
 const fallbackUser = localMatch || {
 id: inputUser.id || `user-local-${Date.now()}`,
 username: inputUser.username || searchUsername || 'user',
 name: inputUser.name || 'Pengguna Lokal',
 role: inputUser.role || 'Masyarakat',
 nip: inputUser.nip || '',
 email: inputUser.email || `${searchUsername}@kadomas.go.id`,
 avatarUrl: inputUser.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
 lastSync: 'Gagal (Offline)',
 };

 const log = this.addSyncLog({
 userIdOrEmail: searchEmail || searchUsername || 'unknown',
 action: 'OFFLINE_LOGIN',
 status: 'WARNING',
 message: 'Gagal terhubung ke server utama. Menggunakan data lokal (Offline Mode).',
 details: `Error: ${fetchError}. Retried ${config.retryAttempts} times.`,
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'OFFLINE_FALLBACK',
 message: 'Mode Offline: Server utama tidak terjangkau. Berhasil masuk dengan data lokal.',
 timestamp: nowIso,
 user: fallbackUser,
 syncLogItem: log,
 };
 }

 // SCENARIO B: Data found in Remote Server API
 if (remoteMatch) {
 if (localMatch) {
 // Compare changed fields
 const changedFields: string[] = [];
 if (remoteMatch.name && remoteMatch.name !== localMatch.name) changedFields.push('Nama');
 if (remoteMatch.email && remoteMatch.email !== localMatch.email) changedFields.push('Email');
 if (remoteMatch.role && remoteMatch.role !== localMatch.role) changedFields.push('Hak Akses / Role');
 if (remoteMatch.phone && remoteMatch.phone !== localMatch.phone) changedFields.push('No HP');
 if (remoteMatch.address && remoteMatch.address !== localMatch.address) changedFields.push('Alamat');
 if (remoteMatch.status && remoteMatch.status !== localMatch.status) changedFields.push('Status');
 if (remoteMatch.nip && remoteMatch.nip !== localMatch.nip) changedFields.push('NIP / NIK');

 const localIsNewer = localMatch.updatedAt && remoteMatch.updatedAt && new Date(localMatch.updatedAt) > new Date(remoteMatch.updatedAt);

 if (changedFields.length > 0) {
 if (localIsNewer && !forceUpdate) {
 // Preserve local
 const log = this.addSyncLog({
 userIdOrEmail: localMatch.email || localMatch.username,
 action: 'SYNCED',
 status: 'SUCCESS',
 message: 'Data lokal lebih baru daripada server utama. Data lokal dipertahankan.',
 details: `Perubahan terdeteksi: ${changedFields.join(', ')}. Digunakan local copy.`,
 changedFields,
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'LOCAL_NEWER',
 message: 'Data lokal sudah yang paling mutakhir.',
 timestamp: nowIso,
 user: localMatch,
 changedFields,
 syncLogItem: log,
 };
 }

 // Update Local Record with Remote Data
 const updatedUser: UserSession = {
 ...localMatch,
 ...remoteMatch,
 id: localMatch.id, // preserve local ID
 lastSync: nowIso,
 updatedAt: nowIso,
 };

 localUsers[localIndex] = updatedUser;
 this.saveLocalUsers(localUsers);

 const log = this.addSyncLog({
 userIdOrEmail: updatedUser.email || updatedUser.username,
 action: forceUpdate ? 'FORCE_UPDATE' : 'UPDATED_LOCAL',
 status: 'SUCCESS',
 message: `Otomatis memperbarui data lokal dari server utama API (${changedFields.join(', ')}).`,
 details: `Field diperbarui: ${changedFields.join(', ')}.`,
 changedFields,
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'UPDATED_LOCAL',
 message: `Data pengguna berhasil disinkronkan & diperbarui dari API server utama (${changedFields.join(', ')}).`,
 timestamp: nowIso,
 user: updatedUser,
 changedFields,
 syncLogItem: log,
 };
 } else {
 // No changes needed
 const updatedUser: UserSession = {
 ...localMatch,
 lastSync: nowIso,
 };
 localUsers[localIndex] = updatedUser;
 this.saveLocalUsers(localUsers);

 const log = this.addSyncLog({
 userIdOrEmail: updatedUser.email || updatedUser.username,
 action: 'SYNCED',
 status: 'SUCCESS',
 message: 'Data pengguna sudah identik dengan server utama.',
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'SYNCED',
 message: 'Data pengguna sudah sinkron dengan server utama.',
 timestamp: nowIso,
 user: updatedUser,
 syncLogItem: log,
 };
 }
 } else {
 // Not in local DB -> Create new local user from remote match
 const newUser: UserSession = {
 ...remoteMatch,
 id: `user-synced-${Date.now()}`,
 lastSync: nowIso,
 updatedAt: nowIso,
 };

 localUsers.push(newUser);
 this.saveLocalUsers(localUsers);

 const log = this.addSyncLog({
 userIdOrEmail: newUser.email || newUser.username,
 action: 'CREATED_LOCAL',
 status: 'SUCCESS',
 message: 'Data pengguna baru ditemukan di server utama dan berhasil disimpan ke database lokal.',
 details: `Dibuat akun lokal untuk ${newUser.name} (${newUser.role})`,
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'CREATED_LOCAL',
 message: 'Data pengguna baru berhasil disinkronkan dari server utama.',
 timestamp: nowIso,
 user: newUser,
 syncLogItem: log,
 };
 }
 }

 // SCENARIO C: Data not found in remote match
 // If it's a registration or local user logging in
 if (localMatch) {
 const log = this.addSyncLog({
 userIdOrEmail: localMatch.email || localMatch.username,
 action: 'SYNCED',
 status: 'SUCCESS',
 message: 'Pengguna terverifikasi pada database lokal.',
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'SYNCED',
 message: 'Pengguna berhasil masuk dengan akun terdaftar.',
 timestamp: nowIso,
 user: localMatch,
 syncLogItem: log,
 };
 } else {
 // Create new local registration user
 const newRegUser: UserSession = {
 id: inputUser.id || `user-new-${Date.now()}`,
 username: inputUser.username || searchUsername || searchEmail,
 name: inputUser.name || 'Pengguna Baru',
 role: inputUser.role || 'Masyarakat',
 nip: inputUser.nip || '',
 email: inputUser.email || `${searchUsername}@warga.kadomas.go.id`,
 avatarUrl: inputUser.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
 phone: inputUser.phone || '',
 address: inputUser.address || '',
 status: 'Aktif',
 lastSync: nowIso,
 updatedAt: nowIso,
 };

 // Transactional push to prevent duplicates
 const exists = localUsers.some((u) => u.email === newRegUser.email || u.username === newRegUser.username);
 if (!exists) {
 localUsers.push(newRegUser);
 this.saveLocalUsers(localUsers);
 }

 const log = this.addSyncLog({
 userIdOrEmail: newRegUser.email || newRegUser.username,
 action: 'CREATED_LOCAL',
 status: 'SUCCESS',
 message: 'Registrasi akun pengguna baru berhasil disimpan ke database lokal & disiapkan untuk sinkronisasi server.',
 sourceApi: config.apiUrl,
 });

 return {
 success: true,
 status: 'CREATED_LOCAL',
 message: 'Registrasi pengguna baru berhasil disinkronkan.',
 timestamp: nowIso,
 user: newRegUser,
 syncLogItem: log,
 };
 }
 }

 // Bulk Sync All Local Users with Remote Master Server
 static async syncAllUsers(): Promise<{ totalSynced: number; updatedCount: number; createdCount: number; failedCount: number; logs: SyncLogItem[] }> {
 const localUsers = this.getAllLocalUsers();
 let updatedCount = 0;
 let createdCount = 0;
 let failedCount = 0;
 const logs: SyncLogItem[] = [];

 // Also bring in remote users that don't exist locally
 for (const extUser of SIMULATED_EXTERNAL_DATABASE) {
 const res = await this.syncUserData(extUser, { forceUpdate: true });
 if (res.status === 'CREATED_LOCAL') createdCount++;
 if (res.status === 'UPDATED_LOCAL') updatedCount++;
 if (res.status === 'FAILED') failedCount++;
 if (res.syncLogItem) logs.push(res.syncLogItem);
 }

 // Sync remaining local users
 for (const localUser of localUsers) {
 const res = await this.syncUserData(localUser);
 if (res.status === 'UPDATED_LOCAL') updatedCount++;
 if (res.status === 'FAILED') failedCount++;
 if (res.syncLogItem) logs.push(res.syncLogItem);
 }

 // Update global sync time
 const config = this.getSyncConfig();
 config.lastGlobalSync = new Date().toISOString();
 this.saveSyncConfig(config);

 return {
 totalSynced: localUsers.length,
 updatedCount,
 createdCount,
 failedCount,
 logs,
 };
 }
}
