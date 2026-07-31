import React, { useState, useEffect } from 'react';
import { FamilyRelation, PendudukItem, Religion, Education } from '../../types';
import { KADOMAS_RW_RT_DATA } from '../../data/rwRtData';
import { parseToYYYYMMDD } from '../../utils/dateUtils';

interface EditPendudukModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: PendudukItem) => void;
  resident: PendudukItem | null;
  existingNiks: string[];
}

export const EditPendudukModal: React.FC<EditPendudukModalProps> = ({
  isOpen,
  onClose,
  onSave,
  resident,
  existingNiks,
}) => {
  const [kkNumber, setKkNumber] = useState('');
  const [name, setName] = useState('');
  const [nik, setNik] = useState('');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [birthPlace, setBirthPlace] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [religion, setReligion] = useState<Religion>('ISLAM');
  const [education, setEducation] = useState<Education>('SMA / SMK / SEDERAJAT');
  const [occupation, setOccupation] = useState('');
  const [maritalStatus, setMaritalStatus] = useState<'KAWIN' | 'BELUM KAWIN' | 'CERAI MATI' | 'CERAI HIDUP'>('BELUM KAWIN');
  const [familyRelation, setFamilyRelation] = useState<FamilyRelation>('KEPALA KELUARGA');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [rw, setRw] = useState('RW 01');
  const [rt, setRt] = useState('RT 01');
  const [status, setStatus] = useState<'Tetap' | 'Pindah' | 'Meninggal'>('Tetap');

  // New fields
  const [citizenship, setCitizenship] = useState<'WNI' | 'WNA'>('WNI');
  const [bloodType, setBloodType] = useState<string>('O');
  const [statusHidup, setStatusHidup] = useState<'Hidup' | 'Meninggal'>('Hidup');
  const [disability, setDisability] = useState<string>('Tidak');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postalCode, setPostalCode] = useState('42211');
  const [dusun, setDusun] = useState('Kadomas');
  const [photoUrl, setPhotoUrl] = useState('');

  useEffect(() => {
    if (resident && isOpen) {
      setKkNumber(resident.kkNumber || '');
      setName(resident.name || '');
      setNik(resident.nik || '');
      setGender(resident.gender || 'Laki-laki');
      setBirthPlace(resident.birthPlace || '');
      setBirthDate(parseToYYYYMMDD(resident.birthDate));
      setReligion(resident.religion || 'ISLAM');
      setEducation(resident.education || 'SMA / SMK / SEDERAJAT');
      setOccupation(resident.occupation || '');
      setMaritalStatus(resident.maritalStatus || 'BELUM KAWIN');
      setFamilyRelation(resident.familyRelation || 'KEPALA KELUARGA');
      setFatherName(resident.fatherName || '');
      setMotherName(resident.motherName || '');
      setStatus(resident.status || 'Tetap');

      setCitizenship(resident.citizenship || 'WNI');
      setBloodType(resident.bloodType || 'O');
      setStatusHidup(resident.statusHidup || (resident.status === 'Meninggal' ? 'Meninggal' : 'Hidup'));
      setDisability(resident.disability || 'Tidak');
      setPhone(resident.phone || '');
      setEmail(resident.email || '');
      setPostalCode(resident.postalCode || '42211');
      setDusun(resident.dusun || 'Kadomas');
      setPhotoUrl(resident.photoUrl || '');

      const formattedRw = `RW ${String(resident.rw).padStart(2, '0')}`;
      const formattedRt = `RT ${String(resident.rt).padStart(2, '0')}`;
      setRw(formattedRw);
      setRt(formattedRt);

      // Extract address detail
      let addr = resident.address || '';
      const rtRwSuffix = `, RT ${resident.rt} / RW ${resident.rw}, Kadomas`;
      if (addr.includes(rtRwSuffix)) {
        setAddressDetail(addr.replace(rtRwSuffix, ''));
      } else if (addr.includes(`RT ${resident.rt} / RW ${resident.rw}`)) {
        setAddressDetail('');
      } else {
        setAddressDetail(addr);
      }
    }
  }, [resident, isOpen]);

  // Find current RW entry to list available RT options
  const currentRwEntry = KADOMAS_RW_RT_DATA.find((r) => r.rw === rw) || KADOMAS_RW_RT_DATA[0];

  const handleRwChange = (selectedRw: string) => {
    setRw(selectedRw);
    const matched = KADOMAS_RW_RT_DATA.find((r) => r.rw === selectedRw);
    if (matched && matched.rtList.length > 0) {
      setRt(matched.rtList[0].rt);
    }
  };

  if (!isOpen || !resident) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    const cleanNik = nik.trim();
    if (!cleanNik) {
      alert("NIK wajib diisi.");
      return;
    }
    if (cleanNik.length !== 16) {
      alert("NIK harus 16 digit.");
      return;
    }
    // Block if modified NIK belongs to someone else
    if (cleanNik !== resident.nik && existingNiks.includes(cleanNik)) {
      alert(`NIK "${cleanNik}" sudah terdaftar pada warga lain. NIK tidak boleh duplikat.`);
      return;
    }

    const cleanKk = kkNumber.trim();
    if (!cleanKk) {
      alert("Nomor KK wajib diisi.");
      return;
    }
    if (cleanKk.length !== 16) {
      alert("Nomor KK harus 16 digit.");
      return;
    }

    if (!name.trim()) {
      alert("Nama wajib diisi.");
      return;
    }

    if (birthDate) {
      const bDate = new Date(birthDate);
      const today = new Date();
      if (bDate > today) {
        alert("Tanggal lahir tidak boleh melebihi tanggal saat ini.");
        return;
      }
    }

    // Format rt and rw for storage (e.g. "01" and "02")
    const formattedRt = rt.replace('RT ', '');
    const formattedRw = rw.replace('RW ', '');
    
    // Combine detail address with RT/RW and Kadomas
    const finalAddress = addressDetail 
      ? `${addressDetail}, RT ${formattedRt} / RW ${formattedRw}, Kadomas`
      : `RT ${formattedRt} / RW ${formattedRw}, Kadomas`;

    onSave({
      id: resident.id,
      nik: cleanNik,
      name: name.trim(),
      gender,
      rt: formattedRt,
      rw: formattedRw,
      address: finalAddress,
      kkNumber: cleanKk,
      birthPlace,
      birthDate,
      religion,
      education,
      occupation: occupation.trim() || 'TIDAK BEKERJA',
      maritalStatus,
      familyRelation,
      fatherName: fatherName.trim(),
      motherName: motherName.trim(),
      status: statusHidup === 'Meninggal' ? 'Meninggal' : status,
      citizenship,
      bloodType,
      statusHidup,
      disability,
      phone: phone.trim(),
      email: email.trim(),
      postalCode: postalCode.trim(),
      dusun: dusun.trim(),
      photoUrl: photoUrl.trim() || undefined,
      createdAt: resident.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: resident.isDeleted || false,
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
      <div className="bg-card text-card-foreground rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-background text-foreground">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">edit_square</span>
            <h3 className="font-bold text-lg text-foreground">Edit Data Penduduk</h3>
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
          {/* SEKSI 1: IDENTITAS UTAMA */}
          <div className="bg-accent/10 p-4 rounded-xl border border-border/40 space-y-3">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">I. Identitas Utama</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Nomor Induk Kependudukan (NIK) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  placeholder="16 Digit NIK"
                  value={nik}
                  onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm font-mono focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Nomor Kartu Keluarga (KK) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  placeholder="16 Digit KK"
                  value={kkNumber}
                  onChange={(e) => setKkNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm font-mono focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ahmad Fauzi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Jenis Kelamin *
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'Laki-laki' | 'Perempuan')}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>
            </div>
          </div>

          {/* SEKSI 2: KELAHIRAN & SOSIAL */}
          <div className="bg-accent/10 p-4 rounded-xl border border-border/40 space-y-3">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">II. Kelahiran & Sosial</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pandeglang"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Agama
                </label>
                <select
                  value={religion}
                  onChange={(e) => setReligion(e.target.value as Religion)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="ISLAM">ISLAM</option>
                  <option value="KRISTEN">KRISTEN</option>
                  <option value="KATHOLIK">KATHOLIK</option>
                  <option value="HINDU">HINDU</option>
                  <option value="BUDDHA">BUDDHA</option>
                  <option value="KHONGHUCU">KHONGHUCU</option>
                  <option value="LAINNYA">LAINNYA</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Golongan Darah
                </label>
                <select
                  value={bloodType}
                  onChange={(e) => setBloodType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="AB">AB</option>
                  <option value="O">O</option>
                  <option value="-">-</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Disabilitas
                </label>
                <select
                  value={disability}
                  onChange={(e) => setDisability(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="Tidak">Tidak</option>
                  <option value="Fisik">Fisik</option>
                  <option value="Intelektual">Intelektual</option>
                  <option value="Mental">Mental</option>
                  <option value="Sensorik">Sensorik</option>
                </select>
              </div>
            </div>
          </div>

          {/* SEKSI 3: PENDIDIKAN & PEKERJAAN */}
          <div className="bg-accent/10 p-4 rounded-xl border border-border/40 space-y-3">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">III. Pendidikan & Pekerjaan</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Pendidikan
                </label>
                <select
                  value={education}
                  onChange={(e) => setEducation(e.target.value as Education)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="TIDAK / BELUM SEKOLAH">TIDAK / BELUM SEKOLAH</option>
                  <option value="SD / SEDERAJAT">SD / SEDERAJAT</option>
                  <option value="SMP / SEDERAJAT">SMP / SEDERAJAT</option>
                  <option value="SMA / SMK / SEDERAJAT">SMA / SMK / SEDERAJAT</option>
                  <option value="DIPLOMA (D1-D4)">DIPLOMA (D1-D4)</option>
                  <option value="SARJANA (S1)">SARJANA (S1)</option>
                  <option value="MAGISTER (S2)">MAGISTER (S2)</option>
                  <option value="DOKTOR (S3)">DOKTOR (S3)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Jenis Pekerjaan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Wiraswasta, PNS, Mahasiswa"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Status Perkawinan *
                </label>
                <select
                  value={maritalStatus}
                  onChange={(e) => setMaritalStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                >
                  <option value="BELUM KAWIN">BELUM KAWIN</option>
                  <option value="KAWIN">KAWIN</option>
                  <option value="CERAI HIDUP">CERAI HIDUP</option>
                  <option value="CERAI MATI">CERAI MATI</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Hubungan Keluarga *
                </label>
                <select
                  value={familyRelation}
                  onChange={(e) => setFamilyRelation(e.target.value as FamilyRelation)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                >
                  <option value="KEPALA KELUARGA">KEPALA KELUARGA</option>
                  <option value="ISTRI">ISTRI</option>
                  <option value="ANAK">ANAK</option>
                  <option value="CUCU">CUCU</option>
                  <option value="ORANGTUA">ORANGTUA</option>
                  <option value="MERTUA">MERTUA</option>
                  <option value="MENANTU">MENANTU</option>
                  <option value="PEMBANTU">PEMBANTU</option>
                  <option value="FAMILI LAIN">FAMILI LAIN</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Kewarganegaraan
                </label>
                <select
                  value={citizenship}
                  onChange={(e) => setCitizenship(e.target.value as 'WNI' | 'WNA')}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  <option value="WNI">WNI</option>
                  <option value="WNA">WNA</option>
                </select>
              </div>
            </div>
          </div>

          {/* SEKSI 4: ORANG TUA & HUBUNGI */}
          <div className="bg-accent/10 p-4 rounded-xl border border-border/40 space-y-3">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">IV. Hubungan Keluarga & Kontak</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Nama Ayah Kandung
                </label>
                <input
                  type="text"
                  placeholder="Nama Ayah"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Nama Ibu Kandung
                </label>
                <input
                  type="text"
                  placeholder="Nama Ibu"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Nomor HP (WhatsApp)
                </label>
                <input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Contoh: warga@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
                />
              </div>
            </div>
          </div>

          {/* SEKSI 5: ALAMAT & WILAYAH */}
          <div className="bg-accent/10 p-4 rounded-xl border border-border/40 space-y-3">
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">V. Wilayah & Alamat Lengkap</h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Wilayah RW *
                </label>
                <select
                  value={rw}
                  onChange={(e) => handleRwChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  {KADOMAS_RW_RT_DATA.map((item) => (
                    <option key={item.rw} value={item.rw}>
                      {item.rw}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Wilayah RT *
                </label>
                <select
                  value={rt}
                  onChange={(e) => setRt(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                >
                  {currentRwEntry.rtList.map((rtItem) => (
                    <option key={rtItem.rt} value={rtItem.rt}>
                      {rtItem.rt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Dusun / Lingkungan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Dusun I / Kadomas"
                  value={dusun}
                  onChange={(e) => setDusun(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Alamat Jalan / Blok / No. Rumah (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Kampung Kadomas RT 02/01 No. 45"
                  value={addressDetail}
                  onChange={(e) => setAddressDetail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Kode Pos
                </label>
                <input
                  type="text"
                  maxLength={5}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Status Hidup
                </label>
                <select
                  value={statusHidup}
                  onChange={(e) => setStatusHidup(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                >
                  <option value="Hidup">Hidup</option>
                  <option value="Meninggal">Meninggal</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Foto Penduduk (URL)
                </label>
                <input
                  type="text"
                  placeholder="http://example.com/foto.jpg"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Status Keaktifan Domisili
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm focus:outline-none focus:border-primary font-semibold"
                >
                  <option value="Tetap">Tetap (Domisili Aktif)</option>
                  <option value="Pindah">Pindah (Keluar Daerah)</option>
                  <option value="Meninggal">Meninggal Dunia</option>
                </select>
              </div>
            </div>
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
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-white text-sm font-semibold hover:bg-primary/90 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
