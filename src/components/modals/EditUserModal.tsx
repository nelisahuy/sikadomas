import React, { useState, useEffect } from 'react';
import { UserSession } from '../../types';
import { UserSyncService } from '../../services/userSyncService';
import { evaluatePasswordStrength } from '../../utils/securityUtils';

interface EditUserModalProps {
 isOpen: boolean;
 onClose: () => void;
 currentUser: UserSession;
 onSave: (updatedUser: UserSession) => void;
}

export const EditUserModal: React.FC<EditUserModalProps> = ({
 isOpen,
 onClose,
 currentUser,
 onSave,
}) => {
 const [formData, setFormData] = useState<UserSession>(currentUser);
 const [passwordConfirm, setPasswordConfirm] = useState('');
 const [error, setError] = useState('');

 useEffect(() => {
 if (isOpen) {
 setFormData(currentUser);
 setPasswordConfirm('');
 setError('');
 }
 }, [isOpen, currentUser]);

 if (!isOpen) return null;

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
 const { name, value } = e.target;
 setFormData((prev) => ({ ...prev, [name]: value }));
 };

 const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (file) {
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

 // Update with validation through UserSyncService
 const res = UserSyncService.updateUserWithValidation(currentUser.id, {
 name: formData.name,
 username: formData.username,
 email: formData.email,
 nip: formData.nip,
 phone: formData.phone,
 jabatan: formData.jabatan,
 unitKerja: formData.unitKerja,
 role: formData.role,
 status: formData.status || 'Aktif',
 avatarUrl: formData.avatarUrl,
 password: formData.password ? formData.password : undefined,
 });

 if (!res.success) {
 setError(res.message);
 return;
 }

 onSave(res.user!);
 onClose();
 };

 const passwordStrength = evaluatePasswordStrength(
 formData.password || '',
 formData.username,
 formData.email
 );

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
 <div className="bg-card rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] text-gray-800 transition-colors border border-border">
 <div className="flex justify-between items-center p-5 border-b border-gray-100 ">
 <h2 className="text-lg font-bold flex items-center gap-2 text-primary">
 <span className="material-symbols-outlined text-primary">manage_accounts</span>
 Edit Data & Akun Pengguna
 </h2>
 <button
 onClick={onClose}
 className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-[20px]">close</span>
 </button>
 </div>

 <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
 {error && (
 <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300 text-xs font-semibold flex items-center gap-2 border border-red-200 dark:border-red-800">
 <span className="material-symbols-outlined text-sm">error</span>
 {error}
 </div>
 )}

 <div className="flex flex-col items-center gap-3 mb-2">
 <div className="relative group">
 <img
 src={formData.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'}
 alt="Profile"
 className="w-20 h-20 rounded-full object-cover border-2 border-border shadow-sm"
 />
 <label className="absolute inset-0 bg-black/50 text-white rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
 <span className="material-symbols-outlined text-lg">photo_camera</span>
 <span className="text-[9px] font-semibold">Ganti Foto</span>
 <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
 </label>
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Nama Lengkap *</label>
 <input
 type="text"
 name="name"
 value={formData.name}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 required
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Username *</label>
 <input
 type="text"
 name="username"
 value={formData.username}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 required
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">NIP / NIK</label>
 <input
 type="text"
 name="nip"
 value={formData.nip || ''}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Email *</label>
 <input
 type="email"
 name="email"
 value={formData.email}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 required
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Nomor HP</label>
 <input
 type="text"
 name="phone"
 value={formData.phone || ''}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 placeholder="08..."
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Jabatan</label>
 <input
 type="text"
 name="jabatan"
 value={formData.jabatan || ''}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 placeholder="Jabatan..."
 />
 </div>

 <div className="space-y-1 sm:col-span-2">
 <label className="text-xs font-semibold text-muted-foreground">Unit Kerja</label>
 <input
 type="text"
 name="unitKerja"
 value={formData.unitKerja || ''}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 placeholder="Unit Kerja..."
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Role Hak Akses</label>
 <select
 name="role"
 value={formData.role}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 >
 <option value="Administrator">Administrator</option>
 <option value="Lurah">Lurah / Pimpinan</option>
 <option value="Staff Kelurahan">Staff Kelurahan</option>
 <option value="RT/RW">Ketua RT / RW</option>
 </select>
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Status Akun</label>
 <select
 name="status"
 value={formData.status || 'Aktif'}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary font-bold"
 >
 <option value="Aktif">Aktif</option>
 <option value="Tidak Aktif">Tidak Aktif</option>
 <option value="Suspended">Ditangguhkan (Suspended)</option>
 </select>
 </div>
 </div>

 <div className="border-t border-border pt-3 space-y-2">
 <label className="text-xs font-bold text-muted-foreground">Kata Sandi Baru (Opsional)</label>
 <input
 type="password"
 name="password"
 value={formData.password || ''}
 onChange={handleChange}
 className="w-full px-3 py-2 rounded-xl border border-border text-xs bg-muted focus:outline-none focus:border-primary"
 placeholder="Kosongkan jika tidak diubah"
 />

 {formData.password && (
 <div className="space-y-1.5 p-2 bg-muted rounded-lg border border-border">
 <div className="flex justify-between items-center text-[10px] font-bold">
 <span>Kekuatan Kata Sandi:</span>
 <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
 </div>
 <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
 <div
 className="h-full transition-all duration-300"
 style={{
 width: `${passwordStrength.score}%`,
 backgroundColor: passwordStrength.color,
 }}
 />
 </div>
 </div>
 )}
 </div>

 <div className="flex gap-3 pt-3 border-t border-border">
 <button
 type="button"
 onClick={onClose}
 className="flex-1 py-2 rounded-xl border border-border text-xs font-bold text-muted-foreground hover:bg-gray-100 transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
 >
 Simpan Perubahan
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};

