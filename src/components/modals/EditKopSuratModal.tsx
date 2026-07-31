import React, { useState, useEffect } from 'react';
import { AppConfig } from '../../types';

interface EditKopSuratModalProps {
 isOpen: boolean;
 onClose: () => void;
 initialData: AppConfig;
 onSave: (data: AppConfig) => void;
}

export const EditKopSuratModal: React.FC<EditKopSuratModalProps> = ({ isOpen, onClose, initialData, onSave }) => {
 const [formData, setFormData] = useState<AppConfig>(initialData);
 const [activeTab, setActiveTab] = useState<'umum' | 'identitas' | 'logo' | 'ttd'>('umum');

 useEffect(() => {
 setFormData(initialData);
 }, [initialData, isOpen]);

 if (!isOpen) return null;

 const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof AppConfig) => {
 const file = e.target.files?.[0];
 if (file) {
 const reader = new FileReader();
 reader.onloadend = () => {
 const img = new Image();
 img.onload = () => {
 const canvas = document.createElement('canvas');
 let width = img.width;
 let height = img.height;
 
 // Max dimension 800px
 const MAX_SIZE = 800;
 if (width > height && width > MAX_SIZE) {
 height = Math.round((height * MAX_SIZE) / width);
 width = MAX_SIZE;
 } else if (height > MAX_SIZE) {
 width = Math.round((width * MAX_SIZE) / height);
 height = MAX_SIZE;
 }

 canvas.width = width;
 canvas.height = height;
 const ctx = canvas.getContext('2d');
 if (ctx) {
 ctx.drawImage(img, 0, 0, width, height);
 // Use JPEG for photographic content if needed, but WebP/PNG is preferred for logos. We'll use WebP to compress
 const dataUrl = canvas.toDataURL('image/webp', 0.8);
 setFormData(prev => ({ ...prev, [fieldName]: dataUrl }));
 } else {
 setFormData(prev => ({ ...prev, [fieldName]: reader.result as string }));
 }
 };
 img.src = reader.result as string;
 };
 reader.readAsDataURL(file);
 }
 };

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
 const { name, value } = e.target;
 setFormData((prev) => ({ ...prev, [name]: value }));
 };

 const renderLogoInput = (label: string, fieldName: keyof AppConfig) => (
 <div className="mb-4">
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">{label}</label>
 <div className="flex gap-2">
 <input
 type="text"
 name={fieldName}
 placeholder="URL Logo atau upload file..."
 value={formData[fieldName] || ''}
 onChange={handleChange}
 className="flex-1 px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary"
 />
 <label className="px-4 py-2.5 bg-accent text-accent-foreground text-primary font-semibold text-sm rounded-xl cursor-pointer hover:bg-[#d0d7ff] transition-colors border border-border flex items-center justify-center">
 <span className="material-symbols-outlined text-[20px]">upload_file</span>
 <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, fieldName)} className="hidden" />
 </label>
 </div>
 {formData[fieldName] && (
 <div className="mt-3 bg-accent text-accent-foreground rounded-xl p-3 flex justify-center border border-border ">
 <img src={formData[fieldName]} alt="Preview" className="h-16 object-contain" />
 </div>
 )}
 </div>
 );

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col h-[85vh]">
 
 {/* Header */}
 <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-background">
 <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">settings</span>
 Pengaturan Aplikasi & Kop Surat
 </h3>
 <button onClick={onClose} className="p-1 rounded-full hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer">
 <span className="material-symbols-outlined">close</span>
 </button>
 </div>

 {/* Tabs */}
 <div className="flex border-b border-border bg-card text-card-foreground overflow-x-auto">
 <button onClick={() => setActiveTab('umum')} className={`px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap ${activeTab === 'umum' ? 'border-primary/20 text-primary ' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Umum & Aplikasi</button>
 <button onClick={() => setActiveTab('identitas')} className={`px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap ${activeTab === 'identitas' ? 'border-primary/20 text-primary ' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Identitas Instansi</button>
 <button onClick={() => setActiveTab('logo')} className={`px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap ${activeTab === 'logo' ? 'border-primary/20 text-primary ' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Logo & Favicon</button>
 <button onClick={() => setActiveTab('ttd')} className={`px-4 py-3 text-sm font-bold border-b-2 whitespace-nowrap ${activeTab === 'ttd' ? 'border-primary/20 text-primary ' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Tanda Tangan</button>
 
 </div>

 {/* Content */}
 <div className="p-6 overflow-y-auto flex-1">
 {activeTab === 'umum' && (
 <div className="space-y-4">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Judul Website (Title Bar)</label>
 <input type="text" name="judulWebsite" value={formData.judulWebsite || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Nama Aplikasi</label>
 <input type="text" name="namaAplikasi" value={formData.namaAplikasi || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Footer Website</label>
 <input type="text" name="footerWebsite" value={formData.footerWebsite || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Format Nomor Surat</label>
 <input type="text" name="formatNomorSurat" value={formData.formatNomorSurat || ''} onChange={handleChange} placeholder="Contoh: {KLASIFIKASI}/{NOMOR}/{TAHUN}" className="w-full px-3.5 py-2.5 bg-background border border-border rounded-xl text-sm" />
 <p className="text-[10px] text-gray-500 mt-1">Variabel: {'{KLASIFIKASI}'}, {'{NOMOR}'}, {'{TAHUN}'}, {'{KELURAHAN}'}, {'{KODE}'}</p>
 </div>
 </div>
 )}

 {activeTab === 'identitas' && (
 <div className="space-y-4">
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Nama Pemda</label>
 <input type="text" name="namaPemda" value={formData.namaPemda || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Nama Kabupaten/Kota</label>
 <input type="text" name="namaKabupaten" value={formData.namaKabupaten || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 </div>
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Nama Kecamatan</label>
 <input type="text" name="namaKecamatan" value={formData.namaKecamatan || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Nama Instansi (Kelurahan)</label>
 <input type="text" name="namaInstansi" value={formData.namaInstansi || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Alamat Lengkap</label>
 <textarea rows={2} name="alamatInstansi" value={formData.alamatInstansi || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 <div className="grid grid-cols-3 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Telepon</label>
 <input type="text" name="teleponInstansi" value={formData.teleponInstansi || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Email</label>
 <input type="text" name="emailInstansi" value={formData.emailInstansi || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Kode Pos</label>
 <input type="text" name="kodePos" value={formData.kodePos || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Website Instansi</label>
 <input type="text" name="websiteInstansi" value={formData.websiteInstansi || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 </div>
 )}

 {activeTab === 'logo' && (
 <div className="space-y-2">
 {renderLogoInput('Logo Pemerintah Daerah (Kop Kiri)', 'logoPemdaUrl')}
 {renderLogoInput('Logo Kelurahan (Kop Kanan)', 'logoUrl')}
 {renderLogoInput('Favicon Website', 'faviconUrl')}
 {renderLogoInput('Logo Halaman Login', 'logoLoginUrl')}
 {renderLogoInput('Logo Sidebar / Dashboard', 'logoDashboardUrl')}
 </div>
 )}

 {activeTab === 'ttd' && (
 <div className="space-y-4">
 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Nama Lurah / Pimpinan</label>
 <input type="text" name="namaPimpinan" value={formData.namaPimpinan || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">Jabatan</label>
 <input type="text" name="jabatanPimpinan" value={formData.jabatanPimpinan || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 </div>
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">NIP Pimpinan</label>
 <input type="text" name="nipPimpinan" value={formData.nipPimpinan || ''} onChange={handleChange} className="w-full px-3.5 py-2.5 bg-background text-foreground rounded-xl text-sm border border-border" />
 </div>
 
 <hr className="border-border my-4"/>
 
 {renderLogoInput('Tanda Tangan Digital', 'ttdDigitalUrl')}
 {renderLogoInput('Stempel Kelurahan / Instansi', 'stempelUrl')}
 {renderLogoInput('QR Code Verifikasi (Opsional)', 'qrCodeUrl')}
   {renderLogoInput('Barcode (Opsional)', 'barcodeUrl')}
  </div>
  )}

  
 </div>

 {/* Actions */}
 <div className="px-6 py-4 bg-background border-t border-border flex justify-end gap-3">
 <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors">
 Batal
 </button>
 <button
 onClick={() => {
 onSave(formData);
 onClose();
 }}
 className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-[18px]">save</span>
 Simpan Konfigurasi
 </button>
 </div>
 </div>
 </div>
 );
};
