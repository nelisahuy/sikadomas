import React, { useState, useEffect } from 'react';
import { KepegawaianItem, KepegawaianJabatan } from '../../types';

interface AddKepegawaianModalProps {
 isOpen: boolean;
 onClose: () => void;
 onAdd?: (item: Omit<KepegawaianItem, 'id'>) => void;
 onUpdate?: (item: KepegawaianItem) => void;
 editingItem?: KepegawaianItem | null;
}

const JABATAN_LIST: KepegawaianJabatan[] = [
 'CAMAT',
 'LURAH',
 'SEKRETARIS LURAH',
 'KEPALA SEKSI PEMERINTAHAN',
 'KEPALA SEKSI PEMBANGUNAN',
 'KEPALA SEKSI KESEJAHTERAAN SOSIAL',
 'STAF SEKRETARIS LURAH',
 'STAF KASI PEMERINTAHAN',
 'STAF KASI PEMBANGUNAN',
 'STAF KASI KESOS',
 'PELAKSANA',
 'PRAMU KEBERSIHAN DAN STAF',
];

export const AddKepegawaianModal: React.FC<AddKepegawaianModalProps> = ({
 isOpen,
 onClose,
 onAdd,
 onUpdate,
 editingItem,
}) => {
 const [name, setName] = useState('');
 const [nip, setNip] = useState('');
 const [jabatan, setJabatan] = useState<KepegawaianJabatan>('LURAH');
 const [golongan, setGolongan] = useState('');
 const [phone, setPhone] = useState('');
 const [email, setEmail] = useState('');
 const [address, setAddress] = useState('');
 const [status, setStatus] = useState<'PNS' | 'PPPK' | 'PPPKPW' | 'Honorer/Non-ASN' | 'Plt.'>('PNS');
 const [education, setEducation] = useState('');
 const [skNumber, setSkNumber] = useState('');

 useEffect(() => {
 if (editingItem) {
 setName(editingItem.name || '');
 setNip(editingItem.nip || '');
 setJabatan(editingItem.jabatan || 'LURAH');
 setGolongan(editingItem.golongan || '');
 setPhone(editingItem.phone || '');
 setEmail(editingItem.email || '');
 setAddress(editingItem.address || '');
 setStatus(editingItem.status || 'PNS');
 setEducation(editingItem.education || '');
 setSkNumber(editingItem.skNumber || '');
 } else {
 setName('');
 setNip('');
 setJabatan('LURAH');
 setGolongan('Penata (III/c)');
 setPhone('');
 setEmail('');
 setAddress('');
 setStatus('PNS');
 setEducation('');
 setSkNumber('');
 }
 }, [editingItem, isOpen]);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (!name.trim() || !nip.trim()) return;

 if (editingItem && onUpdate) {
 onUpdate({
 ...editingItem,
 name: name.trim(),
 nip: nip.trim(),
 jabatan,
 golongan: golongan.trim() || 'Penata (III/c)',
 phone: phone.trim() || '0812-0000-0000',
 email: email.trim() || 'pegawai@kadomas.go.id',
 address: address.trim() || 'Kelurahan Kadomas, Pandeglang',
 status,
 education: education.trim() || 'S1 Sarjana',
 skNumber: skNumber.trim() || `SK.821/${Math.floor(100 + Math.random() * 900)}/BKPSDM/2026`,
 });
 } else if (onAdd) {
 onAdd({
 name: name.trim(),
 nip: nip.trim(),
 jabatan,
 golongan: golongan.trim() || 'Penata (III/c)',
 phone: phone.trim() || '0812-0000-0000',
 email: email.trim() || 'pegawai@kadomas.go.id',
 address: address.trim() || 'Kelurahan Kadomas, Pandeglang',
 status,
 education: education.trim() || 'S1 Sarjana',
 skNumber: skNumber.trim() || `SK.821/${Math.floor(100 + Math.random() * 900)}/BKPSDM/2026`,
 });
 }

 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
 <div className="bg-card rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-border max-h-[90vh] flex flex-col">
 {/* Header */}
 <div className="flex justify-between items-center px-6 py-4 bg-primary text-primary-foreground text-white">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined">badge</span>
 <h3 className="font-bold text-base">
 {editingItem ? 'Edit Data Pegawai / Aparat' : 'Tambah Pegawai Baru'}
 </h3>
 </div>
 <button
 onClick={onClose}
 className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">close</span>
 </button>
 </div>

 {/* Form Body */}
 <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-left">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Nama Lengkap & Gelar <span className="text-red-500">*</span>
 </label>
 <input
 type="text"
 placeholder="Contoh: Drs. H. Ahmad Subagja, M.Si"
 value={name}
 onChange={(e) => setName(e.target.value)}
 required
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 />
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 NIP / No. Reg Pegawai <span className="text-red-500">*</span>
 </label>
 <input
 type="text"
 placeholder="19800101 200501 1 001"
 value={nip}
 onChange={(e) => setNip(e.target.value)}
 required
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-mono text-xs"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Status Kepegawaian
 </label>
 <select
 value={status}
 onChange={(e) => setStatus(e.target.value as any)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 >
 <option value="PNS">PNS (ASN)</option>
 <option value="PPPK">PPPK</option>
 <option value="PPPKPW">PPPKPW (PPPK Paruh Waktu)</option>
 <option value="Plt.">Plt. (Pelaksana Tugas)</option>
 <option value="Honorer/Non-ASN">Honorer / Non-ASN</option>
 </select>
 </div>
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Jabatan Kepegawaian <span className="text-red-500">*</span>
 </label>
 <select
 value={jabatan}
 onChange={(e) => setJabatan(e.target.value as KepegawaianJabatan)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-semibold text-primary focus:outline-none focus:border-primary"
 >
 {JABATAN_LIST.map((j) => (
 <option key={j} value={j}>
 {j}
 </option>
 ))}
 </select>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Pangkat / Golongan
 </label>
 <input
 type="text"
 placeholder="Penata (III/c)"
 value={golongan}
 onChange={(e) => setGolongan(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Pendidikan Terakhir
 </label>
 <input
 type="text"
 placeholder="S1 Sarjana"
 value={education}
 onChange={(e) => setEducation(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 />
 </div>
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 No. Telepon / WA
 </label>
 <input
 type="text"
 placeholder="0812-3456-7890"
 value={phone}
 onChange={(e) => setPhone(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Email Kedinasan
 </label>
 <input
 type="email"
 placeholder="nama@pandeglangkab.go.id"
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Nomor SK Jabatan / Pengangkatan
 </label>
 <input
 type="text"
 placeholder="SK.821/112/BKPSDM/2024"
 value={skNumber}
 onChange={(e) => setSkNumber(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-mono text-xs focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
 Alamat Domisili / Tugas
 </label>
 <input
 type="text"
 placeholder="Kelurahan Kadomas, Kec. Pandeglang"
 value={address}
 onChange={(e) => setAddress(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
 />
 </div>

 {/* Action buttons */}
 <div className="flex justify-end gap-3 pt-4 border-t border-border">
 <button
 type="button"
 onClick={onClose}
 className="px-4 py-2.5 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold text-white hover:bg-primary/90 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-sm">save</span>
 {editingItem ? 'Simpan Perubahan' : 'Simpan Pegawai'}
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
