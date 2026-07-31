import { UserSession, AuditLogItem, AuditActionType } from '../types';
import { UserSyncService } from './userSyncService';
import {
 evaluatePasswordStrength,
 hashPasswordSync,
 verifyPasswordSync,
 sanitizeInput,
 getBrowserInfo,
 getClientIp,
} from '../utils/securityUtils';

const STORAGE_AUDIT_LOGS_KEY = 'sikadomas_audit_logs';
const STORAGE_RESET_TOKENS_KEY = 'sikadomas_reset_tokens';

export interface ResetTokenItem {
 token: string;
 userId: string;
 username: string;
 email: string;
 expiresAt: string; // ISO String
 isUsed: boolean;
}

export interface AuthResult {
 success: boolean;
 message: string;
 user?: UserSession;
 token?: string;
 isLocked?: boolean;
 remainingMinutes?: number;
}

export class AuthService {
 // ============================================================================
 // AUDIT LOGGING SYSTEM
 // ============================================================================
 static getAuditLogs(): AuditLogItem[] {
 if (typeof window === 'undefined') return [];
 const saved = localStorage.getItem(STORAGE_AUDIT_LOGS_KEY);
 if (!saved) return this.getInitialSeedAuditLogs();
 try {
 return JSON.parse(saved);
 } catch {
 return this.getInitialSeedAuditLogs();
 }
 }

 static addAuditLog(params: {
 userName: string;
 userEmail?: string;
 role?: string;
 action: AuditActionType;
 activity: string;
 status: 'SUCCESS' | 'FAILED' | 'WARNING';
 details?: string;
 }): AuditLogItem {
 const logs = this.getAuditLogs();
 const newLog: AuditLogItem = {
 id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
 userName: sanitizeInput(params.userName),
 userEmail: params.userEmail ? sanitizeInput(params.userEmail) : undefined,
 role: params.role || 'Sistem',
 timestamp: new Date().toISOString(),
 ipAddress: getClientIp(),
 browser: getBrowserInfo(),
 action: params.action,
 activity: sanitizeInput(params.activity),
 status: params.status,
 details: params.details ? sanitizeInput(params.details) : undefined,
 };

 const updated = [newLog, ...logs].slice(0, 300); // Keep last 300 logs
 if (typeof window !== 'undefined') {
 localStorage.setItem(STORAGE_AUDIT_LOGS_KEY, JSON.stringify(updated));
 }
 return newLog;
 }

 static clearAuditLogs(): void {
 if (typeof window !== 'undefined') {
 localStorage.removeItem(STORAGE_AUDIT_LOGS_KEY);
 }
 }

 private static getInitialSeedAuditLogs(): AuditLogItem[] {
 const now = new Date();
 return [
 {
 id: 'audit-seed-1',
 userName: 'Nelis Ahuy, S.STP',
 userEmail: 'nelisahuy@gmail.com',
 role: 'Administrator',
 timestamp: new Date(now.getTime() - 1000 * 60 * 15).toISOString(),
 ipAddress: '182.253.110.42',
 browser: 'Google Chrome',
 action: 'LOGIN',
 activity: 'Login sukses ke SIKADOMAS',
 status: 'SUCCESS',
 details: 'Autentikasi 2FA & verifikasi sesi berhasil',
 },
 {
 id: 'audit-seed-2',
 userName: 'System Administrator',
 userEmail: 'admin@kadomas.go.id',
 role: 'Administrator',
 timestamp: new Date(now.getTime() - 1000 * 60 * 120).toISOString(),
 ipAddress: '182.253.110.42',
 browser: 'Google Chrome',
 action: 'EDIT_USER',
 activity: 'Pembaruan data profil & hak akses pengguna',
 status: 'SUCCESS',
 details: 'Memperbarui role dan unit kerja staf pelayanan',
 },
 ];
 }

