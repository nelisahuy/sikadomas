import React, { useState, useRef } from 'react';
import { UserSession } from '../../types';
import { UserSyncService } from '../../services/userSyncService';
import { AuthService } from '../../services/authService';
import { evaluatePasswordStrength } from '../../utils/securityUtils';

interface UserProfileCardProps {
 currentUser?: UserSession | null;
 onUpdateUser: (user: UserSession) => void;
 themeMode?: 'system' | 'light' | 'dark';
 onSetThemeMode?: (mode: 'system' | 'light' | 'dark') => void;
}

export const UserProfileCard: React.FC<UserProfileCardProps> = ({
 currentUser,
 onUpdateUser,
 themeMode = 'system',
 onSetThemeMode,
}) => {
 const [formData, setFormData] = useState({
 name: currentUser?.name || '',
 username: currentUser?.username || '',
 nip: currentUser?.nip || '',
 email: currentUser?.email || '',
 phone: currentUser?.phone || '',
 jabatan: currentUser?.jabatan || '',
 unitKerja: currentUser?.unitKerja || '',
 address: currentUser?.address || '',
 oldPassword: '',
 password: '',
 confirmPassword: '',
 avatarUrl: currentUser?.avatarUrl || '',
 });

 const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'history'>('profile');
 const [error, setError] = useState<string>('');
 const [successMessage, setSuccessMessage] = useState<string>('');
 const fileInputRef = useRef<HTMLInputElement>(null);

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
 const { name, value } = e.target;
 setFormData((prev) => ({ ...prev, [name]: value }));
 setError('');
 };

 const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (file) {
 if (file.size > 2 * 1024 * 1024) {
 setError('Ukuran foto maksimal 2MB');
 return;
 }

 const reader = new FileReader();
 reader.onloadend = () => {
 const img = new Image();
 img.onload = () => {
 const canvas = document.createElement('canvas');
 let width = img.width;
 let height = img.height;

 const MAX_SIZE = 400;
 if (width > height && width > MAX_SIZE) {
 height = Math.round((height * MAX_SIZE) / width);
 width = MAX_SIZE;
 } else if (height > MAX_SIZE) {
 width = Math.round((width * MAX_SIZE) / height);
 height = MAX_SIZE;
 }

 canvas.width = width;
 canvas.height = height;
 const ctx = canvas.getContext('2d');
 if (ctx) {
 ctx.drawImage(img, 0, 0, width, height);
 const dataUrl = canvas.toDataURL('image/webp', 0.8);
 setFormData((prev) => ({ ...prev, avatarUrl: dataUrl }));
 }
 };
 img.src = reader.result as string;
 };
 reader.readAsDataURL(file);
 }
 };

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 setError('');
 setSuccessMessage('');

 if (!currentUser) return;

 if (!formData.name.trim() || !formData.email.trim()) {
 setError('Nama Lengkap dan Email wajib diisi.');
 return;
 }

 if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
 setError('Format email tidak valid.');
 return;
 }

 // 1. If changing password
 if (formData.password) {
 if (!formData.oldPassword) {
 setError('Kata sandi lama wajib diisi untuk mengubah kata sandi.');
 return;
 }

 const pwdRes = AuthService.changePassword(
 currentUser.id,
 formData.oldPassword,
 formData.password,
 formData.confirmPassword
 );

 if (!pwdRes.success) {
 setError(pwdRes.message);
 return;
 }
 }

 // 2. Update user profile with uniqueness check
 const updateRes = UserSyncService.updateUserWithValidation(currentUser.id, {
 name: formData.name.trim(),
 username: formData.username.trim(),
 nip: formData.nip.trim(),
 email: formData.email.trim(),
 phone: formData.phone.trim(),
 jabatan: formData.jabatan.trim(),
 unitKerja: formData.unitKerja.trim(),
 address: formData.address.trim(),
 avatarUrl: formData.avatarUrl,
 });

 if (!updateRes.success) {
 setError(updateRes.message);
 return;
 }

 const updatedUser = updateRes.user!;
 onUpdateUser(updatedUser);
 setSuccessMessage('Profil dan data akun berhasil diperbarui!');

 setFormData((prev) => ({
 ...prev,
 oldPassword: '',
 password: '',
 confirmPassword: '',
 }));

 setTimeout(() => setSuccessMessage(''), 3500);
 };

 const passwordStrength = evaluatePasswordStrength(formData.password, formData.username, formData.email);

 // User's own audit log history
 const userLogs = AuthService.getAuditLogs().filter(
 (l) =>
 (l.userEmail && l.userEmail.toLowerCase() === currentUser?.email.toLowerCase()) ||
 (l.userName && l.userName.toLowerCase() === currentUser?.name.toLowerCase())
 );

 if (!currentUser) return null;

 return (
 <div className="bg-card p-5 rounded-2xl border border-border shadow-xs space-y-4 text-gray-800 transition-colors">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3">
 <h3 className="text-sm font-bold flex items-center gap-2 text-primary">
 <span className="material-symbols-outlined text-primary">manage_accounts</span>
 Manajemen Profil & Keamanan Akun
 </h3>

 {/* Tab Switcher */}
 <div className="flex bg-muted p-1 rounded-xl text-xs font-semibold">
 <button
 type="button"
 onClick={() => setActiveTab('profile')}
 className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
 activeTab === 'profile'
 ? 'bg-card text-card-foreground text-primary shadow-xs font-bold'
 : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
 }`}
 >
 Data Diri
 </button>
 <button
 type="button"
 onClick={() => setActiveTab('security')}
 className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
 activeTab === 'security'
 ? 'bg-card text-card-foreground text-primary shadow-xs font-bold'
 : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
 }`}
 >
 Keamanan & Sandi
 </button>
 <button
 type="button"
 onClick={() => setActiveTab('history')}
 className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
 activeTab === 'history'
 ? 'bg-card text-card-foreground text-primary shadow-xs font-bold'
 : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-300'
 }`}
 >
 Riwayat Aktivitas
 </button>
 </div>
 </div>

 {error && (
 <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-xl text-xs font-bold animate-fade-in flex items-center gap-2">
 <span className="material-symbols-outlined text-sm">error</span>
 <span>{error}</span>
 </div>
 )}

 {successMessage && (
 <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
 <span className="material-symbols-outlined text-base text-emerald-600">check_circle</span>
 <span>{successMessage}</span>
 </div>
 )}

 {activeTab === 'profile' && (
 <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
 <div className="flex flex-col sm:flex-row gap-6">
 {/* Avatar Upload */}
 <div className="flex flex-col items-center gap-3 shrink-0">
 <div className="relative group">
 <img
 src={formData.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'}
 alt="Profile"
 className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
 />
 <div
 onClick={() => fileInputRef.current?.click()}
 className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
 >
 <span className="material-symbols-outlined text-white">photo_camera</span>
 </div>
 </div>
 <button
 type="button"
 onClick={() => fileInputRef.current?.click()}
 className="text-xs font-semibold text-primary bg-accent text-accent-foreground dark:bg-blue-950/50 px-3 py-1.5 rounded-lg hover:bg-primary/90 hover:text-white transition-colors cursor-pointer"
 >
 Ubah Foto
 </button>
 <input
 type="file"
 ref={fileInputRef}
 onChange={handlePhotoUpload}
 accept="image/*"
 className="hidden"
 />
 </div>

 {/* Form Fields */}
 <div className="flex-1 space-y-4">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Nama Lengkap *</label>
 <input
 type="text"
 name="name"
 value={formData.name}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Username *</label>
 <input
 type="text"
 name="username"
 value={formData.username}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">NIP / NIK</label>
 <input
 type="text"
 name="nip"
 value={formData.nip}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Email *</label>
 <input
 type="email"
 name="email"
 value={formData.email}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Nomor HP / WhatsApp</label>
 <input
 type="text"
 name="phone"
 value={formData.phone}
 onChange={handleChange}
 placeholder="Contoh: 08123456789"
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Jabatan</label>
 <input
 type="text"
 name="jabatan"
 value={formData.jabatan}
 onChange={handleChange}
 placeholder="Jabatan resmi..."
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>

 <div className="space-y-1 md:col-span-2">
 <label className="text-xs font-semibold text-muted-foreground">Unit Kerja</label>
 <input
 type="text"
 name="unitKerja"
 value={formData.unitKerja}
 onChange={handleChange}
 placeholder="Kelurahan / Kantor / RW"
 className="w-full px-3 py-2 rounded-xl border border-border focus:outline-none focus:border-primary text-xs font-medium text-foreground bg-background text-foreground "
 />
 </div>
 </div>

 {/* Theme Settings */}
 <div className="border-t border-border pt-4 mt-2">
 <h4 className="text-xs font-bold mb-2 flex items-center gap-1.5">
 <span className="material-symbols-outlined text-sm text-primary">palette</span>
 Tema Tampilan Aplikasi
 </h4>
 <div className="grid grid-cols-3 gap-2">
 <button
 type="button"
 onClick={() => onSetThemeMode?.('system')}
 className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
 themeMode === 'system'
 ? 'bg-primary text-primary-foreground text-white border-primary/20 shadow-xs'
 : 'bg-muted text-muted-foreground border-border'
 }`}
 >
 <span className="material-symbols-outlined text-sm">desktop_windows</span>
 <span>Sistem</span>
 </button>
 <button
 type="button"
 onClick={() => onSetThemeMode?.('light')}
 className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
 themeMode === 'light'
 ? 'bg-primary text-primary-foreground text-white border-primary/20 shadow-xs'
 : 'bg-muted text-muted-foreground border-border'
 }`}
 >
 <span className="material-symbols-outlined text-sm">light_mode</span>
 <span>Terang</span>
 </button>
 <button
 type="button"
 onClick={() => onSetThemeMode?.('dark')}
 className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
 themeMode === 'dark'
 ? 'bg-primary text-primary-foreground text-white border-primary/20 shadow-xs'
 : 'bg-muted text-muted-foreground border-border'
 }`}
 >
 <span className="material-symbols-outlined text-sm">dark_mode</span>
 <span>Gelap</span>
 </button>
 </div>
 </div>

 <div className="flex justify-end pt-3">
 <button
 type="submit"
 className="px-5 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">save</span>
 Simpan Profil
 </button>
 </div>
 </div>
 </div>
 </form>
 )}

 {activeTab === 'security' && (
 <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in max-w-xl">
 <div className="p-4 bg-blue-50/60 dark:bg-blue-950/40 rounded-xl border border-blue-100 text-xs text-blue-900 ">
 <h4 className="font-bold mb-1 flex items-center gap-1.5">
 <span className="material-symbols-outlined text-sm">shield</span>
 Aturan Keamanan Kata Sandi
 </h4>
 <p className="text-[11px] leading-relaxed opacity-90">
 Kata sandi harus memiliki minimal 8 karakter, huruf besar (A-Z), huruf kecil (a-z), angka (0-9), serta karakter khusus (!@#$%^&*...).
 </p>
 </div>

 <div className="space-y-3">
 <div>
 <label className="block text-xs font-bold mb-1">Kata Sandi Saat Ini *</label>
 <input
 type="password"
 name="oldPassword"
 value={formData.oldPassword}
 onChange={handleChange}
 placeholder="Masukkan kata sandi lama Anda..."
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-background text-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold mb-1">Kata Sandi Baru *</label>
 <input
 type="password"
 name="password"
 value={formData.password}
 onChange={handleChange}
 placeholder="Minimal 8 karakter terenkripsi..."
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-background text-foreground focus:outline-none focus:border-primary"
 />

 {/* Real-time Strength Bar */}
 {formData.password && (
 <div className="mt-2 space-y-1 p-2 bg-muted/80 rounded-lg border border-gray-100 ">
 <div className="flex justify-between items-center text-[11px] font-bold">
 <span>Tingkat Keamanan:</span>
 <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
 </div>
 <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
 <div
 className="h-full transition-all duration-300"
 style={{
 width: `${passwordStrength.score}%`,
 backgroundColor: passwordStrength.color,
 }}
 />
 </div>
 {passwordStrength.feedback.length > 0 && (
 <ul className="text-[10px] text-muted-foreground list-disc list-inside pt-1 space-y-0.5">
 {passwordStrength.feedback.map((tip, idx) => (
 <li key={idx} className="text-red-500 font-medium">
 {tip}
 </li>
 ))}
 </ul>
 )}
 </div>
 )}
 </div>

 <div>
 <label className="block text-xs font-bold mb-1">Konfirmasi Kata Sandi Baru *</label>
 <input
 type="password"
 name="confirmPassword"
 value={formData.confirmPassword}
 onChange={handleChange}
 placeholder="Ulangi kata sandi baru..."
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-background text-foreground focus:outline-none focus:border-primary"
 />
 </div>
 </div>

 <div className="flex justify-end pt-2">
 <button
 type="submit"
 className="px-5 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">lock_reset</span>
 Perbarui Kata Sandi
 </button>
 </div>
 </form>
 )}

 {activeTab === 'history' && (
 <div className="space-y-3 animate-fade-in">
 <div className="flex items-center justify-between text-xs font-bold text-gray-500">
 <span>Riwayat Login & Sesi Keamanan Akun</span>
 <span>{userLogs.length} Aktivitas Teratat</span>
 </div>

 <div className="overflow-x-auto border border-gray-100 rounded-xl">
 <table className="w-full text-left text-xs">
 <thead className="bg-muted text-gray-500 font-bold border-b border-gray-100 ">
 <tr>
 <th className="p-2.5">Waktu</th>
 <th className="p-2.5">Aktivitas</th>
 <th className="p-2.5">Browser / IP</th>
 <th className="p-2.5">Status</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
 {userLogs.length === 0 ? (
 <tr>
 <td colSpan={4} className="p-4 text-center text-gray-400 italic">
 Belum ada catatan aktivitas login.
 </td>
 </tr>
 ) : (
 userLogs.map((log) => (
 <tr key={log.id} className="hover:bg-muted text-muted-foreground/50 /50">
 <td className="p-2.5 font-mono text-[11px]">
 {new Date(log.timestamp).toLocaleString('id-ID')}
 </td>
 <td className="p-2.5 font-medium">{log.activity}</td>
 <td className="p-2.5 text-gray-500 text-[11px]">
 {log.browser} &bull; {log.ipAddress}
 </td>
 <td className="p-2.5">
 <span
 className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
 log.status === 'SUCCESS'
 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
 : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
 }`}
 >
 {log.status}
 </span>
 </td>
 </tr>
 ))
 )}
 </tbody>
 </table>
 </div>
 </div>
 )}
 </div>
 );
};

