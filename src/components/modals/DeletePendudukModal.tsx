import React from 'react';
import { PendudukItem } from '../../types';

interface DeletePendudukModalProps {
 isOpen: boolean;
 resident: PendudukItem | null;
 onClose: () => void;
 onConfirm: (id: string) => void;
}

export const DeletePendudukModal: React.FC<DeletePendudukModalProps> = ({
 isOpen,
 resident,
 onClose,
 onConfirm,
}) => {
 if (!isOpen || !resident) return null;

 const handleConfirm = () => {
 onConfirm(resident.id);
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-border">
 {/* Header */}
 <div className="p-5 bg-red-600 text-white flex justify-between items-center">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
 <span className="material-symbols-outlined text-lg">delete_forever</span>
 </div>
 <div>
 <h3 className="font-bold text-base">Konfirmasi Hapus Data</h3>
 <p className="text-xs text-red-100">Tindakan ini tidak dapat dibatalkan</p>
 </div>
 </div>
 <button
 onClick={onClose}
 className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">close</span>
 </button>
 </div>

 {/* Content */}
 <div className="p-6 space-y-4">
 <p className="text-sm text-foreground leading-relaxed">
 Apakah Anda yakin ingin menghapus data warga kependudukan berikut dari database Kelurahan Kadomas?
 </p>

 <div className="bg-background text-foreground p-4 rounded-2xl border border-border space-y-2">
 <div className="flex justify-between items-center text-xs border-b border-border pb-2">
 <span className="text-muted-foreground">Nama Lengkap:</span>
 <span className="font-bold text-foreground">{resident.name}</span>
 </div>
 <div className="flex justify-between items-center text-xs border-b border-border pb-2">
 <span className="text-muted-foreground">NIK:</span>
 <span className="font-mono font-bold text-primary">{resident.nik}</span>
 </div>
 <div className="flex justify-between items-center text-xs">
 <span className="text-muted-foreground">Wilayah:</span>
 <span className="font-semibold text-foreground">RT {resident.rt} / RW {resident.rw}</span>
 </div>
 </div>

 <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
 <span className="material-symbols-outlined text-sm">warning</span>
 <span>Data yang terhapus akan hilang secara permanen dari sistem registrasi kependudukan.</span>
 </div>

 {/* Actions */}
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
 onClick={handleConfirm}
 className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
 >
 <span className="material-symbols-outlined text-sm">delete</span>
 Ya, Hapus Data
 </button>
 </div>
 </div>
 </div>
 </div>
 );
};
