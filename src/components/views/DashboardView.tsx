import React, { useEffect, useState } from 'react';
import { KADOMAS_RW_RT_DATA } from '../../data/rwRtData';
import { ActivityItem, ArsipItem, PendudukItem, KelembagaanItem, PelayananItem } from '../../types';
import { formatDateID } from '../../utils/dateUtils';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

import { KepegawaianItem } from '../../types';

interface DashboardViewProps {
 arsipList: ArsipItem[];
 activities: ActivityItem[];
 pendudukList?: PendudukItem[];
 kelembagaanList?: KelembagaanItem[];
 kepegawaianList?: KepegawaianItem[];
 pelayananList?: PelayananItem[];
 onNavigateToTab: (tab: any) => void;
 onOpenAddArsip: () => void;
 currentUser?: import('../../types').UserSession | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
 arsipList,
 activities,
 pendudukList = [],
 kelembagaanList = [],
 kepegawaianList = [],
 pelayananList = [],
 onNavigateToTab,
 onOpenAddArsip,
 currentUser,
}) => {
 const [currentDateTime, setCurrentDateTime] = useState('');
 const [pieMode, setPieMode] = useState<'gender' | 'rw' | 'age' | 'education' | 'occupation'>('gender');
 const [kelembagaanChartMode, setKelembagaanChartMode] = useState<'bar' | 'pie'>('bar');
 
 
 const [filterPeriod, setFilterPeriod] = useState<'all' | 'year' | 'month'>('all');
 const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear());
 const [filterMonth, setFilterMonth] = useState<number>(new Date().getMonth() + 1);

 const isItemInFilter = (dateStrOrId: string | undefined, idForFallback?: string) => {
 if (filterPeriod === 'all') return true;
 
 let date: Date | null = null;
 
 if (dateStrOrId && dateStrOrId.includes('-') && !dateStrOrId.startsWith('arsip') && !dateStrOrId.startsWith('penduduk') && !dateStrOrId.startsWith('act')) {
 date = new Date(dateStrOrId);
 } else {
 const idToUse = idForFallback || dateStrOrId;
 if (idToUse) {
 const parts = idToUse.split('-');
 if (parts.length >= 2 && !isNaN(Number(parts[1]))) {
 date = new Date(Number(parts[1]));
 }
 }
 }

 if (!date || isNaN(date.getTime())) return true;

 if (filterPeriod === 'year') {
 return date.getFullYear() === filterYear;
 } else if (filterPeriod === 'month') {
 return date.getFullYear() === filterYear && date.getMonth() + 1 === filterMonth;
 }
 
 return true;
 };

 const filteredArsipList = arsipList.filter(a => isItemInFilter(a.dateCreated, a.id));
 const filteredPendudukList = pendudukList.filter(p => isItemInFilter(p.id));
 const filteredActivities = activities.filter(a => isItemInFilter(a.id));
 const filteredKelembagaanList = kelembagaanList.filter(k => isItemInFilter(k.id));


 useEffect(() => {
 const updateTime = () => {
 const now = new Date();
 const options: Intl.DateTimeFormatOptions = {
 weekday: 'long',
 year: 'numeric',
 month: 'long',
 day: 'numeric',
 hour: '2-digit',
 minute: '2-digit',
 };
 setCurrentDateTime(now.toLocaleDateString('id-ID', options));
 };

 updateTime();
 const interval = setInterval(updateTime, 10000);
 return () => clearInterval(interval);
 }, []);

 // Compute live archive statistics
 const totalArsip = filteredArsipList.length;
 const aktifCount = filteredArsipList.filter((a) => a.status === 'Aktif').length;
 const inaktifCount = filteredArsipList.filter((a) => a.status === 'Inaktif').length;
 const musnahCount = filteredArsipList.filter((a) => a.status === 'Musnah').length;

 // Compute Pelayanan statistics
 const basePelayananList = pelayananList || [];
 const safePelayananList = currentUser?.role === 'Masyarakat' || currentUser?.role === 'Warga' 
 ? basePelayananList.filter(p => p.nik === currentUser.nip) 
 : basePelayananList;

 const totalPelayanan = safePelayananList.length;
 const diprosesCount = safePelayananList.filter((p) => p.status === 'Sedang Diproses' || p.status === 'Menunggu Verifikasi' || p.status === 'Menunggu Tanda Tangan').length;
 const selesaiCount = safePelayananList.filter((p) => p.status === 'Selesai').length;
 const ditolakCount = safePelayananList.filter((p) => p.status === 'Ditolak').length;
 const todayStr = new Date().toISOString().split('T')[0];
 const permohonanHariIniCount = safePelayananList.filter((p) => p.dateRequested && p.dateRequested.startsWith(todayStr)).length;

 // Bar chart categories
 const kepegawaianCount = filteredArsipList.filter((a) => a.category === 'Kepegawaian').length;
 const rtrwCount = filteredArsipList.filter((a) => a.category === 'RT/RW').length;
 const pembangunanCount = filteredArsipList.filter((a) => a.category === 'Pembangunan').length;
 const kelembagaanCount = filteredArsipList.filter((a) => a.category === 'Kelembagaan').length;
 const maxCategoryCount = Math.max(kepegawaianCount, rtrwCount, pembangunanCount, kelembagaanCount, 1);

 const categoryStats = [
 { label: 'Kepegawaian', count: kepegawaianCount, heightPercent: `${(kepegawaianCount / maxCategoryCount) * 100}%` },
 { label: 'RT/RW', count: rtrwCount, heightPercent: `${(rtrwCount / maxCategoryCount) * 100}%` },
 { label: 'Pembangunan', count: pembangunanCount, heightPercent: `${(pembangunanCount / maxCategoryCount) * 100}%` },
 { label: 'Kelembagaan', count: kelembagaanCount, heightPercent: `${(kelembagaanCount / maxCategoryCount) * 100}%` },
 ];

 // Demographic Pie Chart Data
  const totalMale = filteredPendudukList.filter((p) => p.gender === 'Laki-laki').length;
  const totalFemale = filteredPendudukList.filter((p) => p.gender === 'Perempuan').length;
  const totalPenduduk = filteredPendudukList.length;

  const genderPieData = [
    { name: 'Laki-laki', value: totalMale, color: '#00236f' },
    { name: 'Perempuan', value: totalFemale, color: '#ec4899' },
  ];

  const rwBaseData = [
    { name: 'RW 01', color: '#00236f' },
    { name: 'RW 02', color: '#1e3a8a' },
    { name: 'RW 03', color: '#2563eb' },
    { name: 'RW 04', color: '#3b82f6' },
    { name: 'RW 05', color: '#6366f1' },
    { name: 'RW 06', color: '#8b5cf6' },
    { name: 'RW 07', color: '#a855f7' },
    { name: 'RW 08', color: '#d946ef' },
  ];

  const rwPieData = rwBaseData.map((item) => {
    const rwNum = item.name.replace('RW ', '');
    const addedCount = filteredPendudukList.filter(
      (p) => p.rw === rwNum || p.rw === `0${rwNum}` || p.rw === rwNum.replace(/^0/, '') || p.rw === item.name
    ).length;
    return { name: item.name, value: addedCount, color: item.color };
  });

  const getAge = (birthDateStr) => {
      if (!birthDateStr) return -1;
      const today = new Date();
      const birthDate = new Date(birthDateStr);
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
      }
      return age;
  };

  const ageGroups = {
      '0-5 (Balita)': { count: 0, color: '#ec4899' },
      '6-12 (Anak-anak)': { count: 0, color: '#f59e0b' },
      '13-17 (Remaja)': { count: 0, color: '#10b981' },
      '18-60 (Dewasa)': { count: 0, color: '#3b82f6' },
      '>60 (Lansia)': { count: 0, color: '#6366f1' },
      'Tidak Diketahui': { count: 0, color: '#94a3b8' }
  };

  const eduGroups = {};
  const eduColors = ['#0ea5e9', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1', '#64748b', '#00236f'];
  
  const occGroups = {};
  const occColors = ['#2dd4bf', '#a855f7', '#fb923c', '#f43f5e', '#3b82f6', '#84cc16', '#64748b', '#1e3a8a'];

  filteredPendudukList.forEach(p => {
      // Age
      const age = getAge(p.birthDate);
      if (age >= 0 && age <= 5) ageGroups['0-5 (Balita)'].count++;
      else if (age >= 6 && age <= 12) ageGroups['6-12 (Anak-anak)'].count++;
      else if (age >= 13 && age <= 17) ageGroups['13-17 (Remaja)'].count++;
      else if (age >= 18 && age <= 60) ageGroups['18-60 (Dewasa)'].count++;
      else if (age > 60) ageGroups['>60 (Lansia)'].count++;
      else ageGroups['Tidak Diketahui'].count++;

      // Education
      const edu = p.education || 'Tidak Diketahui';
      eduGroups[edu] = (eduGroups[edu] || 0) + 1;

      // Occupation
      const occ = p.occupation || 'Tidak Diketahui';
      occGroups[occ] = (occGroups[occ] || 0) + 1;
  });

  const agePieData = Object.keys(ageGroups).map(k => ({
      name: k,
      value: ageGroups[k].count,
      color: ageGroups[k].color
  })).filter(i => i.value > 0);

  const educationPieData = Object.keys(eduGroups).map((k, i) => ({
      name: k,
      value: eduGroups[k],
      color: eduColors[i % eduColors.length]
  })).sort((a,b) => b.value - a.value); // Sort descending

  // Limit occupation groups, group small ones into "Lainnya"
  const sortedOcc = Object.keys(occGroups).map(k => ({
      name: k,
      value: occGroups[k]
  })).sort((a,b) => b.value - a.value);
  
  const MAX_OCC_SLICES = 8;
  const occSlices = [];
  let lainnyaCount = 0;
  sortedOcc.forEach((item, index) => {
      if (index < MAX_OCC_SLICES - 1) {
          occSlices.push({ ...item, color: occColors[index % occColors.length] });
      } else {
          lainnyaCount += item.value;
      }
  });
  if (lainnyaCount > 0) {
      occSlices.push({ name: 'Lainnya', value: lainnyaCount, color: '#94a3b8' });
  }
  const occupationPieData = occSlices;

  const activePieData = pieMode === 'gender' ? genderPieData : pieMode === 'rw' ? rwPieData : pieMode === 'age' ? agePieData : pieMode === 'education' ? educationPieData : occupationPieData;

 const CustomPieTooltip = ({ active, payload }: any) => {
 if (active && payload && payload.length) {
 const data = payload[0];
 const percentage = totalPenduduk > 0 ? ((data.value / totalPenduduk) * 100).toFixed(1) : '0.0';
 return (
 <div className="bg-[#131b2e] text-white px-3.5 py-2 rounded-xl text-xs shadow-lg border border-white/10 space-y-0.5">
 <p className="font-bold flex items-center gap-1.5">
 <span
 className="w-2.5 h-2.5 rounded-full inline-block"
 style={{ backgroundColor: data.payload.color }}
 />
 {data.payload.name || data.name}
 </p>
 <p className="font-mono text-xs font-extrabold text-primary-foreground/70">
 {data.value.toLocaleString('id-ID')} Warga ({percentage}%)
 </p>
 </div>
 );
 }
 return null;
 };

 // Kelembagaan Composition Statistics
 const kelembagaanCategoriesConfig: { key: string; label: string; color: string; icon: string }[] = [
 { key: 'RT', label: 'Pengurus RT', color: '#00236f', icon: 'home_pin' },
 { key: 'RW', label: 'Pengurus RW', color: '#1e3a8a', icon: 'holiday_village' },
 { key: 'LPM', label: 'LPM Kelurahan', color: '#0284c7', icon: 'diversity_3' },
 { key: 'PKK', label: 'PKK', color: '#ec4899', icon: 'family_restroom' },
 { key: 'KARANG TARUNA', label: 'Karang Taruna', color: '#16a34a', icon: 'groups' },
 { key: 'KADER POSYANDU', label: 'Kader Posyandu', color: '#d97706', icon: 'medical_services' },
 { key: 'LINMAS', label: 'Satlinmas', color: '#9333ea', icon: 'security' },
 ];

 const kelembagaanChartData = kelembagaanCategoriesConfig.map((cat) => {
 const count = filteredKelembagaanList.filter((k) => k.category === cat.key).length;
 return {
 categoryKey: cat.key,
 name: cat.label,
 value: count,
 color: cat.color,
 icon: cat.icon,
 };
 });

 const totalPengurusKelembagaan = kelembagaanChartData.reduce((sum, item) => sum + item.value, 0);

 const CustomKelembagaanTooltip = ({ active, payload }: any) => {
 if (active && payload && payload.length) {
 const data = payload[0].payload || payload[0];
 const val = data.value !== undefined ? data.value : data.count;
 const percentage =
 totalPengurusKelembagaan > 0
 ? ((val / totalPengurusKelembagaan) * 100).toFixed(1)
 : '0';
 return (
 <div className="bg-[#131b2e] text-white px-3.5 py-2.5 rounded-xl text-xs shadow-lg border border-white/10 space-y-1">
 <p className="font-bold flex items-center gap-1.5 text-blue-200">
 <span
 className="w-2.5 h-2.5 rounded-full inline-block"
 style={{ backgroundColor: data.color }}
 />
 {data.name}
 </p>
 <p className="font-mono text-xs font-extrabold text-white">
 {val} Pengurus ({percentage}%)
 </p>
 <p className="text-[10px] text-gray-300">
 Lembaga Kemasyarakatan Kelurahan Kadomas
 </p>
 </div>
 );
 }
 return null;
 };

 return (
 <div className="space-y-6 pb-24 md:pb-8 animate-fade-in">
 {/* Header Greeting & Date Badge */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
 <div>
 <p className="text-muted-foreground text-sm mb-1 font-medium">Selamat Datang, {currentUser?.name || 'Admin'}</p>
 <h2 className="text-2xl md:text-3xl font-bold text-primary">Dashboard SIKADOMAS</h2>
 </div>
 <div className="flex flex-wrap items-center gap-2.5">
            

 {/* Date Filter */}
 <div className="flex items-center gap-1.5 bg-card px-3 py-2 rounded-xl shadow-xs border border-border w-fit">
 <span className="material-symbols-outlined text-primary text-sm">filter_alt</span>
 <select
 value={filterPeriod}
 onChange={(e) => setFilterPeriod(e.target.value as any)}
 className="bg-transparent text-xs font-bold text-foreground outline-none cursor-pointer"
 >
 <option value="all">Semua Waktu</option>
 <option value="year">Tahunan</option>
 <option value="month">Bulanan</option>
 </select>
 {filterPeriod !== 'all' && (
 <select
 value={filterYear}
 onChange={(e) => setFilterYear(parseInt(e.target.value))}
 className="bg-transparent text-xs font-bold text-foreground outline-none cursor-pointer border-l border-border pl-2 ml-1"
 >
 {Array.from({length: 10}, (_, i) => new Date().getFullYear() - 5 + i).map(y => <option key={y} value={y}>{y}</option>)}
 </select>
 )}
 {filterPeriod === 'month' && (
 <select
 value={filterMonth}
 onChange={(e) => setFilterMonth(parseInt(e.target.value))}
 className="bg-transparent text-xs font-bold text-foreground outline-none cursor-pointer border-l border-border pl-2 ml-1"
 >
 {Array.from({length: 12}, (_, i) => i + 1).map(m => (
 <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('id-ID', { month: 'short' })}</option>
 ))}
 </select>
 )}
 </div>

 
 <div className="flex items-center gap-2.5 bg-card px-4 py-2 rounded-xl shadow-xs border border-border w-fit">
 <span className="material-symbols-outlined text-primary text-sm">calendar_today</span>
 <span className="text-xs md:text-sm font-semibold text-foreground">
 {currentDateTime || 'Jumat, 24 Juli 2026 pukul 07.27'}
 </span>
 </div>
 </div>
 </div>

 {/* Quick Stats Grid (4 Bento Cards) */}
 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
 {(!currentUser || currentUser.role === 'Administrator' || currentUser.role === 'Admin Kelurahan') ? (
 <>
 <div onClick={() => onNavigateToTab('arsip')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#1e3a8a]/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">folder_open</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">Total Arsip</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{totalArsip.toLocaleString('id-ID')}</h3>
 </div>
 <div onClick={() => onNavigateToTab('pelayanan')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#dcfce7] flex items-center justify-center text-[#166534] group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">mark_email_read</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">Surat Selesai</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{selesaiCount.toLocaleString('id-ID')}</h3>
 </div>
 <div onClick={() => onNavigateToTab('pelayanan')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#fef08a] flex items-center justify-center text-[#854d0e] group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">pending_actions</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">Surat Diproses</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{diprosesCount.toLocaleString('id-ID')}</h3>
 </div>
 <div onClick={() => onNavigateToTab('penduduk')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#e0e7ff] flex items-center justify-center text-[#3730a3] group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">groups</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">Total Penduduk</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{totalPenduduk.toLocaleString('id-ID')}</h3>
 </div>
 </>
 ) : (
 <>
 <div onClick={() => onNavigateToTab('pelayanan')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#1e3a8a]/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">description</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">{currentUser?.role === 'Lurah' ? 'Surat Hari Ini' : 'Total Permohonan Saya'}</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{currentUser?.role === 'Lurah' ? permohonanHariIniCount : totalPelayanan}</h3>
 </div>
 <div onClick={() => onNavigateToTab('pelayanan')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#fef08a] flex items-center justify-center text-[#854d0e] group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">hourglass_top</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">{currentUser?.role === 'Lurah' ? 'Menunggu Persetujuan' : 'Sedang Diproses'}</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{diprosesCount}</h3>
 </div>
 <div onClick={() => onNavigateToTab('pelayanan')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#dcfce7] flex items-center justify-center text-[#166534] group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">check_circle</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">Surat Selesai</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-foreground">{selesaiCount}</h3>
 </div>
 <div onClick={() => onNavigateToTab('pelayanan')} className="soft-card p-5 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer group">
 <div className="flex items-start justify-between mb-3">
 <div className="w-10 h-10 rounded-full bg-[#ffdad6] flex items-center justify-center text-[#ba1a1a] group-hover:scale-110 transition-transform">
 <span className="material-symbols-outlined text-[22px]">cancel</span>
 </div>
 </div>
 <p className="text-xs font-semibold text-muted-foreground mb-1">Surat Ditolak</p>
 <h3 className="text-2xl md:text-3xl font-extrabold text-[#ba1a1a]">{ditolakCount}</h3>
 </div>
 </>
 )}
 </div>

 {/* Main Charts Bento Grid Section */}
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
 {/* Bar Chart Section (Arsip Berdasarkan Jenis) */}
 <div className="lg:col-span-8 soft-card p-6 flex flex-col justify-between">
 <div className="flex justify-between items-center mb-6">
 <div>
 <h3 className="text-lg font-bold text-foreground">Arsip Berdasarkan Jenis</h3>
 <p className="text-xs text-muted-foreground">Distribusi dokumen per kategori pelayanan</p>
 </div>
   {currentUser?.role !== 'Masyarakat' && currentUser?.role !== 'Warga' && (
  <button
  onClick={onOpenAddArsip}
  className="text-xs font-semibold text-primary bg-accent text-accent-foreground px-3 py-1.5 rounded-xl hover:bg-primary/90 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
  >
  <span className="material-symbols-outlined text-[16px]">add</span>
  Tambah
  </button>
  )}
 </div>

 {/* Bar Chart Container */}
 <div className="relative pt-6 pb-2 px-2 h-64 flex items-end justify-around border-b border-border bg-background text-foreground rounded-xl">
 {/* Grid Lines */}
 <div className="absolute inset-x-0 top-4 border-b border-dashed border-border" />
 <div className="absolute inset-x-0 top-1/2 border-b border-dashed border-border" />

 {categoryStats.map((cat, idx) => (
 <div
 key={idx}
 className="flex flex-col items-center gap-2 group w-12 md:w-16 h-full justify-end relative z-10"
 >
 {/* Count Tooltip */}
 <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-primary-foreground text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs mb-1">
 {cat.count}
 </span>

 {/* Vertical Bar */}
 <div
 style={{ height: cat.heightPercent }}
 className="w-full bg-primary text-primary-foreground rounded-t-lg group-hover:bg-primary/90 transition-all shadow-xs cursor-pointer"
 />

 {/* X Label */}
 <span className="text-[11px] font-semibold text-muted-foreground text-center break-words max-w-[50px] mt-1">
 {cat.label}
 </span>
 </div>
 ))}
 </div>
 </div>

 {/* Right Column: Doughnut Chart & Resident Stats */}
 <div className="lg:col-span-4 flex flex-col gap-6">
 {/* Doughnut Chart: Statistik Arsip */}
 <div className="soft-card p-6 flex flex-col justify-between">
 <h3 className="text-lg font-bold text-foreground mb-4">Statistik Arsip</h3>

 <div className="relative flex justify-center items-center py-4 flex-1">
 {totalArsip > 0 ? (
 <div className="h-40 w-full relative">
 <ResponsiveContainer width="100%" height="100%">
 <PieChart>
 <Pie
 data={[
 { name: 'Aktif', value: aktifCount, color: '#00236f' },
 { name: 'Inaktif', value: inaktifCount, color: '#dae2fd' },
 { name: 'Musnah', value: musnahCount, color: '#ba1a1a' }
 ]}
 cx="50%"
 cy="50%"
 innerRadius={55}
 outerRadius={75}
 paddingAngle={2}
 dataKey="value"
 stroke="none"
 >
 {[{ color: '#00236f' }, { color: '#dae2fd' }, { color: '#ba1a1a' }].map((entry, index) => (
 <Cell key={`cell-${index}`} fill={entry.color} />
 ))}
 </Pie>
 <Tooltip 
 content={({ active, payload }) => {
 if (active && payload && payload.length) {
 const data = payload[0];
 const percentage = ((data.value / totalArsip) * 100).toFixed(1);
 return (
 <div className="bg-[#131b2e] text-white px-3 py-2 rounded-xl text-xs shadow-lg">
 <p className="font-bold">{data.name}</p>
 <p>{data.value} Dokumen ({percentage}%)</p>
 </div>
 );
 }
 return null;
 }}
 />
 </PieChart>
 </ResponsiveContainer>
 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
 <span className="text-xl font-bold text-primary">{totalArsip >= 1000 ? (totalArsip/1000).toFixed(1) + 'k' : totalArsip}</span>
 <span className="text-[10px] text-muted-foreground">Total Dokumen</span>
 </div>
 </div>
 ) : (
 <div className="w-36 h-36 rounded-full border-[8px] border-gray-100 flex flex-col items-center justify-center">
 <span className="text-xl font-bold text-gray-400">0</span>
 <span className="text-[10px] text-gray-400">Total Dokumen</span>
 </div>
 )}
 </div>

 {/* Doughnut Legend */}
 <div className="flex justify-around items-center pt-3 border-t border-border">
 <div className="flex items-center gap-1.5">
 <span className="w-3 h-3 rounded-full bg-primary text-primary-foreground" />
 <span className="text-xs font-semibold text-muted-foreground">Aktif ({totalArsip ? ((aktifCount/totalArsip)*100).toFixed(0) : 0}%)</span>
 </div>
 <div className="flex items-center gap-1.5">
 <span className="w-3 h-3 rounded-full bg-[#dae2fd]" />
 <span className="text-xs font-semibold text-muted-foreground">Inaktif ({totalArsip ? ((inaktifCount/totalArsip)*100).toFixed(0) : 0}%)</span>
 </div>
 <div className="flex items-center gap-1.5">
 <span className="w-3 h-3 rounded-full bg-[#ba1a1a]" />
 <span className="text-xs font-semibold text-muted-foreground">Musnah ({totalArsip ? ((musnahCount/totalArsip)*100).toFixed(0) : 0}%)</span>
 </div>
 </div>
 </div>

 {/* Statistik Penduduk Banner */}
 <div
 onClick={() => onNavigateToTab('penduduk')}
 className="bg-primary text-primary-foreground text-white p-6 rounded-2xl shadow-md relative overflow-hidden cursor-pointer hover:bg-primary/90 transition-all"
 >
 <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
 <span className="material-symbols-outlined text-[140px]">groups</span>
 </div>
 <h3 className="text-base font-bold mb-3">Statistik Penduduk Kadomas</h3>
 <div className="mb-4">
 <p className="text-xs text-primary-foreground/70">Total Terdaftar ({KADOMAS_RW_RT_DATA.reduce((acc, rw) => acc + rw.rtList.length, 0)} RT / {KADOMAS_RW_RT_DATA.length} RW)</p>
 <p className="text-3xl font-black">{totalPenduduk.toLocaleString('id-ID')}</p>
 </div>
 <div className="grid grid-cols-2 gap-3">
 <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-xs">
 <p className="text-[11px] text-primary-foreground/70">Laki-laki</p>
 <p className="text-base font-bold">{totalMale.toLocaleString('id-ID')}</p>
 </div>
 <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-xs">
 <p className="text-[11px] text-primary-foreground/70">Perempuan</p>
 <p className="text-base font-bold">{totalFemale.toLocaleString('id-ID')}</p>
 </div>
 </div>
 </div>
 </div>
 </div>

 {/* Recharts Pie Chart: Demografi Penduduk */}
 <div className="soft-card p-6">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
 <div>
 <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1">
 <span className="material-symbols-outlined text-[18px]">pie_chart</span>
 <span>Demografi Visual Penduduk</span>
 </div>
 <h3 className="text-lg font-bold text-foreground">
 Distribusi Penduduk Kelurahan Kadomas
 </h3>
 <p className="text-xs text-muted-foreground">
 Visualisasi Recharts proporsi warga berdasarkan{' '}
 {pieMode === 'gender' ? 'jenis kelamin' : pieMode === 'rw' ? 'wilayah RW' : pieMode === 'age' ? 'kategori usia' : pieMode === 'education' ? 'tingkat pendidikan' : 'jenis pekerjaan'}
 </p>
 </div>

 {/* Toggle Mode Buttons */}
<div className="flex flex-wrap items-center bg-background text-foreground p-1 rounded-xl border border-border self-start sm:self-auto gap-1">
<button
    onClick={() => setPieMode('gender')}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
    pieMode === 'gender'
        ? 'bg-primary text-primary-foreground text-white shadow-xs'
        : 'text-muted-foreground hover:text-primary'
    }`}
>
    <span className="material-symbols-outlined text-[14px]">wc</span>
    <span>Gender</span>
</button>
<button
    onClick={() => setPieMode('rw')}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
    pieMode === 'rw'
        ? 'bg-primary text-primary-foreground text-white shadow-xs'
        : 'text-muted-foreground hover:text-primary'
    }`}
>
    <span className="material-symbols-outlined text-[14px]">map</span>
    <span>Wilayah</span>
</button>
<button
    onClick={() => setPieMode('age')}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
    pieMode === 'age'
        ? 'bg-primary text-primary-foreground text-white shadow-xs'
        : 'text-muted-foreground hover:text-primary'
    }`}
>
    <span className="material-symbols-outlined text-[14px]">cake</span>
    <span>Usia</span>
</button>
<button
    onClick={() => setPieMode('education')}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
    pieMode === 'education'
        ? 'bg-primary text-primary-foreground text-white shadow-xs'
        : 'text-muted-foreground hover:text-primary'
    }`}
>
    <span className="material-symbols-outlined text-[14px]">school</span>
    <span>Pendidikan</span>
</button>
<button
    onClick={() => setPieMode('occupation')}
    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
    pieMode === 'occupation'
        ? 'bg-primary text-primary-foreground text-white shadow-xs'
        : 'text-muted-foreground hover:text-primary'
    }`}
>
    <span className="material-symbols-outlined text-[14px]">work</span>
    <span>Pekerjaan</span>
</button>
</div>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
 {/* Recharts Pie Chart Container */}
 <div className="lg:col-span-6 h-64 md:h-72 w-full flex items-center justify-center bg-background text-foreground rounded-2xl border border-border p-4">
 <ResponsiveContainer width="100%" height="100%">
            {pieMode === 'gender' ? (
              <PieChart>
                <Pie
                  data={activePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {activePieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="var(--background)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            ) : (
              <BarChart data={activePieData} margin={{ top: 15, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontWeight: 600 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 10, fill: '#757682' }} />
                <Tooltip content={<CustomPieTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.4 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {activePieData.map((entry, index) => (
                    <Cell key={`bar-cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            )}
            </ResponsiveContainer>
 </div>

 {/* Right side Data Breakdown */}
 <div className="lg:col-span-6 space-y-3">
 <div className="p-3 bg-background text-foreground rounded-xl flex items-center justify-between mb-2">
 <span className="text-xs font-bold text-muted-foreground">Total Penduduk Terdaftar</span>
 <span className="text-sm font-black text-primary font-mono">
 {totalPenduduk.toLocaleString('id-ID')} Jiwa
 </span>
 </div>

 <div className="space-y-2.5 pr-1">
 {activePieData.map((item) => {
 const percentage = totalPenduduk > 0 ? ((item.value / totalPenduduk) * 100).toFixed(1) : '0.0';
 return (
 <div key={item.name} className="space-y-1">
 <div className="flex justify-between items-center text-xs">
 <span className="font-bold text-foreground flex items-center gap-2">
 <span
 className="w-2.5 h-2.5 rounded-full shrink-0"
 style={{ backgroundColor: item.color }}
 />
 {item.name}
 </span>
 <span className="font-mono text-muted-foreground font-semibold">
 {item.value.toLocaleString('id-ID')}{' '}
 <span className="text-[10px] text-muted-foreground">({percentage}%)</span>
 </span>
 </div>
 <div className="w-full h-2 bg-accent text-accent-foreground rounded-full overflow-hidden">
 <div
 className="h-full rounded-full transition-all duration-500"
 style={{ width: `${percentage}%`, backgroundColor: item.color }}
 />
 </div>
 </div>
 );
 })}
 </div>

   {currentUser?.role !== 'Masyarakat' && currentUser?.role !== 'Warga' ? (
  <div className="pt-2">
  <button
  onClick={() => onNavigateToTab('penduduk')}
  className="w-full py-2.5 bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
  >
  <span className="material-symbols-outlined text-base">groups</span>
  <span>Buka Data Penduduk Selengkapnya</span>
  </button>
  </div>
  ) : (
  <div className="pt-2">
  <button
  onClick={() => onNavigateToTab('statistik')}
  className="w-full py-2.5 bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
  >
  <span className="material-symbols-outlined text-base">analytics</span>
  <span>Buka Statistik Penduduk Selengkapnya</span>
  </button>
  </div>
  )}
 </div>
 </div>
 </div>

 {/* Kelembagaan Composition Chart Section */}
 <div className="soft-card p-6">
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
 <div>
 <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1">
 <span className="material-symbols-outlined text-[18px]">account_tree</span>
 <span>Lembaga Kemasyarakatan Kelurahan (LKK)</span>
 </div>
 <h3 className="text-lg font-bold text-foreground">
 Komposisi Pengurus Berdasarkan Jenis Kelembagaan
 </h3>
 <p className="text-xs text-muted-foreground">
 Visualisasi jumlah pengurus aktif per kategori (LPM, Posyandu, RT/RW, Linmas, dll)
 </p>
 </div>

   {currentUser?.role !== 'Masyarakat' && currentUser?.role !== 'Warga' && (
  <div className="flex items-center gap-2">
  <button
  onClick={() => onNavigateToTab('kelembagaan')}
  className="hidden sm:flex items-center gap-1 px-3 py-2 bg-accent text-accent-foreground hover:bg-primary/90 text-primary hover:text-primary-foreground rounded-xl text-xs font-bold transition-colors cursor-pointer"
  >
  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
  <span>Kelola</span>
  </button>
  </div>
  )}
 </div>

 <div className="grid grid-cols-1 gap-6 items-center">
            {/* Chart Display Area */}
            <div className="h-80 w-full flex items-center justify-center bg-background text-foreground rounded-2xl border border-border p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={kelembagaanChartData} margin={{ top: 15, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: 'var(--muted-foreground)', fontWeight: 600 }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#757682' }} />
                  <Tooltip content={<CustomKelembagaanTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.4 }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {kelembagaanChartData.map((entry, index) => (
                      <Cell key={`bar-cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4 bg-background rounded-xl rounded-2xl">
                <div>
                    <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      Total Pengurus LKK
                    </p>
                    <p className="text-xl font-black text-primary font-mono">
                      {totalPengurusKelembagaan} <span className="text-xs font-semibold text-gray-500">Orang Terdaftar</span>
                    </p>
                </div>
                <button
                  onClick={() => onNavigateToTab('kelembagaan')}
                  className="w-full sm:w-auto px-6 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span className="material-symbols-outlined text-base">account_tree</span>
                  <span>Buka Modul Kelembagaan</span>
                </button>
            </div>
          </div>
 </div>

 {/* Recent Activity Section */}
 <div className="soft-card p-6">
 {currentUser?.role === 'Masyarakat' || currentUser?.role === 'Warga' ? (
   <>
     <div className="flex justify-between items-center mb-6">
       <div>
         <h3 className="text-lg font-bold text-foreground">Status Riwayat Permohonan Saya</h3>
         <p className="text-xs text-muted-foreground">Pelacakan real-time permohonan surat Anda</p>
       </div>
       <button
         onClick={() => onNavigateToTab('pelayanan')}
         className="text-xs font-bold text-primary hover:underline cursor-pointer flex items-center gap-1 bg-transparent border-none"
       >
         <span>Lihat Semua</span>
         <span className="material-symbols-outlined text-sm">arrow_forward</span>
       </button>
     </div>

     {safePelayananList.length === 0 ? (
       <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-background rounded-2xl border border-dashed border-border">
         <span className="material-symbols-outlined text-[48px] text-muted-foreground mb-3">mark_email_unread</span>
         <h4 className="text-sm font-bold text-foreground">Belum Ada Permohonan</h4>
         <p className="text-xs text-muted-foreground mt-1 max-w-xs">Anda belum pernah mengajukan permohonan surat atau data belum disinkronkan.</p>
         <button
           onClick={() => onNavigateToTab('pelayanan')}
           className="mt-4 px-4 py-2 bg-primary text-primary-foreground text-white text-xs font-bold rounded-xl shadow-xs hover:bg-primary/90 flex items-center gap-1.5 cursor-pointer"
         >
           <span className="material-symbols-outlined text-[16px]">add</span>
           <span>Buat Permohonan Sekarang</span>
         </button>
       </div>
     ) : (
       <div className="space-y-4">
         {safePelayananList.slice().reverse().slice(0, 5).map((item) => (
           <div
             key={item.id}
             onClick={() => onNavigateToTab('pelayanan')}
             className="flex items-center justify-between p-4 bg-background text-foreground rounded-2xl border border-border hover:border-primary/40 transition-all cursor-pointer group animate-fade-in"
           >
             <div className="flex items-start gap-3.5">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                 item.status === 'Selesai' ? 'bg-green-100 text-green-700' :
                 item.status === 'Ditolak' ? 'bg-red-100 text-red-700' :
                 item.status === 'Menunggu Verifikasi' ? 'bg-amber-100 text-amber-700' :
                 'bg-blue-100 text-blue-700'
               }`}>
                 <span className="material-symbols-outlined text-[20px]">
                   {item.status === 'Selesai' ? 'check_circle' :
                    item.status === 'Ditolak' ? 'cancel' :
                    'hourglass_top'}
                 </span>
               </div>
               <div>
                 <div className="flex flex-wrap items-center gap-2">
                   <h4 className="text-xs font-bold text-foreground">{item.jenisSurat}</h4>
                   <span className="text-[10px] text-muted-foreground font-mono">({item.nomorPermohonan})</span>
                 </div>
                 <p className="text-[11px] text-muted-foreground mt-0.5">Diajukan: {new Date(item.dateRequested).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                 <p className="text-[11px] text-muted-foreground font-semibold mt-1 flex items-center gap-1">
                   <span className="w-1.5 h-1.5 rounded-full bg-primary/70 animate-pulse"></span>
                   Posisi: Tahap {item.tahapan}
                 </p>
               </div>
             </div>
             <div className="text-right shrink-0">
               <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider block w-fit ml-auto ${
                 item.status === 'Selesai' ? 'bg-green-100 text-green-700' :
                 item.status === 'Ditolak' ? 'bg-red-100 text-red-700' :
                 item.status === 'Menunggu Verifikasi' ? 'bg-amber-100 text-amber-700' :
                 'bg-blue-100 text-blue-700'
               }`}>
                 {item.status}
               </span>
               <span className="text-[10px] text-primary group-hover:underline font-bold mt-2 inline-flex items-center gap-0.5">
                 Detail <span className="material-symbols-outlined text-[12px]">chevron_right</span>
               </span>
             </div>
           </div>
         ))}
       </div>
     )}
   </>
 ) : (
   <>
     <div className="flex justify-between items-center mb-6">
     <div>
     <h3 className="text-lg font-bold text-foreground">Aktivitas Terbaru</h3>
     <p className="text-xs text-muted-foreground">Log riwayat perubahan data administrasi</p>
     </div>
     <button
     onClick={() => onNavigateToTab('arsip')}
     className="text-xs font-semibold text-primary hover:underline cursor-pointer"
     >
     Lihat Semua
     </button>
     </div>

     {/* Timeline Items */}
     <div className="space-y-4">
     {activities.map((act) => (
     <div
     key={act.id}
     className="flex items-start gap-3.5 p-3.5 bg-background text-foreground rounded-xl hover:border-[#1e3a8a]/40 transition-all"
     >
     <div
     className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
     act.type === 'arsip'
     ? 'bg-[#1e3a8a] text-white'
     : act.type === 'penduduk'
     ? 'bg-[#dcfce7] text-[#166534]'
     : 'bg-[#fef08a] text-[#854d0e]'
     }`}
     >
     <span className="material-symbols-outlined text-[18px]">
     {act.type === 'arsip'
     ? 'post_add'
     : act.type === 'penduduk'
     ? 'person_outline'
     : 'event'}
     </span>
     </div>
     <div className="flex-1">
     <div className="flex justify-between items-center">
     <h4 className="text-xs font-bold text-foreground">{act.title}</h4>
     <span className="text-[10px] text-muted-foreground">{act.time}</span>
     </div>
     <p className="text-xs text-muted-foreground mt-0.5">{act.description}</p>
     </div>
     </div>
     ))}
     </div>
   </>
 )}
 </div>

 
 </div>
 );
};
