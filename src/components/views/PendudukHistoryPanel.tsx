import React, { useState } from 'react';

export interface PendudukHistoryLog {
 id: string;
 timestamp: string;
 operator: string;
 role: string;
 action: 'TAMBAH' | 'EDIT' | 'HAPUS' | 'IMPORT' | 'CATATAN';
 residentName: string;
 nik: string;
 details: string;
}

interface PendudukHistoryPanelProps {
 logs: PendudukHistoryLog[];
 onAddManualLog: (newLog: Omit<PendudukHistoryLog, 'id' | 'timestamp'>) => void;
 onClearLogs?: () => void;
}

export const PendudukHistoryPanel: React.FC<PendudukHistoryPanelProps> = ({
 logs,
 onAddManualLog,
 onClearLogs,
}) => {
 const [isOpen, setIsOpen] = useState(true);
 const [searchQuery, setSearchQuery] = useState('');
 const [actionFilter, setActionFilter] = useState<string>('Semua');
 const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);

 // Manual note state
 const [manualName, setManualName] = useState('');
 const [manualNik, setManualNik] = useState('');
 const [manualOperator, setManualOperator] = useState('Petugas Registrasi');
 const [manualAction, setManualAction] = useState<'TAMBAH' | 'EDIT' | 'HAPUS' | 'CATATAN'>('CATATAN');
 const [manualDetails, setManualDetails] = useState('');

 // Filter logs
 const filteredLogs = logs.filter((log) => {
 const matchesSearch =
 (log.residentName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
 (log.nik || '').includes(searchQuery) ||
 (log.operator || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
 (log.details || '').toLowerCase().includes(searchQuery.toLowerCase());

 const matchesAction = actionFilter === 'Semua' || log.action === actionFilter;

 return matchesSearch && matchesAction;
 });

 const handleNoteSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (!manualDetails.trim()) return;

 onAddManualLog({
 operator: manualOperator || 'Petugas Registrasi',
 role: 'Operator Kelurahan',
 action: manualAction,
 residentName: manualName || 'Umum / Sistem',
 nik: manualNik || '-',
 details: manualDetails,
 });

 setManualName('');
 setManualNik('');
 setManualDetails('');
 setIsAddNoteModalOpen(false);
 };

 const getActionBadge = (action: PendudukHistoryLog['action']) => {
 switch (action) {
 case 'TAMBAH':
 return (
 <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
 <span className="material-symbols-outlined text-[14px]">person_add</span>
 Tambah Data
 </span>
 );
 case 'EDIT':
 return (
 <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
 <span className="material-symbols-outlined text-[14px]">edit_square</span>
 Pembaruan
 </span>
 );
 case 'HAPUS':
 return (
 <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
 <span className="material-symbols-outlined text-[14px]">delete</span>
 Hapus Data
 </span>
 );
 case 'IMPORT':
 return (
 <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
 <span className="material-symbols-outlined text-[14px]">upload_file</span>
 Import Berkas
 </span>
 );
 case 'CATATAN':
 default:
 return (
 <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
 <span className="material-symbols-outlined text-[14px]">note_alt</span>
 Catatan Verifikasi
 </span>
 );
 }
 };

 return (
 <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-xs overflow-hidden transition-all">
 {/* Panel Header */}
 <div className="p-5 bg-gradient-to-r from-[#00236f] to-[#1e3a8a] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0">
 <span className="material-symbols-outlined text-2xl">manage_history</span>
 </div>
 <div>
 <div className="flex items-center gap-2">
 <h3 className="font-bold text-base">Riwayat Data & Audit Trail Penduduk</h3>
 <span className="bg-white/20 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
 {logs.length} Log
 </span>
 </div>
 <p className="text-xs text-primary-foreground/70 mt-0.5">
 Transparansi rekam jejak aktivitas penambahan, pembaruan, dan penghapusan data
 </p>
 </div>
 </div>

 <div className="flex items-center gap-2 self-end sm:self-auto">
 <button
 onClick={() => setIsAddNoteModalOpen(true)}
 className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer border border-white/20"
 >
 <span className="material-symbols-outlined text-sm">edit_note</span>
 <span>Tambah Catatan</span>
 </button>
 <button
 onClick={() => setIsOpen(!isOpen)}
 className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors cursor-pointer"
 title={isOpen ? 'Sembunyikan Panel' : 'Buka Panel'}
 >
 <span className="material-symbols-outlined text-xl">
 {isOpen ? 'expand_less' : 'expand_more'}
 </span>
 </button>
 </div>
 </div>

 {/* Body Content */}
 {isOpen && (
 <div className="p-5 space-y-4">
 {/* Controls: Search & Action Filter Tabs */}
 <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-background text-foreground p-3 rounded-2xl border border-border">
 {/* Search */}
 <div className="relative flex-1">
 <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg">
 search
 </span>
 <input
 type="text"
 placeholder="Cari berdasarkan NIK, nama warga, detail, atau petugas..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="w-full pl-9 pr-3.5 py-2 bg-card text-card-foreground border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>

 {/* Filter Pills */}
 <div className="flex flex-wrap items-center gap-1">
 {['Semua', 'TAMBAH', 'EDIT', 'HAPUS', 'IMPORT', 'CATATAN'].map((act) => (
 <button
 key={act}
 onClick={() => setActionFilter(act)}
 className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
 actionFilter === act
 ? 'bg-primary text-primary-foreground text-white shadow-xs'
 : 'bg-card text-card-foreground text-muted-foreground border border-border hover:bg-accent hover:text-accent-foreground'
 }`}
 >
 {act === 'Semua'
 ? 'Semua Action'
 : act === 'TAMBAH'
 ? 'Tambah'
 : act === 'EDIT'
 ? 'Edit'
 : act === 'HAPUS'
 ? 'Hapus'
 : act === 'IMPORT'
 ? 'Import'
 : 'Catatan'}
 </button>
 ))}
 </div>
 </div>

 {/* Log List Timeline */}
 <div className="space-y-3 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
 {filteredLogs.length === 0 ? (
 <div className="text-center py-10 bg-background text-foreground rounded-2xl border border-dashed border-border text-muted-foreground space-y-2">
 <span className="material-symbols-outlined text-3xl text-gray-400">history_toggle_off</span>
 <p className="text-xs font-semibold">Tidak ditemukan riwayat data yang sesuai dengan pencarian.</p>
 </div>
 ) : (
 filteredLogs.map((log) => (
 <div
 key={log.id}
 className="p-3.5 bg-card text-card-foreground hover:bg-muted rounded-xl border border-border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
 >
 <div className="flex items-start gap-3 flex-1">
 <div className="mt-0.5 shrink-0">{getActionBadge(log.action)}</div>
 <div className="space-y-0.5">
 <div className="flex flex-wrap items-center gap-2">
 <span className="font-bold text-xs text-foreground">
 {log.residentName}
 </span>
 {log.nik !== '-' && (
 <span className="text-[10px] font-mono text-muted-foreground bg-gray-100 px-1.5 py-0.5 rounded-md">
 NIK: {log.nik}
 </span>
 )}
 </div>
 <p className="text-xs text-muted-foreground font-medium leading-relaxed">
 {log.details}
 </p>
 </div>
 </div>

 <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 text-[11px] text-muted-foreground shrink-0">
 <span className="font-bold text-primary flex items-center gap-1">
 <span className="material-symbols-outlined text-[13px]">person_pin</span>
 {log.operator}
 </span>
 <span className="font-mono text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
 <span className="material-symbols-outlined text-[12px]">schedule</span>
 {log.timestamp}
 </span>
 </div>
 </div>
 ))
 )}
 </div>

 {/* Footer Info */}
 <div className="pt-2 border-t border-border flex flex-col sm:flex-row justify-between items-center text-[11px] text-muted-foreground gap-2">
 <span className="flex items-center gap-1">
 <span className="material-symbols-outlined text-sm text-green-600">verified</span>
 Log sistem terekam secara permanen pada memori sesi lokal SIKADOMAS.
 </span>
 {onClearLogs && logs.length > 0 && (
 <button
 onClick={onClearLogs}
 className="text-red-600 hover:underline font-bold text-[10px] flex items-center gap-1 cursor-pointer"
 >
 <span className="material-symbols-outlined text-xs">delete_sweep</span>
 Bersihkan Riwayat Log
 </button>
 )}
 </div>
 </div>
 )}

 {/* Modal Tambah Catatan Manual */}
 {isAddNoteModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-2xl w-full max-w-md p-6 shadow-2xl border border-border space-y-4">
 <div className="flex justify-between items-center border-b border-border pb-3">
 <div className="flex items-center gap-2 text-primary">
 <span className="material-symbols-outlined text-xl">edit_note</span>
 <h4 className="font-bold text-sm">Tambah Catatan Riwayat Manual</h4>
 </div>
 <button
 onClick={() => setIsAddNoteModalOpen(false)}
 className="text-gray-400 hover:text-gray-600 cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">close</span>
 </button>
 </div>

 <form onSubmit={handleNoteSubmit} className="space-y-3">
 <div>
 <label className="block text-xs font-bold text-foreground mb-1">
 Nama Petugas / Operator
 </label>
 <input
 type="text"
 required
 value={manualOperator}
 onChange={(e) => setManualOperator(e.target.value)}
 className="w-full px-3 py-2 border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-bold text-foreground mb-1">
 Jenis Aktivitas
 </label>
 <select
 value={manualAction}
 onChange={(e) => setManualAction(e.target.value as any)}
 className="w-full px-3 py-2 border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 >
 <option value="CATATAN">Catatan Verifikasi</option>
 <option value="TAMBAH">Tambah Data Manual</option>
 <option value="EDIT">Pembaruan Berkas</option>
 <option value="HAPUS">Penghapusan Khusus</option>
 </select>
 </div>

 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className="block text-xs font-bold text-foreground mb-1">
 Nama Warga Terkait (Opsional)
 </label>
 <input
 type="text"
 placeholder="E.g. Ahmad Fauzi"
 value={manualName}
 onChange={(e) => setManualName(e.target.value)}
 className="w-full px-3 py-2 border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>
 <div>
 <label className="block text-xs font-bold text-foreground mb-1">
 NIK (Opsional)
 </label>
 <input
 type="text"
 placeholder="E.g. 360101..."
 value={manualNik}
 onChange={(e) => setManualNik(e.target.value)}
 className="w-full px-3 py-2 border border-border rounded-xl text-xs focus:outline-none focus:border-primary font-mono"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-bold text-foreground mb-1">
 Uraian Detail Perubahan / Catatan <span className="text-red-500">*</span>
 </label>
 <textarea
 required
 rows={3}
 placeholder="Masukkan keterangan verifikasi berkas, perpindahan domisili, atau perubahan status..."
 value={manualDetails}
 onChange={(e) => setManualDetails(e.target.value)}
 className="w-full px-3 py-2 border border-border rounded-xl text-xs focus:outline-none focus:border-primary"
 />
 </div>

 <div className="pt-2 flex justify-end gap-2 border-t border-gray-100">
 <button
 type="button"
 onClick={() => setIsAddNoteModalOpen(false)}
 className="px-4 py-2 border border-border rounded-xl text-xs font-semibold text-gray-600 hover:bg-muted text-muted-foreground cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="px-4 py-2 bg-primary text-primary-foreground text-white rounded-xl text-xs font-bold hover:bg-primary/90 cursor-pointer shadow-xs"
 >
 Simpan Catatan
 </button>
 </div>
 </form>
 </div>
 </div>
 )}
 </div>
 );
};
