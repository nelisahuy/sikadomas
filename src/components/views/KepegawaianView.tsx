import React, { useState } from 'react';
import { KepegawaianItem, KepegawaianJabatan } from '../../types';
import { AddKepegawaianModal } from '../modals/AddKepegawaianModal';

import { exportToExcel } from '../../utils/excelUtils';
import { printLaporan } from '../../utils/printUtils';
import { exportToWord } from '../../utils/wordUtils';
import { formatDateID } from '../../utils/dateUtils';
interface KepegawaianViewProps {
 kepegawaianList: KepegawaianItem[];
 onAddKepegawaian: (item: Omit<KepegawaianItem, 'id'>) => void;
 onUpdateKepegawaian: (item: KepegawaianItem) => void;
 onDeleteKepegawaian: (id: string) => void;
}

const JABATAN_OPTIONS: { key: string; label: string; icon: string }[] = [
 { key: 'SEMUA', label: 'Semua Jabatan', icon: 'apps' },
 { key: 'CAMAT', label: 'Camat', icon: 'account_balance' },
 { key: 'LURAH', label: 'Lurah Kadomas', icon: 'stars' },
 { key: 'SEKRETARIS LURAH', label: 'Sekretaris Lurah', icon: 'edit_note' },
 { key: 'KEPALA SEKSI PEMERINTAHAN', label: 'Kasi Pemerintahan', icon: 'gavel' },
 { key: 'KEPALA SEKSI PEMBANGUNAN', label: 'Kasi Pembangunan', icon: 'engineering' },
 { key: 'KEPALA SEKSI KESEJAHTERAAN SOSIAL', label: 'Kasi Kesra', icon: 'volunteer_activism' },
 { key: 'STAF SEKRETARIS LURAH', label: 'Staf Sekretaris Lurah', icon: 'badge' },
 { key: 'STAF KASI PEMERINTAHAN', label: 'Staf Kasi Pemerintahan', icon: 'badge' },
 { key: 'STAF KASI PEMBANGUNAN', label: 'Staf Kasi Pembangunan', icon: 'badge' },
 { key: 'STAF KASI KESOS', label: 'Staf Kasi Kesos', icon: 'badge' },
 { key: 'PELAKSANA', label: 'Pelaksana', icon: 'manage_accounts' },
 { key: 'PRAMU KEBERSIHAN DAN STAF', label: 'Pramu Kebersihan', icon: 'cleaning_services' },
];

