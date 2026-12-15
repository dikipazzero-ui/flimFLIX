import React from 'react';
import { CheckCircle2, Clock, Film, Info, LogIn, Play, Trash2 } from 'lucide-react';
import type { Movie, UserProfileData, WatchHistoryEntry } from '../types/movie';
import { MoviePosterImg } from './MoviePosterImg';

interface WatchHistoryViewProps {
  entries: WatchHistoryEntry[];
  movieLookup: Map<string, Movie>;
  userProfile: UserProfileData | null;
  onSignIn: () => void;
  onPlay: (movieId: string) => void;
  onOpenDetail: (movieId: string) => void;
  onRemoveItem: (movieId: string) => void;
  onClearAll: () => void;
  onBrowseCatalog: () => void;
}

function formatWatchedTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function formatDateId(ms: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Baru saja';
  }
}

export const WatchHistoryView: React.FC<WatchHistoryViewProps> = ({
  entries,
  movieLookup,
  userProfile,
  onSignIn,
  onPlay,
  onOpenDetail,
  onRemoveItem,
  onClearAll,
  onBrowseCatalog,
}) => {
  return (
    <section className="pt-28 sm:pt-32 px-4 sm:px-8 lg:px-12 max-w-[1600px] mx-auto space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#E50914] uppercase tracking-wider mb-1">
            <Clock className="w-4 h-4" />
            <span>Daftar Riwayat Tonton</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
            Riwayat Tontonan Anda
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {userProfile
              ? `Tersinkronisasi otomatis ke akun email ${userProfile.email}`
              : 'Masuk dengan akun email Anda agar seluruh riwayat tontonan tersimpan otomatis.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!userProfile && (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk Akun Email</span>
            </button>
          )}
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs sm:text-sm font-semibold text-zinc-200 flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hapus Semua Riwayat</span>
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="py-20 text-center bg-[#181818] border border-zinc-800 rounded-xl px-4 space-y-4">
          <Film className="w-12 h-12 text-zinc-500 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white">Belum ada riwayat tontonan</h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto">
              Mulai putar film dari beranda atau katalog. Setiap judul yang Anda tonton akan langsung tercatat dalam daftar riwayat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="px-5 py-2.5 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-sm font-bold cursor-pointer transition-colors"
          >
            Jelajahi Film Bioskop
          </button>
        </div>
      ) : (
        <div className="divide-y divide-zinc-800/90 bg-[#181818] border border-zinc-800 rounded-xl overflow-hidden">
          {entries.map((entry) => {
            const movie = movieLookup.get(entry.movieId);

            return (
              <div
                key={entry.movieId}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#202020] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0 flex-1">
                  {movie && (
                    <div
                      onClick={() => onPlay(entry.movieId)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onPlay(entry.movieId);
                        }
                      }}
                      className="relative w-full sm:w-48 aspect-video rounded-md overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0 cursor-pointer group"
                    >
                      <MoviePosterImg movie={movie} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center">
                          <Play className="w-5 h-5 fill-black ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-zinc-700">
                        <div
                          className="h-full bg-[#E50914]"
                          style={{
                            width: `${Math.min(100, Math.max(8, Math.round((entry.watchedSeconds / 5400) * 100)))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        onClick={() => onOpenDetail(entry.movieId)}
                        className="text-base sm:text-lg font-bold text-white hover:text-[#E50914] cursor-pointer truncate"
                      >
                        {entry.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 tabular-nums">
                      <span>{entry.country}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>Progres: {formatWatchedTime(entry.watchedSeconds)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5">
                      <span className="text-zinc-500">
                        Ditonton {formatDateId(entry.lastWatchedAtMs)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Gratis · Tonton Penuh</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlay(entry.movieId)}
                    className="px-4 py-2 rounded bg-white hover:bg-zinc-200 text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-black" />
                    <span>Lanjutkan</span>
                  </button>

                  {movie && (
                    <button
                      type="button"
                      onClick={() => onOpenDetail(entry.movieId)}
                      title="Detail Film"
                      aria-label={`Detail ${entry.title}`}
                      className="p-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer transition-colors"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveItem(entry.movieId)}
                    title="Hapus dari Riwayat"
                    aria-label={`Hapus ${entry.title} dari riwayat`}
                    className="p-2 rounded bg-zinc-800 hover:bg-red-900/60 text-zinc-300 hover:text-white cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
