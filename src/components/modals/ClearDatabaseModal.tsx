import React, { useState } from 'react';

interface ClearDatabaseModalProps {
 isOpen: boolean;
 onClose: () => void;
 onConfirmClearAll: () => void;
 onConfirmResetDefault: () => void;
 totalRecords: number;
}

export const ClearDatabaseModal: React.FC<ClearDatabaseModalProps> = ({
 isOpen,
 onClose,
 onConfirmClearAll,
 onConfirmResetDefault,
 totalRecords,
}) => {
 const [confirmText, setConfirmText] = useState('');
 const REQUIRED_WORD = 'KOSONGKAN';

 if (!isOpen) return null;

 const handleClear = () => {
 if (confirmText.trim().toUpperCase() === REQUIRED_WORD) {
 onConfirmClearAll();
 setConfirmText('');
 onClose();
 }
 };

 const handleReset = () => {
 onConfirmResetDefault();
 setConfirmText('');
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
 <div className="bg-card text-card-foreground rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-red-200">
 {/* Header */}
 <div className="p-5 bg-red-600 text-white flex justify-between items-center">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
 <span className="material-symbols-outlined text-xl">delete_sweep</span>
 </div>
 <div>
 <h3 className="font-bold text-base">Kosongkan / Hapus Database</h3>
 <p className="text-xs text-red-100">Manajemen Pembersihan Data Sistem</p>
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
 <div className="p-3.5 bg-red-50 text-red-800 rounded-2xl border border-red-200 text-xs space-y-1.5">
 <div className="flex items-center gap-1.5 font-bold">
 <span className="material-symbols-outlined text-base text-red-600">warning</span>
 <span>Peringatan Tindakan Permanen</span>
 </div>
 <p className="leading-relaxed">
 Tindakan ini akan menghapus seluruh <strong>{totalRecords} record data</strong> (arsip, penduduk, kelembagaan, dan agenda) dari penyimpanan sistem secara langsung.
 </p>
 </div>

 <div className="space-y-2">
 <label className="block text-xs font-bold text-foreground">
 Ketik kata <span className="text-red-600 font-mono font-black">{REQUIRED_WORD}</span> untuk konfirmasi hapus:
 </label>
 <input
 type="text"
 placeholder={`Ketik '${REQUIRED_WORD}' di sini...`}
 value={confirmText}
 onChange={(e) => setConfirmText(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-background text-foreground border border-border rounded-xl text-sm font-mono focus:outline-none focus:border-red-600 uppercase"
 />
 </div>

 <div className="pt-2 space-y-2">
 <button
 type="button"
 disabled={confirmText.trim().toUpperCase() !== REQUIRED_WORD}
 onClick={handleClear}
 className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs ${
 confirmText.trim().toUpperCase() === REQUIRED_WORD
 ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
 : 'bg-gray-200 text-gray-400 cursor-not-allowed'
 }`}
 >
 <span className="material-symbols-outlined text-base">delete_forever</span>
 Ya, Kosongkan Seluruh Database
 </button>

 <div className="relative flex py-1 items-center">
 <div className="flex-grow border-t border-border"></div>
 <span className="flex-shrink mx-2 text-[10px] text-gray-400 font-bold uppercase">Atau</span>
 <div className="flex-grow border-t border-border"></div>
 </div>

 <button
 type="button"
 onClick={handleReset}
 className="w-full py-2.5 bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground text-primary hover:text-primary-foreground rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
 >
 <span className="material-symbols-outlined text-base">restart_alt</span>
 Reset ke Data Bawaan (Default Demo)
 </button>
 </div>

 <div className="pt-2 border-t border-border flex justify-end">
 <button
 type="button"
 onClick={onClose}
 className="px-4 py-2 bg-card text-card-foreground border border-border text-muted-foreground rounded-xl text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
 >
 Batal
 </button>
 </div>
 </div>
 </div>
 </div>
 );
};
