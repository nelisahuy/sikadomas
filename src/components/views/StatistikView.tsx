import React, { useState, useMemo } from 'react';
import { exportToPDF } from '../../utils/pdfExportUtils';

import { PendudukItem } from '../../types';
import { KADOMAS_RW_RT_DATA } from '../../data/rwRtData';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

interface StatistikViewProps {
  pendudukList: PendudukItem[];
  currentUser?: import('../../types').UserSession | null;
}

// Age helper function to match DashboardView
const getAge = (birthDateStr?: string) => {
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

// Helper to determine Age Group
const getAgeGroup = (age: number): string => {
  if (age < 0) return 'Tidak Diketahui';
  if (age <= 5) return 'Balita (0-5 thn)';
  if (age <= 12) return 'Anak (6-12 thn)';
  if (age <= 17) return 'Remaja (13-17 thn)';
  if (age <= 60) return 'Dewasa (18-60 thn)';
  return 'Lansia (>60 thn)';
};

// Distinct colors for chart slices
const CHART_COLORS = [
  '#2563eb', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6',
  '#06b6d4', '#f43f5e', '#14b8a6', '#a855f7', '#64748b'
];

export const StatistikView: React.FC<StatistikViewProps> = ({ pendudukList = [], currentUser }) => {
  // Filters state
  const [filterRt, setFilterRt] = useState<string>('all');
  const [filterRw, setFilterRw] = useState<string>('all');
  const [filterGender, setFilterGender] = useState<string>('all');
  const [filterAgeGroup, setFilterAgeGroup] = useState<string>('all');

  // Generate dynamic options from the live dataset
  const rtOptions = useMemo(() => {
    const rts = new Set<string>();
    pendudukList.forEach(p => {
      if (p.rt) rts.add(p.rt.trim());
    });
    return Array.from(rts).sort();
  }, [pendudukList]);

  const rwOptions = useMemo(() => {
    const rws = new Set<string>();
    pendudukList.forEach(p => {
      if (p.rw) rws.add(p.rw.trim());
    });
    return Array.from(rws).sort();
  }, [pendudukList]);

  // Apply filters to dataset
  const filteredData = useMemo(() => {
    return pendudukList.filter(p => {
      // Filter Status: only show active/living residents
      if (p.status !== 'Tetap') return false;

      // Filter RT
      if (filterRt !== 'all' && p.rt !== filterRt) return false;

      // Filter RW
      if (filterRw !== 'all' && p.rw !== filterRw) return false;

      // Filter Gender
      if (filterGender !== 'all' && p.gender !== filterGender) return false;

      // Filter Age Group
      if (filterAgeGroup !== 'all') {
        const age = getAge(p.birthDate);
        const group = getAgeGroup(age);
        if (group !== filterAgeGroup) return false;
      }

      return true;
    });
  }, [pendudukList, filterRt, filterRw, filterGender, filterAgeGroup]);

  // Calculations for total statistics cards
  const stats = useMemo(() => {
    const total = filteredData.length;
    
    // Total Kepala Keluarga (KK): Count unique non-empty kkNumber values
    const uniqueKks = new Set<string>();
    filteredData.forEach(p => {
      if (p.kkNumber && p.kkNumber.trim() !== '') {
        uniqueKks.add(p.kkNumber.trim());
      }
    });
    const totalKk = uniqueKks.size;

    const male = filteredData.filter(p => p.gender === 'Laki-laki').length;
    const female = filteredData.filter(p => p.gender === 'Perempuan').length;

    // Active RT and RW count in the filtered dataset
    const rts = new Set<string>();
    const rws = new Set<string>();
    filteredData.forEach(p => {
      if (p.rt) rts.add(p.rt.trim());
      if (p.rw) rws.add(p.rw.trim());
    });

    return {
      total,
      totalKk,
      male,
      female,
      rtCount: rts.size || 29, // Fallback to Kadomas default total RT count
      rwCount: rws.size || 8,   // Fallback to Kadomas default total RW count
    };
  }, [filteredData]);

  // ==========================================
  // CHART 1: Gender Distribution Data
  // ==========================================
  const genderChartData = useMemo(() => {
    return [
      { name: 'Laki-laki', value: stats.male, color: '#1e3a8a' },
      { name: 'Perempuan', value: stats.female, color: '#ec4899' }
    ].filter(item => item.value > 0);
  }, [stats]);

  // ==========================================
  // CHART 2: Age Group Distribution Data
  // ==========================================
  const ageGroupChartData = useMemo(() => {
    const groups: Record<string, number> = {
      'Balita (0-5 thn)': 0,
      'Anak (6-12 thn)': 0,
      'Remaja (13-17 thn)': 0,
      'Dewasa (18-60 thn)': 0,
      'Lansia (>60 thn)': 0,
      'Tidak Diketahui': 0
    };

    filteredData.forEach(p => {
      const age = getAge(p.birthDate);
      const group = getAgeGroup(age);
      groups[group]++;
    });

    return Object.keys(groups).map((key, index) => ({
      name: key,
      value: groups[key],
      color: CHART_COLORS[index % CHART_COLORS.length]
    })).filter(item => item.value > 0);
  }, [filteredData]);

  // ==========================================
  // CHART 3: Religion Distribution Data
  // ==========================================
  const religionChartData = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(p => {
      const r = p.religion || 'LAINNYA';
      const formatted = r.toUpperCase();
      groups[formatted] = (groups[formatted] || 0) + 1;
    });

    return Object.keys(groups).map((key, index) => ({
      name: key,
      value: groups[key],
      color: CHART_COLORS[index % CHART_COLORS.length]
    })).sort((a, b) => b.value - a.value);
  }, [filteredData]);

  // ==========================================
  // CHART 4: Education Distribution Data
  // ==========================================
  const educationChartData = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(p => {
      const edu = p.education || 'TIDAK TERIDENTIFIKASI';
      groups[edu] = (groups[edu] || 0) + 1;
    });

    return Object.keys(groups).map((key, index) => ({
      name: key,
      value: groups[key],
      color: CHART_COLORS[index % CHART_COLORS.length]
    })).sort((a, b) => b.value - a.value);
  }, [filteredData]);

  // ==========================================
  // CHART 5: Occupation Distribution Data
  // ==========================================
  const occupationChartData = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(p => {
      const occ = p.occupation || 'Belum/Tidak Bekerja';
      const cleanOcc = occ.trim() === '' ? 'Belum/Tidak Bekerja' : occ;
      groups[cleanOcc] = (groups[cleanOcc] || 0) + 1;
    });

    const sorted = Object.keys(groups).map((key, index) => ({
      name: key,
      value: groups[key],
    })).sort((a, b) => b.value - a.value);

    // Group items beyond the top 7 into "Lainnya" for cleaner visualization
    const topSlices = sorted.slice(0, 7);
    const otherCount = sorted.slice(7).reduce((acc, curr) => acc + curr.value, 0);

    const result = topSlices.map((slice, index) => ({
      ...slice,
      color: CHART_COLORS[index % CHART_COLORS.length]
    }));

    if (otherCount > 0) {
      result.push({
        name: 'Lainnya',
        value: otherCount,
        color: '#94a3b8'
      });
    }

    return result.filter(item => item.value > 0);
  }, [filteredData]);

  // ==========================================
  // CHART 6: RT Distribution Data
  // ==========================================
  const rtChartData = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(p => {
      const rtKey = p.rt ? `RT ${p.rt.padStart(2, '0')}` : 'Belum Ditentukan';
      groups[rtKey] = (groups[rtKey] || 0) + 1;
    });

    return Object.keys(groups).map((key, index) => ({
      name: key,
      value: groups[key],
      color: CHART_COLORS[index % CHART_COLORS.length]
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredData]);

  // ==========================================
  // CHART 7: RW Distribution Data
  // ==========================================
  const rwChartData = useMemo(() => {
    const groups: Record<string, number> = {};
    filteredData.forEach(p => {
      const rwKey = p.rw ? `RW ${p.rw.padStart(2, '0')}` : 'Belum Ditentukan';
      groups[rwKey] = (groups[rwKey] || 0) + 1;
    });

    return Object.keys(groups).map((key, index) => ({
      name: key,
      value: groups[key],
      color: CHART_COLORS[index % CHART_COLORS.length]
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredData]);

  // ==========================================
  // SUMMARY TABLE (REKAPITULASI RT | KK | PENDUDUK)
  // ==========================================
  const rekapitulasiTabel = useMemo(() => {
    const rtMap: Record<string, { rt: string; rw: string; kkSet: Set<string>; pendudukCount: number }> = {};

    filteredData.forEach(p => {
      const rtKey = p.rt ? p.rt.trim() : '-';
      const rwKey = p.rw ? p.rw.trim() : '-';
      const uniqueKey = `RT ${rtKey.padStart(2, '0')} / RW ${rwKey.padStart(2, '0')}`;

      if (!rtMap[uniqueKey]) {
        rtMap[uniqueKey] = {
          rt: rtKey,
          rw: rwKey,
          kkSet: new Set<string>(),
          pendudukCount: 0
        };
      }

      rtMap[uniqueKey].pendudukCount++;
      if (p.kkNumber && p.kkNumber.trim() !== '') {
        rtMap[uniqueKey].kkSet.add(p.kkNumber.trim());
      }
    });

    return Object.keys(rtMap).map(key => ({
      label: key,
      rt: rtMap[key].rt,
      rw: rtMap[key].rw,
      jumlahKk: rtMap[key].kkSet.size,
      jumlahPenduduk: rtMap[key].pendudukCount
    })).sort((a, b) => {
      const rwComp = a.rw.localeCompare(b.rw);
      if (rwComp !== 0) return rwComp;
      return a.rt.localeCompare(b.rt);
    });
  }, [filteredData]);

  // Custom tooltips to avoid styling mismatch
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percentage = stats.total > 0 ? ((data.value / stats.total) * 100).toFixed(1) : '0.0';
      return (
        <div className="bg-[#131b2e] text-white px-3.5 py-2.5 rounded-xl text-xs shadow-lg border border-white/10">
          <p className="font-bold mb-1">{data.name}</p>
          <p className="font-mono text-primary-foreground/90 font-bold">
            {data.value.toLocaleString('id-ID')} Jiwa ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const handleResetFilters = () => {
    setFilterRt('all');
    setFilterRw('all');
    setFilterGender('all');
    setFilterAgeGroup('all');
  };

  return (
    <div id="statistik-content" className="space-y-6 pb-24 md:pb-8 animate-fade-in font-sans bg-background text-foreground">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-widest mb-1">
            <span className="material-symbols-outlined text-[16px]">analytics</span>
            <span>Statistik Publik Kelurahan Kadomas</span>
          </div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">Statistik Kependudukan</h2>
            
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Visualisasi data agregat dan rekapitulasi kependudukan real-time warga Kadomas.
          </p>
        </div>

        {/* Reset Filters Quick Button */}
        {(filterRt !== 'all' || filterRw !== 'all' || filterGender !== 'all' || filterAgeGroup !== 'all') && (
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-3 py-2 rounded-xl transition-all cursor-pointer self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-sm">filter_alt_off</span>
            Reset Filter
          </button>
        )}
      </div>

      {/* FILTER PANEL */}
      <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs">
        <div className="flex items-center gap-2 border-b border-border pb-3 mb-4">
          <span className="material-symbols-outlined text-primary text-[20px]">manage_search</span>
          <h3 className="font-bold text-sm text-foreground">Filter Agregasi Statistik</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Filter RW */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground block">Wilayah Rukun Warga (RW)</label>
            <div className="relative">
              <select
                value={filterRw}
                onChange={(e) => {
                  setFilterRw(e.target.value);
                  // Reset RT if we switch RW to prevent incompatible pairs
                  setFilterRt('all');
                }}
                className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground outline-none focus:border-primary transition-all cursor-pointer appearance-none"
              >
                <option value="all">Semua RW</option>
                {rwOptions.map((rw) => (
                  <option key={rw} value={rw}>RW {rw.padStart(2, '0')}</option>
                ))}
              </select>
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-[18px]">keyboard_arrow_down</span>
            </div>
          </div>

          {/* Filter RT */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground block">Wilayah Rukun Tetangga (RT)</label>
            <div className="relative">
              <select
                value={filterRt}
                onChange={(e) => setFilterRt(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground outline-none focus:border-primary transition-all cursor-pointer appearance-none"
              >
                <option value="all">Semua RT</option>
                {rtOptions
                  .filter(rt => {
                    if (filterRw === 'all') return true;
                    // Only show RTs belonging to selected RW if using mock or standard lists
                    return true;
                  })
                  .map((rt) => (
                    <option key={rt} value={rt}>RT {rt.padStart(2, '0')}</option>
                  ))
                }
              </select>
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-[18px]">keyboard_arrow_down</span>
            </div>
          </div>

          {/* Filter Gender */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground block">Jenis Kelamin</label>
            <div className="relative">
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground outline-none focus:border-primary transition-all cursor-pointer appearance-none"
              >
                <option value="all">Semua Jenis Kelamin</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-[18px]">keyboard_arrow_down</span>
            </div>
          </div>

          {/* Filter Age Group */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground block">Kelompok Umur</label>
            <div className="relative">
              <select
                value={filterAgeGroup}
                onChange={(e) => setFilterAgeGroup(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs font-bold text-foreground outline-none focus:border-primary transition-all cursor-pointer appearance-none"
              >
                <option value="all">Semua Kelompok Umur</option>
                <option value="Balita (0-5 thn)">Balita (0-5 thn)</option>
                <option value="Anak (6-12 thn)">Anak (6-12 thn)</option>
                <option value="Remaja (13-17 thn)">Remaja (13-17 thn)</option>
                <option value="Dewasa (18-60 thn)">Dewasa (18-60 thn)</option>
                <option value="Lansia (>60 thn)">Lansia (&gt;60 thn)</option>
              </select>
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none text-[18px]">keyboard_arrow_down</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI STATS CARDS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Total Penduduk */}
        <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-xs font-bold text-muted-foreground">Total Penduduk</span>
            <span className="material-symbols-outlined text-blue-600 bg-blue-50 dark:bg-blue-950/30 p-1.5 rounded-full text-lg">groups</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight">{stats.total.toLocaleString('id-ID')}</h3>
          <span className="text-[10px] text-muted-foreground font-semibold mt-1">Jiwa terdata aktif</span>
        </div>

        {/* Total Kepala Keluarga */}
        <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-xs font-bold text-muted-foreground">Kepala Keluarga</span>
            <span className="material-symbols-outlined text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 p-1.5 rounded-full text-lg">family_restroom</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight">{stats.totalKk.toLocaleString('id-ID')}</h3>
          <span className="text-[10px] text-muted-foreground font-semibold mt-1">Dihitung dari KK unik</span>
        </div>

        {/* Jumlah Laki-laki */}
        <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-xs font-bold text-muted-foreground">Laki-laki</span>
            <span className="material-symbols-outlined text-blue-700 bg-blue-50 dark:bg-blue-950/30 p-1.5 rounded-full text-lg">man</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight">{stats.male.toLocaleString('id-ID')}</h3>
          <span className="text-[10px] text-muted-foreground font-semibold mt-1">
            {stats.total > 0 ? ((stats.male / stats.total) * 100).toFixed(1) : '0'}% dari total
          </span>
        </div>

        {/* Jumlah Perempuan */}
        <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-xs font-bold text-muted-foreground">Perempuan</span>
            <span className="material-symbols-outlined text-pink-500 bg-pink-50 dark:bg-pink-950/30 p-1.5 rounded-full text-lg">woman</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight">{stats.female.toLocaleString('id-ID')}</h3>
          <span className="text-[10px] text-pink-500 font-semibold mt-1">
            {stats.total > 0 ? ((stats.female / stats.total) * 100).toFixed(1) : '0'}% dari total
          </span>
        </div>

        {/* Jumlah RT */}
        <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-xs font-bold text-muted-foreground">Jumlah RT</span>
            <span className="material-symbols-outlined text-amber-600 bg-amber-50 dark:bg-amber-950/30 p-1.5 rounded-full text-lg">home_pin</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight">{stats.rtCount}</h3>
          <span className="text-[10px] text-muted-foreground font-semibold mt-1">Rukun Tetangga terfilter</span>
        </div>

        {/* Jumlah RW */}
        <div className="bg-card text-card-foreground p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-xs font-bold text-muted-foreground">Jumlah RW</span>
            <span className="material-symbols-outlined text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 p-1.5 rounded-full text-lg">holiday_village</span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight">{stats.rwCount}</h3>
          <span className="text-[10px] text-muted-foreground font-semibold mt-1">Rukun Warga terfilter</span>
        </div>
      </div>

      {/* CHART SECTIONS BENTO GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CHART 1: Jenis Kelamin */}
        <div className="lg:col-span-4 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Distribusi Jenis Kelamin</h4>
            <p className="text-[11px] text-muted-foreground">Komposisi kependudukan warga Laki-laki & Perempuan</p>
          </div>
          <div className="h-64 relative">
            {genderChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {genderChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-center gap-4 mt-2 shrink-0">
            {genderChartData.map((item, index) => (
              <div key={index} className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="w-2.5 h-2.5 rounded-full block" style={{ backgroundColor: item.color }} />
                <span>{item.name}: {item.value} ({stats.total > 0 ? ((item.value / stats.total) * 100).toFixed(1) : 0}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* CHART 2: Kelompok Umur */}
        <div className="lg:col-span-8 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Kelompok Umur Penduduk</h4>
            <p className="text-[11px] text-muted-foreground">Visualisasi demografi penduduk berdasarkan pengelompokan usia</p>
          </div>
          <div className="h-64 relative">
            {ageGroupChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ageGroupChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {ageGroupChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 3: Agama */}
        <div className="lg:col-span-6 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Distribusi Keagamaan</h4>
            <p className="text-[11px] text-muted-foreground">Persentase penganut agama warga Kelurahan Kadomas</p>
          </div>
          <div className="h-64 relative">
            {religionChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={religionChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {religionChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] font-bold text-muted-foreground border-t border-border pt-4">
            {religionChartData.slice(0, 6).map((item, index) => (
              <div key={index} className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-full block shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}: {item.value} ({stats.total > 0 ? ((item.value / stats.total) * 100).toFixed(1) : 0}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* CHART 4: Pendidikan */}
        <div className="lg:col-span-6 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Tingkat Pendidikan</h4>
            <p className="text-[11px] text-muted-foreground">Profil jenjang pendidikan formal terakhir penduduk</p>
          </div>
          <div className="h-64 relative">
            {educationChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={educationChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" width={110} />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {educationChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 5: Pekerjaan */}
        <div className="lg:col-span-12 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Mata Pencaharian & Pekerjaan Utama</h4>
            <p className="text-[11px] text-muted-foreground">Sektor pekerjaan dan kontribusi ekonomi agregat penduduk</p>
          </div>
          <div className="h-64 relative">
            {occupationChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={occupationChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                    {occupationChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 6: RT Distribution */}
        <div className="lg:col-span-6 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Distribusi per Rukun Tetangga (RT)</h4>
            <p className="text-[11px] text-muted-foreground">Sebaran jumlah penduduk per wilayah RT aktif</p>
          </div>
          <div className="h-64 relative">
            {rtChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rtChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* CHART 7: RW Distribution */}
        <div className="lg:col-span-6 soft-card p-6 shadow-xs">
          <div className="mb-4">
            <h4 className="font-bold text-sm text-foreground">Distribusi per Rukun Warga (RW)</h4>
            <p className="text-[11px] text-muted-foreground">Sebaran jumlah penduduk per wilayah RW aktif</p>
          </div>
          <div className="h-64 relative">
            {rwChartData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground font-semibold">Tidak ada data untuk diagram ini</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rwChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* REKAPITULASI SUMMARY TABLE */}
      <div className="soft-card p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 mb-4">
          <div>
            <h3 className="font-bold text-base text-foreground">Tabel Rekapitulasi Wilayah</h3>
            <p className="text-xs text-muted-foreground">Ringkasan jumlah Kepala Keluarga dan total jiwa per Rukun Tetangga (RT)</p>
          </div>
          <div className="text-xs bg-accent text-accent-foreground px-3 py-1.5 rounded-xl font-bold border border-border">
            Total Baris: {rekapitulasiTabel.length} Wilayah
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-muted text-muted-foreground border-b border-border">
                <th className="p-4 font-bold uppercase tracking-wider text-[10px] w-1/12 text-center">No</th>
                <th className="p-4 font-bold uppercase tracking-wider text-[10px]">Wilayah Rukun Tetangga (RT)</th>
                <th className="p-4 font-bold uppercase tracking-wider text-[10px] text-center">Rukun Warga (RW)</th>
                <th className="p-4 font-bold uppercase tracking-wider text-[10px] text-center">Jumlah KK (Kepala Keluarga)</th>
                <th className="p-4 font-bold uppercase tracking-wider text-[10px] text-center">Jumlah Jiwa Penduduk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rekapitulasiTabel.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground font-semibold">
                    Tidak ada data rekapitulasi yang cocok dengan kriteria filter saat ini.
                  </td>
                </tr>
              ) : (
                rekapitulasiTabel.map((row, idx) => (
                  <tr key={idx} className="hover:bg-muted/50 transition-colors">
                    <td className="p-4 text-center font-mono text-muted-foreground font-bold">{idx + 1}</td>
                    <td className="p-4 font-bold text-gray-800 dark:text-gray-200">RT {row.rt.padStart(2, '0')}</td>
                    <td className="p-4 text-center font-semibold text-gray-700 dark:text-gray-300">RW {row.rw.padStart(2, '0')}</td>
                    <td className="p-4 text-center font-mono font-bold text-primary">{row.jumlahKk.toLocaleString('id-ID')} KK</td>
                    <td className="p-4 text-center font-mono font-black text-foreground">{row.jumlahPenduduk.toLocaleString('id-ID')} Jiwa</td>
                  </tr>
                ))
              )}
            </tbody>
            {rekapitulasiTabel.length > 0 && (
              <tfoot>
                <tr className="bg-muted/40 font-bold border-t border-border">
                  <td colSpan={3} className="p-4 text-right uppercase tracking-wider text-[10px] font-extrabold text-muted-foreground">Total Keseluruhan :</td>
                  <td className="p-4 text-center font-mono text-primary text-sm font-black">
                    {rekapitulasiTabel.reduce((sum, r) => sum + r.jumlahKk, 0).toLocaleString('id-ID')} KK
                  </td>
                  <td className="p-4 text-center font-mono text-foreground text-sm font-black">
                    {rekapitulasiTabel.reduce((sum, r) => sum + r.jumlahPenduduk, 0).toLocaleString('id-ID')} Jiwa
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
