import React from 'react';
import { NavTab, UserSession, AppConfig } from '../types';
import { avatarUrl } from '../data/mockData';
import { AuthService } from '../services/authService';

interface DesktopSidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentUser?: UserSession | null;
  onLogout?: () => void;
  appConfig: AppConfig;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  onLogout,
  appConfig,
}) => {
  const navItems: { id: NavTab; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Home', icon: 'home' },
    { id: 'statistik', label: 'Statistik Penduduk', icon: 'analytics' },
    { id: 'arsip', label: 'Arsip', icon: 'archive' },
    { id: 'pelayanan', label: 'Pelayanan', icon: 'history_edu' },
    { id: 'penduduk', label: 'Penduduk', icon: 'people' },
    { id: 'kelembagaan', label: 'Kelembagaan', icon: 'corporate_fare' },
    { id: 'kepegawaian', label: 'Kepegawaian', icon: 'badge' },
    { id: 'agenda', label: 'Agenda', icon: 'event' },
    { id: 'lainnya', label: 'Lainnya', icon: 'settings' },
  ];

  const allowedNavItems = navItems.filter((item) =>
    AuthService.canAccessTab(currentUser, item.id)
  );

  return (
    <aside className="hidden md:flex flex-col fixed top-4 left-4 h-[calc(100vh-32px)] w-[250px] bg-card text-card-foreground rounded-2xl soft-shadow-lg z-50 p-4 transition-colors print:hidden border-0">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-6 px-2">
        <img
          src={appConfig.logoUrl || '/logo-pandeglang.png'}
          alt="Logo"
          className="w-8 h-8 object-contain"
        />
        <div>
          <h1 className="font-bold text-sm text-foreground tracking-tight">{appConfig.namaAplikasi || 'SIKADOMAS'}</h1>
          <p className="text-[10px] text-muted-foreground">{appConfig.namaPemda || appConfig.namaInstansi}</p>
        </div>
      </div>

      <hr className="h-px bg-transparent bg-gradient-to-r from-transparent via-black/10 dark:via-white/10 to-transparent border-0 mb-4" />

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto hide-scrollbar">
        {allowedNavItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                isActive
                  ? 'bg-card text-foreground shadow-sm soft-shadow'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isActive ? 'bg-gradient-to-tl from-primary to-[#825ee4] text-white shadow-md' : 'bg-card text-primary shadow-sm soft-shadow'}`}>
                <span className={`material-symbols-outlined text-[18px] ${isActive ? 'filled' : ''}`}>
                  {item.icon}
                </span>
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Admin User Card at bottom */}
      <div className="mt-auto pt-4 space-y-2">
        <div
          onClick={() => onSelectTab('lainnya')}
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer group overflow-hidden"
        >
          <img
            src={currentUser?.avatarUrl || avatarUrl}
            alt={currentUser?.name || 'Operator'}
            className="w-9 h-9 rounded-xl object-cover border border-border shrink-0"
          />
          <div className="overflow-hidden flex-1 text-left">
            <p className="text-xs font-bold text-foreground truncate group-hover:text-primary">
              {currentUser?.name || 'Admin Utama'}
            </p>
            <p className="text-[10px] text-muted-foreground truncate">
              {currentUser?.role || 'admin@kadomas.go.id'}
            </p>
          </div>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full py-2.5 px-3 bg-gradient-to-tl from-red-600 to-rose-400 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg active:opacity-85"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span>Keluar Akun</span>
          </button>
        )}
      </div>
    </aside>
  );
};