 // ============================================================================
 // SECURE AUTHENTICATION & LOGIN (With Max 5 Attempts & 15-min Lockout)
 // ============================================================================
 static async login(usernameOrEmailInput: string, passwordInput: string): Promise<AuthResult> {
 const cleanInput = sanitizeInput(usernameOrEmailInput.trim());
 const lowerInput = cleanInput.toLowerCase();

 if (!cleanInput || !passwordInput) {
 return {
 success: false,
 message: 'Username/Email dan kata sandi wajib diisi.',
 };
 }

 const allUsers = UserSyncService.getAllLocalUsers();

 // Match by username or email or NIP/NIK
 const user = allUsers.find(
 (u) =>
 u.username.toLowerCase() === lowerInput ||
 (u.email || '').toLowerCase() === lowerInput ||
 (u.nip || '').replace(/\s+/g, '') === lowerInput
 );

 if (!user) {
 // Ambiguous error message to prevent account enumeration
 this.addAuditLog({
 userName: cleanInput,
 action: 'FAILED_LOGIN',
 activity: 'Gagal login: Username/Email tidak ditemukan',
 status: 'FAILED',
 details: `Percobaan masuk dengan identitas '${cleanInput}'`,
 });

 return {
 success: false,
 message: 'Username/Email atau kata sandi tidak valid.',
 };
 }

 // Check Lockout Status
 if (user.lockUntil) {
 const lockTime = new Date(user.lockUntil).getTime();
 const nowTime = Date.now();
 if (nowTime < lockTime) {
 const remainingMs = lockTime - nowTime;
 const remainingMins = Math.ceil(remainingMs / (1000 * 60));

 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'FAILED_LOGIN',
 activity: 'Gagal login: Akun sedang dikunci sementara',
 status: 'WARNING',
 details: `Akun masih dalam masa penangguhan (tersisa ${remainingMins} menit)`,
 });

 return {
 success: false,
 message: `Akun Anda dikunci sementara karena 5 kali kesalahan login. Silakan coba lagi dalam ${remainingMins} menit.`,
 isLocked: true,
 remainingMinutes: remainingMins,
 };
 }
 }

 // Check Account Status (Aktif / Non-Aktif / Ditangguhkan)
 if (user.status === 'Non-Aktif' || user.status === 'Ditangguhkan') {
 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'FAILED_LOGIN',
 activity: `Gagal login: Status akun ${user.status}`,
 status: 'FAILED',
 details: `Akses ditolak karena akun berstatus '${user.status}'`,
 });

 return {
 success: false,
 message: `Akun Anda berstatus '${user.status}'. Silakan hubungi Administrator untuk mengaktifkan kembali.`,
 };
 }

 // Verify Password (Supports hashed and legacy plain text fallback)
 const isPasswordValid = verifyPasswordSync(passwordInput, user.password);

 if (!isPasswordValid) {
 const attempts = (user.loginAttempts || 0) + 1;
 let updatedUser = { ...user, loginAttempts: attempts };
 let lockMsg = '';

 if (attempts >= 5) {
 const lockUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins
 updatedUser.lockUntil = lockUntil;
 updatedUser.loginAttempts = 0;
 lockMsg = ' Akun dikunci sementara selama 15 menit.';
 }

 UserSyncService.saveLocalUser(updatedUser);

 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'FAILED_LOGIN',
 activity: `Gagal login: Kata sandi salah (${attempts}/5)`,
 status: 'FAILED',
 details: attempts >= 5 ? 'Batas percobaan login tercapai. Akun dikunci 15 menit.' : `Percobaan ke-${attempts}`,
 });

 return {
 success: false,
 message: attempts >= 5
 ? `Batas percobaan login tercapai (5 kali kesalahan).${lockMsg}`
 : `Username/Email atau kata sandi tidak valid. (Sisa percobaan: ${5 - attempts})`,
 };
 }

 // Successful Login
 const nowIso = new Date().toISOString();
 const hashedPass = hashPasswordSync(passwordInput);

 const authenticatedUser: UserSession = {
 ...user,
 password: hashedPass, // Always save hashed version
 loginAttempts: 0,
 lockUntil: undefined,
 lastLogin: nowIso,
 updatedAt: nowIso,
 status: user.status || 'Aktif',
 token: user.token || `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.user.${Date.now()}`,
 };

 UserSyncService.saveLocalUser(authenticatedUser);

 this.addAuditLog({
 userName: authenticatedUser.name,
 userEmail: authenticatedUser.email,
 role: authenticatedUser.role,
 action: 'LOGIN',
 activity: 'Berhasil login ke SIKADOMAS',
 status: 'SUCCESS',
 details: `Masuk sebagai ${authenticatedUser.role} (${authenticatedUser.username})`,
 });

 return {
 success: true,
 message: 'Login berhasil!',
 user: authenticatedUser,
 token: authenticatedUser.token,
 };
 }

 static logout(user?: UserSession | null): void {
 if (user) {
 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'LOGOUT',
 activity: 'Keluar (Logout) dari aplikasi SIKADOMAS',
 status: 'SUCCESS',
 });
 }
 }

 // ============================================================================
 // CHANGE PASSWORD (OLD PASSWORD, NEW PASSWORD, CONFIRM NEW PASSWORD)
 // ============================================================================
 static changePassword(
 userId: string,
 oldPasswordInput: string,
 newPasswordInput: string,
 confirmPasswordInput: string
 ): { success: boolean; message: string; updatedUser?: UserSession } {
 const allUsers = UserSyncService.getAllLocalUsers();
 const user = allUsers.find((u) => u.id === userId);

 if (!user) {
 return { success: false, message: 'Pengguna tidak ditemukan.' };
 }

 // 1. Verify Old Password
 if (!verifyPasswordSync(oldPasswordInput, user.password)) {
 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'CHANGE_PASSWORD',
 activity: 'Gagal ubah password: Password lama salah',
 status: 'FAILED',
 });
 return { success: false, message: 'Kata sandi lama tidak cocok.' };
 }

 // 2. Check if new password matches old password
 if (oldPasswordInput === newPasswordInput) {
 return { success: false, message: 'Kata sandi baru tidak boleh sama dengan kata sandi lama.' };
 }

 // 3. Confirm password match
 if (newPasswordInput !== confirmPasswordInput) {
 return { success: false, message: 'Konfirmasi kata sandi baru tidak cocok.' };
 }

 // 4. Validate password strength & rules
 const strength = evaluatePasswordStrength(newPasswordInput, user.username, user.email);
 if (!strength.isValid) {
 return {
 success: false,
 message: `Kata sandi tidak memenuhi kriteria keamanan: ${strength.feedback.join(' ')}`,
 };
 }

 // 5. Save updated password
 const hashedNew = hashPasswordSync(newPasswordInput);
 const updatedUser: UserSession = {
 ...user,
 password: hashedNew,
 updatedAt: new Date().toISOString(),
 };

 UserSyncService.saveLocalUser(updatedUser);

 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'CHANGE_PASSWORD',
 activity: 'Berhasil mengubah kata sandi akun',
 status: 'SUCCESS',
 details: `Kekuatan kata sandi baru: ${strength.label}`,
 });

 return {
 success: true,
 message: 'Kata sandi berhasil diperbarui dengan enkripsi aman!',
 updatedUser,
 };
 }

 // ============================================================================
 // RESET PASSWORD (FORGOT PASSWORD & SINGLE-USE TOKEN)
 // ============================================================================
 static getResetTokens(): ResetTokenItem[] {
 if (typeof window === 'undefined') return [];
 const saved = localStorage.getItem(STORAGE_RESET_TOKENS_KEY);
 if (!saved) return [];
 try {
 return JSON.parse(saved);
 } catch {
 return [];
 }
 }

 static requestPasswordReset(usernameOrEmail: string): {
 success: boolean;
 message: string;
 resetToken?: string;
 resetUrl?: string;
 } {
 const clean = sanitizeInput(usernameOrEmail.trim().toLowerCase());
 const allUsers = UserSyncService.getAllLocalUsers();

 const user = allUsers.find(
 (u) => u.username.toLowerCase() === clean || u.email.toLowerCase() === clean
 );

 if (!user) {
 // Security practice: Return generic message so email presence is not leaked
 return {
 success: true,
 message: 'Jika akun terdaftar, instruksi & tautan reset password telah dikirim ke email terkait.',
 };
 }

 const token = `rst_${Math.random().toString(36).substring(2, 10)}${Date.now()}`;
 const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins validity

 const newTokenItem: ResetTokenItem = {
 token,
 userId: user.id,
 username: user.username,
 email: user.email,
 expiresAt,
 isUsed: false,
 };

 const currentTokens = this.getResetTokens();
 const updatedTokens = [newTokenItem, ...currentTokens.filter((t) => t.userId !== user.id)];

 if (typeof window !== 'undefined') {
 localStorage.setItem(STORAGE_RESET_TOKENS_KEY, JSON.stringify(updatedTokens));
 }

 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'RESET_PASSWORD',
 activity: 'Permintaan reset kata sandi diajukan',
 status: 'SUCCESS',
 details: `Token reset dibuat dengan masa berlaku 15 menit (${token})`,
 });

 const resetUrl = `${window.location.origin}/reset-password?token=${token}`;

 return {
 success: true,
 message: `Tautan reset password berhasil dibuat! Token berlaku 15 menit.`,
 resetToken: token,
 resetUrl,
 };
 }

 static resetPasswordWithToken(
 tokenInput: string,
 newPasswordInput: string,
 confirmPasswordInput: string
 ): { success: boolean; message: string } {
 const tokens = this.getResetTokens();
 const tokenItem = tokens.find((t) => t.token === tokenInput.trim());

 if (!tokenItem) {
 return { success: false, message: 'Token reset password tidak valid atau tidak ditemukan.' };
 }

 if (tokenItem.isUsed) {
 return { success: false, message: 'Token reset password sudah pernah digunakan.' };
 }

 if (new Date().getTime() > new Date(tokenItem.expiresAt).getTime()) {
 return { success: false, message: 'Token reset password telah kedaluwarsa. Silakan minta tautan baru.' };
 }

 if (newPasswordInput !== confirmPasswordInput) {
 return { success: false, message: 'Konfirmasi kata sandi tidak cocok.' };
 }

 const allUsers = UserSyncService.getAllLocalUsers();
 const user = allUsers.find((u) => u.id === tokenItem.userId);

 if (!user) {
 return { success: false, message: 'Pengguna akun tidak ditemukan.' };
 }

 // Validate strength
 const strength = evaluatePasswordStrength(newPasswordInput, user.username, user.email);
 if (!strength.isValid) {
 return {
 success: false,
 message: `Kata sandi baru tidak memenuhi syarat: ${strength.feedback.join(' ')}`,
 };
 }

 // Hash & update
 const hashedPass = hashPasswordSync(newPasswordInput);
 const updatedUser: UserSession = {
 ...user,
 password: hashedPass,
 loginAttempts: 0,
 lockUntil: undefined,
 updatedAt: new Date().toISOString(),
 };

 UserSyncService.saveLocalUser(updatedUser);

 // Mark token as used
 tokenItem.isUsed = true;
 if (typeof window !== 'undefined') {
 localStorage.setItem(STORAGE_RESET_TOKENS_KEY, JSON.stringify(tokens));
 }

 this.addAuditLog({
 userName: user.name,
 userEmail: user.email,
 role: user.role,
 action: 'RESET_PASSWORD',
 activity: 'Kata sandi berhasil direset menggunakan token',
 status: 'SUCCESS',
 });

 return {
 success: true,
 message: 'Kata sandi berhasil direset! Anda sekarang dapat masuk menggunakan kata sandi baru.',
 };
 }

 // Helper method to reset admin account
 static resetAdminAccount(): UserSession {
 const adminUser = UserSyncService.resetAdminAccount();
 this.addAuditLog({
 userName: adminUser.name,
 userEmail: adminUser.email,
 role: adminUser.role,
 action: 'RESET_ADMIN_LOGIN',
 activity: 'Reset kredensial login Administrator ke default',
 status: 'SUCCESS',
 details: 'Username: admin, Password: admin123, Status: Aktif',
 });
 return adminUser;
 }

 // ============================================================================
 // RBAC PERMISSION CHECKER HELPER
 // ============================================================================
 static canAccessTab(userOrRole?: string | UserSession | null, tabName?: string): boolean {
 if (!userOrRole) return false;
 let roleStr = '';
 if (typeof userOrRole === 'string') {
 roleStr = userOrRole;
 } else if (typeof userOrRole === 'object' && userOrRole !== null) {
 roleStr = userOrRole.role || '';
 }
 if (!roleStr || typeof roleStr !== 'string') return true;

 const cleanRole = roleStr.toLowerCase();

 // Administrator & Lurah have full access
 if (cleanRole.includes('admin') || cleanRole.includes('lurah')) return true;

 // Sekretaris & Kasi
 if (cleanRole.includes('sekretaris') || cleanRole.includes('kasi')) {
 return true;
 }

 // Staff
 if (cleanRole.includes('staff') || cleanRole.includes('pelayanan')) {
 return tabName !== 'kepegawaian'; // Staff cannot access HR kepegawaian settings
 }

 // RT/RW
 if (cleanRole.includes('rt') || cleanRole.includes('rw')) {
 return ['dashboard', 'penduduk', 'kelembagaan', 'pelayanan', 'agenda', 'lainnya', 'statistik'].includes(
 tabName || ''
 );
 }

 // Warga / Masyarakat
 if (cleanRole.includes('masyarakat') || cleanRole.includes('warga')) {
    return ['dashboard', 'pelayanan', 'kelembagaan', 'statistik'].includes(tabName || '');
  }

 return true;
 }

  static async loginWithGoogle(): Promise<{ success: boolean; user?: UserSession; message: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          user: {
            id: 'mock-google-user',
            username: 'googleuser',
            name: 'Google User (Mock)',
            role: 'Administrator',
            nip: '-',
            email: 'googleuser@example.com',
            avatarUrl: 'https://ui-avatars.com/api/?name=Google+User',
            status: 'Aktif',
          },
          message: 'Berhasil login dengan Google.'
        });
      }, 500);
    });
  }
}
