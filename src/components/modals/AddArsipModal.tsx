import React, { useState, useEffect } from 'react';
import { ArsipCategory, ArsipItem, ArsipStatus, ArsipHistoryLog } from '../../types';

interface AddArsipModalProps {
 isOpen: boolean;
 onClose: () => void;
 onAdd: (item: Omit<ArsipItem, 'id'>) => void;
 onUpdate?: (item: ArsipItem) => void;
 editingItem?: ArsipItem | null;
}

export const AddArsipModal: React.FC<AddArsipModalProps> = ({
 isOpen,
 onClose,
 onAdd,
 onUpdate,
 editingItem,
}) => {
 const [namaLengkap, setNamaLengkap] = useState('');
 const [nik, setNik] = useState('');
 const [nomorSurat, setNomorSurat] = useState('');
 const [nomorRegister, setNomorRegister] = useState('');
 const [tindakLanjut, setTindakLanjut] = useState('');
 const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
 const [alamatLengkap, setAlamatLengkap] = useState('');
 const [category, setCategory] = useState<ArsipCategory>('Surat Masuk');
 const [status, setStatus] = useState<ArsipStatus>('Aktif');
 const [description, setDescription] = useState('');
 const [author, setAuthor] = useState('Admin Operator');

 useEffect(() => {
 if (editingItem) {
 setNamaLengkap(editingItem.namaLengkap || '');
 setNik(editingItem.nik || '');
 setNomorSurat(editingItem.nomorSurat || '');
 setNomorRegister(editingItem.nomorRegister || '');
 setTindakLanjut(editingItem.tindakLanjut || '');
 setJenisKelamin(editingItem.jenisKelamin || 'Laki-laki');
 setAlamatLengkap(editingItem.alamatLengkap || '');
 setCategory(editingItem.category || 'Surat Masuk');
 setStatus(editingItem.status || 'Aktif');
 setDescription(editingItem.description || '');
 setAuthor(editingItem.author || 'Admin Operator');
 } else {
 setNamaLengkap('');
 setNik('');
 setNomorSurat('');
 setNomorRegister('');
 setTindakLanjut('');
 setJenisKelamin('Laki-laki');
 setAlamatLengkap('');
 setCategory('Surat Masuk');
 setStatus('Aktif');
 setDescription('');
 setAuthor('Admin Operator');
 }
 }, [editingItem, isOpen]);

 if (!isOpen) return null;

 const isSuratCategory = category === 'Surat Masuk' || category === 'Surat Keluar';

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (!namaLengkap) return;

 const formattedTimestamp = new Date().toLocaleString('id-ID', {
 dateStyle: 'medium',
 timeStyle: 'short',
 });

 if (editingItem && onUpdate) {
 // Record changes in history logs
 const updatedLogs: ArsipHistoryLog[] = [...(editingItem.historyLogs || [])];
 const currentUser = author || 'Admin Operator';

 if ((editingItem.nomorRegister || '') !== (nomorRegister || '')) {
 updatedLogs.push({
 id: `log-${Date.now()}-reg`,
 user: currentUser,
 timestamp: formattedTimestamp,
 field: 'Nomor Register',
 oldValue: editingItem.nomorRegister || '-',
 newValue: nomorRegister || '-',
 });
 }

 if ((editingItem.tindakLanjut || '') !== (tindakLanjut || '')) {
 updatedLogs.push({
 id: `log-${Date.now()}-tl`,
 user: currentUser,
 timestamp: formattedTimestamp,
 field: 'Tindak Lanjut',
 oldValue: editingItem.tindakLanjut || '-',
 newValue: tindakLanjut || '-',
 });
 }

 onUpdate({
 ...editingItem,
 namaLengkap,
 nik: nik || editingItem.nik || '0000000000000000',
 nomorSurat: nomorSurat || editingItem.nomorSurat || nik || '-',
 nomorRegister,
 tindakLanjut,
 jenisKelamin,
 alamatLengkap,
 category,
 status,
 description: description || 'Dokumen resmi kelurahan.',
 author: author || 'Admin',
 historyLogs: updatedLogs,
 });
 } else {
 const initialLogs: ArsipHistoryLog[] = [];
 if (nomorRegister || tindakLanjut) {
 initialLogs.push({
 id: `log-${Date.now()}-init`,
 user: author || 'Admin Operator',
 timestamp: formattedTimestamp,
 field: 'Registrasi Surat',
 oldValue: '-',
 newValue: `No. Reg: ${nomorRegister || '-'} | TL: ${tindakLanjut || '-'}`,
 });
 }

 onAdd({
 namaLengkap,
 nik: nik || '0000000000000000',
 nomorSurat: nomorSurat || nik || '-',
 nomorRegister,
 tindakLanjut,
 jenisKelamin,
 alamatLengkap,
 category,
 status,
 dateCreated: new Date().toISOString().split('T')[0],
 description: description || 'Dokumen resmi kelurahan.',
 author: author || 'Admin',
 historyLogs: initialLogs,
 });
 }

 // Reset & close
 setNamaLengkap('');
 setNik('');
 setNomorSurat('');
 setNomorRegister('');
 setTindakLanjut('');
 setAlamatLengkap('');
 setJenisKelamin('Laki-laki');
 setDescription('');
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in backdrop-blur-xs">
 <div className="bg-card text-card-foreground rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
 {/* Modal Header */}
 <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-background">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">
 {editingItem ? 'edit_document' : 'post_add'}
 </span>
 <h3 className="font-bold text-lg text-foreground">
 {editingItem ? 'Edit / Ubah Arsip Dokumen' : 'Tambah Arsip Surat Baru'}
 </h3>
 </div>
 <button
 onClick={onClose}
 className="p-1 rounded-full hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer"
 >
 <span className="material-symbols-outlined">close</span>
 </button>
 </div>

 {/* Modal Body */}
 <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
 {/* Category selection */}
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Kategori Arsip *
 </label>
 <select
 value={category}
 onChange={(e) => setCategory(e.target.value as ArsipCategory)}
 className="soft-input w-full"
 >
 <option value="Surat Masuk">Surat Masuk</option>
 <option value="Surat Keluar">Surat Keluar</option>
 <option value="Pelayanan">Pelayanan</option>
 <option value="Kepegawaian">Kepegawaian</option>
 <option value="Kelembagaan">Kelembagaan</option>
 <option value="RT/RW">RT/RW</option>
 <option value="Pembangunan">Pembangunan</option>
 <option value="Lainnya">Lainnya</option>
 </select>
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Status Arsip *
 </label>
 <select
 value={status}
 onChange={(e) => setStatus(e.target.value as ArsipStatus)}
 className="soft-input w-full"
 >
 <option value="Aktif">Aktif</option>
 <option value="Inaktif">Inaktif</option>
 <option value="Musnah">Musnah</option>
 </select>
 </div>
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 {category === 'Surat Masuk' ? 'Pengirim / Asal Surat *' : category === 'Surat Keluar' ? 'Penerima / Tujuan Surat *' : 'Nama Lengkap / Instansi *'}
 </label>
 <input
 type="text"
 required
 placeholder={category === 'Surat Masuk' ? 'Contoh: Dinas Kependudukan Pandeglang' : category === 'Surat Keluar' ? 'Contoh: Camat Pandeglang' : 'Contoh: Budi Santoso'}
 value={namaLengkap}
 onChange={(e) => setNamaLengkap(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
 />
 </div>

 {/* Nomor Surat & Nomor Register */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Nomor Surat
 </label>
 <input
 type="text"
 placeholder="Contoh: 470/01/KDM/VII/2026"
 value={nomorSurat}
 onChange={(e) => setNomorSurat(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-mono text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1 flex justify-between">
 <span>Nomor Register {isSuratCategory && '*'}</span>
 <span className="text-[10px] text-gray-400 font-normal">Maks 50 karakter</span>
 </label>
 <input
 type="text"
 required={isSuratCategory}
 maxLength={50}
 placeholder="Contoh: REG/SM/001/2026"
 value={nomorRegister}
 onChange={(e) => setNomorRegister(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-mono text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
 />
 </div>
 </div>

 {/* Tindak Lanjut */}
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1 flex justify-between">
 <span>Tindak Lanjut</span>
 <span className="text-[10px] text-gray-400 font-normal">Maks 1.000 karakter</span>
 </label>
 <textarea
 rows={2}
 maxLength={1000}
 placeholder="Contoh: Diteruskan kepada Kasi Pemerintahan untuk ditindaklanjuti..."
 value={tindakLanjut}
 onChange={(e) => setTindakLanjut(e.target.value)}
 className="soft-input w-full"
 />
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 NIK / Kode ID
 </label>
 <input
 type="text"
 placeholder="Contoh: 3601..."
 value={nik}
 onChange={(e) => setNik(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm font-mono text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
 />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Petugas / Operator
 </label>
 <input
 type="text"
 value={author}
 onChange={(e) => setAuthor(e.target.value)}
 className="soft-input w-full"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Perihal / Ringkasan Isi Surat
 </label>
 <textarea
 rows={2}
 placeholder="Tambahkan perihal atau ringkasan isi surat..."
 value={description}
 onChange={(e) => setDescription(e.target.value)}
 className="soft-input w-full"
 />
 </div>

 {/* Modal Actions */}
 <div className="pt-4 border-t border-border flex justify-end gap-3">
 <button
 type="button"
 onClick={onClose}
 className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-[18px]">save</span>
 {editingItem ? 'Simpan Perubahan' : 'Simpan Arsip'}
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
