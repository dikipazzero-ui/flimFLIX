import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Movie } from '../types/movie';
import { MovieCard } from './MovieCard';

interface CategoryRowProps {
  title: string;
  movies: Movie[];
  watchlistIds: string[];
  likedIds: string[];
  onExploreCategory: () => void;
  onPlay: (movieId: string) => void;
  onOpenDetail: (movieId: string) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleLike: (movieId: string) => void;
}

export const CategoryRow: React.FC<CategoryRowProps> = ({
  title,
  movies,
  watchlistIds,
  likedIds,
  onExploreCategory,
  onPlay,
  onOpenDetail,
  onToggleWatchlist,
  onToggleLike,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className="px-4 sm:px-8 lg:px-12 max-w-[1600px] mx-auto group/row">
      <div className="flex items-center justify-between mb-3 gap-4">
        <button
          type="button"
          onClick={onExploreCategory}
          className="text-left text-lg sm:text-xl lg:text-2xl font-bold text-white hover:text-zinc-200 cursor-pointer flex items-center gap-2.5 min-w-0"
        >
          <span className="truncate">{title}</span>
          <span className="text-xs font-semibold text-[#E50914] opacity-80 group-hover/row:opacity-100 whitespace-nowrap shrink-0">
            Jelajahi Semua ›
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollTrack(-600)}
            aria-label={`Geser kiri ${title}`}
            className="p-1.5 rounded bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(600)}
            aria-label={`Geser kanan ${title}`}
            className="p-1.5 rounded bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-4 pt-1 scroll-smooth"
      >
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            isSaved={watchlistIds.includes(movie.id)}
            isLiked={likedIds.includes(movie.id)}
            onPlay={onPlay}
            onOpenDetail={onOpenDetail}
            onToggleWatchlist={onToggleWatchlist}
            onToggleLike={onToggleLike}
          />
        ))}
      </div>
    </section>
  );
};
