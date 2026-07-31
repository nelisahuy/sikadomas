import React from 'react';
import { exportToPDF } from '../../utils/pdfExportUtils';
import { ArsipItem } from '../../types';

interface ViewDocumentModalProps {
 isOpen: boolean;
 item: ArsipItem | null;
 onClose: () => void;
 
 onDelete?: (id: string) => void;
 onEdit?: (item: ArsipItem) => void;
}

export const ViewDocumentModal: React.FC<ViewDocumentModalProps> = ({
 isOpen,
 item,
 onClose,
 
 onDelete,
 onEdit,
}) => {
 if (!isOpen || !item) return null;

 return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 p-0 sm:p-4 animate-fade-in backdrop-blur-sm transition-all duration-300">
      <div className="bg-card text-card-foreground sm:rounded-2xl w-full max-w-2xl h-full shadow-2xl overflow-hidden flex flex-col animate-slide-in-right duration-300">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-background text-foreground shrink-0">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">description</span>
 <h3 className="font-bold text-lg text-foreground">Rincian Dokumen Arsip</h3>
 </div>
 <button
 onClick={onClose}
 className="p-1 rounded-full hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer"
 >
 <span className="material-symbols-outlined">close</span>
 </button>
 </div>

 {/* Content */} <div id="arsip-document-content" className="p-6 space-y-4 flex-1 overflow-y-auto bg-card text-card-foreground">
 <div className="flex justify-between items-start">
 <div>
 <h2 className="text-xl font-bold text-foreground">{item.namaLengkap}</h2>
 <p className="text-sm font-mono text-muted-foreground mt-0.5">No: {item.nik}</p>
 </div>
 <span
 className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border ${
 item.status === 'Aktif'
 ? 'bg-[#dcfce7] text-[#166534] border-green-200'
 : item.status === 'Inaktif'
 ? 'bg-[#fef08a] text-[#854d0e] border-yellow-300'
 : 'bg-[#ffdad6] text-[#ba1a1a] border-red-200'
 }`}
 >
 {item.status}
 </span>
 </div>

 <div className="bg-background p-4 rounded-xl border border-border space-y-2 text-sm text-muted-foreground ">
 <div className="flex justify-between">
 <span className="font-semibold text-muted-foreground">Kategori:</span>
 <span className="font-bold text-foreground">{item.category}</span>
 </div>
 <div className="flex justify-between">
 <span className="font-semibold text-muted-foreground">Nomor Surat:</span>
 <span className="font-mono font-medium text-foreground">{item.nomorSurat || item.nik || '-'}</span>
 </div>
 <div className="flex justify-between">
 <span className="font-semibold text-muted-foreground">Nomor Register:</span>
 <span className="font-mono font-bold text-primary">{item.nomorRegister || '-'}</span>
 </div>
 <div className="flex justify-between">
 <span className="font-semibold text-muted-foreground">Tanggal Surat / Dibuat:</span>
 <span className="font-medium text-foreground">{item.tanggalSurat || item.dateCreated}</span>
 </div>
 {item.author && (
 <div className="flex justify-between">
 <span className="font-semibold text-muted-foreground">Petugas / Pengunggah:</span>
 <span className="font-medium text-foreground">{item.author}</span>
 </div>
 )}
 </div>

 <div>
 <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
 Perihal / Ringkasan
 </h4>
 <p className="text-sm text-foreground leading-relaxed bg-card text-card-foreground dark:bg-[#0b0f19] p-3 border border-border rounded-xl">
 {item.description || 'Tidak ada deskripsi tambahan.'}
 </p>
 </div>

 <div>
 <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1 flex items-center gap-1">
 <span className="material-symbols-outlined text-[16px] text-blue-600">assignment_turned_in</span>
 Tindak Lanjut
 </h4>
 <p className="text-sm text-foreground leading-relaxed bg-blue-50/50 dark:bg-blue-950/30 p-3 border border-blue-200 rounded-xl font-medium">
 {item.tindakLanjut || 'Belum ada catatan tindak lanjut.'}
 </p>
 </div>

 {/* History Logs */}
 {item.historyLogs && item.historyLogs.length > 0 && (
 <div className="pt-2 border-t border-border ">
 <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-1">
 <span className="material-symbols-outlined text-[16px]">history</span>
 Riwayat Perubahan ({item.historyLogs.length})
 </h4>
 <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
 {item.historyLogs.map((log) => (
 <div
 key={log.id}
 className="p-2.5 bg-muted text-muted-foreground dark:bg-[#0b0f19] rounded-lg border border-border text-xs space-y-1"
 >
 <div className="flex justify-between font-semibold text-foreground">
 <span>{log.field}</span>
 <span className="text-[10px] text-gray-500">{log.timestamp}</span>
 </div>
 <div className="text-muted-foreground flex items-center gap-1 text-[11px]">
 <span className="text-gray-400">Oleh: {log.user}</span>
 </div>
 <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-100 /60 font-mono text-[10px]">
 <div className="text-red-600 dark:text-red-400 truncate">Lama: {log.oldValue}</div>
 <div className="text-green-600 dark:text-green-400 truncate">Baru: {log.newValue}</div>
 </div>
 </div>
 ))}
 </div>
 </div>
 )}
 </div>

 {/* Footer Actions */}  <div className="px-6 py-4 bg-background text-foreground border-t border-border flex justify-between items-center shrink-0">
    {onDelete ? (
      <button
        onClick={() => {
          onClose();
          onDelete(item.id);
        }}
        className="px-4 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 hover:dark:bg-red-950/30 text-sm font-semibold transition-colors cursor-pointer"
      >
        Hapus Arsip
      </button>
    ) : (
      <div />
    )}
    
    <div className="flex gap-2">
      {onEdit && (
        <button
          onClick={() => {
            onClose();
            onEdit(item);
          }}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold cursor-pointer shadow-xs"
        >
          Ubah
        </button>
      )}
      <button
        onClick={() => exportToPDF('arsip-document-content', `arsip_${item.nik}.pdf`)}
        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer shadow-xs flex items-center gap-1.5"
      >
        <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
        PDF
      </button>
      <button
        onClick={onClose}
        className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-foreground text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 cursor-pointer shadow-xs"
      >
        Tutup
      </button>
    </div>
  </div>
  </div>
  </div>
  );
};