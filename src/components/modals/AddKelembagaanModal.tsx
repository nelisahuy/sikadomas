import React, { useState, useEffect } from 'react';
import { KelembagaanItem, KelembagaanCategory } from '../../types';
import { KADOMAS_RW_RT_DATA } from '../../data/rwRtData';

interface AddKelembagaanModalProps {
 isOpen: boolean;
 onClose: () => void;
 onAdd?: (item: Omit<KelembagaanItem, 'id'>) => void;
 onUpdate?: (item: KelembagaanItem) => void;
 initialCategory?: KelembagaanCategory;
 editingItem?: KelembagaanItem | null;
}

const CATEGORIES: KelembagaanCategory[] = [
 'RT',
 'RW',
 'LPM',
 'PKK',
 'KARANG TARUNA',
 'KADER POSYANDU',
 'LINMAS',
];

export const AddKelembagaanModal: React.FC<AddKelembagaanModalProps> = ({
 isOpen,
 onClose,
 onAdd,
 onUpdate,
 initialCategory = 'RT',
 editingItem,
}) => {
 const [name, setName] = useState('');
 const [category, setCategory] = useState<KelembagaanCategory>(initialCategory);
 const [position, setPosition] = useState('');
 const [rw, setRw] = useState('01');
 const [rt, setRt] = useState('01');
 const [phone, setPhone] = useState('');
 const [address, setAddress] = useState('');
 const [skNumber, setSkNumber] = useState('');
 const [status, setStatus] = useState<'Aktif' | 'Non-Aktif'>('Aktif');

 useEffect(() => {
 if (editingItem) {
 setName(editingItem.name || '');
 setCategory(editingItem.category || 'RT');
 setPosition(editingItem.position || '');
 setRw(editingItem.rw || '01');
 setRt(editingItem.rt || '01');
 setPhone(editingItem.phone || '');
 setAddress(editingItem.address || '');
 setSkNumber(editingItem.skNumber || '');
 setStatus(editingItem.status || 'Aktif');
 } else {
 setName('');
 setCategory(initialCategory || 'RT');
 setPosition('');
 setRw('01');
 setRt('01');
 setPhone('');
 setAddress('');
 setSkNumber('');
 setStatus('Aktif');
 }
 }, [editingItem, isOpen, initialCategory]);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (!name.trim() || !position.trim()) return;

 if (editingItem && onUpdate) {
 onUpdate({
 ...editingItem,
 name: name.trim(),
 category,
 position: position.trim(),
 rw,
 rt,
 phone: phone.trim() || '0812-0000-0000',
 address: address.trim() || `RW ${rw}, Kelurahan Kadomas`,
 status,
 skNumber: skNumber.trim() || `SK.${Math.floor(100 + Math.random() * 900)}/${category.replace(/\s+/g, '')}/KDM/2026`,
 });
 } else if (onAdd) {
 onAdd({
 name: name.trim(),
 category,
 position: position.trim(),
 rw,
 rt,
 phone: phone.trim() || '0812-0000-0000',
 address: address.trim() || `RW ${rw}, Kelurahan Kadomas`,
 status,
 skNumber: skNumber.trim() || `SK.${Math.floor(100 + Math.random() * 900)}/${category.replace(/\s+/g, '')}/KDM/2026`,
 });
 }

 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in backdrop-blur-xs">
 <div className="bg-card rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-border">
 {/* Header */}
 <div className="flex justify-between items-center px-6 py-4 bg-primary text-primary-foreground dark:bg-blue-900 text-white">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined">account_tree</span>
 <h3 className="font-bold text-base">
 {editingItem ? 'Edit Data Pengurus Kelembagaan' : 'Tambah Pengurus Kelembagaan'}
 </h3>
 </div>
 <button
 onClick={onClose}
 className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">close</span>
 </button>
 </div>

 {/* Form Body */}
 <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Kategori Kelembagaan *
 </label>
 <select
 value={category}
 onChange={(e) => setCategory(e.target.value as KelembagaanCategory)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm font-semibold text-foreground focus:outline-none focus:border-primary"
 >
 {CATEGORIES.map((cat) => (
 <option key={cat} value={cat} className="bg-card text-foreground">
 {cat}
 </option>
 ))}
 </select>
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Nama Lengkap Pengurus *
 </label>
 <input
 type="text"
 required
 placeholder="Contoh: H. Mulyadi, S.Ag"
 value={name}
 onChange={(e) => setName(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Jabatan / Posisi *
 </label>
 <input
 type="text"
 required
 placeholder="Contoh: Ketua RT 01 / Ketua Posyandu Melati / Komandan Linmas"
 value={position}
 onChange={(e) => setPosition(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Wilayah RW
 </label>
 <select
 value={rw}
 onChange={(e) => setRw(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground focus:outline-none focus:border-primary"
 >
 {KADOMAS_RW_RT_DATA.map((r) => (
 <option key={r.rw} value={r.rw.replace('RW ', '')} className="bg-card text-foreground">
 {r.rw}
 </option>
 ))}
 </select>
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Wilayah RT (Opsional)
 </label>
 <input
 type="text"
 placeholder="01"
 value={rt}
 onChange={(e) => setRt(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Nomor HP / WhatsApp
 </label>
 <input
 type="text"
 placeholder="0812-xxxx-xxxx"
 value={phone}
 onChange={(e) => setPhone(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Nomor SK Penetapan
 </label>
 <input
 type="text"
 placeholder="SK.101/KDM/2026"
 value={skNumber}
 onChange={(e) => setSkNumber(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Alamat Tinggal
 </label>
 <input
 type="text"
 placeholder="Kp. Kadomas RT 01 / RW 01"
 value={address}
 onChange={(e) => setAddress(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Status Kepengurusan
 </label>
 <select
 value={status}
 onChange={(e) => setStatus(e.target.value as 'Aktif' | 'Non-Aktif')}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground focus:outline-none focus:border-primary"
 >
 <option value="Aktif" className="bg-card text-foreground">Aktif</option>
 <option value="Non-Aktif" className="bg-card text-foreground">Non-Aktif</option>
 </select>
 </div>
 </div>

 {/* Action buttons */}
 <div className="pt-4 border-t border-border flex justify-end gap-3">
 <button
 type="button"
 onClick={onClose}
 className="px-5 py-2.5 rounded-xl border border-input text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold text-white hover:bg-primary/90 dark:hover:bg-blue-500 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-sm">save</span>
 {editingItem ? 'Simpan Perubahan' : 'Simpan Data'}
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
