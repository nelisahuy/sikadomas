import React, { useState, useEffect } from 'react';
import { AgendaItem } from '../../types';

interface AddAgendaModalProps {
 isOpen: boolean;
 onClose: () => void;
 onAdd: (item: Omit<AgendaItem, 'id'>) => void;
  onUpdate?: (updatedItem: AgendaItem) => void;
  editingItem?: AgendaItem | null;
 defaultDate?: string;
}

export const AddAgendaModal: React.FC<AddAgendaModalProps> = ({
  editingItem,
  onUpdate,
 isOpen,
 onClose,
 onAdd,
 defaultDate,
}) => {
 const [title, setTitle] = useState(editingItem?.title || '');
 const [category, setCategory] = useState<'RAPAT' | 'WARGA' | 'LAINNYA'>(editingItem?.category || 'RAPAT');
 const [date, setDate] = useState(() => editingItem?.date || defaultDate || new Date().toISOString().split('T')[0]);
 const [time, setTime] = useState(editingItem?.time || '09:00 - 11:30 WIB');
 const [location, setLocation] = useState(editingItem?.location || 'Kantor Kelurahan Kadomas');
 const [description, setDescription] = useState(editingItem?.description || '');

 useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        setTitle(editingItem.title);
        setCategory(editingItem.category);
        setDate(editingItem.date);
        setTime(editingItem.time);
        setLocation(editingItem.location);
        setDescription(editingItem.description || '');
      } else {
        setTitle('');
        setCategory('RAPAT');
        setTime('09:00 - 11:30 WIB');
        setLocation('Kantor Kelurahan Kadomas');
        setDescription('');
        if (defaultDate) {
          setDate(defaultDate);
        } else {
          setDate(new Date().toISOString().split('T')[0]);
        }
      }
    }
  }, [isOpen, defaultDate, editingItem]);

 if (!isOpen) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 if (!title) return;

 onAdd({
 title,
 category,
 date,
 time: time || '09:00 WIB',
 location: location || 'Kantor Kelurahan Kadomas',
 description,
 });

 // Reset & close
 setTitle('');
 setDescription('');
 onClose();
 };

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in backdrop-blur-xs">
 <div className="bg-card rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-border">
 {/* Modal Header */}
 <div className="flex justify-between items-center px-6 py-4 bg-primary text-primary-foreground dark:bg-blue-900 text-white">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-white">event</span>
 <h3 className="font-bold text-lg text-white">{editingItem ? 'Edit Agenda' : 'Tambah Agenda Baru'}</h3>
 </div>
 <button
 onClick={onClose}
 className="p-1 rounded-full hover:bg-white/10 text-white cursor-pointer"
 >
 <span className="material-symbols-outlined">close</span>
 </button>
 </div>

 {/* Modal Body */}
 <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Nama Kegiatan / Agenda *
 </label>
 <input
 type="text"
 required
 placeholder="Contoh: Rapat Koordinasi Posyandu"
 value={title}
 onChange={(e) => setTitle(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div className="grid grid-cols-2 gap-3">
 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Kategori
 </label>
 <select
 value={category}
 onChange={(e) => setCategory(e.target.value as any)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground focus:outline-none focus:border-primary"
 >
 <option value="RAPAT" className="bg-card text-foreground">Rapat</option>
 <option value="WARGA" className="bg-card text-foreground">Warga</option>
 <option value="LAINNYA" className="bg-card text-foreground">Lainnya</option>
 </select>
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Tanggal
 </label>
 <input
 type="date"
 required
 value={date}
 onChange={(e) => setDate(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground focus:outline-none focus:border-primary"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Waktu / Jam
 </label>
 <input
 type="text"
 placeholder="09:00 - 11:30 WIB"
 value={time}
 onChange={(e) => setTime(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Lokasi Pelaksanaan
 </label>
 <input
 type="text"
 placeholder="Aula Kantor Kelurahan Kadomas"
 value={location}
 onChange={(e) => setLocation(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
 Deskripsi / Catatan Agenda
 </label>
 <textarea
 rows={3}
 placeholder="Bahas agenda persiapan program desa & pelayanan warga..."
 value={description}
 onChange={(e) => setDescription(e.target.value)}
 className="w-full px-3.5 py-2.5 bg-input border border-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
 />
 </div>

 {/* Modal Actions */}
 <div className="pt-4 border-t border-border flex justify-end gap-3">
 <button
 type="button"
 onClick={onClose}
 className="px-5 py-2.5 rounded-xl border border-input text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
 >
 Batal
 </button>
 <button
 type="submit"
 className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-white text-sm font-semibold hover:bg-primary/90 dark:hover:bg-blue-500 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-[18px]">save</span>
            {editingItem ? 'Simpan Perubahan' : 'Jadwalkan Agenda'}
 </button>
 </div>
 </form>
 </div>
 </div>
 );
};