export const KepegawaianView: React.FC<KepegawaianViewProps> = ({
 kepegawaianList,
 onAddKepegawaian,
 onUpdateKepegawaian,
 onDeleteKepegawaian,
}) => {
 const [selectedJabatan, setSelectedJabatan] = useState<string>('SEMUA');
 const [statusFilter, setStatusFilter] = useState<string>('Semua');
 const [searchQuery, setSearchQuery] = useState('');
 const [showOrganigram, setShowOrganigram] = useState(false);

 const [isAddModalOpen, setIsAddModalOpen] = useState(false);
 const [editingItem, setEditingItem] = useState<KepegawaianItem | null>(null);
 
 const [deletingId, setDeletingId] = useState<string | null>(null);

 // Filtered List
 const filteredList = kepegawaianList.filter((item) => {
 const matchesJabatan =
 selectedJabatan === 'SEMUA' || item.jabatan === selectedJabatan;

 const matchesStatus =
 statusFilter === 'Semua' || item.status === statusFilter;

 const q = searchQuery.toLowerCase();
 const matchesQuery =
 !searchQuery ||
 (item.name || '').toLowerCase().includes(q) ||
 (item.nip || '').toLowerCase().includes(q) ||
 (item.jabatan || '').toLowerCase().includes(q) ||
 (item.golongan && item.golongan.toLowerCase().includes(q));

 return matchesJabatan && matchesStatus && matchesQuery;
 });

 // Key Statistics
 const totalPegawai = kepegawaianList.length;
 const totalPns = kepegawaianList.filter((i) => i.status === 'PNS' || i.status === 'Plt.').length;
 const totalPppk = kepegawaianList.filter((i) => i.status === 'PPPK').length;
 const totalPppkpw = kepegawaianList.filter((i) => i.status === 'PPPKPW').length;
 const totalHonorer = kepegawaianList.filter((i) => i.status === 'Honorer/Non-ASN').length;

 // Export Excel (.xlsx) Handler
 const handleExportExcel = () => {
 const dataToExport = filteredList.length > 0 ? filteredList : kepegawaianList;
 const formattedData = dataToExport.map((item, idx) => ({
 No: idx + 1,
 Nama: item.name,
 NIP: item.nip,
 Jabatan: item.jabatan,
 'Pangkat / Golongan': item.golongan || '-',
 Pendidikan: item.education || '-',
 Status: item.status,
 'No. HP / Kontak': item.phone || '-',
 Email: item.email || '-',
 Alamat: item.address || '-',
 'Nomor SK Jabatan': item.skNumber || '-',
 }));

 exportToExcel(
 formattedData,
 `data_kepegawaian_kadomas_${new Date().toISOString().slice(0, 10)}`,
 'Data Kepegawaian'
 );
 };

 // Helper for Organigram
 const getStaffByJabatan = (jabatan: KepegawaianJabatan) => {
 return kepegawaianList.filter((i) => i.jabatan === jabatan);
 };

 return (
 <div className="space-y-6 pb-20 animate-fade-in text-left">
 {/* Top Header Card */}
 <div className="bg-gradient-to-r from-[#00236f] via-[#1e3a8a] to-[#2563eb] text-white p-6 rounded-3xl shadow-md relative overflow-hidden">
 <div className="absolute -right-10 -bottom-10 opacity-10 text-white pointer-events-none">
 <span className="material-symbols-outlined text-[200px]">badge</span>
 </div>

 <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div className="space-y-1">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold backdrop-blur-xs">
 <span className="material-symbols-outlined text-sm">account_balance</span>
 Kepegawaian & Structure Organisasi Kelurahan Kadomas
 </div>
 <h2 className="text-2xl font-black tracking-tight text-white leading-tight">
 Direktori Kepegawaian<br />& Aparatur
          </h2>
          
 <p className="text-sm text-blue-100/90 max-w-2xl">
 Pengelolaan data Aparatur Sipil Negara (ASN), PPPK, serta Pelaksana & Staf Kantor Kelurahan Kadomas, Kecamatan Pandeglang.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 <button
 onClick={() => setShowOrganigram(!showOrganigram)}
 className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
 showOrganigram
 ? 'bg-amber-400 text-amber-950 hover:bg-amber-300'
 : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-xs'
 }`}
 >
 <span className="material-symbols-outlined text-[18px]">account_tree</span>
 {showOrganigram ? 'Tutup Organigram' : 'Bagan Struktur Organisasi'}
 </button>

 

 <button
 onClick={handleExportExcel}
 className="bg-[#107c41] hover:bg-[#0e6c38] text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
 title="Ekspor Data Kepegawaian ke format Excel (.xlsx)"
 >
 <span className="material-symbols-outlined text-[18px]">file_download</span>
 Ekspor Excel
 </button>
 <button
 onClick={() => exportToWord(kepegawaianList, 'Data_Kepegawaian', 'Data Kepegawaian')}
 className="bg-[#2b5797] hover:bg-[#1f4075] text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
 title="Ekspor Data Kepegawaian ke format Word (.docx)"
 >
 <span className="material-symbols-outlined text-[18px]">description</span>
 Ekspor Word
 </button>

 <button
 onClick={() => {
 setEditingItem(null);
 setIsAddModalOpen(true);
 }}
 className="bg-gradient-to-tl from-success to-[#2dcecc] text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md hover:shadow-lg active:opacity-85 cursor-pointer"
 >
 <span className="material-symbols-outlined text-[18px]">person_add</span>
 Tambah Pegawai
 </button>
 </div>
 </div>
 </div>

 {/* Stats Summary Widget */}
 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
 <div className="p-3.5 soft-card flex items-center gap-2.5">
 <div className="w-10 h-10 bg-blue-50 text-primary rounded-xl flex items-center justify-center shrink-0">
 <span className="material-symbols-outlined text-xl">groups</span>
 </div>
 <div>
 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 Total Aparatur
 </p>
 <p className="text-lg font-black text-primary font-mono">
 {totalPegawai} <span className="text-[10px] font-normal text-gray-500">Orang</span>
 </p>
 </div>
 </div>

 <div className="p-3.5 soft-card flex items-center gap-2.5">
 <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-xl flex items-center justify-center shrink-0">
 <span className="material-symbols-outlined text-xl">verified</span>
 </div>
 <div>
 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 PNS / ASN
 </p>
 <p className="text-lg font-black text-emerald-700 dark:text-emerald-400 font-mono">
 {totalPns} <span className="text-[10px] font-normal text-gray-500">Orang</span>
 </p>
 </div>
 </div>

 <div className="p-3.5 soft-card flex items-center gap-2.5">
 <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded-xl flex items-center justify-center shrink-0">
 <span className="material-symbols-outlined text-xl">workspace_premium</span>
 </div>
 <div>
 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 PPPK
 </p>
 <p className="text-lg font-black text-purple-700 dark:text-purple-400 font-mono">
 {totalPppk} <span className="text-[10px] font-normal text-gray-500">Orang</span>
 </p>
 </div>
 </div>

 <div className="p-3.5 soft-card flex items-center gap-2.5">
 <div className="w-10 h-10 bg-cyan-50 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 rounded-xl flex items-center justify-center shrink-0">
 <span className="material-symbols-outlined text-xl">badge</span>
 </div>
 <div>
 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 PPPKPW
 </p>
 <p className="text-lg font-black text-cyan-700 dark:text-cyan-400 font-mono">
 {totalPppkpw} <span className="text-[10px] font-normal text-gray-500">Orang</span>
 </p>
 </div>
 </div>

 <div className="p-3.5 soft-card flex items-center gap-2.5">
 <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 rounded-xl flex items-center justify-center shrink-0">
 <span className="material-symbols-outlined text-xl">person_outline</span>
 </div>
 <div>
 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
 Non-ASN / Staf
 </p>
 <p className="text-lg font-black text-amber-700 dark:text-amber-400 font-mono">
 {totalHonorer} <span className="text-[10px] font-normal text-gray-500">Orang</span>
 </p>
 </div>
 </div>
 </div>

 {/* Visual Organigram Tree Section (Collapsible) */}
 {showOrganigram && (
 <div className="soft-card p-6 space-y-6 animate-fade-in border-2 border-primary/20">
 <div className="flex items-center justify-between border-b border-border pb-4">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary text-2xl">
 account_tree
 </span>
 <div>
 <h3 className="font-bold text-base text-primary">
 Bagan Struktur Organisasi Kelurahan Kadomas
 </h3>
 <p className="text-xs text-muted-foreground">
 Hierarki Pimpinan Kecamatan, Kelurahan, Kepala Seksi, Pelaksana & Staf
 </p>
 </div>
 </div>
 <span className="px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-bold font-mono">
 Pandeglang - Banten
 </span>
 </div>

 {/* Organigram Hierarchy */}
 <div className="space-y-6 text-center max-w-5xl mx-auto py-2">
 {/* Level 1: CAMAT */}
 <div className="flex flex-col items-center">
 <div className="text-[11px] uppercase font-bold text-amber-700 dark:text-amber-400 tracking-wider mb-1">
 Aparat Kecamatan / Pembina Wilayah
 </div>
 {getStaffByJabatan('CAMAT').map((p) => (
 <div
 key={p.id}
 className="w-full max-w-sm p-3.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl shadow-sm border border-amber-400"
 >
 <p className="text-[10px] font-bold uppercase tracking-wider text-amber-100">
 {p.jabatan}
 </p>
 <h4 className="font-bold text-sm tracking-tight">{p.name}</h4>
 <p className="text-[11px] font-mono text-amber-100">NIP: {p.nip}</p>
 </div>
 ))}
 <div className="w-0.5 h-6 bg-primary text-primary-foreground dark:bg-blue-500 my-1"></div>
 </div>

 {/* Level 2: LURAH */}
 <div className="flex flex-col items-center">
 <div className="text-[11px] uppercase font-bold text-primary tracking-wider mb-1">
 Kepala Kelurahan / Desa
 </div>
 {[...getStaffByJabatan('LURAH')].map((p) => (
 <div
 key={p.id}
 className="w-full max-w-sm p-4 bg-primary text-primary-foreground text-white rounded-2xl shadow-md border border-blue-400"
 >
 <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
 {p.jabatan}
 </p>
 <h4 className="font-bold text-base tracking-tight">{p.name}</h4>
 <p className="text-xs font-mono text-blue-200">NIP: {p.nip}</p>
 <p className="text-[11px] text-blue-300 mt-0.5">{p.golongan}</p>
 </div>
 ))}
 <div className="w-0.5 h-6 bg-primary text-primary-foreground dark:bg-blue-500 my-1"></div>
 </div>

 {/* Level 3: SEKRETARIS LURAH */}
 <div className="flex flex-col items-center">
 <div className="text-[11px] uppercase font-bold text-blue-800 tracking-wider mb-1">
 Unsur Sekretariat
 </div>
 {getStaffByJabatan('SEKRETARIS LURAH').map((p) => (
 <div
 key={p.id}
 className="w-full max-w-sm p-3.5 bg-[#1e3a8a] text-white rounded-2xl shadow-sm border border-blue-300"
 >
 <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
 {p.jabatan}
 </p>
 <h4 className="font-bold text-sm tracking-tight">{p.name}</h4>
 <p className="text-xs font-mono text-blue-200">NIP: {p.nip}</p>
 </div>
 ))}
 <div className="w-0.5 h-6 bg-primary text-primary-foreground dark:bg-blue-500 my-1"></div>
 </div>

 {/* Level 4: KEPALA SEKSI (Grid of 3) */}
 <div className="space-y-2">
 <div className="text-[11px] uppercase font-bold text-muted-foreground tracking-wider">
 Kepala Seksi Operasional
 </div>

 <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
 {/* Kasi Pemerintahan */}
 <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl">
 <p className="text-[10px] font-bold text-primary uppercase">
 Kasi Pemerintahan
 </p>
 {getStaffByJabatan('KEPALA SEKSI PEMERINTAHAN').map((p) => (
 <div key={p.id} className="mt-1">
 <p className="font-bold text-xs text-foreground ">{p.name}</p>
 <p className="text-[10px] font-mono text-gray-500">{p.nip}</p>
 </div>
 ))}
 </div>

 {/* Kasi Pembangunan */}
 <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl">
 <p className="text-[10px] font-bold text-indigo-900 dark:text-indigo-300 uppercase">
 Kasi Pembangunan
 </p>
 {getStaffByJabatan('KEPALA SEKSI PEMBANGUNAN').map((p) => (
 <div key={p.id} className="mt-1">
 <p className="font-bold text-xs text-foreground ">{p.name}</p>
 <p className="text-[10px] font-mono text-gray-500">{p.nip}</p>
 </div>
 ))}
 </div>

 {/* Kasi Kesra */}
 <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
 <p className="text-[10px] font-bold text-emerald-900 dark:text-emerald-300 uppercase">
 Kasi Kesejahteraan Sosial
 </p>
 {getStaffByJabatan('KEPALA SEKSI KESEJAHTERAAN SOSIAL').map((p) => (
 <div key={p.id} className="mt-1">
 <p className="font-bold text-xs text-foreground ">{p.name}</p>
 <p className="text-[10px] font-mono text-gray-500">{p.nip}</p>
 </div>
 ))}
 </div>
 </div>
 </div>

 {/* Level 5, 6, 7: Staf, Pelaksana & Pramu Kebersihan */}
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-3">
 <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-left">
 <p className="text-[10px] font-bold text-blue-900 uppercase mb-1">
 Staf Seklur ({getStaffByJabatan('STAF SEKRETARIS LURAH').length})
 </p>
 <div className="space-y-1">
 {getStaffByJabatan('STAF SEKRETARIS LURAH').map((p) => (
 <div key={p.id} className="text-xs bg-card p-2 rounded-xl border border-blue-100 ">
 <span className="font-bold text-foreground">{p.name}</span> &bull; <span className="font-mono text-[10px] text-blue-700 ">{p.status}</span>
 </div>
 ))}
 {getStaffByJabatan('STAF SEKRETARIS LURAH').length === 0 && (
 <p className="text-[11px] text-gray-400 italic">Belum ada staf</p>
 )}
 </div>
 </div>

 <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-left">
 <p className="text-[10px] font-bold text-blue-900 uppercase mb-1">
 Staf Pemerintahan ({getStaffByJabatan('STAF KASI PEMERINTAHAN').length})
 </p>
 <div className="space-y-1">
 {getStaffByJabatan('STAF KASI PEMERINTAHAN').map((p) => (
 <div key={p.id} className="text-xs bg-card p-2 rounded-xl border border-blue-100 ">
 <span className="font-bold text-foreground">{p.name}</span> &bull; <span className="font-mono text-[10px] text-blue-700 ">{p.status}</span>
 </div>
 ))}
 {getStaffByJabatan('STAF KASI PEMERINTAHAN').length === 0 && (
 <p className="text-[11px] text-gray-400 italic">Belum ada staf</p>
 )}
 </div>
 </div>

 <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-left">
 <p className="text-[10px] font-bold text-blue-900 uppercase mb-1">
 Staf Pembangunan ({getStaffByJabatan('STAF KASI PEMBANGUNAN').length})
 </p>
 <div className="space-y-1">
 {getStaffByJabatan('STAF KASI PEMBANGUNAN').map((p) => (
 <div key={p.id} className="text-xs bg-card p-2 rounded-xl border border-blue-100 ">
 <span className="font-bold text-foreground">{p.name}</span> &bull; <span className="font-mono text-[10px] text-blue-700 ">{p.status}</span>
 </div>
 ))}
 {getStaffByJabatan('STAF KASI PEMBANGUNAN').length === 0 && (
 <p className="text-[11px] text-gray-400 italic">Belum ada staf</p>
 )}
 </div>
 </div>

 <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-left">
 <p className="text-[10px] font-bold text-blue-900 uppercase mb-1">
 Staf Kesos ({getStaffByJabatan('STAF KASI KESOS').length})
 </p>
 <div className="space-y-1">
 {getStaffByJabatan('STAF KASI KESOS').map((p) => (
 <div key={p.id} className="text-xs bg-card p-2 rounded-xl border border-blue-100 ">
 <span className="font-bold text-foreground">{p.name}</span> &bull; <span className="font-mono text-[10px] text-blue-700 ">{p.status}</span>
 </div>
 ))}
 {getStaffByJabatan('STAF KASI KESOS').length === 0 && (
 <p className="text-[11px] text-gray-400 italic">Belum ada staf</p>
 )}
 </div>
 </div>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3">
 <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl text-left">
 <p className="text-[10px] font-bold text-purple-900 dark:text-purple-300 uppercase mb-1">
 Pelaksana ({getStaffByJabatan('PELAKSANA').length})
 </p>
 <div className="space-y-1">
 {getStaffByJabatan('PELAKSANA').map((p) => (
 <div key={p.id} className="text-xs bg-card p-2 rounded-xl border border-purple-100 ">
 <span className="font-bold text-foreground">{p.name}</span> &bull; <span className="font-mono text-[10px] text-purple-700 dark:text-purple-400">{p.status}</span>
 </div>
 ))}
 </div>
 </div>

 <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-left">
 <p className="text-[10px] font-bold text-amber-900 dark:text-amber-300 uppercase mb-1">
 Pramu Kebersihan & Staf ({getStaffByJabatan('PRAMU KEBERSIHAN DAN STAF').length})
 </p>
 <div className="space-y-1">
 {getStaffByJabatan('PRAMU KEBERSIHAN DAN STAF').map((p) => (
 <div key={p.id} className="text-xs bg-card p-2 rounded-xl border border-amber-100 ">
 <span className="font-bold text-foreground">{p.name}</span> &bull; <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400">{p.status}</span>
 </div>
 ))}
 </div>
 </div>
 </div>
 </div>
 </div>
 )}

 {/* Filter and Search Bar */}
 <div className="soft-card p-4 space-y-3">
 {/* Horizontal Position Tabs */}
 <div className="flex flex-wrap items-center gap-2">
 {JABATAN_OPTIONS.map((opt) => {
 const isActive = selectedJabatan === opt.key;
 return (
 <button
 key={opt.key}
 onClick={() => setSelectedJabatan(opt.key)}
 className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
 isActive
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : 'bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground '
 }`}
 >
 <span className="material-symbols-outlined text-[16px]">{opt.icon}</span>
 {opt.label}
 </button>
 );
 })}
 </div>

 {/* Search & Status Filter */}
 <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-border ">
 <div className="relative flex-1 w-full">
 <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-muted-foreground text-[20px]">
 search
 </span>
 <input
 type="text"
 placeholder="Cari berdasarkan nama, NIP, jabatan, atau golongan..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="w-full pl-10 pr-4 py-2 soft-input text-xs text-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
 <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">
 Status ASN:
 </span>
 <select
 value={statusFilter}
 onChange={(e) => setStatusFilter(e.target.value)}
 className="px-3 py-2 soft-input text-xs font-medium focus:outline-none focus:border-primary"
 >
 <option value="Semua">Semua Status</option>
 <option value="PNS">PNS</option>
 <option value="PPPK">PPPK</option>
 <option value="PPPKPW">PPPKPW (Paruh Waktu)</option>
 <option value="Plt.">Plt.</option>
 <option value="Honorer/Non-ASN">Honorer / Non-ASN</option>
 </select>
 </div>
 </div>
 </div>

 {/* Grid of Employee Cards */}
 <div className="space-y-3">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
 <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
 Menampilkan {filteredList.length} dari {kepegawaianList.length} Aparatur
 </p>
 <button
 onClick={handleExportExcel}
 className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
 title="Ekspor Data Pegawai ke Excel (.xlsx)"
 >
 <span className="material-symbols-outlined text-[16px]">file_download</span>
 Ekspor Excel (.xlsx)
 </button>
 </div>

 {filteredList.length === 0 ? (
 <div className="soft-card p-12 text-center">
 <span className="material-symbols-outlined text-gray-400 text-5xl mb-2">
 badge
 </span>
 <h4 className="font-bold text-muted-foreground">
 Tidak Ada Data Pegawai Ditemukan
 </h4>
 <p className="text-xs text-gray-500 mt-1">
 Coba ubah kata kunci pencarian atau filter jabatan kepegawaian.
 </p>
 </div>
 ) : (
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
 {filteredList.map((item) => {
 const isPns = item.status === 'PNS' || item.status === 'Plt.';
 const isPppk = item.status === 'PPPK';
 const isPppkpw = item.status === 'PPPKPW';

 return (
 <div
 key={item.id}
 className="soft-card p-5 transition-all space-y-4 flex flex-col justify-between"
 >
 <div className="space-y-3">
 {/* Badge Header */}
 <div className="flex items-start justify-between gap-2">
 <span className="px-2.5 py-1 rounded-lg bg-accent text-accent-foreground text-primary font-bold text-[10px] uppercase tracking-wide">
 {item.jabatan}
 </span>
 <span
 className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
 isPns
 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
 : isPppk
 ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300'
 : isPppkpw
 ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300'
 : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
 }`}
 >
 {item.status}
 </span>
 </div>

 {/* Name & NIP */}
 <div>
 <h3 className="font-bold text-base text-foreground tracking-tight leading-snug">
 {item.name}
 </h3>
 <p className="text-xs font-mono text-muted-foreground mt-0.5">
 NIP: {item.nip}
 </p>
 </div>

 {/* Details Grid */}
 <div className="bg-background/80 p-3 rounded-xl space-y-1.5 text-xs">
 <div className="flex justify-between items-center">
 <span className="text-muted-foreground">Pangkat/Gol:</span>
 <span className="font-semibold text-foreground">
 {item.golongan || '-'}
 </span>
 </div>
 <div className="flex justify-between items-center">
 <span className="text-muted-foreground">Pendidikan:</span>
 <span className="font-semibold text-foreground">
 {item.education || '-'}
 </span>
 </div>
 <div className="flex justify-between items-center">
 <span className="text-muted-foreground">No. SK Jabatan:</span>
 <span className="font-mono text-[10px] text-primary font-semibold">
 {item.skNumber || '-'}
 </span>
 </div>
 </div>

 {/* Contact Info */}
 <div className="space-y-1 text-xs text-muted-foreground ">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-[16px] text-primary">
 call
 </span>
 <span className="font-mono">{item.phone}</span>
 </div>
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-[16px] text-primary">
 mail
 </span>
 <span className="break-words">{item.email}</span>
 </div>
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-[16px] text-primary">
 location_on
 </span>
 <span className="break-words text-[11px]">{item.address}</span>
 </div>
 </div>
 </div>

 {/* Card Action Buttons */}
 <div className="pt-3 border-t border-border flex justify-end gap-2">
 <button
 onClick={() => {
 setEditingItem(item);
 setIsAddModalOpen(true);
 }}
 className="px-3 py-1.5 rounded-xl soft-shadow border-none text-xs font-semibold text-primary hover:bg-accent hover:text-accent-foreground transition-colors flex items-center gap-1 cursor-pointer"
 >
 <span className="material-symbols-outlined text-[16px]">edit</span>
 Edit
 </button>
 <button
 onClick={() => setDeletingId(item.id)}
 className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1 cursor-pointer"
 >
 <span className="material-symbols-outlined text-[16px]">delete</span>
 Hapus
 </button>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>

 {/* Add / Edit Pegawai Modal */}
 <AddKepegawaianModal
 isOpen={isAddModalOpen}
 onClose={() => {
 setIsAddModalOpen(false);
 setEditingItem(null);
 }}
 onAdd={onAddKepegawaian}
 onUpdate={onUpdateKepegawaian}
 editingItem={editingItem}
 />

 

 {/* Delete Confirmation Modal */}
 {deletingId && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
 <div className="soft-card p-6 w-full max-w-sm space-y-4 text-center">
 <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
 <span className="material-symbols-outlined text-2xl">warning</span>
 </div>
 <div>
 <h3 className="font-bold text-base text-foreground">
 Hapus Data Pegawai?
 </h3>
 <p className="text-xs text-gray-500 mt-1">
 Data aparatur ini akan dihapus permanen dari sistem kearsipan kepegawaian.
 </p>
 </div>
 <div className="flex justify-center gap-3 pt-2">
 <button
 onClick={() => setDeletingId(null)}
 className="px-4 py-2 rounded-xl soft-shadow border-none text-xs font-semibold text-muted-foreground hover:bg-gray-100 cursor-pointer"
 >
 Batal
 </button>
 <button
 onClick={() => {
 onDeleteKepegawaian(deletingId);
 setDeletingId(null);
 }}
 className="px-4 py-2 rounded-xl bg-gradient-to-tl from-warning to-[#f5365c] text-xs font-semibold text-white cursor-pointer shadow-md hover:shadow-lg active:opacity-85"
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
