import React, { useState, useEffect } from 'react';
import { UserSession, UserRole, AppConfig } from '../../types';
import { avatarUrl } from '../../data/mockData';

import { UserSyncService } from '../../services/userSyncService';
import { AuthService } from '../../services/authService';
import { evaluatePasswordStrength } from '../../utils/securityUtils';

interface LoginViewProps {
 onLogin: (user: UserSession) => void;
 isDarkMode?: boolean;
 appConfig: AppConfig;
}

export const DEMO_USERS: UserSession[] = [
 {
 id: 'user-admin',
 username: 'admin',
 name: 'Nelis Ahuy, S.STP',
 role: 'Administrator',
 nip: '19850412 201001 1 002',
 email: 'nelisahuy@gmail.com',
 avatarUrl,
 password: 'admin123',
 phone: '0812-9876-5432',
 address: 'Jl. Salmin No. 12, Kel. Kadomas, Pandeglang',
 jabatan: 'Kepala Bagian IT & Administrasi',
 unitKerja: 'Kantor Kelurahan Kadomas',
 createdAt: '2026-01-01T08:00:00.000Z',
 status: 'Aktif',
 },
 {
 id: 'user-lurah',
 username: 'lurah',
 name: 'TIEN KARTINI, S.IP',
 role: 'Lurah',
 nip: '19841116 201001 2 013',
 email: 'lurah@kadomas.pandeglangkab.go.id',
 avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
 password: 'lurah123',
 phone: '0813-1122-3344',
 address: 'Kompleks Pemda Pandeglang Block B',
 jabatan: 'Lurah Kadomas',
 unitKerja: 'Kelurahan Kadomas',
 createdAt: '2026-01-01T08:00:00.000Z',
 status: 'Aktif',
 },
 {
 id: 'user-warga',
 username: 'warga',
 name: 'Ahmad Warga',
 role: 'Masyarakat',
 nip: '3601011204900001', // NIK
 email: 'ahmad.warga@email.com',
 avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
 password: 'warga123',
 phone: '0857-1234-5678',
 address: 'Kampung Kadomas RT 02/RW 03',
 jabatan: 'Masyarakat Umum',
 unitKerja: 'RW 03 Kadomas',
 createdAt: '2026-01-01T08:00:00.000Z',
 status: 'Aktif',
 },
];

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, appConfig }) => {
 // Login State
 const [username, setUsername] = useState(() => {
 if (typeof window !== 'undefined') {
 return localStorage.getItem('sikadomas_remember_username') || '';
 }
 return '';
 });
 const [password, setPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false);
 const [rememberMe, setRememberMe] = useState(true);

 const [errorMsg, setErrorMsg] = useState('');
 const [successMsg, setSuccessMsg] = useState('');
 const [syncStatusMsg, setSyncStatusMsg] = useState('');
 const [isLoading, setIsLoading] = useState(false);

 // Reset Password Modal State
 const [isResetModalOpen, setIsResetModalOpen] = useState(false);
 const [resetStep, setResetStep] = useState<'request' | 'submit'>('request');
 const [resetUsernameOrEmail, setResetUsernameOrEmail] = useState('');
 const [generatedToken, setGeneratedToken] = useState('');
 const [inputToken, setInputToken] = useState('');
 const [newResetPassword, setNewResetPassword] = useState('');
 const [confirmResetPassword, setConfirmResetPassword] = useState('');
 const [resetMsg, setResetMsg] = useState({ type: '', text: '' });

 const handleResetAdminClick = () => {
 setIsLoading(true);
 setErrorMsg('');
 setSuccessMsg('');
 setSyncStatusMsg('Mereset kredensial login admin ke default...');

 try {
 const adminUser = AuthService.resetAdminAccount();
 setUsername(adminUser.username);
 setPassword('admin123');
 setSyncStatusMsg('');
 setIsLoading(false);
 setSuccessMsg('Kredensial Login Admin berhasil di-reset! Username: admin | Password: admin123');
 } catch (err: any) {
 setIsLoading(false);
 setSyncStatusMsg('');
 setErrorMsg('Gagal mereset login admin: ' + (err.message || 'Terjadi kesalahan'));
 }
 };

 
  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);
    setSyncStatusMsg('Memulai otentikasi Google...');

    const authResult = await AuthService.loginWithGoogle();
    if (!authResult.success) {
      setIsLoading(false);
      setErrorMsg(authResult.message);
      setSyncStatusMsg('');
      return;
    }

    const authenticatedUser = authResult.user;

    // Perform background sync with REST API
    const syncResult = await UserSyncService.syncUserData(authenticatedUser);
    const finalUser = syncResult.user || authenticatedUser;

    setSuccessMsg('Otentikasi berhasil! Mengalihkan ke dashboard...');

    setTimeout(() => {
      setIsLoading(false);
      onLogin(finalUser);
    }, 400);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 setErrorMsg('');
 setSuccessMsg('');
 setSyncStatusMsg('');

 if (!username.trim()) {
 setErrorMsg('Username / NIP / NIK wajib diisi.');
 return;
 }
 if (!password.trim()) {
 setErrorMsg('Kata sandi wajib diisi.');
 return;
 }

 setIsLoading(true);
 setSyncStatusMsg('Memeriksa kredensial & otentikasi aman RBAC...');

 try {
 // Remember Me persistence
 if (rememberMe) {
 localStorage.setItem('sikadomas_remember_username', username.trim());
 } else {
 localStorage.removeItem('sikadomas_remember_username');
 }

 // Execute Secure AuthService Login (Checks 5 max attempts, lockout, status, hash)
 const authResult = await AuthService.login(username.trim(), password.trim());

 if (!authResult.success) {
 setIsLoading(false);
 setErrorMsg(authResult.message);
 setSyncStatusMsg('');
 return;
 }

 const authenticatedUser = authResult.user!;

 // Perform background sync with REST API
 const syncResult = await UserSyncService.syncUserData(authenticatedUser);
 const finalUser = syncResult.user || authenticatedUser;

 setSuccessMsg('Otentikasi berhasil! Mengalihkan ke dashboard...');

 setTimeout(() => {
 setIsLoading(false);
 onLogin(finalUser);
 }, 400);
 } catch (err: any) {
 setIsLoading(false);
 setErrorMsg(`Gagal memproses otentikasi: ${err.message || 'Terjadi kesalahan sistem'}`);
 }
 };

 // Handle Password Reset Request
 const handleRequestReset = (e: React.FormEvent) => {
 e.preventDefault();
 setResetMsg({ type: '', text: '' });

 if (!resetUsernameOrEmail.trim()) {
 setResetMsg({ type: 'error', text: 'Username atau Email wajib diisi.' });
 return;
 }

 const res = AuthService.requestPasswordReset(resetUsernameOrEmail.trim());
 if (res.resetToken) {
 setGeneratedToken(res.resetToken);
 setInputToken(res.resetToken); // Auto-fill for quick demo convenience
 setResetStep('submit');
 setResetMsg({
 type: 'success',
 text: `Tautan reset password berhasil dibuat! Token tunggal berlaku 15 menit: ${res.resetToken}`,
 });
 } else {
 setResetMsg({ type: 'info', text: res.message });
 }
 };

 // Handle Password Reset Submission
 const handleConfirmReset = (e: React.FormEvent) => {
 e.preventDefault();
 setResetMsg({ type: '', text: '' });

 if (!inputToken.trim()) {
 setResetMsg({ type: 'error', text: 'Token reset password wajib diisi.' });
 return;
 }

 const res = AuthService.resetPasswordWithToken(
 inputToken.trim(),
 newResetPassword,
 confirmResetPassword
 );

 if (!res.success) {
 setResetMsg({ type: 'error', text: res.message });
 } else {
 setSuccessMsg(res.message);
 setIsResetModalOpen(false);
 setPassword('');
 setResetStep('request');
 setResetUsernameOrEmail('');
 setNewResetPassword('');
 setConfirmResetPassword('');
 }
 };

 const resetStrength = evaluatePasswordStrength(newResetPassword);

 return (
 <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-foreground flex items-center justify-center p-4 relative overflow-hidden font-sans">
 {/* Decorative Ornaments Background */}
 <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
 <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/20 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

 <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-card rounded-3xl shadow-xl overflow-hidden border border-border relative z-10 transition-colors max-h-[90vh]">
 {/* Left Branding Panel */}
 <div className="hidden md:flex md:col-span-5 bg-gradient-to-b from-primary to-blue-900 text-white p-8 flex-col justify-between relative overflow-hidden">
 {/* Subtle watermark */}
 <div className="absolute -bottom-10 -right-10 text-white/5 pointer-events-none">
 <span className="material-symbols-outlined text-[240px]">account_balance</span>
 </div>

 <div className="space-y-6 relative z-10">
 {/* Government Seal Badge */}
 <div className="flex items-center gap-3">
 <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 shadow-xs overflow-hidden">
 {appConfig.logoLoginUrl || appConfig.logoUrl ? (
 <img src={appConfig.logoLoginUrl || appConfig.logoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
 ) : (
 <span className="material-symbols-outlined text-2xl">account_balance</span>
 )}
 </div>
 <div>
 <p className="text-[10px] font-bold tracking-widest uppercase text-blue-200">
 {appConfig.namaPemda || 'Kabupaten Pandeglang'}
 </p>
 <h3 className="text-sm font-extrabold tracking-tight uppercase">{appConfig.namaInstansi || 'KELURAHAN KADOMAS'}</h3>
 </div>
 </div>
 <div className="pt-4 space-y-2">
 <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-200 border border-blue-400/30 text-[11px] font-mono font-bold rounded-full">
 {appConfig.namaAplikasi || 'SIKADOMAS'} v3.0
 </span>
 <h2 className="text-2xl font-black tracking-tight leading-tight">
 {appConfig.judulWebsite || 'Sistem Informasi Kependudukan & Pelayanan Terpadu'}
 </h2>
 <p className="text-xs text-blue-100/80 leading-relaxed pt-1">
 Platform digital resmi pelayanan administrasi publik, kearsipan kelurahan, dan pendataan kependudukan.
 </p>
 </div>
 </div>

 {/* Bottom Security Info */}
 <div className="pt-8 border-t border-white/15 space-y-2 relative z-10">
 <div className="flex items-center gap-2 text-xs text-blue-200">
 <span className="material-symbols-outlined text-sm text-green-400">verified_user</span>
 <span className="font-semibold">Otentikasi Aman Terenkripsi (RBAC)</span>
 </div>
 <p className="text-[11px] text-white/60 font-mono">
 Kecamatan Pandeglang &bull; Banten
 </p>
 </div>
 </div>

 {/* Right Form Panel */}
 <div className="col-span-1 md:col-span-7 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
 <div>
 <div className="flex items-center justify-between mb-5">
 <div>
 <h3 className="text-xl font-bold text-primary tracking-tight">
 Masuk SIKADOMAS
 </h3>
 <p className="text-xs text-muted-foreground mt-0.5">
 Masukkan kredensial akun Anda untuk mengakses sistem
 </p>
 </div>
 </div>

 {successMsg && (
 <div className="p-3 mb-4 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-start gap-2 animate-fade-in">
 <span className="material-symbols-outlined text-base text-emerald-600 shrink-0 mt-0.5">check_circle</span>
 <span className="font-medium">{successMsg}</span>
 </div>
 )}

 {syncStatusMsg && (
 <div className="p-3 mb-4 bg-blue-50 text-blue-900 dark:bg-blue-950/60 text-xs rounded-xl border border-blue-200 flex items-start gap-2 animate-fade-in">
 <span className="material-symbols-outlined text-base text-blue-600 shrink-0 mt-0.5 animate-spin">
 sync
 </span>
 <span className="font-medium">{syncStatusMsg}</span>
 </div>
 )}

 <form onSubmit={handleLoginSubmit} className="space-y-4 animate-fade-in">
 <div>
 <label className="block text-xs font-bold text-foreground mb-1.5">
 Username / NIP / NIK <span className="text-red-500">*</span>
 </label>
 <div className="relative">
 <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">person</span>
 <input
 type="text"
 required
 value={username}
 onChange={(e) => setUsername(e.target.value)}
 placeholder="Masukkan username / NIP / NIK..."
 className="w-full pl-10 pr-3 py-2.5 bg-background text-foreground border border-border rounded-xl text-xs font-medium focus:outline-none focus:border-primary "
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-bold text-foreground mb-1.5">
 Kata Sandi <span className="text-red-500">*</span>
 </label>
 <div className="relative">
 <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">lock</span>
 <input
 type={showPassword ? 'text' : 'password'}
 required
 value={password}
 onChange={(e) => setPassword(e.target.value)}
 placeholder="Masukkan kata sandi..."
 className="w-full pl-10 pr-10 py-2.5 bg-background text-foreground border border-border rounded-xl text-xs font-medium focus:outline-none focus:border-primary "
 />
 <button
 type="button"
 onClick={() => setShowPassword(!showPassword)}
 className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary dark:hover:text-blue-400 cursor-pointer"
 >
 <span className="material-symbols-outlined text-lg">{showPassword ? 'visibility_off' : 'visibility'}</span>
 </button>
 </div>
 </div>

 <div className="flex items-center justify-between text-xs pt-1">
 <label className="flex items-center gap-2 cursor-pointer text-muted-foreground font-medium">
 <input
 type="checkbox"
 checked={rememberMe}
 onChange={(e) => setRememberMe(e.target.checked)}
 className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
 />
 <span>Ingat saya</span>
 </label>
 <button
 type="button"
 onClick={() => {
 setIsResetModalOpen(true);
 setResetStep('request');
 setResetMsg({ type: '', text: '' });
 }}
 className="text-xs font-bold text-primary hover:underline cursor-pointer"
 >
 Lupa sandi?
 </button>
 </div>

 {errorMsg && (
 <div className="p-3 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 text-xs rounded-xl border border-red-200 dark:border-red-800 flex items-center gap-2">
 <span className="material-symbols-outlined text-sm shrink-0">error</span>
 <span>{errorMsg}</span>
 </div>
 )}

 <button
 type="submit"
 disabled={isLoading}
 className="w-full py-3 bg-primary text-primary-foreground hover:bg-primary/90 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
 >
 {isLoading ? (
 <>
 <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span>
 <span>Memverifikasi...</span>
 </>
 ) : (
 <>
 <span className="material-symbols-outlined text-lg">login</span>
 <span>Masuk Aplikasi</span>
 </>
 )}
 </button>
 </form>

</div>

 <p className="text-[10px] text-center text-muted-foreground pt-6">
 &copy; 2026 Pemerintah Kelurahan Kadomas. Seluruh Hak Cipta Dilindungi.
 </p>
 </div>
 </div>

 {/* RESET PASSWORD MODAL */}
 {isResetModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
 <div className="bg-card text-foreground rounded-3xl shadow-2xl border border-border w-full max-w-md p-6 overflow-hidden relative">
 <div className="flex items-center justify-between pb-4 border-b border-gray-100 ">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-xl bg-blue-50 text-primary flex items-center justify-center">
 <span className="material-symbols-outlined text-xl">lock_reset</span>
 </div>
 <div>
 <h3 className="text-base font-bold">Reset Kata Sandi</h3>
 <p className="text-[11px] text-gray-500">Layanan pemulihan akses akun terenkripsi</p>
 </div>
 </div>
 <button
 type="button"
 onClick={() => setIsResetModalOpen(false)}
 className="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
 >
 <span className="material-symbols-outlined">close</span>
 </button>
 </div>

 {resetMsg.text && (
 <div
 className={`p-3 my-3 text-xs rounded-xl border flex items-start gap-2 ${
 resetMsg.type === 'error'
 ? 'bg-red-50 text-red-700 border-red-200'
 : resetMsg.type === 'success'
 ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
 : 'bg-blue-50 text-blue-800 border-blue-200'
 }`}
 >
 <span className="material-symbols-outlined text-sm shrink-0 mt-0.5">info</span>
 <span className="font-medium break-all">{resetMsg.text}</span>
 </div>
 )}

 {resetStep === 'request' ? (
 <form onSubmit={handleRequestReset} className="space-y-4 pt-3">
 <div>
 <label className="block text-xs font-bold mb-1">Username atau Email Akun</label>
 <input
 type="text"
 required
 value={resetUsernameOrEmail}
 onChange={(e) => setResetUsernameOrEmail(e.target.value)}
 placeholder="Masukkan username atau email terdaftar..."
 className="w-full px-3 py-2 bg-muted border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>
 <div className="flex justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setIsResetModalOpen(false)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-sm">send</span>
 <span>Kirim Tautan Reset</span>
 </button>
 </div>
 </form>
 ) : (
 <form onSubmit={handleConfirmReset} className="space-y-3 pt-3">
 <div>
 <label className="block text-xs font-bold mb-1">Token Reset (Berlaku 15 Menit)</label>
 <input
 type="text"
 required
 value={inputToken}
 onChange={(e) => setInputToken(e.target.value)}
 placeholder="Masukkan token reset..."
 className="w-full px-3 py-2 bg-muted border border-border rounded-xl text-xs font-mono focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold mb-1">Kata Sandi Baru</label>
 <input
 type="password"
 required
 value={newResetPassword}
 onChange={(e) => setNewResetPassword(e.target.value)}
 placeholder="Minimal 8 karakter..."
 className="w-full px-3 py-2 bg-muted border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 {/* Password Strength Meter */}
 {newResetPassword && (
 <div className="mt-2 space-y-1">
 <div className="flex justify-between items-center text-[10px] font-bold">
 <span>Kekuatan Kata Sandi:</span>
 <span style={{ color: resetStrength.color }}>{resetStrength.label}</span>
 </div>
 <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
 <div
 className="h-full transition-all duration-300"
 style={{
 width: `${resetStrength.score}%`,
 backgroundColor: resetStrength.color,
 }}
 />
 </div>
 {resetStrength.feedback.length > 0 && (
 <p className="text-[10px] text-red-500 font-medium">
 {resetStrength.feedback[0]}
 </p>
 )}
 </div>
 )}
 </div>

 <div>
 <label className="block text-xs font-bold mb-1">Konfirmasi Kata Sandi Baru</label>
 <input
 type="password"
 required
 value={confirmResetPassword}
 onChange={(e) => setConfirmResetPassword(e.target.value)}
 placeholder="Ulangi kata sandi baru..."
 className="w-full px-3 py-2 bg-muted border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>

 <div className="flex justify-between items-center pt-3">
 <button
 type="button"
 onClick={() => setResetStep('request')}
 className="text-xs font-semibold text-primary hover:underline"
 >
 &laquo; Minta token baru
 </button>
 <button
 type="submit"
 className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
 >
 Simpan Kata Sandi Baru
 </button>
 </div>
 </form>
 )}
 </div>
 </div>
 )}
 </div>
 );
};

