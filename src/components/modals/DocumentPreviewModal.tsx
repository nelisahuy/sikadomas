import React, { useState } from 'react';
import { BerkasPersyaratanItem } from '../../types';

interface DocumentPreviewModalProps {
 isOpen: boolean;
 onClose: () => void;
 berkas: BerkasPersyaratanItem | null;
 applicantName?: string;
 onDownload?: (berkas: BerkasPersyaratanItem) => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
 isOpen,
 onClose,
 berkas,
 applicantName,
 onDownload,
}) => {
 const [zoom, setZoom] = useState<number>(1);
 const [rotation, setRotation] = useState<number>(0);

 if (!isOpen || !berkas) return null;

 const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 4));
 const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));
 const handleResetZoom = () => {
 setZoom(1);
 setRotation(0);
 };
 const handleRotateLeft = () => setRotation((prev) => (prev - 90) % 360);
 const handleRotateRight = () => setRotation((prev) => (prev + 90) % 360);

 const isPdf =
 berkas.fileType === 'application/pdf' ||
 berkas.fileName?.toLowerCase().endsWith('.pdf') ||
 berkas.fileUrl?.startsWith('data:application/pdf');

 const isImage =
 berkas.fileType?.startsWith('image/') ||
 berkas.fileUrl?.startsWith('data:image/') ||
 /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(berkas.fileName || '');

 const handleTriggerDownload = () => {
 if (onDownload) {
 onDownload(berkas);
 } else if (berkas.fileUrl) {
 const link = document.createElement('a');
 link.href = berkas.fileUrl;
 link.download = berkas.fileName || `${berkas.namaBerkas}.png`;
 document.body.appendChild(link);
 link.click();
 document.body.removeChild(link);
 }
 };

 

 const getStatusBadge = () => {
 switch (berkas.statusVerifikasi) {
 case 'Lengkap':
 return 'bg-emerald-100 text-emerald-800 border-emerald-300';
 case 'Tidak Lengkap':
 return 'bg-rose-100 text-rose-800 border-rose-300';
 case 'Perlu Perbaikan':
 return 'bg-amber-100 text-amber-800 border-amber-300';
 default:
 return 'bg-blue-100 text-blue-800 border-blue-300';
 }
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
 <div className="bg-card w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col h-[90vh] overflow-hidden border border-border">
 {/* Modal Header */}
 <div className="px-6 py-4 border-b border-border flex justify-between items-center bg-muted/60">
 <div className="flex items-center gap-3">
 <div className="p-2.5 bg-[#00236f]/10 text-primary dark:bg-blue-500/20 rounded-xl">
 <span className="material-symbols-outlined text-2xl">file_present</span>
 </div>
 <div>
 <div className="flex items-center gap-2">
 <h3 className="font-bold text-lg text-foreground ">
 {berkas.namaBerkas}
 </h3>
 <span
 className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge()}`}
 >
 {berkas.statusVerifikasi || 'Menunggu Verifikasi'}
 </span>
 </div>
 <p className="text-xs text-muted-foreground mt-0.5">
 {applicantName ? `Pemohon: ${applicantName} • ` : ''}
 {berkas.fileName || 'Berkas Persyaratan'} {berkas.fileSize ? `(${berkas.fileSize})` : ''}
 </p>
 </div>
 </div>

 {/* Action Toolbar */}
 <div className="flex items-center gap-2">
 {isImage && (
 <div className="flex items-center bg-gray-200 rounded-xl p-1 gap-1">
 <button
 onClick={handleZoomOut}
 title="Zoom Out (-)"
 className="p-1.5 hover:bg-card hover:text-card-foreground dark:hover:bg-gray-600 rounded-lg text-gray-700 transition-colors"
 >
 <span className="material-symbols-outlined text-[18px]">zoom_out</span>
 </button>
 <span className="text-xs font-mono px-2 text-gray-700 min-w-[45px] text-center">
 {Math.round(zoom * 100)}%
 </span>
 <button
 onClick={handleZoomIn}
 title="Zoom In (+)"
 className="p-1.5 hover:bg-card hover:text-card-foreground dark:hover:bg-gray-600 rounded-lg text-gray-700 transition-colors"
 >
 <span className="material-symbols-outlined text-[18px]">zoom_in</span>
 </button>
 <button
 onClick={handleRotateLeft}
 title="Rotate Left 90°"
 className="p-1.5 hover:bg-card hover:text-card-foreground dark:hover:bg-gray-600 rounded-lg text-gray-700 transition-colors"
 >
 <span className="material-symbols-outlined text-[18px]">rotate_left</span>
 </button>
 <button
 onClick={handleRotateRight}
 title="Rotate Right 90°"
 className="p-1.5 hover:bg-card hover:text-card-foreground dark:hover:bg-gray-600 rounded-lg text-gray-700 transition-colors"
 >
 <span className="material-symbols-outlined text-[18px]">rotate_right</span>
 </button>
 <button
 onClick={handleResetZoom}
 title="Reset Zoom & Rotation"
 className="p-1.5 hover:bg-card hover:text-card-foreground dark:hover:bg-gray-600 rounded-lg text-gray-700 transition-colors text-xs font-medium"
 >
 Reset
 </button>
 </div>
 )}

 

 <button
 onClick={handleTriggerDownload}
 title="Unduh Berkas Asli"
 className="px-3.5 py-1.5 bg-primary text-primary-foreground hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
 >
 <span className="material-symbols-outlined text-[18px]">download</span>
 Unduh
 </button>

 <button
 onClick={onClose}
 className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
 >
 <span className="material-symbols-outlined text-xl">close</span>
 </button>
 </div>
 </div>

 {/* Modal Viewport Area */}
 <div className="flex-1 bg-gray-900/95 p-4 relative overflow-auto flex items-center justify-center min-h-[400px]">
 {berkas.fileUrl ? (
 isPdf ? (
 <iframe
 src={berkas.fileUrl}
 title={berkas.namaBerkas}
 className="w-full h-full rounded-xl bg-card text-card-foreground shadow-lg border-0"
 />
 ) : isImage ? (
 <div className="w-full h-full flex items-center justify-center overflow-auto p-4">
 <div
 className="transition-transform duration-200 ease-out flex items-center justify-center"
 style={{
 transform: `scale(${zoom}) rotate(${rotation}deg)`,
 }}
 >
 <img
 src={berkas.fileUrl}
 alt={berkas.namaBerkas}
 className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl bg-card text-card-foreground p-2"
 />
 </div>
 </div>
 ) : (
 <div className="text-center text-white p-8 max-w-md bg-gray-800/90 rounded-2xl border border-gray-700">
 <span className="material-symbols-outlined text-6xl text-amber-400 mb-3">
 description
 </span>
 <h4 className="font-bold text-lg mb-2">Pratinjau Tidak Tersedia Directly</h4>
 <p className="text-sm text-gray-300 mb-6">
 Format berkas ini ({berkas.fileType || 'non-standard'}) dapat langsung diunduh ke
 perangkat Anda untuk dibuka secara lokal.
 </p>
 <button
 onClick={handleTriggerDownload}
 className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl inline-flex items-center gap-2 shadow-lg"
 >
 <span className="material-symbols-outlined">download</span>
 Unduh Berkas ({berkas.fileName})
 </button>
 </div>
 )
 ) : (
 <div className="text-center text-gray-400 p-8">
 <span className="material-symbols-outlined text-5xl mb-2 text-gray-500">
 folder_off
 </span>
 <p className="text-sm">Dokumen belum diunggah oleh pemohon.</p>
 </div>
 )}
 </div>

 {/* Modal Footer / Verification Comment Note */}
 {berkas.catatanVerifikasi && (
 <div className="px-6 py-3 bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200/60 dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
 <span className="material-symbols-outlined text-amber-600 dark:text-amber-400 text-base mt-0.5">
 info
 </span>
 <div>
 <strong>Catatan Verifikasi Berkas:</strong> {berkas.catatanVerifikasi}
 </div>
 </div>
 )}
 </div>
 </div>
 );
};
