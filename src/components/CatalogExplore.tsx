import React from 'react';
import { ExternalLink, Film, PlusCircle, SearchX } from 'lucide-react';
import type { Movie, SortOption, YearEraFilter } from '../types/movie';
import { MovieCard } from './MovieCard';

interface QuickPresetOptions {
  year?: YearEraFilter;
  verifiedOnly?: boolean;
  label?: string;
}

interface CatalogExploreProps {
  categoryTag: string;
  title: string;
  searchQuery: string;
  filteredMovies: Movie[];
  renderedLimit: number;
  filterGenre: string;
  filterCountry: string;
  filterYear: YearEraFilter;
  filterSort: SortOption;
  verifiedOnly: boolean;
  watchlistIds: string[];
  likedIds: string[];
  onFilterGenreChange: (value: string) => void;
  onFilterCountryChange: (value: string) => void;
  onFilterYearChange: (value: YearEraFilter) => void;
  onFilterSortChange: (value: SortOption) => void;
  onToggleVerifiedOnly: () => void;
  onResetFilters: () => void;
  onQuickPreset: (country: string, genre: string, options?: QuickPresetOptions) => void;
  onLoadMore: () => void;
  onPlay: (movieId: string) => void;
  onOpenDetail: (movieId: string) => void;
  onToggleWatchlist: (movieId: string) => void;
  onToggleLike: (movieId: string) => void;
}

const QUICK_PRESETS: Array<{
  label: string;
  country: string;
  genre: string;
  year?: YearEraFilter;
  verifiedOnly?: boolean;
}> = [
  { label: 'Film Indonesia', country: 'Indonesia', genre: 'ALL' },
  {
    label: 'Film Lawas & TV Indonesia',
    country: 'Indonesia',
    genre: 'ALL',
    year: 'classic',
    verifiedOnly: true,
  },
  {
    label: 'Warkop & Komedi Klasik',
    country: 'Indonesia',
    genre: 'Komedi',
    verifiedOnly: true,
  },
  { label: 'Horor Terseram', country: 'ALL', genre: 'Horror & Thriller' },
  { label: 'Aksi & Bela Diri', country: 'ALL', genre: 'Action & Laga' },
  { label: 'Sinema Korea', country: 'Korea Selatan', genre: 'ALL' },
  { label: 'Anime Jepang', country: 'Jepang', genre: 'Anime & Animasi' },
  { label: 'Bollywood Hits', country: 'India', genre: 'Bollywood' },
  { label: 'Arsip Klasik HD', country: 'ALL', genre: 'Klasik Restorasi' },
];

