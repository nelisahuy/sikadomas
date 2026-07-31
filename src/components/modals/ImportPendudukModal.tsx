import React, { useState } from 'react';
import { PendudukItem } from '../../types';
import { parseExcelFile, exportToExcel } from '../../utils/excelUtils';

interface ImportPendudukModalProps {
 isOpen: boolean;
 onClose: () => void;
 onImport: (items: Omit<PendudukItem, 'id'>[]) => void;
}

export const ImportPendudukModal: React.FC<ImportPendudukModalProps> = ({
 isOpen,
 onClose,
 onImport,
}) => {
 const [parsedData, setParsedData] = useState<Omit<PendudukItem, 'id'>[]>([]);
 const [fileName, setFileName] = useState('');
 const [errorMsg, setErrorMsg] = useState('');
 const [isSuccess, setIsSuccess] = useState(false);

 if (!isOpen) return null;

 // Download Sample Excel Template
 const handleDownloadExcelTemplate = () => {
 const templateData = [
 {
 'NOMOR KARTU KELUARGA (KK) 16 DIGIT': '3601120000000010',
 'NAMA LENGKAP': 'Siti Rahma',
 'NOMOR INDUK KEPENDUDUKAN (NIK) 16 DIGIT': '3601123456780010',
 'JENIS KELAMIN': 'Perempuan',
 'TEMPAT LAHIR': 'Pandeglang',
 'TANGGAL LAHIR': '1995-05-12',
 'AGAMA': 'ISLAM',
 'PENDIDIKAN': 'SLTA / SEDERAJAT',
 'JENIS PEKERJAAN': 'Guru',
 'STATUS PERKAWINAN': 'KAWIN',
 'STATUS HUBUNGAN DALAM KELUARGA': 'ISTRI',
 'NAMA AYAH': 'Budi',
 'NAMA IBU': 'Ani',
 'ALAMAT': 'Kp. Kadomas',
 'WILAYAH RW': '01',
 'WILAYAH RT': '01'
 }
 ];
 exportToExcel(templateData, 'template_data_penduduk_kadomas', 'Data Penduduk');
 };

 // Download Sample CSV Template
 const handleDownloadCsvTemplate = () => {
 const csvHeader = 'NOMOR KARTU KELUARGA (KK) 16 DIGIT,NAMA LENGKAP,NOMOR INDUK KEPENDUDUKAN (NIK) 16 DIGIT,JENIS KELAMIN,TEMPAT LAHIR,TANGGAL LAHIR,AGAMA,PENDIDIKAN,JENIS PEKERJAAN,STATUS PERKAWINAN,STATUS HUBUNGAN DALAM KELUARGA,NAMA AYAH,NAMA IBU,ALAMAT,WILAYAH RW,WILAYAH RT\n';
 const csvSample1 = '3601120000000010,Siti Rahma,3601123456780010,Perempuan,Pandeglang,1995-05-12,ISLAM,SLTA / SEDERAJAT,Guru,KAWIN,ISTRI,Budi,Ani,Kp. Kadomas,01,01\n';
 
 const blob = new Blob([csvHeader + csvSample1], { type: 'text/csv;charset=utf-8;' });
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.href = url;
 link.setAttribute('download', 'template_data_penduduk_kadomas.csv');
 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);
 };

 // Map raw sheet/csv rows into PendudukItem
 const mapRowsToPenduduk = (rows: any[]): Omit<PendudukItem, 'id'>[] => {
 return rows.map((row) => {
 const kkNumber = String(row['NOMOR KARTU KELUARGA (KK) 16 DIGIT'] || row['No KK'] || row.kkNumber || '3601120000000000');
 const name = String(row['NAMA LENGKAP'] || row.Nama || row.name || 'Warga Tanpa Nama');
 const nik = String(row['NOMOR INDUK KEPENDUDUKAN (NIK) 16 DIGIT'] || row.NIK || row.nik || `360112${Math.floor(Math.random() * 1000000000)}`);
 
 const genderRaw = String(row['JENIS KELAMIN'] || row['Jenis Kelamin'] || row.gender || 'Laki-laki');
 const gender = genderRaw.toLowerCase().includes('p') ? 'Perempuan' : 'Laki-laki';
 
 const birthPlace = String(row['TEMPAT LAHIR'] || row.birthPlace || '-');
 const birthDate = String(row['TANGGAL LAHIR'] || row['Tanggal Lahir'] || row.birthDate || '1990-01-01');
 
 const religionRaw = String(row['AGAMA'] || row.religion || 'ISLAM').toUpperCase();
 const educationRaw = String(row['PENDIDIKAN'] || row.education || 'TIDAK / BELUM SEKOLAH').toUpperCase();
 const occupation = String(row['JENIS PEKERJAAN'] || row.Pekerjaan || row.occupation || 'Wiraswasta');
 
 const rawMarital = String(row['STATUS PERKAWINAN'] || row['Status Perkawinan'] || row.maritalStatus || 'BELUM KAWIN').toUpperCase().trim();
 let maritalStatus: 'KAWIN' | 'BELUM KAWIN' | 'CERAI MATI' | 'CERAI HIDUP' = 'BELUM KAWIN';
 if (rawMarital.includes('BELUM')) {
 maritalStatus = 'BELUM KAWIN';
 } else if (rawMarital.includes('MATI')) {
 maritalStatus = 'CERAI MATI';
 } else if (rawMarital.includes('HIDUP')) {
 maritalStatus = 'CERAI HIDUP';
 } else if (rawMarital.includes('KAWIN') || rawMarital.includes('NIKAH')) {
 maritalStatus = 'KAWIN';
 }

 const rawRelation = String(row['STATUS HUBUNGAN DALAM KELUARGA'] || row.familyRelation || 'KEPALA KELUARGA').toUpperCase().trim();
 let familyRelation: any = 'LAINNYA';
 if (rawRelation.includes('KEPALA')) familyRelation = 'KEPALA KELUARGA';
 else if (rawRelation.includes('ISTRI')) familyRelation = 'ISTRI';
 else if (rawRelation.includes('ANAK')) familyRelation = 'ANAK';
 else if (rawRelation.includes('CUCU')) familyRelation = 'CUCU';
 else if (rawRelation.includes('ORANG TUA') || rawRelation.includes('ORANGTUA')) familyRelation = 'ORANG TUA';
 else if (rawRelation.includes('MERTUA')) familyRelation = 'MERTUA';
 else if (rawRelation.includes('FAMILI')) familyRelation = 'FAMILI LAIN';
 else if (rawRelation.includes('PEMBANTU')) familyRelation = 'PEMBANTU';

 const fatherName = String(row['NAMA AYAH'] || row.fatherName || '-');
 const motherName = String(row['NAMA IBU'] || row.motherName || '-');
 const address = String(row['ALAMAT'] || row.Alamat || row.address || '-');
 const rw = String(row['WILAYAH RW'] || row.RW || row.rw || '01');
 const rt = String(row['WILAYAH RT'] || row.RT || row.rt || '01');
 
 const rawStatus = String(row.Status || row.status || 'Tetap').trim();
 const status: 'Tetap' | 'Pindah' | 'Meninggal' = rawStatus === 'Pindah' ? 'Pindah' : rawStatus === 'Meninggal' ? 'Meninggal' : 'Tetap';

 const citizenship = (row['KEWARGANEGARAAN'] || row.citizenship || 'WNI') as 'WNI' | 'WNA';
 const bloodType = String(row['GOLONGAN DARAH'] || row['Golongan Darah'] || row.bloodType || 'O');
 const statusHidup = (row['STATUS HIDUP'] || row['Status Hidup'] || row.statusHidup || 'Hidup') as 'Hidup' | 'Meninggal';
 const disability = String(row['DISABILITAS'] || row.disability || 'Tidak');
 const phone = String(row['NO HP'] || row['NO HP / WA'] || row.phone || '');
 const email = String(row['EMAIL'] || row.email || '');
 const postalCode = String(row['KODE POS'] || row.postalCode || '42211');
 const dusun = String(row['DUSUN'] || row.dusun || 'Kadomas');
 const photoUrl = String(row.photoUrl || '');

 return {
 nik,
 name,
 gender,
 rt,
 rw,
 address,
 kkNumber,
 birthPlace,
 birthDate,
 occupation,
 maritalStatus,
 familyRelation,
 religion: religionRaw as any,
 education: educationRaw as any,
 fatherName,
 motherName,
 status,
 citizenship,
 bloodType,
 statusHidup,
 disability,
 phone,
 email,
 postalCode,
 dusun,
 photoUrl: photoUrl || undefined,
 isDeleted: false,
 };
 });
 };

 const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
 setErrorMsg('');
 setIsSuccess(false);
 const file = e.target.files?.[0];
 if (!file) return;

 setFileName(file.name);

 try {
 if (file.name.endsWith('.json')) {
 const text = await file.text();
 const rawObj = JSON.parse(text);
 const list = Array.isArray(rawObj) ? rawObj : [rawObj];
 const items = mapRowsToPenduduk(list);
 if (items.length === 0) throw new Error('Data kosong');
 setParsedData(items);
 } else {
 // Read Excel (.xlsx, .xls) or CSV via XLSX library
 const rawRows = await parseExcelFile(file);
 const items = mapRowsToPenduduk(rawRows);

 if (items.length === 0) {
 setErrorMsg('File kosong atau format kolom tidak sesuai. Gunakan template yang disediakan.');
 setParsedData([]);
 } else {
 setParsedData(items);
 }
 }
 } catch {
 setErrorMsg('Gagal membaca file. Pastikan format file adalah Excel (.xlsx/.xls), CSV, atau JSON valid.');
 setParsedData([]);
 }
 };

 const handleConfirmImport = () => {
 if (parsedData.length === 0) return;
 onImport(parsedData);
 setIsSuccess(true);
 setTimeout(() => {
 setParsedData([]);
 setFileName('');
 setIsSuccess(false);
 onClose();
 }, 1200);
 };

 const handleReset = () => {
 setParsedData([]);
 setFileName('');
 setErrorMsg('');
 setIsSuccess(false);
 };

 return (
 <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-border">
 {/* Header */}
 <div className="p-5 bg-primary text-primary-foreground text-white flex justify-between items-center">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
 <span className="material-symbols-outlined text-lg">file_upload</span>
 </div>
 <div>
 <h3 className="font-bold text-base">Import Data Penduduk</h3>
 <p className="text-xs text-primary-foreground/70">Unggah berkas CSV atau JSON data warga</p>
 </div>
 </div>
 <button
 onClick={onClose}
 className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">close</span>
 </button>
 </div>

 {/* Content Body */}
 <div className="p-6 space-y-5">
 {/* Download Template Banner */}
 <div className="bg-background text-foreground p-4 rounded-2xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
 <div>
 <p className="text-xs font-bold text-foreground">Belum memiliki format file?</p>
 <p className="text-[11px] text-muted-foreground">Unduh template Excel (.xlsx) atau CSV standar Kelurahan Kadomas</p>
 </div>
 <div className="flex items-center gap-2 shrink-0">
 <button
 type="button"
 onClick={handleDownloadExcelTemplate}
 className="px-3 py-1.5 bg-primary text-primary-foreground text-white rounded-xl text-xs font-bold hover:bg-primary/90 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
 >
 <span className="material-symbols-outlined text-sm">table_view</span>
 Excel (.xlsx)
 </button>
 <button
 type="button"
 onClick={handleDownloadCsvTemplate}
 className="px-3 py-1.5 bg-card text-card-foreground border border-primary/20 text-primary rounded-xl text-xs font-bold hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-sm">download</span>
 CSV
 </button>
 </div>
 </div>

 {/* File Upload Zone */}
 {parsedData.length === 0 ? (
 <div className="border-2 border-dashed border-border hover:border-primary/20 rounded-2xl p-6 text-center transition-all bg-background text-foreground relative">
 <input
 type="file"
 accept=".xlsx, .xls, .csv, .json, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv, application/json"
 onChange={handleFileUpload}
 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
 />
 <span className="material-symbols-outlined text-4xl text-primary mb-2 block">
 upload_file
 </span>
 <p className="text-sm font-bold text-foreground">Pilih atau Tarik File Ke Sini</p>
 <p className="text-xs text-muted-foreground mt-1">Mendukung format Excel (.XLSX, .XLS), CSV, atau JSON</p>
 </div>
 ) : (
 <div className="space-y-3">
 <div className="flex items-center justify-between bg-accent text-accent-foreground p-3 rounded-xl border border-primary/30">
 <div className="flex items-center gap-2 overflow-hidden">
 <span className="material-symbols-outlined text-primary">description</span>
 <div className="truncate">
 <p className="text-xs font-bold text-primary truncate">{fileName}</p>
 <p className="text-[10px] text-muted-foreground">
 Terdeteksi <span className="font-bold">{parsedData.length}</span> baris data penduduk
 </p>
 </div>
 </div>
 <button
 type="button"
 onClick={handleReset}
 className="text-xs font-bold text-red-600 hover:underline cursor-pointer shrink-0 ml-2"
 >
 Ganti File
 </button>
 </div>

 {/* Data Preview */}
 <div className="border border-border rounded-xl max-h-48 overflow-y-auto">
 <table className="w-full text-left text-xs">
 <thead className="bg-background text-foreground sticky top-0 border-b border-border text-muted-foreground">
 <tr>
 <th className="p-2">NIK</th>
 <th className="p-2">Nama</th>
 <th className="p-2">L/P</th>
 <th className="p-2">RT/RW</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-border">
 {parsedData.slice(0, 5).map((item, idx) => (
 <tr key={idx}>
 <td className="p-2 font-mono text-muted-foreground">{item.nik}</td>
 <td className="p-2 font-bold text-foreground">{item.name}</td>
 <td className="p-2">{item.gender === 'Perempuan' ? 'P' : 'L'}</td>
 <td className="p-2 font-mono">RT {item.rt}/RW {item.rw}</td>
 </tr>
 ))}
 </tbody>
 </table>
 {parsedData.length > 5 && (
 <div className="p-2 bg-background text-foreground text-center text-[11px] text-muted-foreground">
 + {parsedData.length - 5} data lainnya...
 </div>
 )}
 </div>
 </div>
 )}

 {/* Error Message */}
 {errorMsg && (
 <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
 <span className="material-symbols-outlined text-sm">error</span>
 {errorMsg}
 </div>
 )}

 {/* Success Alert */}
 {isSuccess && (
 <div className="p-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl border border-green-200 flex items-center gap-2">
 <span className="material-symbols-outlined text-sm">check_circle</span>
 Berhasil mengimpor {parsedData.length} data penduduk!
 </div>
 )}

 {/* Modal Actions */}
 <div className="flex justify-end gap-2.5 pt-2 border-t border-border">
 <button
 type="button"
 onClick={onClose}
 className="px-4 py-2 bg-card text-card-foreground border border-border text-muted-foreground rounded-xl text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="button"
 disabled={parsedData.length === 0 || isSuccess}
 onClick={handleConfirmImport}
 className={`px-5 py-2 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
 parsedData.length > 0 && !isSuccess
 ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs'
 : 'bg-gray-300 cursor-not-allowed'
 }`}
 >
 <span className="material-symbols-outlined text-sm">save_alt</span>
 Proses Import ({parsedData.length})
 </button>
 </div>
 </div>
 </div>
 </div>
 );
};
