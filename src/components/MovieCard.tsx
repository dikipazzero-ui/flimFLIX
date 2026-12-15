import React from 'react';
import { Check, ChevronDown, Play, Plus, ThumbsUp } from 'lucide-react';
import type { Movie } from '../types/movie';
import { MoviePosterImg } from './MoviePosterImg';

interface MovieCardProps {
  movie: Movie;
  isSaved: boolean;
  isLiked: boolean;
  compact?: boolean;
  onPlay: (movieId: string) => void;
  onOpenDetail: (movieId: string) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleLike: (movieId: string) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  isSaved,
  isLiked,
  compact = false,
  onPlay,
  onOpenDetail,
  onToggleWatchlist,
  onToggleLike,
}) => {
  return (
    <article
      className={`cinema-card group relative rounded-md overflow-hidden bg-[#181818] border border-zinc-800/80 flex flex-col ${
        compact ? 'w-full' : 'w-[235px] sm:w-[275px] shrink-0'
      }`}
    >
      <div
        onClick={() => onOpenDetail(movie.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetail(movie.id);
          }
        }}
        className="relative aspect-video w-full overflow-hidden bg-zinc-900 cursor-pointer"
      >
        <MoviePosterImg movie={movie} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlay(movie.id);
            }}
            aria-label={`Putar ${movie.title}`}
            className="w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-2xl hover:scale-110 transition-transform cursor-pointer"
          >
            <Play className="w-5 h-5 fill-black ml-0.5" />
          </button>
        </div>
      </div>

      <div className="p-3 bg-[#181818] flex-1 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPlay(movie.id)}
              title="Putar"
              aria-label={`Putar ${movie.title}`}
              className="w-8 h-8 rounded-full bg-white hover:bg-zinc-200 text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-black ml-0.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleWatchlist(movie.id)}
              title={isSaved ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
              aria-label={isSaved ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
              className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-500 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isSaved ? <Check className="w-4 h-4 text-emerald-400" /> : <Plus className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onToggleLike(movie.id)}
              title={isLiked ? 'Batal Suka' : 'Suka'}
              aria-label={isLiked ? 'Batal Suka' : 'Suka'}
              className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-500 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'text-[#E50914] fill-[#E50914]' : ''}`} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(movie.id)}
            title="Selengkapnya"
            aria-label={`Detail ${movie.title}`}
            className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-600 text-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        <h3
          onClick={() => onOpenDetail(movie.id)}
          className="font-bold text-sm text-white hover:text-[#E50914] cursor-pointer line-clamp-1 transition-colors"
        >
          {movie.title}
        </h3>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-zinc-400">
          <span className="text-emerald-400 font-bold">{movie.match}% Cocok</span>
          <span aria-hidden="true">·</span>
          <span className="text-zinc-200">{movie.age}</span>
          <span aria-hidden="true">·</span>
          <span>{movie.year}</span>
          <span aria-hidden="true">·</span>
          <span>{movie.duration}</span>
        </div>

        <p className="text-[11px] text-zinc-400 truncate flex items-center gap-1.5">
          {movie.contentKind === 'full-movie' && (
            <span className="text-emerald-400 font-semibold shrink-0">Film Penuh</span>
          )}
          {movie.contentKind === 'official-trailer' && (
            <span className="text-sky-400 font-semibold shrink-0">YouTube Resmi</span>
          )}
          {movie.contentKind && movie.contentKind !== 'catalog-preview' && (
            <span aria-hidden="true" className="text-zinc-600">·</span>
          )}
          <span className="truncate">
            {movie.country} · {movie.genres.join(' · ')}
          </span>
        </p>
      </div>
    </article>
  );
};
