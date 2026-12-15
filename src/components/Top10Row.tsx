import React from 'react';
import { ChevronRight, Play } from 'lucide-react';
import type { Movie } from '../types/movie';
import { MoviePosterImg } from './MoviePosterImg';

interface Top10RowProps {
  movies: Movie[];
  onOpenDetail: (movieId: string) => void;
  onSeeAllIndonesia: () => void;
}

export const Top10Row: React.FC<Top10RowProps> = ({
  movies,
  onOpenDetail,
  onSeeAllIndonesia,
}) => {
  return (
    <section className="px-4 sm:px-8 lg:px-12 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-3 gap-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-white">
            Top 10 Film Indonesia Hari Ini
          </h2>
          <span className="hidden sm:inline text-xs font-semibold text-[#E50914] uppercase tracking-wider">
            Nusantara
          </span>
        </div>
        <button
          type="button"
          onClick={onSeeAllIndonesia}
          className="text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <span>Lihat Semua</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar pb-4 pt-2">
        {movies.map((movie, idx) => {
          const rank = idx + 1;
          return (
            <div
              key={movie.id}
              onClick={() => onOpenDetail(movie.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenDetail(movie.id);
                }
              }}
              className="group relative flex items-end shrink-0 cursor-pointer select-none pl-2"
            >
              <span className="top10-number text-[125px] sm:text-[155px] font-black -mr-5 z-0 group-hover:scale-105 transition-transform">
                {rank}
              </span>
              <div className="relative z-10 w-[195px] sm:w-[230px] aspect-video rounded-md overflow-hidden border border-zinc-700/80 shadow-xl group-hover:scale-105 transition-transform bg-zinc-900">
                <MoviePosterImg movie={movie} className="w-full h-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-2.5 pt-5 pb-1.5">
                  <p className="text-[11px] font-bold text-white truncate drop-shadow">
                    {movie.title}
                  </p>
                </div>
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 fill-black ml-0.5" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
