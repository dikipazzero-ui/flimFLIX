import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { ArrowRight, BellRing, Database, WifiOff } from 'lucide-react';
import {
  APP_UPDATES,
  APP_VERSION,
  buildMassiveCatalog,
  CURATED_MOVIES,
} from './data/movies';
import type {
  Movie,
  NavSectionId,
  SortOption,
  UserProfileData,
  WatchHistoryEntry,
  YearEraFilter,
} from './types/movie';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  auth,
  signInWithGoogleEmail,
  signOutAccount,
  testFirestoreConnection,
} from './lib/firebase';
import {
  clearAllHistoryCloud,
  ensureUserProfile,
  loadUserCloudData,
  recordWatchHistoryCloud,
  removeHistoryItemCloud,
  toggleLikeCloud,
  toggleWatchlistCloud,
} from './services/userSync';
import { Navbar } from './components/Navbar';
import { HeroBillboard } from './components/HeroBillboard';
import { ContinueWatchingRow } from './components/ContinueWatchingRow';
import { Top10Row } from './components/Top10Row';
import { CategoryRow } from './components/CategoryRow';
import { CatalogExplore } from './components/CatalogExplore';
import { WatchHistoryView } from './components/WatchHistoryView';
import { DetailModal } from './components/DetailModal';
import { PlayerModal } from './components/PlayerModal';
import { InstallAppModal } from './components/InstallAppModal';
import { AppUpdatesModal } from './components/AppUpdatesModal';

interface ToastItem {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const fullCatalog = useMemo(() => buildMassiveCatalog(), []);
  const movieLookup = useMemo(() => {
    const map = new Map<string, Movie>();
    for (const m of fullCatalog) {
      map.set(m.id, m);
    }
    return map;
  }, [fullCatalog]);

  const featuredMovies = useMemo(
    () => CURATED_MOVIES.filter((m) => m.featured),
    []
  );

  const top10Indonesia = useMemo(
    () =>
      CURATED_MOVIES.filter((m) => m.country === 'Indonesia' && m.topRank).slice(0, 10),
    []
  );

