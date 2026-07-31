import React from 'react';
import { UserSession, AppConfig } from '../types';
import { avatarUrl } from '../data/mockData';

interface TopAppBarProps {
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenProfile?: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  currentUser?: UserSession | null;
  onLogout?: () => void;
  appConfig: AppConfig;
  onUpdateUser?: (user: UserSession) => void;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  unreadCount,
  onOpenNotifications,
  onOpenProfile,
  isDarkMode = false,
  onToggleDarkMode,
  currentUser,
  onLogout,
  appConfig,
}) => {
  return (
    <header className="fixed top-4 right-4 md:left-[274px] left-4 z-40 flex justify-between items-center px-4 py-3 bg-white/80 dark:bg-[#1f283e]/80 backdrop-blur-md rounded-2xl soft-shadow-lg transition-colors print:hidden">
      <div className="flex items-center gap-3">
        {/* Leading Avatar (Logo for Mobile or User Profile) */}
        <button
          onClick={onOpenProfile}
          className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-transparent border border-border hover:ring-2 hover:ring-primary transition-all cursor-pointer flex items-center justify-center p-1"
          title={currentUser ? `${currentUser.name} (${currentUser.role})` : 'Profil Admin'}
        >
          <img
            src={appConfig.logoDashboardUrl || appConfig.logoUrl || currentUser?.avatarUrl || avatarUrl}
            alt={currentUser?.name || `Logo ${appConfig.namaAplikasi}`}
            className="w-full h-full object-contain rounded-lg"
          />
        </button>

        {/* Headline */}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-sm md:text-base text-foreground tracking-tight">
              {appConfig.namaInstansi || 'Kelurahan Kadomas'}
            </h1>
            {currentUser && (
              <span className="hidden lg:inline-block px-2 py-0.5 bg-primary/10 text-primary font-bold text-[10px] rounded-lg">
                {currentUser.role}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground hidden sm:block font-medium">
            {appConfig.namaPemda} • {appConfig.namaAplikasi} {new Date().getFullYear()}
          </p>
        </div>
      </div>

      {/* Trailing Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Global Dark / Light Theme Toggle Button */}
        <button
          onClick={onToggleDarkMode}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-9 h-9 rounded-xl hover:bg-muted/50 text-muted-foreground transition-colors cursor-pointer flex items-center justify-center"
          title={isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
        >
          <span className="material-symbols-outlined text-[20px]">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Notification Button */}
        <button
          onClick={onOpenNotifications}
          aria-label="Notifikasi"
          className="relative w-9 h-9 rounded-xl hover:bg-muted/50 text-muted-foreground transition-colors cursor-pointer flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-gradient-to-tl from-red-600 to-rose-400 text-white text-[9px] font-bold flex items-center justify-center soft-shadow">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
