import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { KelembagaanItem, KelembagaanCategory, KepegawaianItem, UserSession } from '../../types';
import { AddKelembagaanModal } from '../modals/AddKelembagaanModal';

import { ImportKelembagaanModal } from '../modals/ImportKelembagaanModal';
import { exportToExcel } from '../../utils/excelUtils';
import { printLaporan } from '../../utils/printUtils';
import { exportKelembagaanToDocx } from '../../utils/docxExportUtils';
import { formatDateID } from '../../utils/dateUtils';
interface KelembagaanViewProps {
 kelembagaanList: KelembagaanItem[];
 kepegawaianList?: KepegawaianItem[];
 onAddKelembagaan: (item: Omit<KelembagaanItem, 'id'>) => void;
 onUpdateKelembagaan: (updated: KelembagaanItem) => void;
 onDeleteKelembagaan: (id: string) => void;
 onDeleteAllKelembagaan?: () => void;
 currentUser?: UserSession | null;
}

const CATEGORIES: { id: 'SEMUA' | KelembagaanCategory; label: string; icon: string; countColor: string }[] = [
 { id: 'SEMUA', label: 'Semua Lembaga', icon: 'apps', countColor: 'bg-accent text-accent-foreground text-primary ' },
 { id: 'RT', label: 'RT (Rukun Tetangga)', icon: 'home', countColor: 'bg-blue-100 text-blue-800 ' },
 { id: 'RW', label: 'RW (Rukun Warga)', icon: 'domain', countColor: 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200' },
 { id: 'LPM', label: 'LPM', icon: 'engineering', countColor: 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200' },
 { id: 'PKK', label: 'PKK', icon: 'family_restroom', countColor: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200' },
 { id: 'KARANG TARUNA', label: 'Karang Taruna', icon: 'groups', countColor: 'bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200' },
 { id: 'KADER POSYANDU', label: 'Kader Posyandu', icon: 'medical_services', countColor: 'bg-pink-100 dark:bg-pink-900/60 text-pink-800 dark:text-pink-200' },
 { id: 'LINMAS', label: 'Linmas', icon: 'security', countColor: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200' },
];

export const KelembagaanView: React.FC<KelembagaanViewProps> = ({
 kelembagaanList,
 kepegawaianList = [],
 onAddKelembagaan,
 onUpdateKelembagaan,
 onDeleteKelembagaan,
 onDeleteAllKelembagaan,
 currentUser,
}) => {
 const isOfficer = currentUser?.role !== 'Masyarakat' && currentUser?.role !== 'Warga';
 const [selectedCategory, setSelectedCategory] = useState<'SEMUA' | KelembagaanCategory>('SEMUA');
 const [searchQuery, setSearchQuery] = useState('');
 const [selectedRwFilter, setSelectedRwFilter] = useState<string>('Semua');
 const [isAddModalOpen, setIsAddModalOpen] = useState(false);
 const [editingItem, setEditingItem] = useState<KelembagaanItem | null>(null);
 const [deletingItem, setDeletingItem] = useState<KelembagaanItem | null>(null);
 const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
 
 const [isImportModalOpen, setIsImportModalOpen] = useState(false);

 // Export Excel Kelembagaan
 
 const handleExportDocx = () => {
 exportKelembagaanToDocx(kelembagaanList, 'Laporan_Kelembagaan_Kadomas.docx');
 };

 const handlePrint = () => {
   const dataToPrint = filteredList.length > 0 ? filteredList : kelembagaanList;
   const tableHeaders = ['Nama', 'NIK', 'Jabatan', 'Kategori', 'RT/RW', 'No Telepon', 'Alamat', 'Nomor SK'];
   const tableData = dataToPrint.map(item => [
     item.name,
     item.nik || '-',
     item.position,
     item.category,
     `${item.rt || '-'}/${item.rw || '-'}`,
     item.phone || '-',
     item.address || '-',
     item.skNumber || '-'
   ]);
   printLaporan('Kelembagaan Kemasyarakatan', tableHeaders, tableData);
 };
 
 
 const handleExportExcel = () => {
 const formattedData = kelembagaanList.map((item) => ({
 Nama: item.name,
 NIK: item.nik || '-',
 Jabatan: item.position,
 Kategori: item.category,
 RW: item.rw,
 RT: item.rt || '-',
 'No Telepon': item.phone,
 Alamat: item.address,
 Status: item.status,
 SK: item.skNumber || '-',
 }));

 exportToExcel(
 formattedData,
 `data_kelembagaan_kadomas_${new Date().toISOString().slice(0, 10)}`,
 'Kelembagaan'
 );
 };

 // Filtered List
 const filteredList = kelembagaanList.filter((item) => {
 const matchesCategory = selectedCategory === 'SEMUA' || item.category === selectedCategory;
 const matchesRw = selectedRwFilter === 'Semua' || item.rw === selectedRwFilter;
 const query = searchQuery.toLowerCase().trim();

 const matchesSearch =
 !query ||
 (item.name || '').toLowerCase().includes(query) ||
 (item.position || '').toLowerCase().includes(query) ||
 (item.skNumber && item.skNumber.toLowerCase().includes(query)) ||
 (item.address || '').toLowerCase().includes(query) ||
 (item.phone || '').includes(query);

 return matchesCategory && matchesRw && matchesSearch;
 });

 // Calculate Category Counts
 const getCategoryCount = (cat: 'SEMUA' | KelembagaanCategory) => {
 if (cat === 'SEMUA') return kelembagaanList.length;
 return kelembagaanList.filter((item) => item.category === cat).length;
 };

 const getCategoryBadgeClass = (cat: KelembagaanCategory) => {
 switch (cat) {
 case 'RT':
 return 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 border-blue-200 ';
 case 'RW':
 return 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800';
 case 'LPM':
 return 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
 case 'PKK':
 return 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
 case 'KARANG TARUNA':
 return 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800';
 case 'LINMAS':
 return 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
 case 'KADER POSYANDU':
 return 'bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800';
 default:
 return 'bg-muted text-muted-foreground border-border';
 }
 };

 const getInitials = (name: string) => {
 const parts = name.replace(/(H\.|Hj\.|Ust\.|Drs\.|Ir\.|S\.Pd\.|S\.Ag\.|S\.Keb)/g, '').trim().split(' ');
 if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
 if (parts[0]) return parts[0].substring(0, 2).toUpperCase();
 return 'KB';
 };

 return (
 <div className="space-y-6 pb-28 md:pb-8 animate-fade-in">
 {/* Page Title Header */}
 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div>
 <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1">
 <span className="material-symbols-outlined text-[18px]">account_tree</span>
 <span>Kelembagaan Masyarakat</span>
 </div>
 <h2 className="text-xl md:text-2xl font-bold text-foreground">
 Direktori Kelembagaan Kelurahan Kadomas
          </h2>
          
 <p className="text-xs md:text-sm text-muted-foreground ">
 Struktur kepengurusan RT, RW, LPM, PKK, Karang Taruna, Kader Posyandu, dan Linmas.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
    {isOfficer && (
  <button
 onClick={() => setIsImportModalOpen(true)}
 className="flex items-center justify-center gap-1.5 bg-card text-primary px-3.5 py-2.5 rounded-xl soft-shadow font-bold text-xs transition-all cursor-pointer shadow-2xs"
 >
 <span className="material-symbols-outlined text-[18px]">file_upload</span>
 Import Excel
 </button>
  )}

 {isOfficer && (
  <button
 onClick={() => setIsDeleteAllModalOpen(true)}
 className="flex items-center justify-center gap-1.5 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-900/60 hover:bg-red-600 hover:text-white px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-2xs"
 >
 <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
 Hapus Semua Data
 </button>
  )}
   {isOfficer && (
    <>
      <button
        onClick={handleExportExcel}
        className="flex items-center justify-center gap-1.5 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 px-3 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-2xs"
      >
        <span className="material-symbols-outlined text-[18px]">table</span>
        Excel
      </button>
      <button
        onClick={handleExportDocx}
        className="flex items-center justify-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 px-3 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-2xs"
      >
        <span className="material-symbols-outlined text-[18px]">description</span>
        Word
      </button>
    </>
  )}
  <button
    onClick={handlePrint}
    className="flex items-center justify-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-2xs dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/60"
  >
    <span className="material-symbols-outlined text-[18px]">print</span>
    Cetak Data
  </button>
 

 {isOfficer && (
  <button
 onClick={() => {
 setEditingItem(null);
 setIsAddModalOpen(true);
 }}
 className="flex items-center justify-center gap-1.5 soft-button px-4 py-2.5 text-xs flex items-center justify-center cursor-pointer"
 >
 <span className="material-symbols-outlined text-[18px]">person_add</span>
 Tambah Pengurus
 </button>
  )}
 </div>
 </div>

 {/* Top Metric Cards */}
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
 <div className="soft-card p-4 flex items-center justify-between">
 <div>
 <p className="text-xs text-muted-foreground font-medium">Total Pengurus</p>
 <p className="text-2xl font-black text-primary mt-0.5">{kelembagaanList.length}</p>
 </div>
 <div className="w-10 h-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center text-primary">
 <span className="material-symbols-outlined text-xl">groups</span>
 </div>
 </div>

 <div className="soft-card p-4 flex items-center justify-between">
 <div>
 <p className="text-xs text-muted-foreground font-medium">RT, RW & LPM</p>
 <p className="text-2xl font-black text-indigo-700 dark:text-indigo-400 mt-0.5">
 {getCategoryCount('RT') + getCategoryCount('RW') + getCategoryCount('LPM')}
 </p>
 </div>
 <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-700 dark:text-indigo-300">
 <span className="material-symbols-outlined text-xl">home_work</span>
 </div>
 </div>

 <div className="soft-card p-4 flex items-center justify-between">
 <div>
 <p className="text-xs text-muted-foreground font-medium">PKK & Karang Taruna</p>
 <p className="text-2xl font-black text-teal-700 dark:text-teal-400 mt-0.5">
 {getCategoryCount('PKK') + getCategoryCount('KARANG TARUNA')}
 </p>
 </div>
 <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center text-teal-700 dark:text-teal-300">
 <span className="material-symbols-outlined text-xl">auto_stories</span>
 </div>
 </div>

 <div className="soft-card p-4 flex items-center justify-between">
 <div>
 <p className="text-xs text-muted-foreground font-medium">Linmas & Posyandu</p>
 <p className="text-2xl font-black text-purple-700 dark:text-purple-400 mt-0.5">
 {getCategoryCount('LINMAS') + getCategoryCount('KADER POSYANDU')}
 </p>
 </div>
 <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-700 dark:text-purple-300">
 <span className="material-symbols-outlined text-xl">shield</span>
 </div>
 </div>
 </div>

 {/* Category Tabs Bar */}
 <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-border ">
 {CATEGORIES.map((cat) => {
 const isActive = selectedCategory === cat.id;
 const count = getCategoryCount(cat.id);

 return (
 <button
 key={cat.id}
 onClick={() => setSelectedCategory(cat.id)}
 className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
 isActive
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'bg-card text-muted-foreground hover:bg-muted/50 soft-shadow '
 }`}
 >
 <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
 <span>{cat.label}</span>
 <span
 className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
 isActive ? 'bg-card text-primary' : cat.countColor
 }`}
 >
 {count}
 </span>
 </button>
 );
 })}
 </div>

 {selectedCategory === 'SEMUA' ? (
        <div className="soft-card p-6">
            <div className="text-center mb-6">
                <h3 className="text-lg font-bold text-foreground">Distribusi Pengurus Lembaga Kemasyarakatan Kelurahan (LKK)</h3>
                <p className="text-xs text-muted-foreground mt-1">Diagram batang jumlah pengurus aktif berdasarkan kategori kelembagaan</p>
            </div>
            <div className="h-80 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={CATEGORIES.filter(c => c.id !== 'SEMUA').map(cat => ({
                            name: cat.label,
                            value: kelembagaanList.filter(k => k.category === cat.id).length,
                            color: cat.id === 'RT' ? '#00236f' : cat.id === 'RW' ? '#1e3a8a' : cat.id === 'LPM' ? '#0284c7' : cat.id === 'PKK' ? '#ec4899' : cat.id === 'KARANG TARUNA' ? '#16a34a' : cat.id === 'KADER POSYANDU' ? '#d97706' : '#9333ea'
                        }))}
                        margin={{ top: 15, right: 10, left: -20, bottom: 45 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontWeight: 600 }}
                            interval={0}
                            angle={-35}
                            textAnchor="end"
                        />
                        <YAxis tick={{ fontSize: 10, fill: '#757682' }} />
                        <Tooltip
                            cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', fontSize: '12px' }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {CATEGORIES.filter(c => c.id !== 'SEMUA').map((entry, index) => (
                                <Cell key={`bar-cell-${index}`} fill={entry.id === 'RT' ? '#00236f' : entry.id === 'RW' ? '#1e3a8a' : entry.id === 'LPM' ? '#0284c7' : entry.id === 'PKK' ? '#ec4899' : entry.id === 'KARANG TARUNA' ? '#16a34a' : entry.id === 'KADER POSYANDU' ? '#d97706' : '#9333ea'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-8 flex justify-center">
                 <div className="p-3 bg-muted text-muted-foreground border border-border rounded-xl text-center inline-block">
                     <p className="text-xs font-bold uppercase tracking-wider">Total Keseluruhan Pengurus</p>
                     <p className="text-2xl font-black text-primary font-mono">{kelembagaanList.length}</p>
                 </div>
            </div>
        </div>
      ) : (
        <>
            {/* Controls Bar: Search & RW Filter */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full flex-1">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-primary text-[20px]">search</span>
                </div>
                <input
                type="text"
                placeholder="Cari Pengurus berdasarkan Nama, Jabatan, SK, atau Nomor Telepon..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-10 py-3 bg-card border border-border rounded-xl text-xs md:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-2xs transition-all"
                />
                {searchQuery && (
                <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-primary dark:hover:text-white cursor-pointer"
                >
                    <span className="material-symbols-outlined text-sm">close</span>
                </button>
                )}
            </div>

            {/* Filter by RW */}
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Wilayah:</span>
                <select
                value={selectedRwFilter}
                onChange={(e) => setSelectedRwFilter(e.target.value)}
                className="px-3 py-3 bg-card border border-border rounded-xl text-xs font-bold text-foreground focus:outline-none focus:border-primary cursor-pointer w-full sm:w-auto"
                >
                <option value="Semua">Semua RW</option>
                <option value="01">RW 01</option>
                <option value="02">RW 02</option>
                <option value="03">RW 03</option>
                <option value="04">RW 04</option>
                </select>
            </div>
            </div>

            {/* Directory Member Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredList.length === 0 ? (
                <div className="col-span-full py-12 text-center soft-card p-8 border-dashed border-2 text-muted-foreground">
                <span className="material-symbols-outlined text-4xl mb-2 text-primary">
                    person_search
                </span>
                <p className="text-sm font-bold text-foreground">Data Kelembagaan Tidak Ditemukan</p>
                <p className="text-xs text-muted-foreground mt-1">
                    Coba sesuaikan kata kunci pencarian atau pilih kategori kelembagaan lainnya.
                </p>
                </div>
            ) : (
                filteredList.map((item) => (
                <div
                    key={item.id}
                    className="soft-card p-5 transition-all flex flex-col justify-between gap-4 group"
                >
                    {/* Card Header Info */}
                    <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-accent text-accent-foreground text-primary font-black text-sm flex items-center justify-center border border-primary/20 /40 shrink-0 group-hover:scale-105 transition-transform">
                            {getInitials(item.name)}
                        </div>
                        <div>
                            <h3 className="font-bold text-sm text-foreground group-hover:text-primary dark:group-hover:text-blue-400 transition-colors leading-snug">
                            {item.name}
                            </h3>
                            <p className="text-xs font-semibold text-primary mt-0.5">{item.position}</p>
                        </div>
                        </div>
                        <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 uppercase tracking-wide ${getCategoryBadgeClass(
                            item.category
                        )}`}
                        >
                        {item.category}
                        </span>
                    </div>

                    {/* Details list */}
                    <div className="space-y-1.5 pt-2 border-t border-border text-xs text-muted-foreground ">
                        <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                            location_on
                        </span>
                        <span className="break-words">{item.address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                            call
                        </span>
                        <span className="font-mono text-xs font-medium">{item.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                            assignment
                        </span>
                        <span>SK: {item.skNumber || '-'}</span>
                        </div>
                        {item.rw && (
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-primary">
                            map
                            </span>
                            <span>Wilayah: RW {item.rw}</span>
                        </div>
                        )}
                    </div>
                    </div>

                    {/* Actions */}
                    {isOfficer && (
                    <div className="flex justify-end gap-2 pt-3 border-t border-border mt-1">
                    <button
                        onClick={() => {
                        setEditingItem(item);
                        setIsAddModalOpen(true);
                        }}
                        className="p-2 text-muted-foreground hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer"
                        title="Edit Data"
                    >
                        <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                        onClick={() => setDeletingItem(item)}
                        className="p-2 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Data"
                    >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                    </div>
                    )}
                </div>
                ))
            )}
            </div>
        </>
      )}

 

 {/* Add / Edit Modal */}
 <AddKelembagaanModal
 isOpen={isAddModalOpen}
 onClose={() => {
 setIsAddModalOpen(false);
 setEditingItem(null);
 }}
 onAdd={onAddKelembagaan}
 onUpdate={onUpdateKelembagaan}
 initialCategory={selectedCategory === 'SEMUA' ? 'RT' : selectedCategory}
 editingItem={editingItem}
 />

 

 {/* Import Kelembagaan Excel Modal */}
 <ImportKelembagaanModal
 isOpen={isImportModalOpen}
 onClose={() => setIsImportModalOpen(false)}
 onImport={(importedItems) => {
 importedItems.forEach((item) => onAddKelembagaan(item));
 }}
 />

 {/* Delete All Modal */}
 {isDeleteAllModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
 <div className="soft-card w-full max-w-sm overflow-hidden animate-scale-up">
 <div className="p-6 text-center">
 <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
 <span className="material-symbols-outlined text-3xl text-red-600 dark:text-red-400">warning</span>
 </div>
 <h3 className="text-lg font-black text-foreground mb-2">Hapus Semua Data?</h3>
 <p className="text-sm text-muted-foreground mb-6">
 Apakah Anda yakin ingin menghapus <span className="font-bold text-red-600">SEMUA</span> data kelembagaan? Tindakan ini tidak dapat dibatalkan dan akan mengosongkan seluruh direktori.
 </p>
 <div className="flex gap-3">
 <button
 onClick={() => setIsDeleteAllModalOpen(false)}
 className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600 text-muted-foreground text-xs font-bold transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 onClick={() => {
 onDeleteAllKelembagaan?.();
 setIsDeleteAllModalOpen(false);
 }}
 className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
 >
 Ya, Hapus Semua
 </button>
 </div>
 </div>
 </div>
 </div>
 )}

 {/* Delete Confirmation Modal */}
 {deletingItem && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
 <div className="soft-card p-6 w-full max-w-sm space-y-4 text-center">
 <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
 <span className="material-symbols-outlined text-2xl">warning</span>
 </div>
 <div>
 <h3 className="font-bold text-base text-foreground">
 Hapus Data Pengurus?
 </h3>
 <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
 Apakah Anda yakin ingin menghapus data pengurus <span className="font-bold text-foreground">"{deletingItem.name}"</span> ({deletingItem.category} - {deletingItem.position})?
 </p>
 </div>
 <div className="flex items-center gap-2 pt-2">
 <button
 onClick={() => setDeletingItem(null)}
 className="flex-1 py-2.5 rounded-xl border border-input text-xs font-bold text-muted-foreground hover:bg-gray-100 transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 onClick={() => {
 onDeleteKelembagaan(deletingItem.id);
 setDeletingItem(null);
 }}
 className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
 >
 Ya, Hapus
 </button>
 </div>
 </div>
 </div>
 )}
 </div>
 );
};
