import React, { useState } from 'react';
import { PendudukItem, PelayananItem, KepegawaianItem } from '../../types';
import { KADOMAS_RW_RT_DATA, getRwSummary } from '../../data/rwRtData';
import { ImportPendudukModal } from '../modals/ImportPendudukModal';
import { EditPendudukModal } from '../modals/EditPendudukModal';
import { DeletePendudukModal } from '../modals/DeletePendudukModal';
import { DetailPendudukModal } from '../modals/DetailPendudukModal';

import { PendudukHistoryPanel, PendudukHistoryLog } from './PendudukHistoryPanel';
import { exportToExcel } from '../../utils/excelUtils';
import { printLaporan } from '../../utils/printUtils';
import { formatTanggalLahir } from '../../utils/dateUtils';
interface PendudukViewProps {
  pendudukList: PendudukItem[];
  kepegawaianList?: KepegawaianItem[];
  onOpenAddPenduduk: () => void;
  onImportPenduduk: (items: Omit<PendudukItem, 'id'>[]) => void;
  onUpdatePenduduk: (updated: PendudukItem) => void;
  onDeletePenduduk: (id: string) => void;
  onRestorePenduduk: (id: string) => void;
  onClearAllPenduduk?: () => void;
  pelayananList: PelayananItem[];
}

