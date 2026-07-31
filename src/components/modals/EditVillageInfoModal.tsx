import React, { useState, useEffect } from 'react';

export interface VillageInfo {
 name: string;
 kecamatan: string;
 kabupaten: string;
 luas: string;
 jumlahRtRw: string;
 kontak: string;
}

interface EditVillageInfoModalProps {
 isOpen: boolean;
 onClose: () => void;
 initialData: VillageInfo;
 onSave: (data: VillageInfo) => void;
}

export const EditVillageInfoModal: React.FC<EditVillageInfoModalProps> = ({
 isOpen,
 onClose,
 initialData,
 onSave,
}) => {
 const [formData, setFormData] = useState<VillageInfo>(initialData);

 useEffect(() => {
 if (isOpen) {
 setFormData(initialData);
 }
 }, [isOpen, initialData]);

 if (!isOpen) return null;

 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const { name, value } = e.target;
 setFormData((prev) => ({ ...prev, [name]: value }));
 };

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 onSave(formData);
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-3xl w-full max-w-md shadow-2xl flex flex-col max-h-[90vh]">
 {/* Header */}
 <div className="flex justify-between items-center p-5 border-b border-border">
 <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">edit_note</span>
 Ubah Informasi Desa/Kelurahan
 </h2>
 <button
 onClick={onClose}
 className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-[20px]">close</span>
 </button>
 </div>

 {/* Form */}
 <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Nama Desa / Kelurahan</label>
 <input
 type="text"
 name="name"
 value={formData.name}
 onChange={handleChange}
 className="w-full px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground transition-colors bg-card text-card-foreground"
 required
 />
 </div>
 
 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Kecamatan</label>
 <input
 type="text"
 name="kecamatan"
 value={formData.kecamatan}
 onChange={handleChange}
 className="w-full px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground transition-colors bg-card text-card-foreground"
 required
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Kabupaten / Kota & Provinsi</label>
 <input
 type="text"
 name="kabupaten"
 value={formData.kabupaten}
 onChange={handleChange}
 className="w-full px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground transition-colors bg-card text-card-foreground"
 required
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Luas Wilayah</label>
 <input
 type="text"
 name="luas"
 value={formData.luas}
 onChange={handleChange}
 className="w-full px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground transition-colors bg-card text-card-foreground"
 placeholder="Misal: 4.25 km²"
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Jumlah RT / RW</label>
 <input
 type="text"
 name="jumlahRtRw"
 value={formData.jumlahRtRw}
 onChange={handleChange}
 className="w-full px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground transition-colors bg-card text-card-foreground"
 placeholder="Misal: 29 RT / 8 RW"
 />
 </div>

 <div className="space-y-1">
 <label className="text-xs font-semibold text-muted-foreground">Kontak Pelayanan (Telp/WA)</label>
 <input
 type="text"
 name="kontak"
 value={formData.kontak}
 onChange={handleChange}
 className="w-full px-4 py-2.5 rounded-xl border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm text-foreground transition-colors bg-card text-card-foreground"
 />
 </div>

 {/* Footer Actions */}
 <div className="flex gap-3 pt-4 border-t border-border mt-6">
 <button
 type="button"
 onClick={onClose}
 className="flex-1 py-2.5 rounded-xl border border-border text-sm font-bold text-muted-foreground hover:bg-muted text-muted-foreground transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-white text-sm font-bold transition-all shadow-xs cursor-pointer"
 >
 Simpan Perubahan
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
