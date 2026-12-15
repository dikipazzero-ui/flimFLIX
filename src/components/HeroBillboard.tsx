import React from 'react';
import { Check, Info, Play, Plus } from 'lucide-react';
import type { Movie } from '../types/movie';
import { MoviePosterImg } from './MoviePosterImg';

interface HeroBillboardProps {
  featuredMovies: Movie[];
  activeIndex: number;
  watchlistIds: string[];
  onSelectSlide: (idx: number) => void;
  onPlay: (movieId: string) => void;
  onOpenDetail: (movieId: string) => void;
  onToggleWatchlist: (movieId: string) => void;
}

export const HeroBillboard: React.FC<HeroBillboardProps> = ({
  featuredMovies,
  activeIndex,
  watchlistIds,
  onSelectSlide,
  onPlay,
  onOpenDetail,
  onToggleWatchlist,
}) => {
  const movie = featuredMovies[activeIndex] || featuredMovies[0];
  if (!movie) return null;

  const isSaved = watchlistIds.includes(movie.id);

  return (
    <section className="relative w-full h-[80vh] sm:h-[84vh] min-h-[520px] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <MoviePosterImg
          movie={movie}
          variant="hero"
          loading="eager"
          className="w-full h-full object-cover object-center transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-black/50" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 w-full pt-16">
        <div className="max-w-xl lg:max-w-2xl space-y-4 sm:space-y-5">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-widest text-zinc-200 uppercase">
            <span className="font-display text-xl sm:text-2xl text-[#E50914] font-bold">C</span>
            <span>Film Bioskop Pilihan</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white uppercase leading-[0.98] drop-shadow-2xl [text-wrap:balance]">
            {movie.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold tabular-nums">
            <span className="text-[#E50914] font-extrabold">
              {movie.topRank ? `#${movie.topRank} di Indonesia Hari Ini` : `Populer di ${movie.country}`}
            </span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-emerald-400 font-bold">{movie.match}% Cocok</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-200">{movie.year}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-200">{movie.age}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-200">{movie.duration}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-300">4K Ultra HD</span>
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-zinc-200 line-clamp-3 leading-relaxed drop-shadow max-w-xl">
            {movie.synopsis}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onPlay(movie.id)}
              className="flex items-center justify-center gap-2 px-6 sm:px-8 py-2.5 sm:py-3 rounded bg-white hover:bg-white/85 text-black font-bold text-sm sm:text-base transition-colors cursor-pointer shadow-xl"
            >
              <Play className="w-5 h-5 fill-black" />
              <span>Putar</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenDetail(movie.id)}
              className="flex items-center justify-center gap-2 px-6 sm:px-7 py-2.5 sm:py-3 rounded bg-zinc-700/80 hover:bg-zinc-600/80 text-white font-bold text-sm sm:text-base backdrop-blur-md transition-colors cursor-pointer"
            >
              <Info className="w-5 h-5" />
              <span>Selengkapnya</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleWatchlist(movie.id)}
              aria-label={isSaved ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
              title={isSaved ? 'Tersimpan di Daftar Saya' : 'Tambah ke Daftar Saya'}
              className="w-11 h-11 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-500 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isSaved ? <Check className="w-5 h-5 text-emerald-400" /> : <Plus className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-4 absolute right-8 bottom-20 z-20">
        <div className="flex items-center gap-1.5">
          {featuredMovies.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSlide(idx)}
              aria-label={`Pilih slide ${idx + 1}: ${item.title}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === activeIndex ? 'w-6 bg-[#E50914]' : 'w-2 bg-zinc-500 hover:bg-zinc-300'
              }`}
            />
          ))}
        </div>
        <div className="bg-zinc-900/85 border border-zinc-700 px-3.5 py-1 text-xs font-semibold text-zinc-200 rounded backdrop-blur-sm">
          {movie.age}
        </div>
      </div>
    </section>
  );
};
