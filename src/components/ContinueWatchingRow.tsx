import React from 'react';
import { ChevronRight, Play } from 'lucide-react';
import type { Movie, WatchHistoryEntry } from '../types/movie';
import { MoviePosterImg } from './MoviePosterImg';

interface ContinueWatchingRowProps {
  entries: WatchHistoryEntry[];
  movieLookup: Map<string, Movie>;
  onPlay: (movieId: string) => void;
  onOpenHistoryList: () => void;
}

export const ContinueWatchingRow: React.FC<ContinueWatchingRowProps> = ({
  entries,
  movieLookup,
  onPlay,
  onOpenHistoryList,
}) => {
  if (entries.length === 0) return null;

  return (
    <section className="px-4 sm:px-8 lg:px-12 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-3 gap-4">
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-white">
          Lanjutkan Menonton untuk Anda
        </h2>
        <button
          type="button"
          onClick={onOpenHistoryList}
          className="text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1"
        >
          <span>Daftar Riwayat Tonton</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-4">
        {entries.slice(0, 10).map((entry) => {
          const movie = movieLookup.get(entry.movieId);
          if (!movie) return null;
          const pct = Math.min(100, Math.max(8, Math.round((entry.watchedSeconds / 5400) * 100)));

          return (
            <div
              key={entry.movieId}
              onClick={() => onPlay(entry.movieId)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPlay(entry.movieId);
                }
              }}
              className="group w-[220px] sm:w-[250px] shrink-0 bg-[#181818] border border-zinc-800 hover:border-zinc-500 rounded-md overflow-hidden cursor-pointer transition-colors"
            >
              <div className="relative aspect-video bg-zinc-900">
                <MoviePosterImg movie={movie} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-black ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1 bg-zinc-700">
                  <div className="h-full bg-[#E50914]" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div className="p-2.5">
                <h4 className="text-xs font-bold text-white truncate">{movie.title}</h4>
                <p className="text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                  {movie.country} · {movie.year} · {entry.watchedSeconds}d ditonton
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
