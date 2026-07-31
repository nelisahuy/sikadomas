import { AddAgendaModal } from "../modals/AddAgendaModal";
import React, { useState } from 'react';
import { AgendaItem } from '../../types';
import { formatDateID } from '../../utils/dateUtils';

interface AgendaViewProps {
 agendaList: AgendaItem[];
 onOpenAddAgenda: () => void;
  onUpdateAgenda?: (item: AgendaItem) => void;
 onDeleteAgenda?: (id: string) => void;
}

const MONTH_NAMES = [
 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAY_NAMES_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function padZero(num: number): string {
 return num < 10 ? `0${num}` : `${num}`;
}

function formatDateISO(year: number, monthZeroIndexed: number, day: number): string {
 return `${year}-${padZero(monthZeroIndexed + 1)}-${padZero(day)}`;
}

function formatFriendlyDateID(dateStr: string): string {
 if (!dateStr) return '';
 const parts = dateStr.split('-');
 if (parts.length !== 3) return dateStr;
 const y = parseInt(parts[0], 10);
 const m = parseInt(parts[1], 10) - 1;
 const d = parseInt(parts[2], 10);
 const dateObj = new Date(y, m, d);
 const dayName = DAY_NAMES[dateObj.getDay()] || '';
 const monthName = MONTH_NAMES[m] || '';
 return `${dayName}, ${d} ${monthName} ${y}`;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
 agendaList,
 onOpenAddAgenda,
 onUpdateAgenda,
  onDeleteAgenda,
}) => {
 // Real-time current date in Asia/Jakarta timezone / system clock
 

  const now = new Date();
 const todayYear = now.getFullYear();
 const todayMonth = now.getMonth(); // 0 - 11
 const todayDay = now.getDate();
 const todayISO = formatDateISO(todayYear, todayMonth, todayDay);

 // State
 const [viewYear, setViewYear] = useState<number>(todayYear);
 const [viewMonth, setViewMonth] = useState<number>(todayMonth);
 const [editingItem, setEditingItem] = useState<AgendaItem | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
 const [isLoading, setIsLoading] = React.useState(false);
 React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
 }, [selectedDate, viewMonth, viewYear]);
 const [isCalendarCompact, setIsCalendarCompact] = useState<boolean>(false);
 const [deletingItem, setDeletingItem] = useState<AgendaItem | null>(null);

 // Navigation handlers
 const handlePrevMonth = () => {
 if (viewMonth === 0) {
 setViewMonth(11);
 setViewYear((prev) => prev - 1);
 } else {
 setViewMonth((prev) => prev - 1);
 }
 };

 const handleNextMonth = () => {
 if (viewMonth === 11) {
 setViewMonth(0);
 setViewYear((prev) => prev + 1);
 } else {
 setViewMonth((prev) => prev + 1);
 }
 };

 const handleGoToToday = () => {
 setViewYear(todayYear);
 setViewMonth(todayMonth);
 setSelectedDate(todayISO);
 };

 // Calendar calculations
 const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
 const startDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Minggu
 const emptySlots = Array.from({ length: startDayOfWeek });
 const daysArray = Array.from({ length: daysInCurrentMonth }, (_, i) => i + 1);

 // Filter events for selected day
 const selectedDayEvents = agendaList.filter((item) => item.date === selectedDate);

 // Get agendas in current month for calendar dot markers
 const agendasInCurrentMonth = agendaList.filter((item) => {
 if (!item.date) return false;
 const parts = item.date.split('-');
 if (parts.length === 3) {
 const y = parseInt(parts[0], 10);
 const m = parseInt(parts[1], 10) - 1;
 return y === viewYear && m === viewMonth;
 }
 return false;
 });

 const handleDeleteConfirm = () => {
 if (deletingItem && onDeleteAgenda) {
 onDeleteAgenda(deletingItem.id);
 setDeletingItem(null);
 }
 };

 return (
 <div className="space-y-5 pb-28 md:pb-8 animate-fade-in">
 {/* Header */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
 <div>
 <div className="flex items-center gap-2">
 <h2 className="text-xl md:text-2xl font-bold text-foreground">
 Agenda & Kegiatan Kelurahan
            </h2>
            
 <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-accent text-accent-foreground dark:bg-blue-950/80 text-primary border border-primary/20 ">
 WIB (UTC+7)
 </span>
 </div>
 <p className="text-xs md:text-sm text-muted-foreground ">
 Jadwal kegiatan rapat, pelayanan publik, dan koordinasi Kelurahan Kadomas.
 </p>
 </div>
 <div className="flex items-center gap-2">
  <button
  onClick={onOpenAddAgenda}
  className="hidden md:flex items-center gap-2 soft-button px-4 py-2 rounded-xl font-semibold text-xs md:text-sm transition-all shadow-xs cursor-pointer"
  >
  <span className="material-symbols-outlined text-[18px]">add</span>
  Tambah Agenda
  </button>
  </div>
 </div>

 {/* Grid Layout - Compact Calendar on Left (5 cols), Agenda List on Right (7 cols) */}
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
 {/* Left Column: Calendar Widget */}
 <div className="lg:col-span-5 soft-card p-4 transition-all">
 {/* Calendar Header */}
 <div className="flex justify-between items-center mb-3 pb-2.5 border-b border-gray-100 ">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary text-[22px]">
 calendar_month
 </span>
 <div>
 <h3 className="font-extrabold text-sm md:text-base text-foreground leading-tight">
 {MONTH_NAMES[viewMonth]} {viewYear}
 </h3>
 <p className="text-[10px] font-medium text-muted-foreground">
 Hari ini: {formatFriendlyDateID(todayISO)}
 </p>
 </div>
 </div>

 <div className="flex items-center gap-1">
 <button
 onClick={handleGoToToday}
 className="px-2.5 py-1 text-[11px] font-bold text-primary bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors cursor-pointer border border-blue-200/60 /60 flex items-center gap-1"
 title="Kembali ke Hari Ini"
 >
 <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
 Hari Ini
 </button>

 <button
 onClick={() => setIsCalendarCompact(!isCalendarCompact)}
 className="p-1.5 rounded-lg hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer transition-colors"
 title={isCalendarCompact ? 'Tampilkan Seluruh Bulan' : 'Minimalkan Tampilan Kalender'}
 >
 <span className="material-symbols-outlined text-[18px]">
 {isCalendarCompact ? 'expand_more' : 'unfold_less'}
 </span>
 </button>

 <div className="flex items-center gap-0.5 ml-1 border-l border-border pl-1">
 <button
 onClick={handlePrevMonth}
 className="p-1 rounded-lg hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer transition-colors"
 title="Bulan Sebelumnya"
 >
 <span className="material-symbols-outlined text-[20px]">chevron_left</span>
 </button>
 <button
 onClick={handleNextMonth}
 className="p-1 rounded-lg hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer transition-colors"
 title="Bulan Berikutnya"
 >
 <span className="material-symbols-outlined text-[20px]">chevron_right</span>
 </button>
 </div>
 </div>
 </div>

 {/* Days Header */}
 <div className="grid grid-cols-7 gap-1 text-center mb-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
 {DAY_NAMES_SHORT.map((dayName, idx) => (
 <div key={dayName} className={idx === 0 ? 'text-red-500 dark:text-red-400' : ''}>
 {dayName}
 </div>
 ))}
 </div>

 {/* Calendar Grid */}
 {!isCalendarCompact ? (
 <div className="grid grid-cols-7 gap-1 text-center">
 {/* Empty offsets */}
 {emptySlots.map((_, idx) => (
 <div key={`empty-${idx}`} className="py-2" />
 ))}

 {daysArray.map((day) => {
 const dayISO = formatDateISO(viewYear, viewMonth, day);
 const isSelected = dayISO === selectedDate;
 const isToday = (viewYear === todayYear && viewMonth === todayMonth && day === todayDay);
 const dayAgendas = agendasInCurrentMonth.filter((item) => item.date === dayISO);
 const hasAgenda = dayAgendas.length > 0;

 return (
 <button
 key={day}
 onClick={() => setSelectedDate(dayISO)}
 className={`py-2 px-1 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer relative ${
 isSelected
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md scale-105 z-10'
 : isToday
 ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-2 border-amber-500 dark:border-amber-400 hover:bg-amber-100'
 : 'text-foreground hover:bg-accent hover:text-accent-foreground /70'
 }`}
 >
 <span className="flex items-center gap-0.5">
 {day}
 {isToday && (
 <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-400' : 'bg-amber-500'}`} />
 )}
 </span>

 {/* Agenda Dots */}
 {hasAgenda && (
 <div className="flex gap-0.5 mt-1">
 {dayAgendas.slice(0, 3).map((ag, i) => (
 <span
 key={i}
 className={`w-1.5 h-1.5 rounded-full ${
 isSelected
 ? 'bg-card text-card-foreground'
 : ag.category === 'RAPAT'
 ? 'bg-primary text-primary-foreground dark:bg-blue-400'
 : ag.category === 'WARGA'
 ? 'bg-amber-500'
 : 'bg-emerald-500'
 }`}
 />
 ))}
 </div>
 )}
 </button>
 );
 })}
 </div>
 ) : (
 /* Minimalist Horizontal Day Strip Mode */
 <div className="py-1">
 <p className="text-[10px] font-semibold text-muted-foreground mb-2">
 Pilih Tanggal ({MONTH_NAMES[viewMonth]} {viewYear}):
 </p>
 <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
 {daysArray.map((day) => {
 const dayISO = formatDateISO(viewYear, viewMonth, day);
 const isSelected = dayISO === selectedDate;
 const isToday = (viewYear === todayYear && viewMonth === todayMonth && day === todayDay);
 const dayAgendas = agendasInCurrentMonth.filter((item) => item.date === dayISO);
 const hasAgenda = dayAgendas.length > 0;

 return (
 <button
 key={day}
 onClick={() => setSelectedDate(dayISO)}
 className={`shrink-0 w-10 h-10 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer border ${
 isSelected
 ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md'
 : isToday
 ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 text-amber-900 dark:text-amber-200'
 : 'bg-input/50 border-border text-foreground hover:bg-accent hover:text-accent-foreground'
 }`}
 >
 <span>{day}</span>
 {hasAgenda && (
 <span
 className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
 isSelected ? 'bg-card text-card-foreground' : 'bg-amber-500'
 }`}
 />
 )}
 </button>
 );
 })}
 </div>
 </div>
 )}

 {/* Mini Legend Footer */}
 <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between text-[11px] text-muted-foreground gap-2">
 <div className="flex items-center gap-3">
 <span className="flex items-center gap-1">
 <span className="w-2 h-2 rounded-full bg-amber-500" /> Hari Ini
 </span>
 <span className="flex items-center gap-1">
 <span className="w-2 h-2 rounded-full bg-primary text-primary-foreground dark:bg-blue-400" /> Ada Agenda
 </span>
 </div>
 <span className="font-bold text-primary">
 {formatFriendlyDateID(selectedDate)}
 </span>
 </div>
 </div>

 {/* Right Column: Expanded Event List */}
 <div className="lg:col-span-7 flex flex-col gap-3">
 <div className="flex justify-between items-center px-1">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary text-[20px]">
 event_available
 </span>
 <h3 className="font-bold text-base text-foreground">
 Agenda {formatFriendlyDateID(selectedDate)}
 </h3>
 </div>
 <span className="text-xs font-extrabold text-white bg-primary text-primary-foreground px-3 py-1 rounded-full shadow-2xs">
 {selectedDayEvents.length} Agenda
 </span>
 </div>

 {/* Event Cards */}
 {selectedDayEvents.length === 0 ? (
 <div className="soft-card p-8 border-dashed border-2 text-center text-muted-foreground space-y-3">
 <span className="material-symbols-outlined text-4xl text-primary/60 /60">
 event_busy
 </span>
 <div>
 <p className="text-sm font-bold text-foreground">
 Tidak Ada Agenda pada Tanggal Ini
 </p>
 <p className="text-xs text-muted-foreground mt-0.5">
 Belum ada jadwal kegiatan untuk {formatFriendlyDateID(selectedDate)}.
 </p>
 </div>
 <button
 onClick={onOpenAddAgenda}
 className="mt-2 inline-flex items-center gap-1.5 bg-accent text-accent-foreground dark:bg-blue-950/80 hover:bg-primary hover:text-primary-foreground hover:text-white dark:hover:bg-blue-600 text-primary px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
 >
 <span className="material-symbols-outlined text-sm">add</span>
 Tambah Agenda Baru
 </button>
 </div>
 ) : (
 selectedDayEvents.map((item) => (
 <div
 key={item.id}
 className={`soft-card p-4 rounded-xl border-l-4 rounded-l-none relative overflow-hidden group transition-all ${
 item.category === 'RAPAT'
 ? 'border-l-[#00236f] dark:border-l-blue-500'
 : item.category === 'WARGA'
 ? 'border-l-amber-600 dark:border-l-amber-500'
 : 'border-l-emerald-600 dark:border-l-emerald-500'
 }`}
 >
 <div className="flex items-start gap-3.5 relative z-10">
 <div
 className={`p-2.5 rounded-xl shrink-0 ${
 item.category === 'RAPAT'
 ? 'bg-accent text-accent-foreground dark:bg-blue-950/80 text-primary'
 : item.category === 'WARGA'
 ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
 : 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
 }`}
 >
 <span className="material-symbols-outlined text-[20px]">
 {item.category === 'RAPAT'
 ? 'forum'
 : item.category === 'WARGA'
 ? 'groups'
 : 'event_note'}
 </span>
 </div>

 <div className="flex-1 min-w-0">
 <div className="flex justify-between items-start gap-2">
 <h4 className="font-bold text-sm text-foreground leading-snug">
 {item.title}
 </h4>
 <div className="flex items-center gap-1 shrink-0">
 <span
 className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
 item.category === 'RAPAT'
 ? 'bg-accent text-accent-foreground dark:bg-blue-950 text-primary'
 : item.category === 'WARGA'
 ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
 : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
 }`}
 >
 {item.category}
 </span>

 {/* Delete Agenda Button */}
 {onDeleteAgenda && (
 <button
 onClick={() => setDeletingItem(item)}
 title="Hapus Agenda"
 className="p-1 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors cursor-pointer ml-1"
 >
 <span className="material-symbols-outlined text-[18px]">delete</span>
 </button>
 )}
 </div>
 </div>

 <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground ">
 <div className="flex items-center gap-1">
 <span className="material-symbols-outlined text-[16px] text-primary">
 schedule
 </span>
 <span className="font-medium font-mono text-[11px]">{item.time}</span>
 </div>
 <div className="flex items-center gap-1">
 <span className="material-symbols-outlined text-[16px] text-primary">
 location_on
 </span>
 <span className="font-medium">{item.location}</span>
 </div>
 </div>

 {item.description && (
 <p className="text-xs text-muted-foreground mt-2 bg-muted/50 p-2.5 rounded-xl ">
 {item.description}
 </p>
 )}
 </div>
 </div>
 </div>
 ))
 )}
 </div>
 </div>

 {/* Delete Confirmation Modal */}
 {deletingItem && (
 <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
 <div className="soft-card max-w-md w-full p-6 space-y-4">
 <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
 <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/80 flex items-center justify-center shrink-0">
 <span className="material-symbols-outlined text-2xl">warning</span>
 </div>
 <div>
 <h3 className="font-bold text-base text-foreground">
 Konfirmasi Hapus Agenda
 </h3>
 <p className="text-xs text-muted-foreground">
 Tindakan ini tidak dapat dibatalkan.
 </p>
 </div>
 </div>

 <p className="text-xs text-muted-foreground leading-relaxed bg-muted/50 p-3 rounded-xl ">
 Apakah Anda yakin ingin menghapus agenda{' '}
 <strong className="text-foreground">"{deletingItem.title}"</strong>{' '}
 pada tanggal{' '}
 <span className="font-semibold">{formatFriendlyDateID(deletingItem.date)}</span>?
 </p>

 <div className="flex justify-end gap-2.5 pt-2 border-t border-gray-100 ">
 <button
 type="button"
 onClick={() => setDeletingItem(null)}
 className="px-4 py-2 bg-card text-card-foreground text-muted-foreground rounded-xl soft-shadow text-xs font-semibold hover:bg-muted cursor-pointer"
 >
 Batal
 </button>
 <button
 type="button"
 onClick={handleDeleteConfirm}
 className="px-4 py-2 bg-gradient-to-tl from-warning to-[#f5365c] text-white shadow-md hover:shadow-lg active:opacity-85 rounded-xl text-xs font-semibold cursor-pointer shadow-xs flex items-center gap-1.5"
 >
 <span className="material-symbols-outlined text-sm">delete</span>
 Hapus Agenda
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Edit Modal */}
      {editingItem && (
        <AddAgendaModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          onAdd={() => {}}
          onUpdate={(updated) => {
            if (onUpdateAgenda) {
               onUpdateAgenda(updated);
            }
            setEditingItem(null);
          }}
          editingItem={editingItem}
        />
      )}
      
      {/* Floating Action Button (FAB) for Mobile */}
 <button
 onClick={onOpenAddAgenda}
 aria-label="Tambah Agenda"
 className="fixed bottom-20 md:bottom-8 right-4 w-12 h-12 bg-primary text-primary-foreground text-white rounded-2xl shadow-xl flex items-center justify-center hover:bg-primary/90 dark:hover:bg-blue-500 hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer"
 >
 <span className="material-symbols-outlined text-[24px]">add</span>
 </button>
 </div>
 );
};

