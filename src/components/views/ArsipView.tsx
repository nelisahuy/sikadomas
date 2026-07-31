import React, { useState } from 'react';
import { ArsipItem, ArsipStatus, ArsipCategory } from '../../types';
import { AddArsipModal } from '../modals/AddArsipModal';
import { exportToExcel } from '../../utils/excelUtils';
import { printLaporan } from '../../utils/printUtils';
import { exportData } from '../../utils/exportUtils';
import { formatDateID } from '../../utils/dateUtils';
import { KepegawaianItem } from '../../types';

interface ArsipViewProps {
 arsipList: ArsipItem[];
 kepegawaianList?: KepegawaianItem[];
 onOpenAddArsip: () => void;
 onUpdateArsip?: (item: ArsipItem) => void;
 onDeleteArsip?: (id: string) => void;
 onViewItem: (item: ArsipItem) => void;
 
}

export const ArsipView: React.FC<ArsipViewProps> = ({
 arsipList,
 kepegawaianList = [],
 onOpenAddArsip,
 onUpdateArsip,
 onDeleteArsip,
 onViewItem,
 
}) => {
 const [searchQuery, setSearchQuery] = useState('');
 const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
 const [statusFilter, setStatusFilter] = useState<'Semua' | ArsipStatus>('Semua');
 const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
 const [sortBy, setSortBy] = useState<'dateDesc' | 'dateAsc' | 'reg' | 'nama'>('dateDesc');
 const [editingItem, setEditingItem] = useState<ArsipItem | null>(null);
 const [deletingItem, setDeletingItem] = useState<ArsipItem | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, [searchQuery, categoryFilter, statusFilter, viewMode, sortBy]);
 

 // Filtered and sorted archives
 const filteredList = arsipList
 .filter((item) => {
 const q = searchQuery.toLowerCase();
 const matchesSearch =
 (item.namaLengkap || '').toLowerCase().includes(q) ||
 (item.nik || '').toLowerCase().includes(q) ||
 (item.nomorSurat || '').toLowerCase().includes(q) ||
 (item.nomorRegister || '').toLowerCase().includes(q) ||
 (item.description || '').toLowerCase().includes(q) ||
 (item.tindakLanjut || '').toLowerCase().includes(q) ||
 (item.category || '').toLowerCase().includes(q) ||
 (item.author || '').toLowerCase().includes(q);

 const matchesStatus = statusFilter === 'Semua' ? true : item.status === statusFilter;
 const matchesCategory = categoryFilter === 'Semua' ? true : item.category === categoryFilter;

 return matchesSearch && matchesStatus && matchesCategory;
 })
 .sort((a, b) => {
 if (sortBy === 'dateDesc') {
 return (b.dateCreated || '').localeCompare(a.dateCreated || '');
 }
 if (sortBy === 'dateAsc') {
 return (a.dateCreated || '').localeCompare(b.dateCreated || '');
 }
 if (sortBy === 'reg') {
 return (a.nomorRegister || '').localeCompare(b.nomorRegister || '');
 }
 if (sortBy === 'nama') {
 return (a.namaLengkap || '').localeCompare(b.namaLengkap || '');
 }
 return 0;
 });

 // Export to Excel
 const handleExportExcel = () => {
 const dataToExport = filteredList.length > 0 ? filteredList : arsipList;
 const formattedData = dataToExport.map((item, idx) => ({
 No: idx + 1,
 Kategori: item.category,
 'Nomor Surat': item.nomorSurat || item.nik || '-',
 'Nomor Register': item.nomorRegister || '-',
 Perihal: item.description || item.namaLengkap || '-',
 'Pengirim / Penerima': item.namaLengkap,
 'Tanggal Surat': formatDateID(item.tanggalSurat || item.dateCreated),
 'Tindak Lanjut': item.tindakLanjut || '-',
 Status: item.status,
 Petugas: item.author || '-',
 }));

 exportToExcel(
 formattedData,
 `data_arsip_surat_kadomas_${new Date().toISOString().slice(0, 10)}`,
 'Data Arsip Surat'
 );
 };

 const handleExportCsv = () => {
 const dataToExport = filteredList.length > 0 ? filteredList : arsipList;
 const formattedData = dataToExport.map((item, idx) => ({
 No: idx + 1,
 Kategori: item.category,
 'Nomor Surat': item.nomorSurat || item.nik || '-',
 'Nomor Register': item.nomorRegister || '-',
 Perihal: item.description || item.namaLengkap || '-',
 'Pengirim / Penerima': item.namaLengkap,
 'Tanggal Surat': formatDateID(item.tanggalSurat || item.dateCreated),
 'Tindak Lanjut': item.tindakLanjut || '-',
 Status: item.status,
 Petugas: item.author || '-',
 }));
 exportData(formattedData, `data_arsip_surat_kadomas_${new Date().toISOString().slice(0, 10)}`, 'csv');
 };

 const handleDeleteConfirm = () => {
 if (deletingItem && onDeleteArsip) {
 onDeleteArsip(deletingItem.id);
 setDeletingItem(null);
 }
 };

 return (
 <div id="arsip-table-content" className="space-y-6 pb-28 md:pb-8 animate-fade-in bg-background text-foreground">
 {/* Page Header Section */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary text-2xl">
 archive
 </span>
 Manajemen Arsip Surat & Dokumen
            </h2>
            
 <p className="text-xs md:text-sm text-muted-foreground mt-1">
 Pencatatan, disposisi, nomor register, dan rekapitulasi tindak lanjut Surat Masuk & Surat Keluar.
 </p>
 </div>
 <div className="flex items-center gap-2 flex-wrap">
 
 <button
 onClick={handleExportExcel}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-tl from-success to-[#2dcecc] text-white shadow-md hover:shadow-lg active:opacity-85 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
 title="Ekspor Data Arsip ke Excel (.xlsx)"
 >
 <span className="material-symbols-outlined text-[18px]">file_download</span>
 <span className="hidden sm:inline">Excel</span>
 </button>
 <button
 onClick={handleExportCsv}
 className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-tl from-info to-[#1171ef] text-white shadow-md hover:shadow-lg active:opacity-85 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
 title="Ekspor Data Arsip ke CSV"
 >
 <span className="material-symbols-outlined text-[18px]">csv</span>
 <span className="hidden sm:inline">CSV</span>
 </button>
 <button
 onClick={onOpenAddArsip}
 className="hidden md:flex items-center gap-2 soft-button px-4 py-2 rounded-xl font-semibold text-xs transition-all shadow-xs cursor-pointer"
 >
 <span className="material-symbols-outlined text-[18px]">add</span>
 Tambah Surat Baru
 </button>
 </div>
 </div>

 {/* Filter & Control Bar */}
 <div className="soft-card p-4 space-y-3 shadow-2xs">
 <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
 {/* Search Box */}
 <div className="relative flex-grow">
 <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-[20px]">
 search
 </span>
 <input
 type="text"
 placeholder="Cari No. Register, No. Surat, Perihal, Pengirim, atau Tindak Lanjut..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="w-full pl-11 pr-10 py-2.5 soft-input text-xs md:text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-muted-foreground"
 />
 {searchQuery && (
 <button
 onClick={() => setSearchQuery('')}
 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
 >
 <span className="material-symbols-outlined text-[18px]">close</span>
 </button>
 )}
 </div>

 <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
 {/* Sorting */}
 <select
 value={sortBy}
 onChange={(e) => setSortBy(e.target.value as any)}
 className="px-3 py-2 soft-input text-xs text-foreground focus:outline-none"
 >
 <option value="dateDesc">Urut: Terbaru</option>
 <option value="dateAsc">Urut: Terlama</option>
 <option value="reg">Urut: No. Register</option>
 <option value="nama">Urut: Pengirim/Penerima</option>
 </select>

 {/* View Mode Toggle */}
 <div className="flex items-center bg-background p-1 rounded-xl soft-shadow">
 <button
 onClick={() => setViewMode('table')}
 className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
 viewMode === 'table'
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'text-muted-foreground hover:text-foreground'
 }`}
 title="Tampilan Tabel Data Surat"
 >
 <span className="material-symbols-outlined text-[16px]">table_rows</span>
 <span>Tabel</span>
 </button>
 <button
 onClick={() => setViewMode('cards')}
 className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
 viewMode === 'cards'
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'text-muted-foreground hover:text-foreground'
 }`}
 title="Tampilan Kartu"
 >
 <span className="material-symbols-outlined text-[16px]">grid_view</span>
 <span>Kartu</span>
 </button>
 </div>
 </div>
 </div>

 {/* Category Tabs */}
 <div className="flex overflow-x-auto hide-scrollbar gap-1.5 pt-1 border-t border-border ">
 <span className="text-xs font-bold text-gray-500 self-center pr-1 uppercase text-[10px]">Kategori:</span>
 {[
 'Semua',
 'Surat Masuk',
 'Surat Keluar',
 'Pelayanan',
 'Kepegawaian',
 'Kelembagaan',
 'Pembangunan',
 'Lainnya',
 ].map((cat) => (
 <button
 key={cat}
 onClick={() => setCategoryFilter(cat)}
 className={`whitespace-nowrap px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
 categoryFilter === cat
 ? 'bg-primary text-primary-foreground text-white'
 : 'bg-muted text-muted-foreground hover:bg-gray-200 '
 }`}
 >
 {cat}
 </button>
 ))}
 </div>

 {/* Status Filter Pills */}
 <div className="flex items-center gap-1.5 pt-1">
 <span className="text-xs font-bold text-gray-500 uppercase text-[10px] pr-1">Status:</span>
 {(['Semua', 'Aktif', 'Inaktif', 'Musnah'] as const).map((tab) => (
 <button
 key={tab}
 onClick={() => setStatusFilter(tab)}
 className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
 statusFilter === tab
 ? 'bg-blue-900 text-white'
 : 'bg-muted/80 text-muted-foreground hover:bg-gray-200'
 }`}
 >
 {tab}
 </button>
 ))}
 </div>
 </div>

 {/* Main Content Area */}
 {filteredList.length === 0 ? (
 <div className="soft-card p-12 text-center text-muted-foreground space-y-2 shadow-2xs">
 <span className="material-symbols-outlined text-4xl">folder_off</span>
 <p className="text-sm font-semibold">Dokumen / Surat tidak ditemukan.</p>
 <p className="text-xs">Coba kata kunci pencarian atau ganti filter kategori/status.</p>
 </div>
 ) : viewMode === 'table' ? (
 /* Table View */
 <div className="soft-card shadow-2xs overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full text-left text-xs border-collapse">
 <thead>
 <tr className="bg-background border-b border-border text-muted-foreground uppercase font-bold tracking-wider text-[11px]">
 <th className="py-3 px-3 text-center w-10">No</th>
 <th className="py-3 px-3">Nomor Surat</th>
 <th className="py-3 px-3">Nomor Register</th>
 <th className="py-3 px-3 min-w-[180px]">Perihal</th>
 <th className="py-3 px-3 min-w-[150px]">Pengirim / Penerima</th>
 <th className="py-3 px-3">Tanggal Surat</th>
 <th className="py-3 px-3 min-w-[200px]">Tindak Lanjut</th>
 <th className="py-3 px-3 text-center">Status</th>
 <th className="py-3 px-3 text-center min-w-[120px]">Aksi</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-[#eaedff] dark:divide-gray-800/80">
 
{isLoading ? (
  [1, 2, 3, 4, 5].map((i) => (
    <tr key={i} className="animate-pulse border-b border-border/50">
      <td className="p-4"><div className="w-6 h-4 bg-gray-200 dark:bg-gray-700 rounded mx-auto"></div></td>
      <td className="p-4"><div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div><div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4"><div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div></td>
      <td className="p-4 text-center"><div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto"></div></td>
      <td className="p-4 text-center"><div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded-xl inline-block mx-auto"></div></td>
    </tr>
  ))
) : filteredList.length === 0 ? (
  <tr>
    <td colSpan={9} className="p-12 text-center text-muted-foreground">
      <div className="flex flex-col items-center justify-center space-y-2">
        <span className="material-symbols-outlined text-5xl text-muted-foreground/55">inventory_2</span>
        <p className="text-sm font-bold">Data arsip tidak ditemukan.</p>
        <p className="text-xs text-muted-foreground">Coba periksa kata kunci pencarian Anda atau status filter.</p>
      </div>
    </td>
  </tr>
) : filteredList.map((item, index) => (
 <tr
 key={item.id}
 className="hover:bg-muted /50 transition-colors text-foreground"
 >
 <td className="py-3 px-3 text-center font-bold text-gray-500">{index + 1}</td>
 <td className="py-3 px-3 font-mono font-semibold">
 {item.nomorSurat || item.nik || '-'}
 </td>
 <td className="py-3 px-3 font-mono font-bold text-primary">
 {item.nomorRegister || '-'}
 </td>
 <td className="py-3 px-3">
 <p className="font-semibold text-xs line-clamp-2">
 {item.description || item.namaLengkap}
 </p>
 <span className="inline-block mt-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-800 ">
 {item.category}
 </span>
 </td>
 <td className="py-3 px-3 font-semibold">{item.namaLengkap}</td>
 <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">
 {formatDateID(item.tanggalSurat || item.dateCreated)}
 </td>
 <td className="py-3 px-3 text-xs">
 <p className="line-clamp-2 text-muted-foreground">
 {item.tindakLanjut || '-'}
 </p>
 </td>
 <td className="py-3 px-3 text-center">
 <span
 className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
 item.status === 'Aktif'
 ? 'bg-[#dcfce7] text-[#166534] border-green-200'
 : item.status === 'Inaktif'
 ? 'bg-[#fef08a] text-[#854d0e] border-yellow-300'
 : 'bg-[#ffdad6] text-[#ba1a1a] border-red-200'
 }`}
 >
 {item.status}
 </span>
 </td>
 <td className="py-3 px-3 text-center">
 <div className="flex items-center justify-center gap-1">
 <button
 onClick={() => onViewItem(item)}
 className="p-1 rounded-lg bg-primary text-primary-foreground text-white hover:bg-primary/90 transition-colors"
 title="Lihat Detail Surat"
 >
 <span className="material-symbols-outlined text-[16px]">visibility</span>
 </button>
 <button
 onClick={() => setEditingItem(item)}
 className="p-1 rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors"
 title="Edit Surat"
 >
 <span className="material-symbols-outlined text-[16px]">edit</span>
 </button>
 <button
 onClick={() => setDeletingItem(item)}
 className="p-1 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
 title="Hapus Surat"
 >
 <span className="material-symbols-outlined text-[16px]">delete</span>
 </button>
 
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 ) : (
 /* Cards View */
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {filteredList.map((item, index) => (
 <div
 key={`${item.id}-${index}`}
 className="soft-card p-5 flex flex-col gap-3 relative overflow-hidden group hover:shadow-md transition-all"
 >
 {/* Decorator Left Border Line */}
 <div
 className={`absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-200 ${
 item.status === 'Aktif'
 ? 'bg-primary text-primary-foreground'
 : item.status === 'Inaktif'
 ? 'bg-[#854d0e]'
 : 'bg-[#ba1a1a]'
 }`}
 />

 {/* Title, Code & Badge */}
 <div className="flex justify-between items-start pl-2">
 <div>
 <h3 className="font-bold text-base text-foreground mb-0.5">
 {item.namaLengkap}
 </h3>
 <div className="flex items-center gap-2 text-xs font-mono">
 <span className="text-gray-500">No. Surat: {item.nomorSurat || item.nik || '-'}</span>
 </div>
 {item.nomorRegister && (
 <div className="text-xs font-mono text-primary font-bold mt-0.5">
 No. Reg: {item.nomorRegister}
 </div>
 )}
 </div>
 <span
 className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${
 item.status === 'Aktif'
 ? 'bg-[#dcfce7] text-[#166534] border-green-200'
 : item.status === 'Inaktif'
 ? 'bg-[#fef08a] text-[#854d0e] border-yellow-300'
 : 'bg-[#ffdad6] text-[#ba1a1a] border-red-200'
 }`}
 >
 {item.status}
 </span>
 </div>

 {/* Category & Perihal */}
 <div className="pl-2 space-y-1">
 <div className="flex items-center gap-2">
 <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 dark:bg-blue-950/60 text-blue-800 rounded">
 {item.category}
 </span>
 <span className="text-xs text-gray-500">{formatDateID(item.tanggalSurat || item.dateCreated)}</span>
 </div>
 {item.description && (
 <p className="text-xs text-muted-foreground line-clamp-2 italic">
 "{item.description}"
 </p>
 )}
 </div>

 {/* Tindak Lanjut Box */}
 {item.tindakLanjut && (
 <div className="ml-2 p-2.5 bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 rounded-xl text-xs space-y-0.5">
 <span className="font-bold text-primary text-[10px] uppercase">
 Tindak Lanjut:
 </span>
 <p className="text-gray-700 font-medium line-clamp-2">
 {item.tindakLanjut}
 </p>
 </div>
 )}

 {/* Action Buttons: Lihat, Ubah, Hapus & Cetak */}
 <div className="pl-2 pt-3 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-2">
 <button
 onClick={() => onViewItem(item)}
 className="flex items-center justify-center gap-1 bg-primary text-primary-foreground text-white py-2 rounded-xl text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer shadow-2xs"
 title="Lihat Detail Dokumen"
 >
 <span className="material-symbols-outlined text-[16px]">visibility</span>
 Lihat
 </button>

 <button
 onClick={() => setEditingItem(item)}
 className="flex items-center justify-center gap-1 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 py-2 rounded-xl text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
 title="Edit & Simpan Perubahan"
 >
 <span className="material-symbols-outlined text-[16px]">edit</span>
 Edit
 </button>

 <button
 onClick={() => setDeletingItem(item)}
 className="flex items-center justify-center gap-1 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 py-2 rounded-xl text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors cursor-pointer"
 title="Hapus Arsip Dokumen"
 >
 <span className="material-symbols-outlined text-[16px]">delete</span>
 Hapus
 </button>

 
 </div>
 </div>
 ))}
 </div>
 )}

 {/* Floating Action Button (FAB) */}
 <button
 onClick={onOpenAddArsip}
 aria-label="Tambah Arsip"
 className="fixed right-4 bottom-20 md:bottom-8 w-14 h-14 bg-primary text-primary-foreground text-white rounded-2xl shadow-xl flex items-center justify-center hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer"
 >
 <span className="material-symbols-outlined text-[28px]">add</span>
 </button>

 {/* Edit Modal */}
 {editingItem && (
 <AddArsipModal
 isOpen={!!editingItem}
 onClose={() => setEditingItem(null)}
 onAdd={() => {}}
 onUpdate={(updated) => {
 if (onUpdateArsip) {
 onUpdateArsip(updated);
 }
 setEditingItem(null);
 }}
 editingItem={editingItem}
 />
 )}

 {/* Delete Confirmation Modal */}
 {deletingItem && (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in backdrop-blur-xs">
 <div className="soft-card w-full max-w-md overflow-hidden p-0">
 <div className="p-6 text-center space-y-4">
 <div className="w-14 h-14 bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
 <span className="material-symbols-outlined text-3xl">delete_forever</span>
 </div>
 <div className="space-y-1">
 <h3 className="text-lg font-bold text-foreground">
 Konfirmasi Hapus Arsip Surat
 </h3>
 <p className="text-xs text-muted-foreground">
 Apakah Anda yakin ingin menghapus arsip dokumen ini? Tindakan ini tidak dapat dibatalkan.
 </p>
 </div>

 <div className="bg-red-50/50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 p-3 rounded-xl text-left text-xs space-y-1">
 <p className="font-bold text-red-900 dark:text-red-300">{deletingItem.namaLengkap}</p>
 <p className="font-mono text-red-700 dark:text-red-400">No. Surat: {deletingItem.nomorSurat || deletingItem.nik}</p>
 <p className="font-mono text-blue-700 ">No. Register: {deletingItem.nomorRegister || '-'}</p>
 <p className="text-muted-foreground">Kategori: {deletingItem.category}</p>
 </div>

 <div className="flex gap-3 pt-2">
 <button
 type="button"
 onClick={() => setDeletingItem(null)}
 className="flex-1 py-2.5 rounded-xl border border-border text-xs font-bold text-muted-foreground hover:bg-gray-100 transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="button"
 onClick={handleDeleteConfirm}
 className="flex-1 py-2.5 rounded-xl bg-gradient-to-tl from-warning to-[#f5365c] text-white shadow-md hover:shadow-lg active:opacity-85 text-xs font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-1"
 >
 <span className="material-symbols-outlined text-[16px]">delete</span>
 Hapus Permanen
 </button>
 </div>
 </div>
 </div>
 </div>
 )}
 
 </div>
 );
};