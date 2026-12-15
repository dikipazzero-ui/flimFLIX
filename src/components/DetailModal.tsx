import React from 'react';
import { Check, CheckCircle2, Play, Plus, ThumbsUp, X } from 'lucide-react';
import type { Movie } from '../types/movie';
import { MoviePosterImg } from './MoviePosterImg';

interface DetailModalProps {
  movie: Movie | null;
  similarMovies: Movie[];
  isSaved: boolean;
  isLiked: boolean;
  onClose: () => void;
  onPlay: (movieId: string) => void;
  onSelectSimilar: (movieId: string) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleLike: (movieId: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  movie,
  similarMovies,
  isSaved,
  isLiked,
  onClose,
  onPlay,
  onSelectSimilar,
  onToggleWatchlist,
  onToggleLike,
}) => {
  if (!movie) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={movie.title}
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center">
        <div
          className="relative w-full max-w-4xl bg-[#181818] rounded-xl shadow-2xl overflow-hidden border border-zinc-800 my-4"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail film"
            className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-[#181818]/90 hover:bg-zinc-700 text-white flex items-center justify-center border border-zinc-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative w-full aspect-video max-h-[430px] bg-black overflow-hidden">
            <MoviePosterImg
              movie={movie}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#181818]/90 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-300">
                <span className="font-display text-xl text-[#E50914] font-bold">C</span>
                <span>{movie.source}</span>
              </div>

              <h2 className="font-display text-3xl sm:text-5xl text-white tracking-wide uppercase drop-shadow [text-wrap:balance]">
                {movie.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlay(movie.id);
                  }}
                  className="flex items-center gap-2 px-6 py-2.5 rounded bg-white hover:bg-white/85 text-black font-bold text-sm sm:text-base transition-colors cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-black" />
                  <span>Putar Sekarang</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 px-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Gratis · Tonton Penuh</span>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(movie.id)}
                  title={isSaved ? 'Tersimpan di Daftar Saya' : 'Tambah ke Daftar Saya'}
                  aria-label={isSaved ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
                  className="w-10 h-10 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isSaved ? <Check className="w-5 h-5 text-emerald-400" /> : <Plus className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLike(movie.id)}
                  title={isLiked ? 'Batal Suka' : 'Suka Film Ini'}
                  aria-label={isLiked ? 'Batal Suka' : 'Suka Film Ini'}
                  className="w-10 h-10 rounded-full bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ThumbsUp className={`w-4 h-4 ${isLiked ? 'text-[#E50914] fill-[#E50914]' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold tabular-nums text-zinc-300">
                  <span className="text-emerald-400 font-bold">{movie.match}% Cocok</span>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span>{movie.year}</span>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span className="text-zinc-200">{movie.age}</span>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span>{movie.duration}</span>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span>HD / 4K</span>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span>{movie.country}</span>
                </div>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                  {movie.synopsis}
                </p>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div>
                  <span className="text-zinc-400">Pemeran: </span>
                  <span className="text-zinc-100">{movie.cast}</span>
                </div>
                <div>
                  <span className="text-zinc-400">Sutradara: </span>
                  <span className="text-zinc-100">{movie.director}</span>
                </div>
                <div>
                  <span className="text-zinc-400">Genre: </span>
                  <span className="text-zinc-100">{movie.genres.join(', ')}</span>
                </div>
                <div>
                  <span className="text-zinc-400">Sumber Video: </span>
                  <span className="text-emerald-400 font-medium">{movie.source}</span>
                </div>
                {movie.sources && movie.sources.length > 0 && (
                  <div>
                    <span className="text-zinc-400">Tersedia di: </span>
                    <span className="text-zinc-100">
                      {movie.sources.map((s) => s.label).join(' · ')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-6">
              <h3 className="text-lg font-bold text-white mb-4">Film Serupa Lainnya</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {similarMovies.map((sim) => (
                  <div
                    key={sim.id}
                    onClick={() => onSelectSimilar(sim.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectSimilar(sim.id);
                      }
                    }}
                    className="bg-[#232323] hover:bg-[#2b2b2b] rounded-md overflow-hidden cursor-pointer border border-zinc-800 transition-colors flex flex-col"
                  >
                    <div className="relative aspect-video bg-zinc-900">
                      <MoviePosterImg movie={sim} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 space-y-1.5 flex-1">
                      <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                        <span className="text-emerald-400">{sim.match}% Cocok</span>
                        <span className="text-zinc-400">{sim.year}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white line-clamp-1">{sim.title}</h4>
                      <p className="text-xs text-zinc-400 line-clamp-2">{sim.synopsis}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
