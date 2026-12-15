import React, { useEffect, useState } from 'react';
import type { Movie } from '../types/movie';
import {
  generatePosterArtwork,
  getMovieThumbnail,
  getMovieYouTubeId,
} from '../data/movies';

interface MoviePosterImgProps {
  movie: Movie;
  variant?: 'card' | 'hero';
  alt?: string;
  loading?: 'lazy' | 'eager';
  className?: string;
}

export const MoviePosterImg: React.FC<MoviePosterImgProps> = ({
  movie,
  variant = 'card',
  alt,
  loading = 'lazy',
  className = 'w-full h-full object-cover',
}) => {
  const primarySrc = getMovieThumbnail(movie, variant);
  const [src, setSrc] = useState<string>(primarySrc);

  useEffect(() => {
    setSrc(getMovieThumbnail(movie, variant));
  }, [movie.id, variant]);

  const handleError = () => {
    const ytId = getMovieYouTubeId(movie);
    const hqUrl = ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null;
    if (hqUrl && src !== hqUrl && src.includes('sddefault')) {
      setSrc(hqUrl);
      return;
    }
    const fallback = generatePosterArtwork(movie);
    if (src !== fallback) {
      setSrc(fallback);
    }
  };

  return (
    <img
      src={src}
      alt={alt ?? movie.title}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
};