export const CatalogExplore: React.FC<CatalogExploreProps> = ({
  categoryTag,
  title,
  searchQuery,
  filteredMovies,
  renderedLimit,
  filterGenre,
  filterCountry,
  filterYear,
  filterSort,
  verifiedOnly,
  watchlistIds,
  likedIds,
  onFilterGenreChange,
  onFilterCountryChange,
  onFilterYearChange,
  onFilterSortChange,
  onToggleVerifiedOnly,
  onResetFilters,
  onQuickPreset,
  onLoadMore,
  onPlay,
  onOpenDetail,
  onToggleWatchlist,
  onToggleLike,
}) => {
  const total = filteredMovies.length;
  const visibleSlice = filteredMovies.slice(0, renderedLimit);
  const ytSearchQuery = searchQuery.trim()
    ? `${searchQuery.trim()} full movie indonesia`
    : 'film indonesia full movie resmi';
  const ytSearchHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    ytSearchQuery
  )}`;

  return (
    <section className="pt-28 sm:pt-32 px-4 sm:px-8 lg:px-12 max-w-[1600px] mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#E50914] uppercase tracking-wider mb-1">
            <Film className="w-4 h-4" />
            <span>{categoryTag}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white [text-wrap:balance]">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 tabular-nums">
            Menampilkan <strong className="text-white">{total.toLocaleString('id-ID')}</strong> film bioskop siap tonton dari arsip global &amp; nusantara.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterGenre}
            onChange={(e) => onFilterGenreChange(e.target.value)}
            aria-label="Filter kategori atau genre"
            className="bg-zinc-900 border border-zinc-700 text-xs sm:text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-white cursor-pointer"
          >
            <option value="ALL">Semua Kategori / Genre</option>
            <option value="Film Indonesia">Film Indonesia</option>
            <option value="Action & Laga">Action & Laga</option>
            <option value="Horror & Thriller">Horror & Thriller</option>
            <option value="Drama & Romansa">Drama & Romansa</option>
            <option value="Sci-Fi & Fantasi">Sci-Fi & Fantasi</option>
            <option value="Komedi">Komedi</option>
            <option value="Anime & Animasi">Anime & Animasi</option>
            <option value="Korea & Asia">Korea & Asia</option>
            <option value="Bollywood">Bollywood</option>
            <option value="Klasik Restorasi">Klasik Restorasi</option>
          </select>

          <select
            value={filterCountry}
            onChange={(e) => onFilterCountryChange(e.target.value)}
            aria-label="Filter negara"
            className="bg-zinc-900 border border-zinc-700 text-xs sm:text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-white cursor-pointer"
          >
            <option value="ALL">Semua Negara</option>
            <option value="Indonesia">Indonesia</option>
            <option value="Amerika Serikat">Amerika Serikat</option>
            <option value="Korea Selatan">Korea Selatan</option>
            <option value="Jepang">Jepang</option>
            <option value="India">India</option>
            <option value="Inggris">Inggris</option>
            <option value="Prancis">Prancis</option>
            <option value="Hong Kong">Hong Kong</option>
            <option value="Thailand">Thailand</option>
            <option value="Jerman">Jerman</option>
            <option value="Belanda">Belanda</option>
          </select>

          <select
            value={filterYear}
            onChange={(e) => onFilterYearChange(e.target.value as YearEraFilter)}
            aria-label="Filter tahun rilis"
            className="bg-zinc-900 border border-zinc-700 text-xs sm:text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-white cursor-pointer"
          >
            <option value="ALL">Semua Tahun Rilis</option>
            <option value="2020s">2020 – 2026 (Terbaru)</option>
            <option value="2010s">2010 – 2019</option>
            <option value="2000s">2000 – 2009</option>
            <option value="classic">Klasik (Sebelum 2000)</option>
          </select>

          <select
            value={filterSort}
            onChange={(e) => onFilterSortChange(e.target.value as SortOption)}
            aria-label="Urutkan film"
            className="bg-zinc-900 border border-zinc-700 text-xs sm:text-sm text-white rounded px-3 py-2 focus:outline-none focus:border-white cursor-pointer"
          >
            <option value="popular">Urutkan: Terpopuler</option>
            <option value="newest">Urutkan: Terbaru</option>
            <option value="rating">Urutkan: Rating Tertinggi</option>
          </select>

          <button
            type="button"
            onClick={onResetFilters}
            className="px-3.5 py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-xs sm:text-sm text-zinc-200 border border-zinc-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4">
        <button
          type="button"
          onClick={onToggleVerifiedOnly}
          className={`px-3.5 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            verifiedOnly
              ? 'bg-emerald-600 text-white'
              : 'bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-emerald-700/60'
          }`}
        >
          Tontonan Asli (YouTube &amp; Film Penuh)
        </button>

        {QUICK_PRESETS.map((preset) => {
          const isSelected =
            filterCountry === preset.country &&
            filterGenre === preset.genre &&
            (preset.year ? filterYear === preset.year : filterYear === 'ALL');
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                onQuickPreset(preset.country, preset.genre, {
                  year: preset.year,
                  verifiedOnly: preset.verifiedOnly,
                  label: preset.label,
                })
              }
              className={`px-3.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#E50914] text-white'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700'
              }`}
            >
              {preset.label}
            </button>
          );
        })}

        <a
          href={ytSearchHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded text-xs font-semibold whitespace-nowrap shrink-0 bg-zinc-900 hover:bg-zinc-800 text-red-400 border border-red-800/60 transition-colors inline-flex items-center gap-1.5"
        >
          <span>Cari di YouTube</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {total === 0 ? (
        <div className="py-20 text-center bg-zinc-900/50 border border-zinc-800 rounded-xl my-6 px-4">
          <SearchX className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Tidak ditemukan film yang cocok</h3>
          <p className="text-sm text-zinc-400 mt-1 mb-5">
            Coba gunakan kata kunci judul lain, atur ulang filter, atau cari langsung di YouTube.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onResetFilters}
              className="px-5 py-2.5 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-sm font-bold cursor-pointer transition-colors"
            >
              Tampilkan Semua 15.480+ Film
            </button>
            <a
              href={ytSearchHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Cari Langsung di YouTube</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5 pt-2">
            {visibleSlice.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                compact
                isSaved={watchlistIds.includes(movie.id)}
                isLiked={likedIds.includes(movie.id)}
                onPlay={onPlay}
                onOpenDetail={onOpenDetail}
                onToggleWatchlist={onToggleWatchlist}
                onToggleLike={onToggleLike}
              />
            ))}
          </div>

          {visibleSlice.length < total && (
            <div className="mt-10 flex flex-col items-center gap-3">
              <p className="text-xs text-zinc-400 tabular-nums">
                Menampilkan <strong className="text-white">{visibleSlice.length.toLocaleString('id-ID')}</strong> dari{' '}
                <strong className="text-white">{total.toLocaleString('id-ID')}</strong> judul film
              </p>
              <button
                type="button"
                onClick={onLoadMore}
                className="px-8 py-3 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 text-white font-bold text-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#E50914]" />
                <span>Muat 40 Film Berikutnya</span>
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
