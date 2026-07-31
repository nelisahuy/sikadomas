import React, { useState } from 'react';
import { KelembagaanItem, KelembagaanCategory } from '../../types';
import { parseExcelFile, exportToExcel } from '../../utils/excelUtils';

interface ImportKelembagaanModalProps {
 isOpen: boolean;
 onClose: () => void;
 onImport: (items: Omit<KelembagaanItem, 'id'>[]) => void;
}

export const ImportKelembagaanModal: React.FC<ImportKelembagaanModalProps> = ({
 isOpen,
 onClose,
 onImport,
}) => {
 const [parsedData, setParsedData] = useState<Omit<KelembagaanItem, 'id'>[]>([]);
 const [fileName, setFileName] = useState('');
 const [errorMsg, setErrorMsg] = useState('');
 const [isSuccess, setIsSuccess] = useState(false);

 if (!isOpen) return null;

 // Download Sample Excel Template
 const handleDownloadExcelTemplate = () => {
 const templateData = [
 {
 Nama: 'H. Ahmad Syarif',
 Jabatan: 'Ketua RW 01',
 Kategori: 'RW',
 RW: '01',
 RT: '01',
 'No Telepon': '081234567890',
 Alamat: 'Kadomas RT 01 / RW 01',
 Status: 'Aktif',
 SK: '140/01/KDS/2024',
 },
 {
 Nama: 'Siti Maryam',
 Jabatan: 'Kader Posyandu Mawar',
 Kategori: 'POSYANDU',
 RW: '01',
 RT: '02',
 'No Telepon': '081987654321',
 Alamat: 'Kadomas RT 02 / RW 01',
 Status: 'Aktif',
 SK: '140/05/KDS/2024',
 },
 ];

 exportToExcel(templateData, 'template_kelembagaan_kadomas', 'Data Pengurus');
 };

 const mapRowsToKelembagaan = (rows: any[]): Omit<KelembagaanItem, 'id'>[] => {
 return rows.map((row) => {
 const name = String(row.Nama || row.nama || row.name || 'Pengurus Tanpa Nama');
 const position = String(row.Jabatan || row.jabatan || row.position || 'Pengurus');
 const rawCategory = String(row.Kategori || row.kategori || row.category || 'RT').toUpperCase();
 
 const categoryMap: Record<string, KelembagaanCategory> = {
 RT: 'RT',
 RW: 'RW',
 LPM: 'LPM',
 'PKK': 'PKK',
 'KARANG TARUNA': 'KARANG TARUNA',
 
 
 LINMAS: 'LINMAS',
 HANSIP: 'LINMAS',
 'KADER POSYANDU': 'KADER POSYANDU',
 'POSYANDU': 'KADER POSYANDU',
 };

 const category: KelembagaanCategory = categoryMap[rawCategory] || 'RT';

 const rw = String(row.RW || row.rw || '01');
 const rt = String(row.RT || row.rt || '01');
 const phone = String(row['No Telepon'] || row.phone || row.telepon || '-');
 const address = String(row.Alamat || row.address || row.alamat || 'Kadomas');
 const status: 'Aktif' | 'Non-Aktif' =
 String(row.Status || row.status || 'Aktif').toLowerCase() === 'non-aktif'
 ? 'Non-Aktif'
 : 'Aktif';
 const skNumber = String(row.SK || row.skNumber || row.sk || '-');

 return {
 name,
 position,
 category,
 rw,
 rt,
 phone,
 address,
 status,
 skNumber,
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
 const items = mapRowsToKelembagaan(list);
 if (items.length === 0) throw new Error('Data kosong');
 setParsedData(items);
 } else {
 const rawRows = await parseExcelFile(file);
 const items = mapRowsToKelembagaan(rawRows);

 if (items.length === 0) {
 setErrorMsg('File kosong atau format kolom tidak sesuai.');
 setParsedData([]);
 } else {
 setParsedData(items);
 }
 }
 } catch {
 setErrorMsg('Gagal membaca file. Gunakan format Excel (.xlsx), CSV, atau JSON.');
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

 return (
 <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
 <div className="bg-card rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-border ">
 {/* Header */}
 <div className="p-5 bg-primary text-primary-foreground dark:bg-blue-900 text-white flex justify-between items-center">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
 <span className="material-symbols-outlined text-lg">file_upload</span>
 </div>
 <div>
 <h3 className="font-bold text-base">Import Data Kelembagaan</h3>
 <p className="text-xs text-primary-foreground/70 ">Unggah berkas Excel (.xlsx), CSV, atau JSON</p>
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
 <div className="bg-input/60 p-4 rounded-2xl border border-border flex items-center justify-between gap-3">
 <div>
 <p className="text-xs font-bold text-foreground">Unduh Template Excel Kelembagaan</p>
 <p className="text-[11px] text-muted-foreground ">Format standar pengurus RT, RW, Posyandu, Linmas, dll</p>
 </div>
 <button
 type="button"
 onClick={handleDownloadExcelTemplate}
 className="px-3.5 py-1.5 bg-primary text-primary-foreground text-white rounded-xl text-xs font-bold hover:bg-primary/90 dark:hover:bg-blue-500 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 shadow-2xs"
 >
 <span className="material-symbols-outlined text-sm">table_view</span>
 Excel (.xlsx)
 </button>
 </div>

 {parsedData.length === 0 ? (
 <div className="border-2 border-dashed border-input hover:border-primary/20 dark:hover:border-blue-400 rounded-2xl p-6 text-center transition-all bg-input/40 relative">
 <input
 type="file"
 accept=".xlsx, .xls, .csv, .json, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv, application/json"
 onChange={handleFileUpload}
 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
 />
 <span className="material-symbols-outlined text-4xl text-primary mb-2 block">
 upload_file
 </span>
 <p className="text-sm font-bold text-foreground">Pilih atau Tarik Berkas Ke Sini</p>
 <p className="text-xs text-muted-foreground mt-1">Mendukung file .XLSX, .XLS, .CSV, atau .JSON</p>
 </div>
 ) : (
 <div className="space-y-3">
 <div className="flex items-center justify-between bg-accent text-accent-foreground p-3 rounded-xl border border-primary/30 ">
 <div className="flex items-center gap-2 overflow-hidden">
 <span className="material-symbols-outlined text-primary">description</span>
 <div className="truncate">
 <p className="text-xs font-bold text-primary truncate">{fileName}</p>
 <p className="text-[10px] text-muted-foreground ">
 Terdeteksi <span className="font-bold">{parsedData.length}</span> pengurus
 </p>
 </div>
 </div>
 <button
 type="button"
 onClick={() => {
 setParsedData([]);
 setFileName('');
 }}
 className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer shrink-0"
 >
 Ganti File
 </button>
 </div>

 <div className="border border-border rounded-xl max-h-48 overflow-y-auto">
 <table className="w-full text-left text-xs">
 <thead className="bg-input sticky top-0 border-b border-border text-muted-foreground ">
 <tr>
 <th className="p-2">Nama</th>
 <th className="p-2">Jabatan</th>
 <th className="p-2">Kategori</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-border dark:divide-gray-700 text-foreground">
 {parsedData.slice(0, 5).map((item, idx) => (
 <tr key={idx}>
 <td className="p-2 font-bold text-foreground">{item.name}</td>
 <td className="p-2">{item.position}</td>
 <td className="p-2 font-mono text-primary">{item.category}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {errorMsg && (
 <div className="p-3 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs rounded-xl border border-red-200 dark:border-red-800 flex items-center gap-2">
 <span className="material-symbols-outlined text-sm">error</span>
 {errorMsg}
 </div>
 )}

 {isSuccess && (
 <div className="p-3 bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 text-xs font-bold rounded-xl border border-green-200 dark:border-green-800 flex items-center gap-2">
 <span className="material-symbols-outlined text-sm">check_circle</span>
 Berhasil mengimpor {parsedData.length} pengurus kelembagaan!
 </div>
 )}

 <div className="flex justify-end gap-2.5 pt-2 border-t border-border ">
 <button
 type="button"
 onClick={onClose}
 className="px-4 py-2 bg-card border border-input text-muted-foreground rounded-xl text-xs font-semibold hover:bg-muted cursor-pointer"
 >
 Batal
 </button>
 <button
 type="button"
 disabled={parsedData.length === 0 || isSuccess}
 onClick={handleConfirmImport}
 className={`px-5 py-2 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
 parsedData.length > 0 && !isSuccess
 ? 'bg-primary text-primary-foreground hover:bg-primary/90 dark:hover:bg-blue-500 shadow-xs'
 : 'bg-gray-300 text-muted-foreground cursor-not-allowed'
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
