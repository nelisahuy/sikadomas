import React from 'react';
import { NotificationItem } from '../../types';

interface NotificationDrawerProps {
 isOpen: boolean;
 onClose: () => void;
 notifications: NotificationItem[];
 onMarkAllRead: () => void;
 onClearAll: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
 isOpen,
 onClose,
 notifications,
 onMarkAllRead,
 onClearAll,
}) => {
 if (!isOpen) return null;

 return (
 <div className="fixed inset-0 z-50 flex justify-end bg-black/40 animate-fade-in">
 <div className="bg-card text-card-foreground w-full max-w-md h-full shadow-2xl flex flex-col">
 {/* Drawer Header */}
 <div className="p-4 border-b border-border flex items-center justify-between bg-background text-foreground">
 <div className="flex items-center gap-2">
 <span className="material-symbols-outlined text-primary">notifications</span>
 <h3 className="font-bold text-base text-foreground">Pemberitahuan Sistem</h3>
 </div>
 <button
 onClick={onClose}
 className="p-1 rounded-full hover:bg-accent hover:text-accent-foreground text-muted-foreground cursor-pointer"
 >
 <span className="material-symbols-outlined">close</span>
 </button>
 </div>

 {/* Action bar */}
 <div className="px-4 py-2 bg-[#f2f3ff] border-b border-border flex justify-between items-center text-xs">
 <button
 onClick={onMarkAllRead}
 className="text-primary font-semibold hover:underline cursor-pointer"
 >
 Tandai semua dibaca
 </button>
 <button
 onClick={onClearAll}
 className="text-muted-foreground hover:text-[#ba1a1a] hover:underline cursor-pointer"
 >
 Bersihkan
 </button>
 </div>

 {/* Notification Items */}
 <div className="flex-1 overflow-y-auto p-4 space-y-3">
 {notifications.length === 0 ? (
 <div className="text-center py-12 text-muted-foreground">
 <span className="material-symbols-outlined text-4xl mb-2">notifications_off</span>
 <p className="text-sm">Tidak ada pemberitahuan baru.</p>
 </div>
 ) : (
 notifications.map((notif) => (
 <div
 key={notif.id}
 className={`p-3.5 rounded-xl border transition-all ${
 notif.read
 ? 'bg-card text-card-foreground border-border'
 : 'bg-accent text-accent-foreground border-[#1e3a8a]/30 shadow-2xs'
 }`}
 >
 <div className="flex justify-between items-start mb-1">
 <h4 className="text-sm font-bold text-foreground">{notif.title}</h4>
 <span className="text-[10px] text-muted-foreground">{notif.time}</span>
 </div>
 <p className="text-xs text-muted-foreground leading-relaxed">{notif.message}</p>
 </div>
 ))
 )}
 </div>

 {/* Drawer Footer */}
 <div className="p-4 border-t border-border bg-background text-foreground text-center">
 <p className="text-[11px] text-muted-foreground">SIKADOMAS Kelurahan Kadomas v2.4</p>
 </div>
 </div>
 </div>
 );
};
