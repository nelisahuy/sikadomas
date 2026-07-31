import React, { useState } from 'react';
import { PendudukItem, PelayananItem } from '../../types';
import { formatTanggalLahir } from '../../utils/dateUtils';
import { PendudukHistoryLog } from '../views/PendudukHistoryPanel';

interface DetailPendudukModalProps {
  isOpen: boolean;
  onClose: () => void;
  resident: PendudukItem | null;
  allResidents: PendudukItem[];
  pelayananList: PelayananItem[];
  historyLogs: PendudukHistoryLog[];
}

type TabType = 'pribadi' | 'alamat' | 'keluarga' | 'surat' | 'riwayat';

export const DetailPendudukModal: React.FC<DetailPendudukModalProps> = ({
  isOpen,
  onClose,
  resident,
  allResidents,
  pelayananList,
  historyLogs,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('pribadi');

  if (!isOpen || !resident) return null;

  // Calculate age automatically
  const calculateAge = (birthDateStr?: string) => {
    if (!birthDateStr) return '-';
    const birth = new Date(birthDateStr);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age >= 0 ? `${age} Tahun` : '-';
  };

  // Find other family members with same KK
  const familyMembers = resident.kkNumber
    ? allResidents.filter((p) => p.kkNumber === resident.kkNumber && p.id !== resident.id && !p.isDeleted)
    : [];

  // Filter letters history
  const residentLetters = pelayananList.filter(
    (s) => s.nik === resident.nik || (s.nomorKk === resident.kkNumber && s.nama.toLowerCase() === resident.name.toLowerCase())
  );

  // Filter history logs
  const residentLogs = historyLogs.filter(
    (log) => log.nik === resident.nik || log.residentName?.toLowerCase().includes(resident.name.toLowerCase())
  );

  const tabClass = (tab: TabType) =>
    `px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
      activeTab === tab
        ? 'bg-primary text-white shadow-2xs'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
    }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in">
      <div className="bg-card text-card-foreground rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-border bg-background text-foreground shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-base ${
              resident.gender === 'Perempuan' ? 'bg-[#fce7f3] text-[#9d174d]' : 'bg-accent text-primary'
            }`}>
              {resident.photoUrl ? (
                <img
                  src={resident.photoUrl}
                  alt={resident.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                resident.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground leading-tight">{resident.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                NIK: <span className="font-mono font-bold">{resident.nik}</span> | KK: <span className="font-mono">{resident.kkNumber}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-accent text-muted-foreground transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2 border-b border-border bg-accent/20 overflow-x-auto flex gap-1.5 scrollbar-thin shrink-0">
          <button onClick={() => setActiveTab('pribadi')} className={tabClass('pribadi')}>
            Data Pribadi
          </button>
          <button onClick={() => setActiveTab('alamat')} className={tabClass('alamat')}>
            Data Alamat
          </button>
          <button onClick={() => setActiveTab('keluarga')} className={tabClass('keluarga')}>
            Keluarga ({familyMembers.length + 1})
          </button>
          <button onClick={() => setActiveTab('surat')} className={tabClass('surat')}>
            Pelayanan Surat ({residentLetters.length})
          </button>
          <button onClick={() => setActiveTab('riwayat')} className={tabClass('riwayat')}>
            Riwayat Perubahan ({residentLogs.length})
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* TAB: DATA PRIBADI */}
          {activeTab === 'pribadi' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Nama Lengkap</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.name}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">NIK</label>
                  <p className="text-sm font-mono font-bold text-foreground mt-0.5">{resident.nik}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Jenis Kelamin</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.gender}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Tempat, Tanggal Lahir</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">
                    {resident.birthPlace || '-'}, {resident.birthDate ? formatTanggalLahir(resident.birthDate) : '-'}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Umur (Otomatis)</label>
                  <p className="text-sm font-bold text-primary mt-0.5">{calculateAge(resident.birthDate)}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Agama</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.religion || '-'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Golongan Darah</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.bloodType || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Pendidikan Terakhir</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.education || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Pekerjaan</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.occupation || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Status Perkawinan</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.maritalStatus || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Kewarganegaraan</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.citizenship || 'WNI'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Disabilitas</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.disability || 'Tidak'}</p>
                </div>
              </div>

              <div className="md:col-span-2 border-t border-border pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Nomor HP / WhatsApp</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.phone || '-'}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Alamat Email</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.email || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: DATA ALAMAT */}
          {activeTab === 'alamat' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">RT</label>
                  <p className="text-sm font-bold text-foreground mt-0.5">RT {String(resident.rt).padStart(2, '0')}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">RW</label>
                  <p className="text-sm font-bold text-foreground mt-0.5 font-semibold">RW {String(resident.rw).padStart(2, '0')}</p>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Dusun / Lingkungan</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{resident.dusun || 'Kadomas'}</p>
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Alamat Lengkap</label>
                  <p className="text-sm font-semibold text-foreground mt-0.5 leading-relaxed">{resident.address}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Kode Pos</label>
                    <p className="text-sm font-mono text-foreground mt-0.5">{resident.postalCode || '42211'}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Kelurahan / Kecamatan</label>
                    <p className="text-sm font-semibold text-foreground mt-0.5">Kadomas, Kec. Pandeglang</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: KELUARGA */}
          {activeTab === 'keluarga' && (
            <div className="space-y-4">
              <div className="bg-accent/15 p-4 rounded-xl border border-border/40 flex justify-between items-center">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Nomor Kartu Keluarga (KK)</label>
                  <p className="text-base font-mono font-bold text-[#b45309] mt-0.5">{resident.kkNumber || '-'}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold bg-[#fef3c7] text-[#b45309] border border-[#fde68a] px-3 py-1 rounded-full">
                    Satu KK ({familyMembers.length + 1} Anggota)
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Daftar Anggota Keluarga</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-background text-muted-foreground border-b border-border">
                        <th className="p-3 font-bold">Nama Lengkap</th>
                        <th className="p-3 font-bold">NIK</th>
                        <th className="p-3 font-bold">Hubungan Keluarga</th>
                        <th className="p-3 font-bold">Jenis Kelamin</th>
                        <th className="p-3 font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {/* Active resident first */}
                      <tr className="bg-primary/5 hover:bg-primary/10 transition-colors">
                        <td className="p-3 font-bold text-primary flex items-center gap-1.5">
                          {resident.name}
                          <span className="text-[10px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">Aktif</span>
                        </td>
                        <td className="p-3 font-mono text-muted-foreground font-bold">{resident.nik}</td>
                        <td className="p-3 font-bold text-foreground">{resident.familyRelation || 'KEPALA KELUARGA'}</td>
                        <td className="p-3 text-muted-foreground">{resident.gender}</td>
                        <td className="p-3 font-semibold text-primary">{resident.status || 'Tetap'}</td>
                      </tr>
                      {familyMembers.map((member) => (
                        <tr key={member.id} className="hover:bg-muted transition-colors">
                          <td className="p-3 font-bold text-foreground">{member.name}</td>
                          <td className="p-3 font-mono text-muted-foreground">{member.nik}</td>
                          <td className="p-3 text-muted-foreground">{member.familyRelation || 'Anggota'}</td>
                          <td className="p-3 text-muted-foreground">{member.gender}</td>
                          <td className="p-3 font-semibold text-foreground">{member.status || 'Tetap'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border pt-4">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Nama Ayah Kandung</label>
                    <p className="text-sm font-semibold text-foreground mt-0.5">{resident.fatherName || '-'}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">Nama Ibu Kandung</label>
                    <p className="text-sm font-semibold text-foreground mt-0.5">{resident.motherName || '-'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SURAT HISTORY */}
          {activeTab === 'surat' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Riwayat Pengurusan Pelayanan Surat</h4>
              {residentLetters.length === 0 ? (
                <div className="text-center p-8 bg-background border border-border rounded-xl text-muted-foreground">
                  <span className="material-symbols-outlined text-3xl mb-1">mail_outline</span>
                  <p className="text-xs font-semibold">Tidak ditemukan riwayat pelayanan surat untuk warga ini.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-background text-muted-foreground border-b border-border">
                        <th className="p-3 font-bold">No. Permohonan</th>
                        <th className="p-3 font-bold">Jenis Surat</th>
                        <th className="p-3 font-bold">Tanggal Pengajuan</th>
                        <th className="p-3 font-bold">Status</th>
                        <th className="p-3 font-bold">Tahapan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {residentLetters.map((s) => (
                        <tr key={s.id} className="hover:bg-muted transition-colors">
                          <td className="p-3 font-mono font-bold text-primary">{s.nomorPermohonan}</td>
                          <td className="p-3 font-semibold text-foreground">{s.jenisSurat}</td>
                          <td className="p-3 text-muted-foreground">{formatTanggalLahir(s.dateRequested.split('T')[0])}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              s.status === 'Selesai'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : s.status === 'Ditolak'
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}>
                              {s.status}
                            </span>
                          </td>
                          <td className="p-3 text-muted-foreground font-semibold">{s.tahapan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: RIWAYAT AUDIT */}
          {activeTab === 'riwayat' && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Catatan Riwayat Perubahan Data</h4>
              {residentLogs.length === 0 ? (
                <div className="text-center p-8 bg-background border border-border rounded-xl text-muted-foreground">
                  <span className="material-symbols-outlined text-3xl mb-1">history</span>
                  <p className="text-xs font-semibold">Belum ada catatan aktivitas sistem untuk warga ini.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {residentLogs.map((log) => (
                    <div key={log.id} className="bg-background p-3 rounded-xl border border-border/80 flex justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] text-white ${
                            log.action === 'TAMBAH'
                              ? 'bg-emerald-600'
                              : log.action === 'EDIT'
                              ? 'bg-amber-600'
                              : log.action === 'HAPUS'
                              ? 'bg-red-600'
                              : 'bg-blue-600'
                          }`}>
                            {log.action}
                          </span>
                          <strong className="text-foreground">{log.details}</strong>
                        </div>
                        <p className="text-muted-foreground mt-1 text-[11px]">
                          Diperbarui oleh: <span className="font-semibold text-primary">{log.operator}</span> ({log.role})
                        </p>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono shrink-0 text-right">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-background flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
};
