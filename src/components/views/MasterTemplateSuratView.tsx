import React, { useState, useMemo } from 'react';
import { 
 FileText, Upload, Eye, Download, Edit2, Trash2, History, CheckCircle2, XCircle, 
 Search, Plus, RefreshCw, AlertTriangle, FileCode, Check, ShieldAlert, Sparkles, X, Info, FileSpreadsheet
} from 'lucide-react';
import { TemplateSuratWordItem, TemplateSuratHistoryItem, JenisSuratItem, UserSession, AppConfig } from '../../types';
import { 
 parseDocxToHtml, downloadDocxBase64, getTemplateDummyData, replacePlaceholders, 
 generateAndExportWordTemplate, formatTemplateFilename 
} from '../../utils/docxUtils';

interface MasterTemplateSuratViewProps {
 templateWordList: TemplateSuratWordItem[];
 templateHistoryList: TemplateSuratHistoryItem[];
 jenisSuratList: JenisSuratItem[];
 currentUser: UserSession | null;
 appConfig: AppConfig;
 onAddTemplate: (newTpl: Omit<TemplateSuratWordItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
 onUpdateTemplate: (updatedTpl: TemplateSuratWordItem) => void;
 onDeleteTemplate: (id: string) => void;
 onRestoreHistoryVersion: (templateId: string, historyItem: TemplateSuratHistoryItem) => void;
}

export const MasterTemplateSuratView: React.FC<MasterTemplateSuratViewProps> = ({
 templateWordList,
 templateHistoryList,
 jenisSuratList,
 currentUser,
 appConfig,
 onAddTemplate,
 onUpdateTemplate,
 onDeleteTemplate,
 onRestoreHistoryVersion,
}) => {
 const [searchTerm, setSearchTerm] = useState('');
 const [filterStatus, setFilterStatus] = useState<'all' | 'Aktif' | 'Nonaktif'>('all');
 const [filterJenisSurat, setFilterJenisSurat] = useState<string>('all');

 // Modals state
 const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
 const [isExportModalOpen, setIsExportModalOpen] = useState(false);
 const [selectedExportJenisSuratId, setSelectedExportJenisSuratId] = useState<string>('');
 const [editingTemplate, setEditingTemplate] = useState<TemplateSuratWordItem | null>(null);
 
 const [previewTemplate, setPreviewTemplate] = useState<TemplateSuratWordItem | null>(null);
 const [historyModalTemplate, setHistoryModalTemplate] = useState<TemplateSuratWordItem | null>(null);
 const [previewHistoryItem, setPreviewHistoryItem] = useState<TemplateSuratHistoryItem | null>(null);

 // Custom confirmation modals state (replaces iframe-blocked window.confirm)
 const [deleteConfirmTemplate, setDeleteConfirmTemplate] = useState<TemplateSuratWordItem | null>(null);
 const [restoreConfirmHistory, setRestoreConfirmHistory] = useState<{
 templateId: string;
 historyItem: TemplateSuratHistoryItem;
 templateName: string;
 } | null>(null);
 const [toastMessage, setToastMessage] = useState<string | null>(null);

 // Form input state for Upload/Edit
 const [selectedJenisSuratId, setSelectedJenisSuratId] = useState<string>('');
 const [namaTemplate, setNamaTemplate] = useState<string>('');
 const [status, setStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');
 const [selectedFile, setSelectedFile] = useState<File | null>(null);
 const [parsedHtml, setParsedHtml] = useState<string>('');
 const [fileBase64, setFileBase64] = useState<string>('');
 const [parsedPlaceholders, setParsedPlaceholders] = useState<string[]>([]);
 const [isParsing, setIsParsing] = useState(false);
 const [errorMessage, setErrorMessage] = useState<string>('');

 // Role permissions
 const role = currentUser?.role || 'Operator';
 const isAdminOrSuper = ['Administrator', 'Admin Kelurahan', 'Lurah', 'Lurah Kadomas'].includes(role);
 const isSuperAdmin = role === 'Administrator';

 // Filter list
 const filteredTemplates = useMemo(() => {
 return templateWordList.filter((item) => {
 const matchSearch = 
 item.namaTemplate.toLowerCase().includes(searchTerm.toLowerCase()) ||
 item.jenisSuratNama.toLowerCase().includes(searchTerm.toLowerCase()) ||
 item.namaFile.toLowerCase().includes(searchTerm.toLowerCase());
 
 const matchStatus = filterStatus === 'all' || item.status === filterStatus;
 const matchJenis = filterJenisSurat === 'all' || item.jenisSuratId === filterJenisSurat;

 return matchSearch && matchStatus && matchJenis;
 });
 }, [templateWordList, searchTerm, filterStatus, filterJenisSurat]);

 // Open modal for Uploading new template
 const handleOpenUploadModal = () => {
 setEditingTemplate(null);
 const defaultJenis = jenisSuratList[0];
 setSelectedJenisSuratId(defaultJenis?.id || '');
 setNamaTemplate(defaultJenis ? `Template ${defaultJenis.nama} Word` : '');
 setStatus('Aktif');
 setSelectedFile(null);
 setParsedHtml('');
 setFileBase64('');
 setParsedPlaceholders([]);
 setErrorMessage('');
 setIsUploadModalOpen(true);
 };

 // Open modal for Editing template
 const handleOpenEditModal = (item: TemplateSuratWordItem) => {
 setEditingTemplate(item);
 setSelectedJenisSuratId(item.jenisSuratId);
 setNamaTemplate(item.namaTemplate);
 setStatus(item.status);
 setSelectedFile(null);
 setParsedHtml(item.templateHtml);
 setFileBase64(item.fileBase64 || '');
 
 // Extract placeholders from existing HTML
 const matches = item.templateHtml.match(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g) || [];
 const uniqueMatches = Array.from(new Set(matches.map(m => m.replace(/[\{\}\s]/g, ''))));
 setParsedPlaceholders(uniqueMatches);

 setErrorMessage('');
 setIsUploadModalOpen(true);
 };

 // Handle file selection
 const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;

 // Validate size (max 10MB)
 if (file.size > 10 * 1024 * 1024) {
 setErrorMessage('Ukuran file melebihi batas maksimal 10 MB.');
 setSelectedFile(null);
 return;
 }

 // Validate extension (.docx only)
 if (!file.name.toLowerCase().endsWith('.docx')) {
 setErrorMessage('Format file tidak valid. Hanya menerima dokumen Word (.docx). Tidak menerima PDF, Gambar, atau ZIP/RAR.');
 setSelectedFile(null);
 return;
 }

 setErrorMessage('');
 setSelectedFile(file);
 setIsParsing(true);

 try {
 const { html, base64 } = await parseDocxToHtml(file);
 setParsedHtml(html);
 setFileBase64(base64);

 // Extract placeholders found in the document
 const matches = html.match(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g) || [];
 const uniqueMatches = Array.from(new Set(matches.map(m => m.replace(/[\{\}\s]/g, ''))));
 setParsedPlaceholders(uniqueMatches);

 if (!namaTemplate || namaTemplate.trim() === '') {
 const jenisObj = jenisSuratList.find(j => j.id === selectedJenisSuratId);
 setNamaTemplate(`Template ${jenisObj?.nama || 'Surat'} Word`);
 }
 } catch (err) {
 console.error('Gagal membaca file docx:', err);
 setErrorMessage('Gagal membaca file Word (.docx). Pastikan file tidak terkunci atau rusak.');
 } finally {
 setIsParsing(false);
 }
 };

 // Submit Upload / Edit form
 const handleSubmitForm = (e: React.FormEvent) => {
 e.preventDefault();

 if (!selectedJenisSuratId) {
 setErrorMessage('Pilih Jenis Surat terlebih dahulu.');
 return;
 }
 if (!namaTemplate.trim()) {
 setErrorMessage('Masukkan Nama Template.');
 return;
 }

 const jenisObj = jenisSuratList.find(j => j.id === selectedJenisSuratId);
 const jenisNama = jenisObj?.nama || 'Surat Keterangan';

 if (editingTemplate) {
 // Edit existing template
 const isNewFileUploaded = !!selectedFile;
 const nextVersion = isNewFileUploaded ? editingTemplate.versi + 1 : editingTemplate.versi;

 const updatedItem: TemplateSuratWordItem = {
 ...editingTemplate,
 jenisSuratId: selectedJenisSuratId,
 jenisSuratNama: jenisNama,
 namaTemplate: namaTemplate.trim(),
 namaFile: selectedFile ? selectedFile.name : editingTemplate.namaFile,
 templateHtml: parsedHtml || editingTemplate.templateHtml,
 fileBase64: fileBase64 || editingTemplate.fileBase64,
 versi: nextVersion,
 status: status,
 updatedAt: new Date().toISOString(),
 uploadedBy: currentUser?.name || 'Administrator'
 };

 onUpdateTemplate(updatedItem);
 } else {
 // Add new template
 if (!parsedHtml && !selectedFile) {
 setErrorMessage('Silakan pilih file Word (.docx) template terlebih dahulu.');
 return;
 }

 onAddTemplate({
 jenisSuratId: selectedJenisSuratId,
 jenisSuratNama: jenisNama,
 namaTemplate: namaTemplate.trim(),
 namaFile: selectedFile?.name || `${jenisNama.replace(/\s+/g, '_')}_Template.docx`,
 fileBase64: fileBase64,
 templateHtml: parsedHtml,
 versi: 1,
 status: status,
 uploadedBy: currentUser?.name || 'Administrator'
 });
 }

 setIsUploadModalOpen(false);
 };

 // Handle Download or Export Word file
 const handleDownloadTemplate = async (item: TemplateSuratWordItem) => {
 const filename = formatTemplateFilename(item.jenisSuratNama);
 if (item.fileBase64) {
 downloadDocxBase64(item.fileBase64, filename);
 } else {
 await generateAndExportWordTemplate(item.jenisSuratNama, filename);
 }
 };

 // Handle Export Word Template by Jenis Surat or selection
 const handleExportWordTemplateByJenis = async (jenisSuratNama: string) => {
 const targetItem = templateWordList.find(t => t.jenisSuratNama.toLowerCase() === jenisSuratNama.toLowerCase() && t.status === 'Aktif');
 const filename = formatTemplateFilename(jenisSuratNama);

 if (targetItem?.fileBase64) {
 downloadDocxBase64(targetItem.fileBase64, filename);
 } else {
 await generateAndExportWordTemplate(jenisSuratNama, filename);
 }
 };

 const handleOpenExportModal = () => {
 const firstJenis = jenisSuratList[0];
 setSelectedExportJenisSuratId(firstJenis?.id || '');
 setIsExportModalOpen(true);
 };

 // Toggle active status
 const handleToggleStatus = (item: TemplateSuratWordItem) => {
 if (!isAdminOrSuper) return;
 const newStatus = item.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
 onUpdateTemplate({
 ...item,
 status: newStatus,
 updatedAt: new Date().toISOString()
 });
 };

 // Render dummy preview HTML
 const getRenderedPreviewHtml = (item: TemplateSuratWordItem | null) => {
 if (!item) return '';
 const dummyData = getTemplateDummyData(appConfig, item.jenisSuratNama);
 return replacePlaceholders(item.templateHtml, dummyData);
 };

 // Print PDF for preview
   

 return (
 <div className="space-y-6">
 {/* Top Banner & Header */}
 <div className="bg-gradient-to-r from-[#00236f] via-[#003da5] to-[#1e40af] dark:from-blue-950 dark:via-blue-900 dark:to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
 <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
 <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div>
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-blue-100 text-xs font-medium mb-3 backdrop-blur-sm border border-white/10">
 <Sparkles className="w-3.5 h-3.5 text-amber-300" />
 <span>Sistem Manajemen Template Microsoft Word</span>
 </div>
 <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight">Master Template Surat (.docx)</h2>
              
            </div>
 <p className="text-blue-100/80 text-sm mt-1 max-w-2xl">
 Unggah dan kelola template surat Microsoft Word berformat <code className="bg-white/20 px-1.5 py-0.5 rounded text-white font-mono text-xs">.docx</code>. Seluruh placeholder akan terisi otomatis saat pencetakan surat pelayanan.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-3 shrink-0">
 <button
 onClick={handleOpenExportModal}
 className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 shrink-0 cursor-pointer border border-blue-400/30"
 title="Ekspor template surat Microsoft Word (.docx) dengan placeholder"
 >
 <FileText className="w-5 h-5" />
 <span>Export Template Word</span>
 </button>

 {isAdminOrSuper && (
 <button
 onClick={handleOpenUploadModal}
 className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 shrink-0 cursor-pointer"
 >
 <Plus className="w-5 h-5 stroke-[2.5]" />
 <span>+ Import Template Word</span>
 </button>
 )}
 </div>
 </div>
 </div>

 {/* Toolbar Search & Filter */}
 <div className="bg-card p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
 {/* Search */}
 <div className="relative w-full md:w-80">
 <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
 <input
 type="text"
 placeholder="Cari nama template, jenis surat, atau file..."
 value={searchTerm}
 onChange={(e) => setSearchTerm(e.target.value)}
 className="w-full pl-10 pr-4 py-2 text-sm bg-muted text-muted-foreground border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-gray-800 "
 />
 </div>

 {/* Filters */}
 <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
 {/* Status Filter */}
 <div className="flex items-center gap-2">
 <span className="text-xs font-medium text-muted-foreground">Status:</span>
 <select
 value={filterStatus}
 onChange={(e: any) => setFilterStatus(e.target.value)}
 className="text-xs bg-muted text-muted-foreground border border-border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
 >
 <option value="all">Semua Status</option>
 <option value="Aktif">Aktif</option>
 <option value="Nonaktif">Nonaktif</option>
 </select>
 </div>

 {/* Jenis Surat Filter */}
 <div className="flex items-center gap-2">
 <span className="text-xs font-medium text-muted-foreground">Jenis Surat:</span>
 <select
 value={filterJenisSurat}
 onChange={(e) => setFilterJenisSurat(e.target.value)}
 className="text-xs bg-muted text-muted-foreground border border-border rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary text-foreground max-w-[200px] truncate"
 >
 <option value="all">Semua Jenis Surat</option>
 {jenisSuratList.map((js) => (
 <option key={js.id} value={js.id}>
 {js.nama}
 </option>
 ))}
 </select>
 </div>
 </div>
 </div>

 {/* Main Table */}
 <div className="bg-card rounded-xl shadow-sm border border-gray-100 overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full text-left border-collapse">
 <thead>
 <tr className="bg-muted text-muted-foreground /50 text-muted-foreground text-xs font-semibold uppercase tracking-wider border-b border-border">
 <th className="py-3.5 px-4 text-center w-12">No</th>
 <th className="py-3.5 px-4">Nama Template</th>
 <th className="py-3.5 px-4">Jenis Surat</th>
 <th className="py-3.5 px-4">Nama File</th>
 <th className="py-3.5 px-4 text-center">Versi</th>
 <th className="py-3.5 px-4">Tanggal Upload</th>
 <th className="py-3.5 px-4">Pengunggah</th>
 <th className="py-3.5 px-4 text-center">Status</th>
 <th className="py-3.5 px-4 text-center w-40">Aksi</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
 {filteredTemplates.length === 0 ? (
 <tr>
 <td colSpan={9} className="py-12 text-center text-gray-400 ">
 <FileText className="w-12 h-12 mx-auto mb-3 opacity-40 stroke-1" />
 <p className="font-medium text-muted-foreground">Belum ada template Word yang terdaftar</p>
 <p className="text-xs mt-1">Klik tombol <span className="font-semibold text-blue-600 ">+ Import Template Word</span> untuk mengunggah template pertama.</p>
 </td>
 </tr>
 ) : (
 filteredTemplates.map((item, index) => {
 const historyCount = templateHistoryList.filter(h => h.templateId === item.id).length;
 const formattedDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString('id-ID', {
 day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
 }) : '-';

 return (
 <tr key={item.id} className="hover:bg-muted text-muted-foreground/80 /40 transition-colors">
 <td className="py-3.5 px-4 text-center font-medium text-gray-500">{index + 1}</td>
 <td className="py-3.5 px-4">
 <div className="font-semibold text-foreground ">{item.namaTemplate}</div>
 <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
 <FileCode className="w-3 h-3 text-blue-500" />
 <span>Mendukung placeholder {'{{...}}'}</span>
 </div>
 </td>
 <td className="py-3.5 px-4">
 <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 ">
 {item.jenisSuratNama}
 </span>
 </td>
 <td className="py-3.5 px-4">
 <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground bg-gray-100 px-2 py-1 rounded border border-border max-w-[200px] truncate">
 <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
 <span className="truncate" title={item.namaFile}>{item.namaFile}</span>
 </div>
 </td>
 <td className="py-3.5 px-4 text-center">
 <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
 Versi {item.versi}
 </span>
 </td>
 <td className="py-3.5 px-4 text-xs text-muted-foreground whitespace-nowrap">
 {formattedDate}
 </td>
 <td className="py-3.5 px-4 text-xs text-muted-foreground font-medium">
 {item.uploadedBy || 'Administrator'}
 </td>
 <td className="py-3.5 px-4 text-center">
 <button
 onClick={() => handleToggleStatus(item)}
 disabled={!isAdminOrSuper}
 title={isAdminOrSuper ? 'Klik untuk mengubah status' : 'Status template'}
 className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
 item.status === 'Aktif'
 ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
 : 'bg-gray-100 text-muted-foreground border-border hover:bg-gray-200'
 }`}
 >
 {item.status === 'Aktif' ? (
 <>
 <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
 <span>Aktif</span>
 </>
 ) : (
 <>
 <XCircle className="w-3.5 h-3.5 text-gray-400" />
 <span>Nonaktif</span>
 </>
 )}
 </button>
 </td>
 <td className="py-3.5 px-4 text-center">
 <div className="flex items-center justify-center gap-1">
 {/* Preview Button */}
 <button
 onClick={() => setPreviewTemplate(item)}
 title="Preview Hasil Surat"
 className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 rounded-lg transition-colors"
 >
 <Eye className="w-4 h-4" />
 </button>

 {/* Download/Export Template Button */}
 <button
 onClick={() => handleDownloadTemplate(item)}
 title="Export Template Word (.docx)"
 className="p-1.5 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 rounded-lg transition-colors"
 >
 <Download className="w-4 h-4" />
 </button>

 {/* History Version Button */}
 <button
 onClick={() => setHistoryModalTemplate(item)}
 title={`Riwayat Versi (${historyCount} versi)`}
 className="p-1.5 text-gray-600 hover:text-amber-600 hover:bg-amber-50 dark:hover:text-amber-400 rounded-lg transition-colors relative"
 >
 <History className="w-4 h-4" />
 {historyCount > 0 && (
 <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
 {historyCount}
 </span>
 )}
 </button>

 {/* Edit Button */}
 {isAdminOrSuper && (
 <button
 onClick={() => handleOpenEditModal(item)}
 title="Edit Template / Unggah Versi Baru"
 className="p-1.5 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:text-indigo-400 rounded-lg transition-colors"
 >
 <Edit2 className="w-4 h-4" />
 </button>
 )}

 {/* Delete Button */}
 {isAdminOrSuper && (
 <button
 onClick={() => setDeleteConfirmTemplate(item)}
 title="Hapus Template"
 className="p-1.5 text-gray-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 )}
 </div>
 </td>
 </tr>
 );
 })
 )}
 </tbody>
 </table>
 </div>
 </div>

 {/* Information Box Placeholder Guide */}
 <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-xs text-amber-900 dark:text-amber-200">
 <div className="flex items-start gap-2.5">
 <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
 <div className="space-y-1.5">
 <h4 className="font-bold text-sm text-amber-950 dark:text-amber-100">Panduan Placeholder Microsoft Word (.docx)</h4>
 <p>
 Saat membuat atau merancang template surat di Microsoft Word, Anda dapat menggunakan tag placeholder berikut di mana saja dalam dokumen:
 </p>
 <div className="flex flex-wrap gap-1.5 pt-1">
 {[
 '{{nomor_surat}}', '{{kode_klasifikasi}}', '{{nama}}', '{{nik}}', 
 '{{tempat_lahir}}', '{{tanggal_lahir}}', '{{jenis_kelamin}}', '{{agama}}', 
 '{{status}}', '{{pekerjaan}}', '{{alamat}}', '{{rt}}', '{{rw}}', 
 '{{kelurahan}}', '{{kecamatan}}', '{{kabupaten}}', '{{provinsi}}', 
 '{{jenis_usaha}}', '{{alamat_usaha}}', '{{tanggal_surat}}', 
 '{{nama_penandatangan}}', '{{jabatan}}', '{{nip}}'
 ].map((ph) => (
 <code key={ph} className="bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded font-mono font-medium">
 {ph}
 </code>
 ))}
 </div>
 <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
 * Seluruh placeholder di atas akan otomatis digantikan dengan data asli pemohon saat dokumen dicetak atau disetujui.
 </p>
 </div>
 </div>
 </div>

 {/* Upload / Edit Modal */}
 {isUploadModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-100 space-y-5 max-h-[90vh] overflow-y-auto">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3">
 <div className="flex items-center gap-2.5">
 <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
 <Upload className="w-5 h-5" />
 </div>
 <h3 className="font-bold text-lg text-foreground ">
 {editingTemplate ? 'Edit Template Word' : 'Import Template Word (.docx)'}
 </h3>
 </div>
 <button
 onClick={() => setIsUploadModalOpen(false)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {errorMessage && (
 <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
 <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
 <span>{errorMessage}</span>
 </div>
 )}

 <form onSubmit={handleSubmitForm} className="space-y-4">
 {/* Jenis Surat */}
 <div>
 <label className="block text-xs font-semibold text-muted-foreground mb-1">
 Jenis Surat <span className="text-rose-500">*</span>
 </label>
 <select
 value={selectedJenisSuratId}
 onChange={(e) => {
 setSelectedJenisSuratId(e.target.value);
 const selected = jenisSuratList.find(j => j.id === e.target.value);
 if (selected && (!namaTemplate || namaTemplate.startsWith('Template '))) {
 setNamaTemplate(`Template ${selected.nama} Word`);
 }
 }}
 required
 className="w-full px-3 py-2 text-sm bg-muted text-muted-foreground border border-border rounded-xl focus:ring-2 focus:ring-primary text-gray-800 "
 >
 <option value="">-- Pilih Jenis Surat --</option>
 {jenisSuratList.map((js) => (
 <option key={js.id} value={js.id}>
 {js.nama} ({js.kode})
 </option>
 ))}
 </select>
 </div>

 {/* Nama Template */}
 <div>
 <label className="block text-xs font-semibold text-muted-foreground mb-1">
 Nama Template <span className="text-rose-500">*</span>
 </label>
 <input
 type="text"
 required
 placeholder="Contoh: Template Surat Keterangan Usaha Resmi"
 value={namaTemplate}
 onChange={(e) => setNamaTemplate(e.target.value)}
 className="w-full px-3 py-2 text-sm bg-muted text-muted-foreground border border-border rounded-xl focus:ring-2 focus:ring-primary text-gray-800 "
 />
 </div>

 {/* Status */}
 <div>
 <label className="block text-xs font-semibold text-muted-foreground mb-1">
 Status Template
 </label>
 <select
 value={status}
 onChange={(e: any) => setStatus(e.target.value)}
 className="w-full px-3 py-2 text-sm bg-muted text-muted-foreground border border-border rounded-xl focus:ring-2 focus:ring-primary text-gray-800 "
 >
 <option value="Aktif">Aktif (Otomatis digunakan untuk pembuatan surat)</option>
 <option value="Nonaktif">Nonaktif</option>
 </select>
 <p className="text-[11px] text-muted-foreground mt-1">
 * Hanya satu template yang aktif per Jenis Surat. Mengaktifkan template ini akan mendegradasi template lama menjadi Nonaktif.
 </p>
 </div>

 {/* File Upload Dropzone */}
 <div>
 <label className="block text-xs font-semibold text-muted-foreground mb-1">
 File Microsoft Word (.docx) {editingTemplate ? '(Opsional jika tidak ganti file)' : <span className="text-rose-500">*</span>}
 </label>
 <div className="border-2 border-dashed border-input rounded-2xl p-5 text-center bg-muted text-muted-foreground/50 /50 hover:bg-muted text-muted-foreground dark:hover:bg-gray-900 transition-colors relative cursor-pointer group">
 <input
 type="file"
 accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
 onChange={handleFileChange}
 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
 />
 {isParsing ? (
 <div className="flex flex-col items-center justify-center py-2 text-blue-600 ">
 <RefreshCw className="w-8 h-8 animate-spin mb-2" />
 <p className="text-xs font-semibold">Membaca & Memproses File Word (.docx)...</p>
 </div>
 ) : selectedFile ? (
 <div className="flex flex-col items-center justify-center py-1">
 <FileText className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mb-1" />
 <p className="text-xs font-bold text-foreground ">{selectedFile.name}</p>
 <p className="text-[11px] text-gray-500">{(selectedFile.size / 1024).toFixed(1)} KB • Klik untuk mengganti</p>
 </div>
 ) : (
 <div className="flex flex-col items-center justify-center py-2">
 <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 transition-colors mb-2" />
 <p className="text-xs font-semibold text-gray-700 ">
 Pilih atau Drag & Drop file <span className="text-blue-600 font-bold">.docx</span> di sini
 </p>
 <p className="text-[11px] text-gray-500 mt-1">Maksimal 10 MB. Khusus format Word (.docx)</p>
 </div>
 )}
 </div>
 </div>

 {/* Display Extracted Placeholders */}
 {parsedPlaceholders.length > 0 && (
 <div className="bg-blue-50 dark:bg-blue-950/40 p-3 rounded-xl border border-blue-200 text-xs">
 <div className="font-semibold text-blue-900 flex items-center gap-1.5 mb-1.5">
 <Check className="w-4 h-4 text-emerald-600" />
 <span>Terdeteksi {parsedPlaceholders.length} Placeholder dalam Dokumen:</span>
 </div>
 <div className="flex flex-wrap gap-1">
 {parsedPlaceholders.map(p => (
 <span key={p} className="bg-card text-card-foreground dark:bg-blue-900 px-1.5 py-0.5 rounded font-mono text-[10px] text-blue-800 border border-blue-200 ">
 {`{{${p}}}`}
 </span>
 ))}
 </div>
 </div>
 )}

 {/* Action Buttons */}
 <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 ">
 <button
 type="button"
 onClick={() => setIsUploadModalOpen(false)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
 >
 Batal
 </button>
 <button
 type="submit"
 disabled={isParsing}
 className="px-5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
 >
 {isParsing ? (
 <>
 <RefreshCw className="w-4 h-4 animate-spin" />
 <span>Memproses...</span>
 </>
 ) : (
 <>
 <Check className="w-4 h-4 stroke-[2.5]" />
 <span>{editingTemplate ? 'Simpan Perubahan' : 'Upload Template'}</span>
 </>
 )}
 </button>
 </div>
 </form>
 </div>
 </div>
 )}

 {/* Preview Modal */}
 {previewTemplate && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
 <div className="flex items-center gap-2.5">
 <div className="p-2 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
 <Eye className="w-5 h-5" />
 </div>
 <div>
 <h3 className="font-bold text-lg text-foreground ">
 Preview Template: {previewTemplate.namaTemplate}
 </h3>
 <p className="text-xs text-muted-foreground">
 Sistem mengisi data contoh (dummy data) ke seluruh tag placeholder Word
 </p>
 </div>
 </div>
 <button
 onClick={() => setPreviewTemplate(null)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Document Rendered Canvas */}
 <div className="flex-1 overflow-y-auto bg-gray-100 p-6 rounded-xl border border-border">
 <div className="bg-card text-card-foreground max-w-2xl mx-auto p-10 rounded shadow-md border border-border min-h-[600px]">
 <div 
 dangerouslySetInnerHTML={{ __html: getRenderedPreviewHtml(previewTemplate) }}
 />
 </div>
 </div>

 {/* Bottom Actions */}
 <div className="flex items-center justify-between pt-4 mt-2 border-t border-gray-100 ">
 <div className="text-xs text-gray-500">
 Format preview di atas identik dengan dokumen cetak PDF pelayanan.
 </div>
 <div className="flex items-center gap-3">
 <button
 type="button"
 onClick={() => setPreviewTemplate(null)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
 >
 Tutup
 </button>
 
 </div>
 </div>
 </div>
 </div>
 )}

 {/* History Version Modal */}
 {historyModalTemplate && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[85vh]">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
 <div className="flex items-center gap-2.5">
 <div className="p-2 bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-xl">
 <History className="w-5 h-5" />
 </div>
 <div>
 <h3 className="font-bold text-lg text-foreground ">
 Riwayat Versi Template
 </h3>
 <p className="text-xs text-muted-foreground">
 Dokumen: <strong className="text-gray-700 ">{historyModalTemplate.namaTemplate}</strong>
 </p>
 </div>
 </div>
 <button
 onClick={() => setHistoryModalTemplate(null)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Version List */}
 <div className="flex-1 overflow-y-auto space-y-3 pr-1">
 {templateHistoryList.filter(h => h.templateId === historyModalTemplate.id).length === 0 ? (
 <div className="p-8 text-center text-gray-500 text-xs">
 Belum ada catatan riwayat versi sebelumnya untuk template ini.
 </div>
 ) : (
 templateHistoryList
 .filter(h => h.templateId === historyModalTemplate.id)
 .sort((a, b) => b.versi - a.versi)
 .map((hist) => (
 <div 
 key={hist.id} 
 className="p-4 bg-muted text-muted-foreground rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
 >
 <div className="space-y-1">
 <div className="flex items-center gap-2">
 <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-md">
 Versi {hist.versi}
 </span>
 <span className="text-xs font-mono text-muted-foreground font-semibold">
 {hist.namaFile}
 </span>
 </div>
 <div className="text-xs text-muted-foreground">
 Diunggah oleh <strong className="text-muted-foreground">{hist.uploadedBy}</strong> pada {new Date(hist.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
 </div>
 </div>

 <div className="flex items-center gap-2 shrink-0">
 {/* Preview history version */}
 <button
 type="button"
 onClick={() => setPreviewHistoryItem(hist)}
 className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors border border-blue-200 "
 >
 Preview
 </button>

 {/* Restore history version */}
 {isAdminOrSuper && historyModalTemplate && (
 <button
 type="button"
 onClick={() => {
 setRestoreConfirmHistory({
 templateId: historyModalTemplate.id,
 historyItem: hist,
 templateName: historyModalTemplate.namaTemplate,
 });
 }}
 className="px-3 py-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
 >
 <RefreshCw className="w-3.5 h-3.5" />
 <span>Restore Versi Ini</span>
 </button>
 )}
 </div>
 </div>
 ))
 )}
 </div>

 <div className="pt-4 border-t border-gray-100 flex justify-end">
 <button
 type="button"
 onClick={() => setHistoryModalTemplate(null)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
 >
 Tutup
 </button>
 </div>
 </div>
 </div>
 )}

 {/* History Version Preview Modal */}
 {previewHistoryItem && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[85vh]">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
 <h3 className="font-bold text-lg text-foreground ">
 Preview History: Versi {previewHistoryItem.versi} ({previewHistoryItem.namaFile})
 </h3>
 <button
 onClick={() => setPreviewHistoryItem(null)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="flex-1 overflow-y-auto bg-gray-100 p-6 rounded-xl border border-border">
 <div className="bg-card text-card-foreground max-w-2xl mx-auto p-10 rounded shadow-md border border-border min-h-[400px]">
 <div 
 dangerouslySetInnerHTML={{ 
 __html: replacePlaceholders(previewHistoryItem.templateHtml, getTemplateDummyData(appConfig, 'Surat Keterangan')) 
 }}
 />
 </div>
 </div>

 <div className="pt-4 border-t border-gray-100 flex justify-end">
 <button
 type="button"
 onClick={() => setPreviewHistoryItem(null)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
 >
 Tutup
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Export Template Word Modal */}
 {isExportModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 ">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
 <div className="flex items-center gap-2">
 <FileText className="w-5 h-5 text-blue-600 " />
 <h3 className="font-bold text-lg text-foreground ">
 Export Template Microsoft Word (.docx)
 </h3>
 </div>
 <button
 onClick={() => setIsExportModalOpen(false)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="space-y-4 text-xs">
 <div>
 <label className="block text-xs font-semibold text-muted-foreground mb-1">
 Pilih Jenis Surat
 </label>
 <select
 value={selectedExportJenisSuratId}
 onChange={(e) => setSelectedExportJenisSuratId(e.target.value)}
 className="w-full text-xs bg-muted text-muted-foreground border border-border rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-primary text-foreground font-medium"
 >
 {jenisSuratList.map((js) => (
 <option key={js.id} value={js.id}>
 {js.nama} ({js.kode})
 </option>
 ))}
 </select>
 </div>

 {/* Filename preview */}
 {(() => {
 const selectedJs = jenisSuratList.find(j => j.id === selectedExportJenisSuratId) || jenisSuratList[0];
 const targetFilename = selectedJs ? formatTemplateFilename(selectedJs.nama) : 'Template_Surat.docx';
 
 return (
 <>
 <div className="bg-blue-50 dark:bg-blue-950/40 p-3.5 rounded-xl border border-blue-100 /50 space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-[11px] font-semibold text-blue-800 ">Nama File Hasil Export:</span>
 <span className="font-mono text-xs font-bold text-blue-900 bg-card px-2 py-0.5 rounded border border-blue-200 ">
 {targetFilename}
 </span>
 </div>
 <p className="text-[11px] text-blue-700/80 /80 leading-relaxed">
 File <code className="font-mono font-semibold">.docx</code> ini dapat diedit langsung di Microsoft Word, LibreOffice, atau WPS Office, kemudian diimpor kembali ke sistem melalui fitur <strong>Import Template Word</strong>.
 </p>
 </div>

 <div className="bg-muted text-muted-foreground /70 p-3.5 rounded-xl border border-border space-y-2">
 <div className="flex items-center gap-1.5 font-semibold text-muted-foreground">
 <FileCode className="w-4 h-4 text-emerald-600" />
 <span>Placeholder Standar yang Disertakan:</span>
 </div>
 <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pt-1">
 {[
 'nomor_surat', 'kode_klasifikasi', 'kode_wilayah', 'tahun', 'nama', 'nik', 'kk',
 'tempat_lahir', 'tanggal_lahir', 'jenis_kelamin', 'agama', 'status', 'pekerjaan',
 'kewarganegaraan', 'alamat', 'rt', 'rw', 'kelurahan', 'kecamatan', 'kabupaten',
 'provinsi', 'kode_pos', 'jenis_usaha', 'alamat_usaha', 'keperluan', 'tanggal_surat',
 'nama_penandatangan', 'jabatan', 'nip', 'qr_code'
 ].map((ph) => (
 <span key={ph} className="bg-card text-muted-foreground px-1.5 py-0.5 rounded border border-border font-mono text-[10px]">
 {`{{${ph}}}`}
 </span>
 ))}
 </div>
 </div>
 </>
 );
 })()}
 </div>

 <div className="pt-5 mt-4 border-t border-gray-100 flex items-center justify-end gap-2">
 <button
 type="button"
 onClick={() => setIsExportModalOpen(false)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
 >
 Batal
 </button>

 <button
 type="button"
 onClick={async () => {
 const selectedJs = jenisSuratList.find(j => j.id === selectedExportJenisSuratId) || jenisSuratList[0];
 if (selectedJs) {
 await handleExportWordTemplateByJenis(selectedJs.nama);
 setIsExportModalOpen(false);
 }
 }}
 className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-md transition-colors cursor-pointer"
 >
 <Download className="w-4 h-4" />
 <span>Unduh Template Word (.docx)</span>
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Delete Confirmation Modal */}
 {deleteConfirmTemplate && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-100 dark:border-rose-900/50">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
 <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400 font-bold text-lg">
 <div className="p-2 bg-rose-100 dark:bg-rose-950/50 rounded-xl">
 <Trash2 className="w-5 h-5 text-rose-600 dark:text-rose-400" />
 </div>
 <h3>Hapus Template Surat</h3>
 </div>
 <button
 onClick={() => setDeleteConfirmTemplate(null)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg cursor-pointer"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="space-y-3 text-xs">
 <p className="text-muted-foreground text-sm leading-relaxed font-medium">
 Apakah Anda yakin ingin menghapus template surat ini secara permanen?
 </p>

 <div className="p-3.5 bg-rose-50/70 dark:bg-rose-950/30 rounded-xl border border-rose-200/60 dark:border-rose-900/40 space-y-1.5">
 <div className="font-bold text-foreground text-sm">
 {deleteConfirmTemplate.namaTemplate}
 </div>
 <div className="flex items-center gap-2 text-gray-600 font-medium">
 <span>Jenis Surat: <strong>{deleteConfirmTemplate.jenisSuratNama}</strong></span>
 <span>•</span>
 <span>Versi {deleteConfirmTemplate.versi}</span>
 </div>
 <div className="text-muted-foreground text-[11px] font-mono">
 File: {deleteConfirmTemplate.namaFile}
 </div>
 </div>

 <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900/50 flex items-start gap-2 text-amber-800 dark:text-amber-200 text-[11px]">
 <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
 <span>Tindakan ini tidak dapat dibatalkan. Template dan berkas terkait akan dihapus dari daftar master template.</span>
 </div>
 </div>

 <div className="pt-5 mt-4 border-t border-gray-100 flex items-center justify-end gap-2">
 <button
 type="button"
 onClick={() => setDeleteConfirmTemplate(null)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
 >
 Batal
 </button>

 <button
 type="button"
 onClick={() => {
 const tplName = deleteConfirmTemplate.namaTemplate;
 onDeleteTemplate(deleteConfirmTemplate.id);
 setDeleteConfirmTemplate(null);
 setToastMessage(`Template "${tplName}" berhasil dihapus.`);
 setTimeout(() => setToastMessage(null), 3500);
 }}
 className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-semibold rounded-xl text-xs shadow-md transition-colors cursor-pointer"
 >
 <Trash2 className="w-4 h-4" />
 <span>Ya, Hapus Template</span>
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Restore Version Confirmation Modal */}
 {restoreConfirmHistory && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card rounded-2xl max-w-md w-full p-6 shadow-2xl border border-amber-100 dark:border-amber-900/50">
 <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
 <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold text-lg">
 <div className="p-2 bg-amber-100 dark:bg-amber-950/50 rounded-xl">
 <RefreshCw className="w-5 h-5 text-amber-600 dark:text-amber-400" />
 </div>
 <h3>Restore Versi Template</h3>
 </div>
 <button
 onClick={() => setRestoreConfirmHistory(null)}
 className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg cursor-pointer"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="space-y-3 text-xs">
 <p className="text-muted-foreground text-sm leading-relaxed font-medium">
 Apakah Anda yakin ingin memulihkan versi template berikut sebagai versi aktif utama?
 </p>

 <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200/60 dark:border-amber-900/40 space-y-1">
 <div className="font-bold text-foreground text-sm">
 {restoreConfirmHistory.templateName}
 </div>
 <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold">
 <span>Memulihkan ke Versi {restoreConfirmHistory.historyItem.versi}</span>
 </div>
 <div className="text-muted-foreground text-[11px] font-mono pt-1">
 File: {restoreConfirmHistory.historyItem.namaFile}
 </div>
 </div>
 </div>

 <div className="pt-5 mt-4 border-t border-gray-100 flex items-center justify-end gap-2">
 <button
 type="button"
 onClick={() => setRestoreConfirmHistory(null)}
 className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
 >
 Batal
 </button>

 <button
 type="button"
 onClick={() => {
 onRestoreHistoryVersion(restoreConfirmHistory.templateId, restoreConfirmHistory.historyItem);
 setRestoreConfirmHistory(null);
 setHistoryModalTemplate(null);
 setToastMessage(`Versi ${restoreConfirmHistory.historyItem.versi} berhasil dipulihkan sebagai versi aktif.`);
 setTimeout(() => setToastMessage(null), 3500);
 }}
 className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-xs shadow-md transition-colors cursor-pointer"
 >
 <RefreshCw className="w-4 h-4" />
 <span>Ya, Restore Versi Ini</span>
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Toast Notification Banner */}
 {toastMessage && (
 <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/30 animate-bounce">
 <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
 <span className="text-xs font-bold">{toastMessage}</span>
 <button
 onClick={() => setToastMessage(null)}
 className="ml-2 text-emerald-200 hover:text-white p-0.5 rounded-lg cursor-pointer"
 >
 <X className="w-4 h-4" />
 </button>
 </div>
 )}
 </div>
 );
};