  const homeRows = useMemo(() => {
    const configs: Array<{
      title: string;
      country: string;
      genre: string;
      filterFn: (m: Movie) => boolean;
    }> = [
      {
        title: 'Film Indonesia Penuh & Resmi (Gratis di YouTube)',
        country: 'Indonesia',
        genre: 'ALL',
        filterFn: (m) => m.country === 'Indonesia' && m.contentKind === 'full-movie',
      },
      {
        title: 'Warkop DKI, Benyamin & Komedi Lawas Indonesia',
        country: 'Indonesia',
        genre: 'Komedi',
        filterFn: (m) =>
          m.country === 'Indonesia' &&
          m.year <= 2005 &&
          m.genres.includes('Komedi') &&
          m.contentKind === 'full-movie',
      },
      {
        title: 'Suzzanna, Horor Klasik & Laga Silat Nusantara',
        country: 'Indonesia',
        genre: 'Horror & Thriller',
        filterFn: (m) =>
          m.country === 'Indonesia' &&
          m.year <= 2008 &&
          (m.genres.includes('Horror & Thriller') || m.genres.includes('Action & Laga')) &&
          m.contentKind === 'full-movie',
      },
      {
        title: 'Sinema Tayang TV, Romansa & Sejarah Indonesia',
        country: 'Indonesia',
        genre: 'Drama & Romansa',
        filterFn: (m) =>
          m.country === 'Indonesia' &&
          m.year <= 2016 &&
          m.genres.includes('Drama & Romansa') &&
          m.contentKind === 'full-movie',
      },
      {
        title: 'Film Bioskop Indonesia Terpopuler & Box Office',
        country: 'Indonesia',
        genre: 'ALL',
        filterFn: (m) => m.country === 'Indonesia',
      },
      {
        title: 'Horor Indonesia & Dunia Paling Mencekam',
        country: 'ALL',
        genre: 'Horror & Thriller',
        filterFn: (m) => m.genres.includes('Horror & Thriller'),
      },
      {
        title: 'Aksi Laga & Bela Diri Tanpa Henti',
        country: 'ALL',
        genre: 'Action & Laga',
        filterFn: (m) => m.genres.includes('Action & Laga'),
      },
      {
        title: 'Sinema & Thriller Korea Selatan Pilihan',
        country: 'Korea Selatan',
        genre: 'ALL',
        filterFn: (m) => m.country === 'Korea Selatan',
      },
      {
        title: 'Drama Romansa & Kisah Menyentuh Hati',
        country: 'ALL',
        genre: 'Drama & Romansa',
        filterFn: (m) => m.genres.includes('Drama & Romansa'),
      },
      {
        title: 'Anime Jepang & Animasi Keluarga',
        country: 'ALL',
        genre: 'Anime & Animasi',
        filterFn: (m) => m.genres.includes('Anime & Animasi'),
      },
      {
        title: 'Bollywood Blockbuster & Musikal Epik',
        country: 'India',
        genre: 'ALL',
        filterFn: (m) => m.country === 'India',
      },
      {
        title: 'Sci-Fi, Fantasi & Masa Depan',
        country: 'ALL',
        genre: 'Sci-Fi & Fantasi',
        filterFn: (m) => m.genres.includes('Sci-Fi & Fantasi'),
      },
      {
        title: 'Komedi Segar Nusantara & Internasional',
        country: 'ALL',
        genre: 'Komedi',
        filterFn: (m) => m.genres.includes('Komedi'),
      },
      {
        title: 'Arsip Sinema Klasik Restorasi HD',
        country: 'ALL',
        genre: 'Klasik Restorasi',
        filterFn: (m) => m.genres.includes('Klasik Restorasi'),
      },
    ];

    return configs.map((cfg) => ({
      ...cfg,
      movies: fullCatalog.filter(cfg.filterFn).slice(0, 40),
    }));
  }, [fullCatalog]);

