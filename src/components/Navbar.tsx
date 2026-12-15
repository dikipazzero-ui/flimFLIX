import React, { useEffect, useState } from 'react';
import { Bell, Bookmark, Download, LogIn, LogOut, Search, X } from 'lucide-react';
import type { NavSectionId, UserProfileData } from '../types/movie';
import { APP_VERSION } from '../data/movies';

interface NavbarProps {
  activeSection: NavSectionId;
  searchQuery: string;
  watchlistCount: number;
  historyCount: number;
  userProfile: UserProfileData | null;
  hasUpdateNotification: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  onNavigate: (section: NavSectionId) => void;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  onOpenInstall: () => void;
  onOpenUpdates: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'home', label: 'Beranda' },
  { id: 'indonesia', label: 'Indonesia' },
  { id: 'hollywood', label: 'Hollywood' },
  { id: 'korea', label: 'Korea & Asia' },
  { id: 'anime', label: 'Anime' },
  { id: 'bollywood', label: 'Bollywood' },
  { id: 'catalog', label: 'Katalog' },
  { id: 'history', label: 'Riwayat Tonton' },
  { id: 'mylist', label: 'Daftar Saya' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  searchQuery,
  watchlistCount,
  historyCount,
  userProfile,
  hasUpdateNotification,
  isInstallable,
  isInstalled,
  onNavigate,
  onSearchChange,
  onClearSearch,
  onOpenInstall,
  onOpenUpdates,
  onSignIn,
  onSignOut,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#141414]/95 backdrop-blur-md border-b border-zinc-800/80 shadow-2xl'
          : 'bg-gradient-to-b from-black/95 via-black/75 to-transparent'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-3 lg:gap-6">
          <div className="flex items-center gap-4 lg:gap-6 min-w-0">
            {/* Brand Wordmark + Clickable App Update Access placed right at CINEFLIX */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-[#E50914] cinema-logo-shadow whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] rounded"
              >
                CINEFLIX
              </button>

              <button
                type="button"
                onClick={onOpenUpdates}
                title={`Akses pembaruan aplikasi v${APP_VERSION}`}
                aria-label={`Notifikasi pembaruan aplikasi CINEFLIX versi ${APP_VERSION}`}
                className={`relative flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  hasUpdateNotification
                    ? 'bg-[#E50914]/20 hover:bg-[#E50914]/35 text-white border border-[#E50914]/60'
                    : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 border border-zinc-700'
                }`}
              >
                <Bell className={`w-3.5 h-3.5 ${hasUpdateNotification ? 'text-[#E50914]' : 'text-zinc-400'}`} />
                <span className="hidden sm:inline">
                  {hasUpdateNotification ? `Update v${APP_VERSION}` : `v${APP_VERSION}`}
                </span>
                {hasUpdateNotification && (
                  <span className="w-2 h-2 rounded-full bg-[#E50914]" aria-hidden="true" />
                )}
              </button>
            </div>

            <nav aria-label="Navigasi utama" className="hidden xl:flex items-center gap-4 text-sm font-medium text-zinc-300">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer py-1 border-b-2 ${
                      isActive
                        ? 'text-white font-bold border-[#E50914]'
                        : 'text-zinc-300 border-transparent hover:border-zinc-500'
                    }`}
                  >
                    {item.label}
                    {item.id === 'history' && historyCount > 0 ? ` (${historyCount})` : ''}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center bg-black/80 border border-zinc-700 focus-within:border-white rounded px-2.5 py-1.5 transition-colors w-32 sm:w-48 lg:w-56">
              <Search className="w-4 h-4 text-zinc-300 shrink-0 mr-2" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari film..."
                aria-label="Cari film"
                className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-zinc-400 focus:outline-none"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Hapus pencarian"
                  className="text-zinc-400 hover:text-white ml-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('mylist')}
              aria-label={`Daftar Saya (${watchlistCount} film)`}
              title="Daftar Saya"
              className="relative p-2 text-zinc-200 hover:text-white transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center rounded hover:bg-zinc-800/70"
            >
              <Bookmark className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded bg-[#E50914] text-[10px] font-bold tabular-nums flex items-center justify-center text-white">
                {watchlistCount}
              </span>
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={onOpenInstall}
                title={isInstallable ? 'Instal Aplikasi CINEFLIX' : 'Build & Unduh APK Android'}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#E50914]" />
                <span>{isInstallable ? 'Instal App' : 'APK'}</span>
              </button>
            )}

            {userProfile ? (
              <div className="flex items-center gap-2 bg-zinc-900/90 border border-zinc-700 rounded px-2.5 py-1">
                {userProfile.photoURL ? (
                  <img
                    src={userProfile.photoURL}
                    alt={userProfile.displayName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[#E50914] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {userProfile.email.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="hidden sm:inline text-xs font-medium text-zinc-200 max-w-[130px] truncate">
                  {userProfile.email}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Keluar Akun"
                  aria-label="Keluar Akun"
                  className="text-zinc-400 hover:text-white p-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk Email</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex xl:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-2 text-xs font-medium text-zinc-300">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1 rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-black font-bold'
                    : 'bg-zinc-900/90 border border-zinc-700 text-zinc-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
