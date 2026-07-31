import React from 'react';
import { NavTab, UserSession } from '../types';
import { AuthService } from '../services/authService';

interface BottomNavBarProps {
 currentTab: NavTab;
 onSelectTab: (tab: NavTab) => void;
 currentUser?: UserSession | null;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
 currentTab,
 onSelectTab,
 currentUser,
}) => {
 const tabs: { id: NavTab; label: string; icon: string }[] = [
 { id: 'dashboard', label: 'Home', icon: 'home' },
 { id: 'statistik', label: 'Statistik', icon: 'analytics' },
 { id: 'arsip', label: 'Arsip', icon: 'archive' },
 { id: 'pelayanan', label: 'Pelayanan', icon: 'history_edu' },
 { id: 'penduduk', label: 'Penduduk', icon: 'people' },
 { id: 'kelembagaan', label: 'Kelembagaan', icon: 'corporate_fare' },
 { id: 'kepegawaian', label: 'Pegawai', icon: 'badge' },
 { id: 'agenda', label: 'Agenda', icon: 'event' },
 { id: 'lainnya', label: 'Lainnya', icon: 'settings' },
 ];

 const allowedTabs = tabs.filter((item) =>
 AuthService.canAccessTab(currentUser, item.id)
 );

 return (
 <nav className="md:hidden fixed bottom-4 left-4 right-4 z-40 flex justify-around items-center px-2 py-2 bg-white/80 dark:bg-[#1f283e]/80 backdrop-blur-md rounded-2xl soft-shadow-lg transition-colors overflow-x-auto gap-2 print:hidden">
 {allowedTabs.map((tab) => {
 const isActive = currentTab === tab.id;
 return (
 <button
 key={tab.id}
 onClick={() => onSelectTab(tab.id)}
 className={`flex flex-col items-center justify-center py-1 px-3 transition-all cursor-pointer rounded-2xl ${
 isActive
 ? 'bg-primary text-primary-foreground shadow-xs scale-100'
 : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground scale-95'
 }`}
 >
 <span
 className={`material-symbols-outlined text-[20px] mb-0.5 ${
 isActive ? 'filled' : ''
 }`}
 >
 {tab.icon}
 </span>
 <span className="text-[10px] font-semibold tracking-wide">
 {tab.label}
 </span>
 </button>
 );
 })}
 </nav>
 );
};
