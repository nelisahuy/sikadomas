import React, { useState, useRef, useMemo } from 'react';
import JoditEditor from 'jodit-react';
import { JenisSuratItem, UserSession, AppConfig } from '../../types';
import { DEFAULT_SKU_TEMPLATE } from '../../utils/skuTemplate';
import { formatTanggalLahir, formatTanggalSurat } from '../../utils/dateUtils';
import { getTemplateDummyData, replacePlaceholders } from '../../utils/docxUtils';

interface TemplateSuratModalProps {
 isOpen: boolean;
 onClose: () => void;
 jenisSuratList: JenisSuratItem[];
 onUpdateJenisSurat: (item: JenisSuratItem) => void;
 currentUser: UserSession;
 appConfig: AppConfig;
}

export const TemplateSuratModal: React.FC<TemplateSuratModalProps> = ({
 isOpen,
 onClose,
 jenisSuratList,
 onUpdateJenisSurat,
 currentUser,
 appConfig,
}) => {
 const [selectedSuratId, setSelectedSuratId] = useState<string>('');
 const [content, setContent] = useState('');
 const [viewMode, setViewMode] = useState<'editor' | 'preview' | 'history'>('editor');
 
 const editor = useRef(null);

 const selectedSurat = useMemo(() => {
 return jenisSuratList.find(s => s.id === selectedSuratId);
 }, [jenisSuratList, selectedSuratId]);

 // Load content when a surat is selected
 React.useEffect(() => {
 if (selectedSurat) {
 const isSKU = selectedSurat.kode === 'SKU' || selectedSurat.nama === 'Surat Keterangan Usaha';
 // Set default template if none exists
 if (!selectedSurat.templateHtml) {
 if (isSKU) {
 setContent(DEFAULT_SKU_TEMPLATE);
 } else {
 const defaultTpl = `<div style="font-family: Arial, sans-serif; line-height: 1.5; padding: 20px;">
 <p style="text-align: center; text-transform: uppercase; font-weight: bold; font-size: 14pt; text-decoration: underline;">
 \${selectedSurat.nama.toUpperCase()}
 </p>
 <p style="text-align: center; font-size: 12pt; font-weight: bold; margin-bottom: 30px;">
 Nomor: {{nomor_surat}}
 </p>
 <p style="font-size: 12pt; text-align: justify;">
 Pemerintah Kelurahan {{kelurahan}} Kecamatan {{kecamatan}} Kabupaten {{kabupaten}} menerangkan bahwa :
 </p>
 <table style="width: 100%; font-size: 12pt; margin-left: 20px; margin-bottom: 20px;">
 <tr><td style="width: 150px;">Nama Lengkap</td><td style="width: 10px;">:</td><td><strong>{{nama}}</strong></td></tr>
 <tr><td>NIK</td><td>:</td><td>{{nik}}</td></tr>
 <tr><td>Tempat, Tgl Lahir</td><td>:</td><td>{{tempat_lahir}}, {{tanggal_lahir}}</td></tr>
 <tr><td>Jenis Kelamin</td><td>:</td><td>{{jenis_kelamin}}</td></tr>
 <tr><td>Agama</td><td>:</td><td>{{agama}}</td></tr>
 <tr><td>Pekerjaan</td><td>:</td><td>{{pekerjaan}}</td></tr>
 <tr><td>Alamat</td><td>:</td><td>{{alamat}} RT {{rt}}/RW {{rw}}</td></tr>
 </table>
 <p style="font-size: 12pt; text-align: justify;">
 Berdasarkan keterangan yang ada pada kami, orang tersebut di atas benar-benar penduduk {{kelurahan}} dan surat keterangan ini dibuat untuk keperluan: <strong>{{keperluan}}</strong>.
 </p>
 <p style="font-size: 12pt; text-align: justify; margin-bottom: 40px;">
 Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.
 </p>
 
 <div style="float: right; width: 250px; text-align: center; font-size: 12pt;">
 <p>{{kelurahan}}, {{tanggal_cetak}}</p>
 <p>{{jabatan}} {{kelurahan}}</p>
 <br/><br/><br/><br/>
 <p style="font-weight: bold; text-decoration: underline;">{{nama_lurah}}</p>
 <p>NIP. {{nip_lurah}}</p>
 </div>
 </div>`;
 setContent(defaultTpl);
 }
 } else {
 setContent(selectedSurat.templateHtml);
 }
 } else {
 setContent('');
 }
 }, [selectedSuratId]);

 const config = useMemo(() => ({
 readonly: currentUser.role === 'Operator' || currentUser.role === 'Lurah',
 placeholder: 'Mulai ketik isi surat di sini...',
 height: 500,
 toolbarAdaptive: false,
 buttons: [
 'bold', 'italic', 'underline', 'strikethrough', '|',
 'ul', 'ol', '|',
 'outdent', 'indent', '|',
 'font', 'fontsize', 'brush', 'paragraph', '|',
 'table', 'link', 'image', '|',
 'align', 'undo', 'redo', '|',
 'hr', 'eraser', 'copyformat', 'fullsize',
 ],
 }), [currentUser.role]);

 const handleSave = () => {
 if (!selectedSurat || currentUser.role === 'Operator' || currentUser.role === 'Lurah') return;

 const history = selectedSurat.templateHistory || [];
 const newHistory = [
 {
 date: new Date().toISOString(),
 user: currentUser.name,
 templateHtml: selectedSurat.templateHtml || content, 
 },
 ...history
 ].slice(0, 20); 

 onUpdateJenisSurat({
 ...selectedSurat,
 templateHtml: content,
 templateHistory: newHistory,
 });
 alert('Template berhasil disimpan!');
 };

 const handleRestore = (historyItem: any) => {
 if (window.confirm('Apakah Anda yakin ingin mengembalikan template ke versi ini?')) {
 setContent(historyItem.templateHtml);
 setViewMode('editor');
 }
 };

 const renderPreview = () => {
 let html = content;
 const dummyData = getTemplateDummyData(appConfig, selectedSurat?.nama || 'Surat');
 html = replacePlaceholders(html, dummyData);

 return (
 <div className="bg-gray-100 p-8 h-[500px] overflow-y-auto flex justify-center">
 <div className="bg-card text-card-foreground w-[210mm] min-h-[297mm] p-[20mm] shadow-lg relative print-container" 
 style={{ fontFamily: 'Arial, sans-serif', color: '#000' }}
 dangerouslySetInnerHTML={{ __html: html }}
 />
 </div>
 );
 };

 const handleExport = () => {
 if (!content) return;
 const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.href = url;
 link.download = `template_${selectedSurat?.nama.replace(/\\s+/g, '_')}.html`;
 link.click();
 };

 const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (!file) return;
 
 const reader = new FileReader();
 reader.onload = (event) => {
 if (event.target?.result) {
 setContent(event.target.result as string);
 }
 };
 reader.readAsText(file);
 };

 if (!isOpen) return null;

 const isAdmin = currentUser.role === 'Administrator' || currentUser.role === 'Admin Kelurahan';

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-2xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
 <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-muted text-muted-foreground/50">
 <h3 className="font-bold text-lg text-gray-800">Manajemen Template Surat</h3>
 <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
 <span className="material-symbols-outlined text-[20px]">close</span>
 </button>
 </div>

 <div className="flex flex-1 overflow-hidden">
 {/* Sidebar - Daftar Surat */}
 <div className="w-1/4 border-r border-border bg-muted text-muted-foreground flex flex-col overflow-y-auto p-4">
 <h4 className="font-bold text-sm text-gray-600 uppercase mb-3 px-2">Pilih Jenis Surat</h4>
 <div className="space-y-1">
 {jenisSuratList.map(surat => (
 <button
 key={surat.id}
 onClick={() => setSelectedSuratId(surat.id)}
 className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${
 selectedSuratId === surat.id 
 ? 'bg-primary text-primary-foreground text-white font-bold shadow-md' 
 : 'text-gray-700 hover:bg-gray-200 font-medium'
 }`}
 >
 {surat.nama}
 </button>
 ))}
 </div>
 </div>

 {/* Editor Area */}
 <div className="flex-1 flex flex-col bg-card text-card-foreground">
 {selectedSurat ? (
 <>
 <div className="p-4 border-b border-border flex justify-between items-center bg-card text-card-foreground">
 <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
 <button onClick={() => setViewMode('editor')} className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${viewMode === 'editor' ? 'bg-card text-card-foreground text-blue-600 shadow-sm' : 'text-gray-600 hover:text-foreground'}`}>Editor</button>
 <button onClick={() => setViewMode('preview')} className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${viewMode === 'preview' ? 'bg-card text-card-foreground text-blue-600 shadow-sm' : 'text-gray-600 hover:text-foreground'}`}>Preview</button>
 {isAdmin && (
 <button onClick={() => setViewMode('history')} className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${viewMode === 'history' ? 'bg-card text-card-foreground text-blue-600 shadow-sm' : 'text-gray-600 hover:text-foreground'}`}>Riwayat</button>
 )}
 </div>
 
 {isAdmin && (
 <div className="flex gap-2">
 <label className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-bold cursor-pointer hover:bg-gray-200 transition-colors flex items-center gap-1">
 <span className="material-symbols-outlined text-[16px]">upload</span>
 Import HTML
 <input type="file" accept=".html,.txt" className="hidden" onChange={handleImport} />
 </label>
 <button onClick={handleExport} className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-200 transition-colors flex items-center gap-1">
 <span className="material-symbols-outlined text-[16px]">download</span>
 Export
 </button>
 </div>
 )}
 </div>

 <div className="flex-1 overflow-y-auto">
 {viewMode === 'editor' && (
 <div className="p-4">
 {isAdmin ? (
 <JoditEditor
 ref={editor}
 value={content}
 config={config}
 onBlur={newContent => setContent(newContent)}
 />
 ) : (
 <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm font-semibold mb-4 border border-yellow-200">
 Anda tidak memiliki hak akses untuk mengubah template. Anda hanya dapat melihat (Read-only).
 </div>
 )}
 
 {/* Placeholders Guide */}
 <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-xl">
 <h4 className="text-sm font-bold text-blue-900 mb-2">Daftar Placeholder Tersedia:</h4>
 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs font-mono text-blue-800">
 <div>&#123;&#123;nomor_surat&#125;&#125;</div>
 <div>&#123;&#123;kode_klasifikasi&#125;&#125;</div>
 <div>&#123;&#123;tanggal_surat&#125;&#125;</div>
 <div>&#123;&#123;nama&#125;&#125;</div>
 <div>&#123;&#123;nik&#125;&#125;</div>
 <div>&#123;&#123;nomor_kk&#125;&#125;</div>
 <div>&#123;&#123;tempat_lahir&#125;&#125;</div>
 <div>&#123;&#123;tanggal_lahir&#125;&#125;</div>
 <div>&#123;&#123;jenis_kelamin&#125;&#125;</div>
 <div>&#123;&#123;agama&#125;&#125;</div>
 <div>&#123;&#123;status_perkawinan&#125;&#125;</div>
 <div>&#123;&#123;pekerjaan&#125;&#125;</div>
 <div>&#123;&#123;alamat&#125;&#125;</div>
 <div>&#123;&#123;rt&#125;&#125;</div>
 <div>&#123;&#123;rw&#125;&#125;</div>
 <div>&#123;&#123;kelurahan&#125;&#125;</div>
 <div>&#123;&#123;kecamatan&#125;&#125;</div>
 <div>&#123;&#123;kabupaten&#125;&#125;</div>
 <div>&#123;&#123;provinsi&#125;&#125;</div>
 <div>&#123;&#123;keperluan&#125;&#125;</div>
 <div>&#123;&#123;nama_lurah&#125;&#125;</div>
 <div>&#123;&#123;nip_lurah&#125;&#125;</div>
 <div>&#123;&#123;jabatan&#125;&#125;</div>
 <div>&#123;&#123;tanggal_cetak&#125;&#125;</div>
 </div>
 </div>
 </div>
 )}

 {viewMode === 'preview' && renderPreview()}

 {viewMode === 'history' && isAdmin && (
 <div className="p-6">
 <h4 className="font-bold text-gray-800 mb-4">Riwayat Perubahan Template</h4>
 {selectedSurat.templateHistory && selectedSurat.templateHistory.length > 0 ? (
 <div className="space-y-4">
 {selectedSurat.templateHistory.map((h, idx) => (
 <div key={idx} className="p-4 border border-border rounded-xl flex justify-between items-center bg-muted text-muted-foreground">
 <div>
 <p className="font-bold text-gray-800">{new Date(h.date).toLocaleString('id-ID')}</p>
 <p className="text-sm text-gray-500">Oleh: {h.user}</p>
 </div>
 <button onClick={() => handleRestore(h)} className="px-4 py-2 bg-blue-100 text-blue-700 font-bold text-sm rounded-xl hover:bg-blue-200 transition-colors">
 Restore Versi Ini
 </button>
 </div>
 ))}
 </div>
 ) : (
 <p className="text-gray-500 text-center py-8">Belum ada riwayat perubahan untuk template ini.</p>
 )}
 </div>
 )}
 </div>

 {/* Footer */}
 {isAdmin && viewMode === 'editor' && (
 <div className="p-4 border-t border-border flex justify-end gap-3 bg-muted text-muted-foreground">
 <button onClick={onClose} className="px-5 py-2 rounded-xl border border-border text-sm font-bold text-gray-600 hover:bg-gray-100">Batal</button>
 <button onClick={handleSave} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-white text-sm font-bold hover:bg-blue-800 shadow-md">Simpan Template</button>
 </div>
 )}
 </>
 ) : (
 <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
 <span className="material-symbols-outlined text-[64px] mb-4 text-gray-300">document_scanner</span>
 <p className="font-bold text-lg text-gray-500">Pilih Jenis Surat</p>
 <p className="text-sm">Silakan pilih jenis surat dari menu di sebelah kiri untuk mengatur templatenya.</p>
 </div>
 )}
 </div>
 </div>
 </div>
 </div>
 );
};