  const [activeSection, setActiveSection] = useState<NavSectionId>('home');
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStorage<string[]>('cineflix_watchlist', [])
  );
  const [liked, setLiked] = useState<string[]>(() =>
    readStorage<string[]>('cineflix_liked', [])
  );
  const [historyEntries, setHistoryEntries] = useState<WatchHistoryEntry[]>(() => {
    const raw = readStorage<Array<WatchHistoryEntry | string>>('cineflix_history_v2', []);
    return raw
      .map((item) => (typeof item === 'string' ? null : item))
      .filter((x): x is WatchHistoryEntry => Boolean(x));
  });
  const [heroIndex, setHeroIndex] = useState(0);
  const [detailMovieId, setDetailMovieId] = useState<string | null>(null);
  const [playerMovieId, setPlayerMovieId] = useState<string | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [updatesModalOpen, setUpdatesModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // App Update Notification state
  const [seenUpdateVersion, setSeenUpdateVersion] = useState<string>(() =>
    localStorage.getItem('cineflix_seen_version') || ''
  );
  const {
    needRefresh: [needSwRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  const hasUnreadUpdate = seenUpdateVersion !== APP_VERSION || needSwRefresh;

  // Explore & Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGenre, setFilterGenre] = useState('ALL');
  const [filterCountry, setFilterCountry] = useState('ALL');
  const [filterYear, setFilterYear] = useState<YearEraFilter>('ALL');
  const [filterSort, setFilterSort] = useState<SortOption>('popular');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [watchlistOnly, setWatchlistOnly] = useState(false);
  const [renderedLimit, setRenderedLimit] = useState(40);
  const [exploreMeta, setExploreMeta] = useState({
    tag: 'KATALOG LENGKAP CINEFLIX',
    title: 'Semua Film Bioskop Dunia & Indonesia',
  });

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const showToast = useCallback(
    (message: string, options?: { actionLabel?: string; onAction?: () => void }) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [
        ...prev,
        { id, message, actionLabel: options?.actionLabel, onAction: options?.onAction },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  // Startup connection check & update notification toast
  useEffect(() => {
    testFirestoreConnection();
    if (seenUpdateVersion !== APP_VERSION) {
      showToast(`Pembaruan aplikasi v${APP_VERSION} tersedia`, {
        actionLabel: 'Akses Pembaruan',
        onAction: () => setUpdatesModalOpen(true),
      });
    }
  }, []);

  useEffect(() => {
    if (needSwRefresh) {
      showToast(`Pembaruan versi terbaru CINEFLIX siap dipasang`, {
        actionLabel: 'Akses Pembaruan',
        onAction: () => setUpdatesModalOpen(true),
      });
    }
  }, [needSwRefresh, showToast]);

  // Firebase Auth listener synced with email
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        const profile = await ensureUserProfile(fbUser);
        setUserProfile(profile);

        const cloudData = await loadUserCloudData(fbUser.uid);
        // Merge local watch history if any exists so pre-login progress isn't lost
        const localRaw = readStorage<WatchHistoryEntry[]>('cineflix_history_v2', []);
        const cloudHistoryMap = new Map(cloudData.history.map((h) => [h.movieId, h]));
        const mergedMap = new Map<string, WatchHistoryEntry>();
        for (const entry of localRaw) {
          mergedMap.set(entry.movieId, entry);
        }
        for (const entry of cloudData.history) {
          const existing = mergedMap.get(entry.movieId);
          if (!existing || entry.lastWatchedAtMs >= existing.lastWatchedAtMs) {
            mergedMap.set(entry.movieId, entry);
          }
        }
        const mergedHistory = Array.from(mergedMap.values()).sort(
          (a, b) => b.lastWatchedAtMs - a.lastWatchedAtMs
        );
        setHistoryEntries(mergedHistory);
        localStorage.setItem('cineflix_history_v2', JSON.stringify(mergedHistory));

        // Push local-only history items up to Firestore so they sync with the email account
        for (const localEntry of localRaw.slice(0, 20)) {
          const cloudMatch = cloudHistoryMap.get(localEntry.movieId);
          if (!cloudMatch || localEntry.watchedSeconds > cloudMatch.watchedSeconds) {
            const matchedMovie = movieLookup.get(localEntry.movieId);
            if (matchedMovie) {
              recordWatchHistoryCloud(fbUser.uid, matchedMovie, localEntry.watchedSeconds).catch(
                () => {}
              );
            }
          }
        }

        if (cloudData.watchlistIds.length > 0) {
          setWatchlist(cloudData.watchlistIds);
          localStorage.setItem('cineflix_watchlist', JSON.stringify(cloudData.watchlistIds));
        }
        if (cloudData.likedIds.length > 0) {
          setLiked(cloudData.likedIds);
          localStorage.setItem('cineflix_liked', JSON.stringify(cloudData.likedIds));
        }
      } catch (err) {
        console.error('Auth sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Rotate Hero Billboard automatically
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (
        activeSection === 'home' &&
        !detailMovieId &&
        !playerMovieId &&
        !updatesModalOpen
      ) {
        setHeroIndex((prev) => (prev + 1) % featuredMovies.length);
      }
    }, 8500);
    return () => window.clearInterval(interval);
  }, [activeSection, detailMovieId, playerMovieId, updatesModalOpen, featuredMovies.length]);

  // Escape key & scroll lock
  useEffect(() => {
    if (
      detailMovieId ||
      playerMovieId ||
      installModalOpen ||
      updatesModalOpen
    ) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (updatesModalOpen) setUpdatesModalOpen(false);
        else if (installModalOpen) setInstallModalOpen(false);
        else if (playerMovieId) setPlayerMovieId(null);
        else if (detailMovieId) setDetailMovieId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailMovieId, playerMovieId, installModalOpen, updatesModalOpen]);

  const handleSignIn = async () => {
    try {
      const cred = await signInWithGoogleEmail();
      showToast(`Berhasil masuk sebagai ${cred.user.email}`);
    } catch {
      showToast('Login dibatalkan atau gagal. Silakan coba kembali.');
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setUserProfile(null);
    setHistoryEntries([]);
    setWatchlist([]);
    setLiked([]);
    localStorage.removeItem('cineflix_history_v2');
    localStorage.removeItem('cineflix_watchlist');
    localStorage.removeItem('cineflix_liked');
    showToast('Anda telah keluar dari akun.');
  };

  const handleNavigate = (section: NavSectionId) => {
    setActiveSection(section);

    if (section === 'home' || section === 'history') {
      setWatchlistOnly(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setWatchlistOnly(section === 'mylist');
    setVerifiedOnly(false);
    setFilterGenre('ALL');
    setFilterCountry('ALL');
    setFilterYear('ALL');
    setRenderedLimit(40);

    if (section === 'indonesia') {
      setFilterCountry('Indonesia');
      setExploreMeta({
        tag: 'SINEMA NUSANTARA · 122+ TONTONAN ASLI YOUTUBE',
        title: 'Koleksi Lengkap Film Bioskop & Klasik Indonesia',
      });
    } else if (section === 'hollywood') {
      setFilterCountry('Amerika Serikat');
      setExploreMeta({
        tag: 'BOX OFFICE BARAT & HOLLYWOOD',
        title: 'Film Hollywood & Internasional',
      });
    } else if (section === 'korea') {
      setFilterCountry('Korea Selatan');
      setExploreMeta({
        tag: 'K-MOVIES & SINEMA ASIA',
        title: 'Film Korea Selatan & Asia',
      });
    } else if (section === 'anime') {
      setFilterGenre('Anime & Animasi');
      setExploreMeta({
        tag: 'ANIME JEPANG & ANIMASI DUNIA',
        title: 'Koleksi Anime & Film Animasi',
      });
    } else if (section === 'bollywood') {
      setFilterCountry('India');
      setExploreMeta({
        tag: 'BOLLYWOOD & SINEMA INDIA',
        title: 'Koleksi Film Bollywood & India',
      });
    } else if (section === 'mylist') {
      setExploreMeta({
        tag: 'DAFTAR TONTONAN PRIBADI',
        title: 'Daftar Saya (Film Tersimpan)',
      });
    } else {
      setExploreMeta({
        tag: 'DATABASE SINEMA TERBESAR',
        title: 'Jelajahi Seluruh 15.480+ Film Bioskop',
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickPreset = (
    country: string,
    genre: string,
    options?: { year?: YearEraFilter; verifiedOnly?: boolean; label?: string }
  ) => {
    setActiveSection('catalog');
    setWatchlistOnly(false);
    setFilterCountry(country);
    setFilterGenre(genre);
    setFilterYear(options?.year ?? 'ALL');
    setVerifiedOnly(options?.verifiedOnly ?? false);
    setRenderedLimit(40);

    const label =
      options?.label ||
      [country !== 'ALL' ? country : '', genre !== 'ALL' ? genre : '']
        .filter(Boolean)
        .join(' · ') ||
      'Semua Film Bioskop';

    setExploreMeta({
      tag: 'KOLEKSI TERKURASI',
      title: `Koleksi: ${label}`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setRenderedLimit(40);
    const trimmed = value.trim();
    if (trimmed.length > 0 && (activeSection === 'home' || activeSection === 'history')) {
      setActiveSection('catalog');
      setWatchlistOnly(false);
    }
    setExploreMeta((prev) => ({
      ...prev,
      title: trimmed
        ? `Hasil Pencarian: "${trimmed}"`
        : 'Semua Film Bioskop Dunia & Indonesia',
    }));
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setRenderedLimit(40);
    if (activeSection === 'catalog') {
      setExploreMeta({
        tag: 'KATALOG LENGKAP CINEFLIX',
        title: 'Semua Film Bioskop Dunia & Indonesia',
      });
    }
  };

  const handleResetFilters = () => {
    setFilterGenre('ALL');
    setFilterCountry('ALL');
    setFilterYear('ALL');
    setFilterSort('popular');
    setVerifiedOnly(false);
    setSearchQuery('');
    setWatchlistOnly(false);
    setRenderedLimit(40);
    setExploreMeta({
      tag: 'KATALOG LENGKAP CINEFLIX',
      title: 'Semua Film Bioskop Dunia & Indonesia',
    });
  };

  const toggleWatchlist = async (movieId: string) => {
    const movie = movieLookup.get(movieId);
    if (!movie) return;

    const exists = watchlist.includes(movieId);
    const next = exists ? watchlist.filter((id) => id !== movieId) : [...watchlist, movieId];
    setWatchlist(next);
    localStorage.setItem('cineflix_watchlist', JSON.stringify(next));
    showToast(
      exists
        ? `"${movie.title}" dihapus dari Daftar Saya`
        : `"${movie.title}" ditambahkan ke Daftar Saya`
    );

    if (userProfile) {
      await toggleWatchlistCloud(userProfile.uid, movieId, !exists);
    }
  };

  const toggleLike = async (movieId: string) => {
    const movie = movieLookup.get(movieId);
    if (!movie) return;

    const exists = liked.includes(movieId);
    const next = exists ? liked.filter((id) => id !== movieId) : [...liked, movieId];
    setLiked(next);
    localStorage.setItem('cineflix_liked', JSON.stringify(next));
    showToast(exists ? `Batal menyukai "${movie.title}"` : `Anda menyukai "${movie.title}"`);

    if (userProfile) {
      await toggleLikeCloud(userProfile.uid, movieId, !exists);
    }
  };

  const recordHistoryProgress = useCallback(
    async (movie: Movie, seconds: number) => {
      const now = Date.now();
      const entry: WatchHistoryEntry = {
        movieId: movie.id,
        title: movie.title,
        country: movie.country,
        year: movie.year,
        duration: movie.duration,
        watchedSeconds: Math.max(0, Math.floor(seconds)),
        lastWatchedAtMs: now,
      };

      setHistoryEntries((prev) => {
        const next = [entry, ...prev.filter((item) => item.movieId !== movie.id)].slice(0, 100);
        localStorage.setItem('cineflix_history_v2', JSON.stringify(next));
        return next;
      });

      if (userProfile) {
        await recordWatchHistoryCloud(userProfile.uid, movie, seconds);
      }
    },
    [userProfile]
  );

  const openPlayer = (movieId: string) => {
    const movie = movieLookup.get(movieId);
    setDetailMovieId(null);
    setPlayerMovieId(movieId);
    if (movie) {
      const existing = historyEntries.find((h) => h.movieId === movieId);
      recordHistoryProgress(movie, existing?.watchedSeconds || 0);
    }
  };

  const handleRemoveHistoryItem = async (movieId: string) => {
    setHistoryEntries((prev) => {
      const next = prev.filter((item) => item.movieId !== movieId);
      localStorage.setItem('cineflix_history_v2', JSON.stringify(next));
      return next;
    });
    showToast('Item dihapus dari riwayat tonton');
    if (userProfile) {
      await removeHistoryItemCloud(userProfile.uid, movieId);
    }
  };

  const handleClearAllHistory = async () => {
    const ids = historyEntries.map((e) => e.movieId);
    setHistoryEntries([]);
    localStorage.removeItem('cineflix_history_v2');
    showToast('Seluruh riwayat tontonan dibersihkan');
    if (userProfile && ids.length > 0) {
      await clearAllHistoryCloud(userProfile.uid, ids);
    }
  };

  const handleApplyUpdate = () => {
    setSeenUpdateVersion(APP_VERSION);
    localStorage.setItem('cineflix_seen_version', APP_VERSION);
    if (needSwRefresh) {
      updateServiceWorker(true);
    } else {
      setUpdatesModalOpen(false);
      showToast(`CINEFLIX v${APP_VERSION} aktif!`);
    }
  };

  const handleCheckUpdates = () => {
    if (needSwRefresh) {
      showToast('Pembaruan baru siap diterapkan!', {
        actionLabel: 'Terapkan',
        onAction: handleApplyUpdate,
      });
    } else {
      showToast(`Anda menggunakan versi terbaru v${APP_VERSION}`);
    }
  };

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const results = fullCatalog.filter((m) => {
      if (watchlistOnly && !watchlist.includes(m.id)) return false;
      if (verifiedOnly && (!m.sources || m.sources.length === 0)) return false;
      if (filterGenre !== 'ALL' && !m.genres.includes(filterGenre)) return false;
      if (filterCountry !== 'ALL' && m.country !== filterCountry) return false;

      if (filterYear !== 'ALL') {
        if (filterYear === '2020s' && m.year < 2020) return false;
        if (filterYear === '2010s' && (m.year < 2010 || m.year > 2019)) return false;
        if (filterYear === '2000s' && (m.year < 2000 || m.year > 2009)) return false;
        if (filterYear === 'classic' && m.year >= 2000) return false;
      }

      if (q) {
        return (
          m.title.toLowerCase().includes(q) ||
          m.country.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.cast.toLowerCase().includes(q) ||
          String(m.year).includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q))
        );
      }
      return true;
    });

    if (filterSort === 'newest') {
      return [...results].sort((a, b) => b.year - a.year);
    }
    if (filterSort === 'rating') {
      return [...results].sort((a, b) => b.rating - a.rating);
    }
    return results;
  }, [
    fullCatalog,
    watchlistOnly,
    verifiedOnly,
    watchlist,
    filterGenre,
    filterCountry,
    filterYear,
    filterSort,
    searchQuery,
  ]);

  const activeDetailMovie = detailMovieId ? movieLookup.get(detailMovieId) ?? null : null;
  const activePlayerMovie = playerMovieId ? movieLookup.get(playerMovieId) ?? null : null;

  const activePlayerInitialSeconds = useMemo(() => {
    if (!activePlayerMovie) return 0;
    return (
      historyEntries.find((h) => h.movieId === activePlayerMovie.id)?.watchedSeconds || 0
    );
  }, [activePlayerMovie, historyEntries]);

  const similarMovies = useMemo(() => {
    if (!activeDetailMovie) return [];
    return fullCatalog
      .filter(
        (m) =>
          m.id !== activeDetailMovie.id &&
          (m.country === activeDetailMovie.country ||
            m.genres.some((g) => activeDetailMovie.genres.includes(g)))
      )
      .slice(0, 6);
  }, [activeDetailMovie, fullCatalog]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center">
        <div className="text-center space-y-2">
          <span className="font-display text-4xl text-[#E50914] tracking-wider">CINEFLIX</span>
          <p className="text-xs text-zinc-400">Menyinkronkan akun dan katalog film...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col">
      <Navbar
        activeSection={activeSection}
        searchQuery={searchQuery}
        watchlistCount={watchlist.length}
        historyCount={historyEntries.length}
        userProfile={userProfile}
        hasUpdateNotification={hasUnreadUpdate}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onNavigate={handleNavigate}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
        onOpenInstall={() => {
          if (isInstallable) {
            install();
          } else {
            setInstallModalOpen(true);
          }
        }}
        onOpenUpdates={() => setUpdatesModalOpen(true)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 pb-24">
        {activeSection === 'home' ? (
          <>
            <HeroBillboard
              featuredMovies={featuredMovies}
              activeIndex={heroIndex}
              watchlistIds={watchlist}
              onSelectSlide={setHeroIndex}
              onPlay={openPlayer}
              onOpenDetail={(id) => setDetailMovieId(id)}
              onToggleWatchlist={toggleWatchlist}
            />

            <div className="relative z-20 -mt-14 sm:-mt-20 space-y-10 sm:space-y-12">
              <ContinueWatchingRow
                entries={historyEntries}
                movieLookup={movieLookup}
                onPlay={openPlayer}
                onOpenHistoryList={() => handleNavigate('history')}
              />

              <Top10Row
                movies={top10Indonesia}
                onOpenDetail={(id) => setDetailMovieId(id)}
                onSeeAllIndonesia={() => handleNavigate('indonesia')}
              />

              <div className="space-y-10 sm:space-y-12">
                {homeRows.map((row) => (
                  <CategoryRow
                    key={row.title}
                    title={row.title}
                    movies={row.movies}
                    watchlistIds={watchlist}
                    likedIds={liked}
                    onExploreCategory={() => handleQuickPreset(row.country, row.genre)}
                    onPlay={openPlayer}
                    onOpenDetail={(id) => setDetailMovieId(id)}
                    onToggleWatchlist={toggleWatchlist}
                    onToggleLike={toggleLike}
                  />
                ))}
              </div>

              <section className="px-4 sm:px-8 lg:px-12 max-w-[1600px] mx-auto pt-4">
                <div className="rounded-xl bg-gradient-to-r from-zinc-900 via-[#1f1213] to-zinc-900 border border-zinc-800 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-2 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 text-[#E50914] text-xs font-bold uppercase tracking-wider">
                      <Database className="w-4 h-4" />
                      <span>Arsip Sinema Global & Nusantara Terlengkap</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                      Jelajahi Seluruh 15.480+ Koleksi Film Bioskop
                    </h3>
                    <p className="text-sm text-zinc-300 max-w-2xl">
                      Temukan ribuan film bioskop Indonesia, Hollywood, Korea Selatan, Jepang, India, Eropa, hingga klasik restorasi dengan filter negara, genre, tahun rilis, dan pemutar instan multi-server.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('catalog')}
                    className="shrink-0 px-7 py-3.5 rounded bg-[#E50914] hover:bg-[#f40612] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#E50914]/30 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <span>Buka Katalog 15.480+ Film</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </section>
            </div>
          </>
        ) : activeSection === 'history' ? (
          <WatchHistoryView
            entries={historyEntries}
            movieLookup={movieLookup}
            userProfile={userProfile}
            onSignIn={handleSignIn}
            onPlay={openPlayer}
            onOpenDetail={(id) => setDetailMovieId(id)}
            onRemoveItem={handleRemoveHistoryItem}
            onClearAll={handleClearAllHistory}
            onBrowseCatalog={() => handleNavigate('catalog')}
          />
        ) : (
          <CatalogExplore
            categoryTag={exploreMeta.tag}
            title={exploreMeta.title}
            searchQuery={searchQuery}
            filteredMovies={filteredMovies}
            renderedLimit={renderedLimit}
            filterGenre={filterGenre}
            filterCountry={filterCountry}
            filterYear={filterYear}
            filterSort={filterSort}
            verifiedOnly={verifiedOnly}
            watchlistIds={watchlist}
            likedIds={liked}
            onFilterGenreChange={(val) => {
              setFilterGenre(val);
              setRenderedLimit(40);
            }}
            onFilterCountryChange={(val) => {
              setFilterCountry(val);
              setRenderedLimit(40);
            }}
            onFilterYearChange={(val) => {
              setFilterYear(val);
              setRenderedLimit(40);
            }}
            onFilterSortChange={(val) => {
              setFilterSort(val);
              setRenderedLimit(40);
            }}
            onToggleVerifiedOnly={() => {
              setVerifiedOnly((prev) => !prev);
              setRenderedLimit(40);
            }}
            onResetFilters={handleResetFilters}
            onQuickPreset={handleQuickPreset}
            onLoadMore={() => setRenderedLimit((prev) => prev + 40)}
            onPlay={openPlayer}
            onOpenDetail={(id) => setDetailMovieId(id)}
            onToggleWatchlist={toggleWatchlist}
            onToggleLike={toggleLike}
          />
        )}
      </main>

      <footer className="border-t border-zinc-800/90 bg-[#0b0b0b] py-12 text-zinc-400 text-xs sm:text-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-3xl text-[#E50914] tracking-wider">CINEFLIX</span>
              <span className="text-xs text-zinc-300">
                15.480+ Film Bioskop · v{APP_VERSION}
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <button type="button" onClick={() => handleNavigate('history')} className="hover:text-white cursor-pointer">
                Riwayat Tonton
              </button>
              <button type="button" onClick={() => handleNavigate('indonesia')} className="hover:text-white cursor-pointer">
                Film Indonesia
              </button>
              <button type="button" onClick={() => handleNavigate('hollywood')} className="hover:text-white cursor-pointer">
                Hollywood
              </button>
              <button type="button" onClick={() => handleNavigate('korea')} className="hover:text-white cursor-pointer">
                Korea & Asia
              </button>
              <button type="button" onClick={() => setUpdatesModalOpen(true)} className="hover:text-white cursor-pointer">
                Pembaruan Aplikasi
              </button>
              <button type="button" onClick={() => setInstallModalOpen(true)} className="text-[#E50914] font-semibold hover:underline cursor-pointer">
                Build & Unduh APK
              </button>
            </div>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed">
            CineFlix menggabungkan kurasi sinema Indonesia & internasional dengan arsip film terbuka serta akun tersinkron email untuk pencatatan riwayat tontonan dan daftar favorit.
          </p>
        </div>
      </footer>

      <DetailModal
        movie={activeDetailMovie}
        similarMovies={similarMovies}
        isSaved={activeDetailMovie ? watchlist.includes(activeDetailMovie.id) : false}
        isLiked={activeDetailMovie ? liked.includes(activeDetailMovie.id) : false}
        onClose={() => setDetailMovieId(null)}
        onPlay={openPlayer}
        onSelectSimilar={(id) => setDetailMovieId(id)}
        onToggleWatchlist={toggleWatchlist}
        onToggleLike={toggleLike}
      />

      <PlayerModal
        movie={activePlayerMovie}
        initialSeconds={activePlayerInitialSeconds}
        onClose={() => setPlayerMovieId(null)}
        onNotify={showToast}
        onProgressUpdate={recordHistoryProgress}
      />

      <AppUpdatesModal
        isOpen={updatesModalOpen}
        updates={APP_UPDATES}
        hasPendingSwUpdate={needSwRefresh}
        hasUnreadUpdate={hasUnreadUpdate}
        onClose={() => {
          setUpdatesModalOpen(false);
          setSeenUpdateVersion(APP_VERSION);
          localStorage.setItem('cineflix_seen_version', APP_VERSION);
        }}
        onApplyUpdate={handleApplyUpdate}
        onCheckUpdates={handleCheckUpdates}
      />

      <InstallAppModal
        isOpen={installModalOpen}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onClose={() => setInstallModalOpen(false)}
        onTriggerPWAInstall={install}
      />

      {!isOnline && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xl">
          <WifiOff className="w-4 h-4" />
          <span>Mode Offline — Menampilkan data tersimpan</span>
        </div>
      )}

      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto px-4 py-2.5 rounded bg-zinc-900 border border-zinc-700 text-xs sm:text-sm font-semibold text-white shadow-2xl flex items-center gap-3"
          >
            {toast.actionLabel && <BellRing className="w-4 h-4 text-[#E50914] shrink-0" />}
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={toast.onAction}
                className="px-2.5 py-1 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