export const PendudukView: React.FC<PendudukViewProps> = ({
  pendudukList,
  kepegawaianList = [],
  onOpenAddPenduduk,
  onImportPenduduk,
  onUpdatePenduduk,
  onDeletePenduduk,
  onRestorePenduduk,
  onClearAllPenduduk,
  pelayananList = [],
}) => {
  const [activeTab, setActiveTab] = useState<'aktif' | 'terhapus'>('aktif');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenderFilter, setSelectedGenderFilter] = useState<'Semua' | 'Laki-laki' | 'Perempuan'>('Semua');
  const [selectedRwFilter, setSelectedRwFilter] = useState<string>('Semua');
  const [activeRwTab, setActiveRwTab] = useState<string>('RW 01');
  const [displayCount, setDisplayCount] = useState(6);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedGenderFilter, selectedRwFilter, activeTab]);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  
  const [editingResident, setEditingResident] = useState<PendudukItem | null>(null);
  const [deletingResident, setDeletingResident] = useState<PendudukItem | null>(null);
  const [viewingResident, setViewingResident] = useState<PendudukItem | null>(null);

  // History / Audit Logs State
  const [historyLogs, setHistoryLogs] = useState<PendudukHistoryLog[]>([
    {
      id: 'log-1',
      timestamp: '24 Jul 2026, 08:05 WIB',
      operator: 'Nelis Ahuy (Kasi Pelayanan)',
      role: 'Admin Kelurahan',
      action: 'TAMBAH',
      residentName: 'Ahmad Fauzi',
      nik: '3601011508850001',
      details: 'Pendaftaran penduduk baru RT 02 / RW 01 (Status: Tetap)',
    },
    {
      id: 'log-2',
      timestamp: '24 Jul 2026, 07:45 WIB',
      operator: 'Siti Rahma (Operator RT 03)',
      role: 'Operator RT/RW',
      action: 'EDIT',
      residentName: 'Siti Nurhaliza',
      nik: '3601014203920002',
      details: 'Pembaharuan nomor HP & Status Perkawinan (Kawin)',
    },
    {
      id: 'log-3',
      timestamp: '23 Jul 2026, 16:20 WIB',
      operator: 'Sistem Auto-Import',
      role: 'Sistem SIKADOMAS',
      action: 'IMPORT',
      residentName: '12 Data Warga',
      nik: 'Batch RW 02',
      details: 'Pengunggahan berkas kolektif data kependudukan format Excel/CSV',
    },
    {
      id: 'log-4',
      timestamp: '22 Jul 2026, 11:10 WIB',
      operator: 'Nelis Ahuy (Kasi Pelayanan)',
      role: 'Admin Kelurahan',
      action: 'HAPUS',
      residentName: 'Budi Santoso',
      nik: '3601011010780003',
      details: 'Penghapusan data warga karena mutasi pindah domisili luar kota',
    },
  ]);

  const addHistoryLog = (newLog: Omit<PendudukHistoryLog, 'id' | 'timestamp'>) => {
    const now = new Date();
    const timestamp =
      now.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }) +
      ', ' +
      now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) +
      ' WIB';

    const item: PendudukHistoryLog = {
      ...newLog,
      id: `log-${Date.now()}`,
      timestamp,
    };
    setHistoryLogs((prev) => [item, ...prev]);
  };

  // Only count non-deleted residents for RW/RT summary stats
  const activeResidents = pendudukList.filter((p) => p.isDeleted !== true);
  const deletedResidents = pendudukList.filter((p) => p.isDeleted === true);

  const getDynamicRwData = () => {
    return KADOMAS_RW_RT_DATA.map((rwItem) => {
      const rtList = rwItem.rtList.map((rtItem) => {
        const filtered = activeResidents.filter((p) => {
          const pRw = `RW ${String(p.rw).padStart(2, '0')}`;
          const pRt = `RT ${String(p.rt).padStart(2, '0')}`;
          const matchRw = pRw === rwItem.rw || p.rw === rwItem.rw.replace('RW ', '') || p.rw === rwItem.rw;
          const matchRt = pRt === rtItem.rt || p.rt === rtItem.rt.replace('RT ', '') || p.rt === rtItem.rt;
          return matchRw && matchRt;
        });

        const laki = filtered.filter((p) => p.gender === 'Laki-laki').length;
        const perempuan = filtered.filter((p) => p.gender === 'Perempuan').length;
        const kk = filtered.filter((p) => {
          const relation = String(p.familyRelation || '').toUpperCase();
          return relation === 'KEPALA KELUARGA';
        }).length;

        return {
          rt: rtItem.rt,
          laki,
          perempuan,
          kk,
          jumlah: laki + perempuan,
        };
      });

      return {
        rw: rwItem.rw,
        rtList,
      };
    });
  };

  const dynamicRwData = getDynamicRwData();

  const totals = {
    totalLaki: activeResidents.filter((p) => p.gender === 'Laki-laki').length,
    totalPerempuan: activeResidents.filter((p) => p.gender === 'Perempuan').length,
    totalKk: activeResidents.filter((p) => {
      const relation = String(p.familyRelation || '').toUpperCase();
      return relation === 'KEPALA KELUARGA';
    }).length,
    grandTotal: activeResidents.length,
    totalRwCount: KADOMAS_RW_RT_DATA.length,
    totalRtCount: KADOMAS_RW_RT_DATA.reduce((acc, rw) => acc + rw.rtList.length, 0),
  };



  

  const handlePrint = () => {
    const dataToPrint = activeTab === 'aktif' ? activeResidents : deletedResidents;
    const tableHeaders = ['NIK', 'Nama Lengkap', 'Jenis Kelamin', 'Umur (Thn)', 'Alamat / RT RW', 'Status Perkawinan'];
    const tableData = dataToPrint.map(item => [
      item.nik,
      item.name,
      item.gender,
      item.age,
      `${item.address} - ${item.rt}/${item.rw}`,
      item.maritalStatus || '-'
    ]);
    printLaporan('Kependudukan', tableHeaders, tableData);
  };

  // Export Excel (.xlsx) Handler with the new fields
  const handleExportExcel = () => {
    const dataToExport = activeTab === 'aktif' ? activeResidents : deletedResidents;
    const formattedData = dataToExport.map((p) => ({
      'NOMOR KARTU KELUARGA (KK) 16 DIGIT': p.kkNumber,
      'NOMOR INDUK KEPENDUDUKAN (NIK) 16 DIGIT': p.nik,
      'NAMA LENGKAP': p.name,
      'JENIS KELAMIN': p.gender,
      'TEMPAT LAHIR': p.birthPlace || '-',
      'TANGGAL LAHIR': p.birthDate ? formatTanggalLahir(p.birthDate) : '-',
      'GOLONGAN DARAH': p.bloodType || 'O',
      'STATUS HIDUP': p.statusHidup || 'Hidup',
      'DISABILITAS': p.disability || 'Tidak',
      'KEWARGANEGARAAN': p.citizenship || 'WNI',
      'AGAMA': p.religion || 'ISLAM',
      'PENDIDIKAN': p.education || 'SMA / SMK / SEDERAJAT',
      'JENIS PEKERJAAN': p.occupation || 'TIDAK BEKERJA',
      'STATUS PERKAWINAN': p.maritalStatus || 'BELUM KAWIN',
      'STATUS HUBUNGAN DALAM KELUARGA': p.familyRelation || 'KEPALA KELUARGA',
      'NAMA AYAH': p.fatherName || '-',
      'NAMA IBU': p.motherName || '-',
      'NO HP (WHATSAPP)': p.phone || '-',
      'EMAIL': p.email || '-',
      'DUSUN / LINGKUNGAN': p.dusun || 'Kadomas',
      'KODE POS': p.postalCode || '42211',
      'ALAMAT JALAN': p.address,
      'WILAYAH RW': p.rw,
      'WILAYAH RT': p.rt,
      'STATUS KEAKTIFAN': p.status || 'Tetap',
    }));

    exportToExcel(
      formattedData,
      `data_penduduk_${activeTab}_kadomas_${new Date().toISOString().slice(0, 10)}`,
      `Data Warga (${activeTab === 'aktif' ? 'Aktif' : 'Terhapus'})`
    );
  };

  // Export CSV Handler
  const handleExportCsv = () => {
    const dataToExport = activeTab === 'aktif' ? activeResidents : deletedResidents;
    const csvHeader = 'NOMOR KARTU KELUARGA (KK) 16 DIGIT,NAMA LENGKAP,NOMOR INDUK KEPENDUDUKAN (NIK) 16 DIGIT,JENIS KELAMIN,TEMPAT LAHIR,TANGGAL LAHIR,AGAMA,PENDIDIKAN,JENIS PEKERJAAN,STATUS PERKAWINAN,STATUS HUBUNGAN DALAM KELUARGA,NAMA AYAH,NAMA IBU,NO HP,EMAIL,ALAMAT,WILAYAH RW,WILAYAH RT\n';
    const csvRows = dataToExport.map((p) => 
      `"${p.kkNumber}","${p.name}","${p.nik}","${p.gender}","${p.birthPlace || '-'}","${p.birthDate ? formatTanggalLahir(p.birthDate) : '-'}","${p.religion || '-'}","${p.education || '-'}","${p.occupation || '-'}","${p.maritalStatus || '-'}","${p.familyRelation || '-'}","${p.fatherName || '-'}","${p.motherName || '-'}","${p.phone || '-'}","${p.email || '-'}","${p.address}","${p.rw}","${p.rt}"`
    ).join('\n');

    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `data_penduduk_${activeTab}_kadomas_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearAll = () => {
    setIsClearAllModalOpen(true);
  };

  const confirmClearAll = () => {
    if (onClearAllPenduduk) {
      onClearAllPenduduk();
      setIsClearAllModalOpen(false);
    }
  };

  // Filter list of residents based on search and selected Tab (active vs soft-deleted)
  const baseList = activeTab === 'aktif' ? activeResidents : deletedResidents;

  const filteredList = baseList.filter((p) => {
    const matchesSearch =
      (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.nik || '').includes(searchQuery) ||
      (p.kkNumber || '').includes(searchQuery) ||
      (p.address || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.maritalStatus && p.maritalStatus.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesGender = selectedGenderFilter === 'Semua' || p.gender === selectedGenderFilter;

    const formattedRwP = `RW ${String(p.rw).padStart(2, '0')}`;
    const matchesRw = selectedRwFilter === 'Semua' || formattedRwP === selectedRwFilter || p.rw === selectedRwFilter.replace('RW ', '');

    return matchesSearch && matchesGender && matchesRw;
  });

  const visibleList = filteredList.slice(0, displayCount);

  // Helper for initials
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Current RW details for RT/RW Breakdown view
  const activeRwData = dynamicRwData.find((rw) => rw.rw === activeRwTab) || dynamicRwData[0];
  const activeRwSummary = getRwSummary(activeRwData);

  return (
    <div className="space-y-6 pb-28 md:pb-8 animate-fade-in text-card-foreground">
      {/* Top Banner & Header Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        {/* Grand Total Penduduk */}
        <div className="bg-primary text-primary-foreground text-white rounded-2xl p-4 md:p-5 shadow-xs flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute -right-3 -top-3 opacity-10 text-white">
            <span className="material-symbols-outlined text-[90px]">groups</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-sm">groups</span>
            </div>
            <span className="text-[11px] font-bold text-white/80 uppercase tracking-wider">
              Total Penduduk
            </span>
          </div>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold">{totals.grandTotal.toLocaleString('id-ID')}</h2>
            <p className="text-[11px] text-white/70 mt-0.5">Warga Aktif Kadomas</p>
          </div>
        </div>

        {/* Kepala Keluarga (KK) */}
        <div className="soft-card p-4 md:p-5 flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute -right-3 -top-3 opacity-5 text-[#b45309]">
            <span className="material-symbols-outlined text-[90px]">family_restroom</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#fef3c7] flex items-center justify-center text-[#b45309]">
              <span className="material-symbols-outlined text-base">family_restroom</span>
            </div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Kepala Keluarga (KK)
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl md:text-3xl font-bold text-[#b45309]">
                {totals.totalKk.toLocaleString('id-ID')}
              </h2>
              <span className="text-xs font-bold text-[#b45309] bg-[#fef3c7] px-2 py-0.5 rounded-full">
                KK
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Total KK Kadomas</p>
          </div>
        </div>

        {/* Entry Laki-Laki */}
        <div className="soft-card p-4 md:p-5 flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute -right-3 -top-3 opacity-5 text-primary">
            <span className="material-symbols-outlined text-[90px]">man</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-base">man</span>
            </div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Laki-Laki
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl md:text-3xl font-bold text-primary">
                {totals.totalLaki.toLocaleString('id-ID')}
              </h2>
              <span className="text-xs font-bold text-primary bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                {totals.grandTotal > 0 ? ((totals.totalLaki / totals.grandTotal) * 100).toFixed(1) : '0.0'}%
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Entry Laki-laki</p>
          </div>
        </div>

        {/* Entry Perempuan */}
        <div className="soft-card p-4 md:p-5 flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="absolute -right-3 -top-3 opacity-5 text-[#9d174d]">
            <span className="material-symbols-outlined text-[90px]">woman</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#fce7f3] flex items-center justify-center text-[#9d174d]">
              <span className="material-symbols-outlined text-base">woman</span>
            </div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Perempuan
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <h2 className="text-2xl md:text-3xl font-bold text-[#9d174d]">
                {totals.totalPerempuan.toLocaleString('id-ID')}
              </h2>
              <span className="text-xs font-bold text-[#9d174d] bg-[#fce7f3] px-2 py-0.5 rounded-full">
                {totals.grandTotal > 0 ? ((totals.totalPerempuan / totals.grandTotal) * 100).toFixed(1) : '0.0'}%
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Entry Perempuan</p>
          </div>
        </div>

        {/* Wilayah RT / RW */}
        <div className="col-span-2 sm:col-span-1 lg:col-span-1 soft-card p-4 md:p-5 flex flex-col justify-between h-32">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-sm">location_city</span>
            </div>
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Wilayah Administrasi
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-3">
              <div>
                <span className="text-2xl font-bold text-foreground">{totals.totalRwCount}</span>{' '}
                <span className="text-xs font-semibold text-muted-foreground">RW</span>
              </div>
              <span className="text-[#c5c5d3] text-xl">/</span>
              <div>
                <span className="text-2xl font-bold text-foreground">{totals.totalRtCount}</span>{' '}
                <span className="text-xs font-semibold text-muted-foreground">RT</span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Seluruh Wilayah Kadomas</p>
          </div>
        </div>
      </section>

      {/* Rincian Penduduk Per RT & RW */}
      <section className="soft-card shadow-xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex justify-between items-center w-full">
            <div>
              <h3 className="text-base md:text-lg font-bold text-foreground flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">table_chart</span>
                Rekapitulasi Semua RW & RT (Kelurahan Kadomas)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Data agregat jumlah Kepala Keluarga, penduduk laki-laki, dan perempuan per Rukun Tetangga (RT).
              </p>
            </div>
            
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm border-collapse">
            <thead>
              <tr className="bg-background text-muted-foreground border-b border-border">
                <th className="p-3 font-bold">Wilayah RW</th>
                <th className="p-3 font-bold">Daftar RT</th>
                <th className="p-3 font-bold text-center">Kepala Keluarga (KK)</th>
                <th className="p-3 font-bold text-center">Laki-Laki</th>
                <th className="p-3 font-bold text-center">Perempuan</th>
                <th className="p-3 font-bold text-center">Jumlah Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {dynamicRwData.map((rwData) => {
                const summary = getRwSummary(rwData);
                return (
                  <tr key={rwData.rw} className="hover:bg-muted transition-colors">
                    <td className="p-3 font-bold text-primary">{rwData.rw}</td>
                    <td className="p-3 font-mono text-muted-foreground">
                      {rwData.rtList.map((r) => r.rt).join(', ')}
                    </td>
                    <td className="p-3 text-center font-bold text-[#b45309]">{summary.kk} KK</td>
                    <td className="p-3 text-center font-bold text-primary">{summary.laki}</td>
                    <td className="p-3 text-center font-bold text-[#9d174d]">{summary.perempuan}</td>
                    <td className="p-3 text-center font-bold text-foreground">{summary.jumlah}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-accent text-accent-foreground font-bold text-foreground">
                <td className="p-3">TOTAL KADOMAS</td>
                <td className="p-3 text-xs text-muted-foreground">{totals.totalRtCount} RT / {totals.totalRwCount} RW</td>
                <td className="p-3 text-center text-[#b45309] text-base">{totals.totalKk} KK</td>
                <td className="p-3 text-center text-primary">{totals.totalLaki}</td>
                <td className="p-3 text-center text-[#9d174d]">{totals.totalPerempuan}</td>
                <td className="p-3 text-center text-primary text-base">{totals.grandTotal}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Main Resident Section */}
      <section className="space-y-4">
        {/* Navigation Sub-Tabs & Export actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border pb-3">
          {/* Active vs Deleted Tabs */}
          <div className="flex gap-1 bg-muted p-1 rounded-xl w-fit">
            <button
              onClick={() => {
                setActiveTab('aktif');
                setDisplayCount(6);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'aktif'
                  ? 'bg-card text-foreground shadow-2xs font-extrabold'
                  : 'text-muted-foreground hover:bg-card/40'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
              Data Aktif ({activeResidents.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('terhapus');
                setDisplayCount(6);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'terhapus'
                  ? 'bg-card text-red-600 shadow-2xs font-extrabold'
                  : 'text-muted-foreground hover:bg-card/40 hover:text-red-500'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">delete_sweep</span>
              Tempat Sampah ({deletedResidents.length})
            </button>
          </div>

          <div className="flex items-center gap-2 self-end">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-[16px]">file_upload</span>
              Import Excel
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 bg-slate-600 hover:bg-slate-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-[16px]">print</span>
              Cetak Laporan
            </button>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <span className="material-symbols-outlined text-[16px]">file_download</span>
              Export Excel
            </button>
            {onClearAllPenduduk && activeTab === 'aktif' && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                Kosongkan
              </button>
            )}
          </div>
        </div>

        {/* Filters and Searches */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-3">
            <h3 className="text-base md:text-lg font-bold text-foreground">
              {activeTab === 'aktif' ? 'Registrasi Individu Penduduk' : 'Data Penduduk Terhapus (Soft-Deleted)'}
            </h3>
            
          </div>

          {/* Gender & RW Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Gender Filter */}
            <div className="inline-flex bg-card text-card-foreground rounded-xl p-1 soft-shadow">
              {(['Semua', 'Laki-laki', 'Perempuan'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGenderFilter(g)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedGenderFilter === g
                      ? 'bg-primary text-primary-foreground text-white'
                      : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* RW Filter Dropdown */}
            <select
              value={selectedRwFilter}
              onChange={(e) => setSelectedRwFilter(e.target.value)}
              className="px-3 py-1.5 soft-card rounded-xl text-xs font-semibold text-foreground focus:outline-none focus:border-primary cursor-pointer"
            >
              <option value="Semua">Semua RW</option>
              {KADOMAS_RW_RT_DATA.map((rw) => (
                <option key={rw.rw} value={rw.rw}>
                  {rw.rw}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Input Bar */}
        <div className="space-y-2">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-primary text-[20px]">search</span>
            </div>
            <input
              type="text"
              placeholder="Cari Nama, NIK, KK, atau Alamat warga..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-24 py-3 soft-input rounded-xl text-xs md:text-sm text-foreground placeholder:text-muted-foreground transition-all"
            />
            
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-2">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  title="Hapus Kata Kunci"
                  className="w-6 h-6 rounded-full bg-background text-foreground hover:bg-accent hover:text-accent-foreground text-muted-foreground hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              )}
              <span className="text-[11px] font-bold text-primary bg-accent text-accent-foreground px-2.5 py-1 rounded-lg shrink-0">
                {filteredList.length} warga
              </span>
            </div>
          </div>

          {searchQuery && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
              <span>Hasil pencarian real-time untuk: <strong className="text-primary">"{searchQuery}"</strong></span>
              <button
                onClick={() => setSearchQuery('')}
                className="text-primary hover:underline font-semibold cursor-pointer ml-auto"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Cards List */}
        
        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="soft-card p-4 flex items-center justify-between animate-pulse">
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="h-3 w-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                  <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
        ) : visibleList.length === 0 ? (
          <div className="col-span-full soft-card p-12 text-center text-muted-foreground space-y-2">
            <span className="material-symbols-outlined text-5xl text-muted-foreground/55">person_search</span>
            <p className="text-sm font-bold">Data penduduk tidak ditemukan.</p>
            <p className="text-xs text-muted-foreground">Coba periksa kata kunci pencarian Anda atau status filter.</p>
          </div>
        ) : (
          <>
            {/* Desktop Modern DataTable */}
            <div className="hidden md:block overflow-x-auto rounded-xl soft-shadow border border-border">
              <table className="w-full text-left text-sm border-collapse bg-card">
                <thead>
                  <tr className="bg-muted/50 text-muted-foreground border-b border-border">
                    <th className="p-4 font-bold text-xs uppercase tracking-wider">Penduduk</th>
                    <th className="p-4 font-bold text-xs uppercase tracking-wider">Demografi</th>
                    <th className="p-4 font-bold text-xs uppercase tracking-wider">Kontak & Alamat</th>
                    <th className="p-4 font-bold text-xs uppercase tracking-wider text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {visibleList.map((item) => {
                    const isDeleted = item.isDeleted === true;
                    return (
                      <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden ${
                              item.gender === 'Perempuan' ? 'bg-[#fce7f3] text-[#9d174d]' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {item.photoUrl ? (
                                <img src={item.photoUrl} alt={item.name} referrerPolicy="no-referrer" className="w-full h-full object-cover rounded-full" onError={(e) => { (e.target).style.display = 'none'; }} />
                              ) : (
                                getInitials(item.name)
                              )}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-foreground group-hover:text-primary transition-colors">{item.name}</span>
                              <span className="text-xs font-mono text-muted-foreground">NIK: {item.nik}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 align-top">
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap gap-1">
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${item.gender === 'Perempuan' ? 'bg-[#fce7f3] text-[#9d174d]' : 'bg-blue-100 text-blue-700'}`}>
                                {item.gender === 'Perempuan' ? 'Perempuan' : 'Laki-Laki'}
                              </span>
                              {item.maritalStatus && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#fef3c7] text-[#b45309] border border-[#fde68a]">{item.maritalStatus}</span>
                              )}
                              {item.statusHidup === 'Meninggal' && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">Meninggal</span>
                              )}
                              {isDeleted && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-red-600 text-white">Terhapus</span>
                              )}
                            </div>
                            {item.birthDate && (
                              <span className="text-xs text-muted-foreground mt-1">
                                {item.birthPlace ? `${item.birthPlace}, ` : ''}{formatTanggalLahir(item.birthDate)}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 align-top">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs text-foreground truncate max-w-[200px]" title={item.address}>{item.address}</span>
                            <span className="text-xs text-muted-foreground">RT {item.rt} / RW {item.rw}</span>
                          </div>
                        </td>
                        <td className="p-4 align-top text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => setViewingResident(item)} title="Lihat Detail Penduduk" className="w-8 h-8 rounded-xl bg-card border border-border text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors flex items-center justify-center soft-shadow">
                              <span className="material-symbols-outlined text-[18px]">visibility</span>
                            </button>
                            {!isDeleted ? (
                              <>
                                <button onClick={(e) => { e.stopPropagation(); setEditingResident(item); }} title="Edit Data Penduduk" className="w-8 h-8 rounded-xl bg-card border border-border text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors flex items-center justify-center soft-shadow">
                                  <span className="material-symbols-outlined text-[18px]">edit_square</span>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); setDeletingResident(item); }} title="Hapus Data Penduduk" className="w-8 h-8 rounded-xl bg-card border border-border text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors flex items-center justify-center soft-shadow">
                                  <span className="material-symbols-outlined text-[18px]">delete</span>
                                </button>
                              </>
                            ) : (
                              <button onClick={() => { onRestorePenduduk(item.id); addHistoryLog({ operator: 'Nelis Ahuy (Kasi Pelayanan)', role: 'Admin Kelurahan', action: 'EDIT', residentName: item.name, nik: item.nik, details: 'Memulihkan data warga dari Tempat Sampah ke daftar aktif.' }); }} title="Pulihkan Data Penduduk" className="w-8 h-8 rounded-xl bg-card border border-border text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50 transition-colors flex items-center justify-center soft-shadow">
                                <span className="material-symbols-outlined text-[18px]">settings_backup_restore</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden grid grid-cols-1 gap-3">
              {visibleList.map((item) => {
                const isDeleted = item.isDeleted === true;
                return (
                  <div key={item.id} className={`soft-card p-4 transition-all group hover:shadow-xs flex items-center justify-between gap-3 ${isDeleted ? 'border-red-100 bg-red-50/10' : 'border-transparent'}`}>
                    <div className="flex gap-3 items-center min-w-0 flex-1">
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden ${item.gender === 'Perempuan' ? 'bg-[#fce7f3] text-[#9d174d]' : 'bg-blue-100 text-blue-700'}`}>
                        {item.photoUrl ? (
                          <img src={item.photoUrl} alt={item.name} referrerPolicy="no-referrer" className="w-full h-full object-cover rounded-full" onError={(e) => { (e.target).style.display = 'none'; }} />
                        ) : (
                          getInitials(item.name)
                        )}
                      </div>
                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                          <span className="font-bold text-sm text-foreground truncate">{item.name}</span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${item.gender === 'Perempuan' ? 'bg-[#fce7f3] text-[#9d174d]' : 'bg-blue-100 text-blue-700'}`}>
                            {item.gender === 'Perempuan' ? 'P' : 'L'}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground mt-0.5">NIK: {item.nik}</span>
                        <div className="flex items-center gap-1 mt-1 text-muted-foreground min-w-0">
                          <span className="material-symbols-outlined text-[15px] text-primary shrink-0">location_on</span>
                          <span className="text-xs truncate">{item.address}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button onClick={() => setViewingResident(item)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                      </button>
                      {!isDeleted ? (
                        <>
                          <button onClick={(e) => { e.stopPropagation(); setEditingResident(item); }} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors flex items-center justify-center">
                            <span className="material-symbols-outlined text-[18px]">edit_square</span>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); setDeletingResident(item); }} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors flex items-center justify-center">
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </>
                      ) : (
                        <button onClick={() => { onRestorePenduduk(item.id); addHistoryLog({ operator: 'Nelis Ahuy', role: 'Admin', action: 'EDIT', residentName: item.name, nik: item.nik, details: 'Memulihkan data' }); }} className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors flex items-center justify-center">
                          <span className="material-symbols-outlined text-[18px]">settings_backup_restore</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {visibleList.length < filteredList.length && !isLoading && (

          <button
            onClick={() => setDisplayCount((prev) => prev + 4)}
            className="w-full py-3 mt-2 rounded-xl border border-border font-semibold text-xs text-primary flex items-center justify-center gap-2 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer bg-card text-card-foreground"
          >
            Tampilkan Lebih Banyak ({filteredList.length - visibleList.length} Warga)
          </button>
        )}
      </section>

      {/* Riwayat Data & Audit Trail Panel */}
      <section className="pt-2">
        <PendudukHistoryPanel
          logs={historyLogs}
          onAddManualLog={(log) => addHistoryLog(log)}
          onClearLogs={() => setHistoryLogs([])}
        />
      </section>

      {/* Floating Action Button (FAB) for Active residents */}
      {activeTab === 'aktif' && (
        <button
          onClick={onOpenAddPenduduk}
          aria-label="Tambah Penduduk"
          className="fixed bottom-20 md:bottom-8 right-4 w-14 h-14 bg-primary text-primary-foreground text-white rounded-2xl shadow-xl flex items-center justify-center hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[28px]">person_add</span>
        </button>
      )}

      {/* Import Penduduk Modal */}
      <ImportPendudukModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={(items) => {
          onImportPenduduk(items);
          addHistoryLog({
            operator: 'Operator System (Excel/CSV)',
            role: 'Admin SIKADOMAS',
            action: 'IMPORT',
            residentName: `${items.length} Data Warga`,
            nik: 'Batch Import',
            details: `Berhasil mengimpor ${items.length} data warga dari berkas terunggah.`,
          });
        }}
      />

      {/* Detail Penduduk Modal */}
      <DetailPendudukModal
        isOpen={!!viewingResident}
        resident={viewingResident}
        allResidents={pendudukList}
        pelayananList={pelayananList}
        historyLogs={historyLogs}
        onClose={() => setViewingResident(null)}
      />

      {/* Edit Penduduk Modal */}
      <EditPendudukModal
        isOpen={!!editingResident}
        resident={editingResident}
        existingNiks={pendudukList.map((p) => p.nik)}
        onClose={() => setEditingResident(null)}
        onSave={(updated) => {
          onUpdatePenduduk(updated);
          addHistoryLog({
            operator: 'Nelis Ahuy (Kasi Pelayanan)',
            role: 'Admin Kelurahan',
            action: 'EDIT',
            residentName: updated.name,
            nik: updated.nik,
            details: `Pembaruan data warga (RT ${updated.rt}/RW ${updated.rw}, Alamat: ${updated.address})`,
          });
        }}
      />

      {/* Delete Penduduk Modal */}
      <DeletePendudukModal
        isOpen={!!deletingResident}
        resident={deletingResident}
        onClose={() => setDeletingResident(null)}
        onConfirm={(id) => {
          if (deletingResident) {
            addHistoryLog({
              operator: 'Nelis Ahuy (Kasi Pelayanan)',
              role: 'Admin Kelurahan',
              action: 'HAPUS',
              residentName: deletingResident.name,
              nik: deletingResident.nik,
              details: `Penghapusan data warga dari registrasi kependudukan.`,
            });
          }
          onDeletePenduduk(id);
          setDeletingResident(null);
        }}
      />

      {/* Clear All Confirmation Modal */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in">
          <div className="soft-card w-full max-w-sm overflow-hidden p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-3xl text-red-600">warning</span>
            </div>
            <h2 className="text-xl font-bold text-foreground">Kosongkan Data Penduduk?</h2>
            <p className="text-sm text-gray-600">
              Apakah Anda yakin ingin menghapus <strong>seluruh data penduduk</strong>? 
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="pt-4 flex gap-3">
              <button
                onClick={() => setIsClearAllModalOpen(false)}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={confirmClearAll}
                className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors"
              >
                Ya, Hapus Semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
