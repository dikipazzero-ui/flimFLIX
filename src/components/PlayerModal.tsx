import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FastForward,
  Film,
  Loader2,
  X,
} from 'lucide-react';
import type { Movie } from '../types/movie';
import { getMovieThumbnail, VERIFIED_PLAYABLE_STREAMS } from '../data/movies';

interface PlayerModalProps {
  movie: Movie | null;
  initialSeconds?: number;
  onClose: () => void;
  onNotify: (message: string) => void;
  onProgressUpdate: (movie: Movie, seconds: number) => void;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({
  movie,
  initialSeconds = 0,
  onClose,
  onNotify,
  onProgressUpdate,
}) => {
  const [serverIdx, setServerIdx] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isBuffering, setIsBuffering] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedSecRef = useRef(0);
  const failedServersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    setServerIdx(0);
    failedServersRef.current = new Set();
    setIsBuffering(true);
    setElapsedSeconds(initialSeconds);
    lastSavedSecRef.current = initialSeconds;
  }, [movie?.id, initialSeconds]);

  const streamPool = movie
    ? movie.sources && movie.sources.length > 0
      ? movie.sources
      : VERIFIED_PLAYABLE_STREAMS[movie.streamKey] || VERIFIED_PLAYABLE_STREAMS.action_hd
    : VERIFIED_PLAYABLE_STREAMS.action_hd;
  const currentStream = streamPool[serverIdx % streamPool.length];
  const isEmbedStream = currentStream.type === 'youtube' || currentStream.type === 'embed';

  // Auto-failover if an MP4 server stalls for >7 seconds without playing
  useEffect(() => {
    if (!movie || currentStream.type !== 'mp4' || !isBuffering) return;
    const stallTimer = window.setTimeout(() => {
      if (failedServersRef.current.size >= streamPool.length - 1) return;
      failedServersRef.current.add(serverIdx);
      const nextIdx = (serverIdx + 1) % streamPool.length;
      setServerIdx(nextIdx);
      onNotify(
        `Koneksi lambat, beralih otomatis ke ${streamPool[nextIdx]?.label || `Server ${nextIdx + 1}`}...`
      );
    }, 7000);
    return () => window.clearTimeout(stallTimer);
  }, [movie, currentStream.type, isBuffering, serverIdx, streamPool, onNotify]);

  // Track elapsed seconds for YouTube / embed iframe servers without any time limit
  useEffect(() => {
    if (!movie || !isEmbedStream) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next - lastSavedSecRef.current >= 5) {
          lastSavedSecRef.current = next;
          onProgressUpdate(movie, next);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isEmbedStream, movie, onProgressUpdate]);

  if (!movie) return null;

  const thumbnail = getMovieThumbnail(movie);
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${movie.title} ${movie.year}`
  )}`;

  const handleServerSwitch = (idx: number) => {
    setIsBuffering(true);
    setServerIdx(idx);
    onNotify(`Beralih ke ${streamPool[idx]?.label || `Server ${idx + 1}`}`);
  };

  const handleStreamError = () => {
    failedServersRef.current.add(serverIdx);
    const nextIdx = streamPool.findIndex((_, i) => !failedServersRef.current.has(i));
    if (nextIdx !== -1 && nextIdx !== serverIdx) {
      setIsBuffering(true);
      setServerIdx(nextIdx);
      onNotify(
        `Sumber bermasalah, beralih otomatis ke ${streamPool[nextIdx]?.label || `Server ${nextIdx + 1}`}`
      );
    } else {
      setIsBuffering(false);
      onNotify('Gagal memuat video. Silakan coba sumber lain atau buka langsung di YouTube.');
    }
  };

  const handleVideoLoadedMetadata = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (initialSeconds > 0 && initialSeconds < (videoEl.duration || Infinity)) {
      videoEl.currentTime = initialSeconds;
    }
  };

  const handleVideoTimeUpdate = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    setIsBuffering(false);
    const current = Math.floor(videoEl.currentTime);
    setElapsedSeconds(current);

    if (current - lastSavedSecRef.current >= 5) {
      lastSavedSecRef.current = current;
      onProgressUpdate(movie, current);
    }
  };

  const handleSkipForward = () => {
    const videoEl = videoRef.current;
    if (currentStream.type === 'mp4' && videoEl && !Number.isNaN(videoEl.duration)) {
      videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + 10);
      onNotify('Maju +10 detik');
    } else {
      onNotify('Gunakan bilah kontrol pemutar YouTube untuk menggeser durasi');
    }
  };

  const handleClose = () => {
    onProgressUpdate(movie, elapsedSeconds);
    onClose();
  };

  const sourceBadge =
    movie.contentKind === 'full-movie'
      ? { text: 'Film Penuh Asli', className: 'text-emerald-400' }
      : movie.contentKind === 'official-trailer'
        ? { text: 'Trailer Resmi YouTube', className: 'text-sky-400' }
        : { text: 'Pratinjau Demo Katalog', className: 'text-amber-300' };

  return (
    <div
      className="fixed inset-0 z-50 bg-black flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Memutar ${movie.title}`}
    >
      <div className="flex items-center justify-between px-4 sm:px-8 py-3.5 bg-gradient-to-b from-black/95 to-transparent border-b border-zinc-900 z-20 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Kembali"
            className="p-2 rounded-full hover:bg-zinc-800 text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-bold text-[#E50914] uppercase tracking-wider">
                {currentStream.provider}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${sourceBadge.className}`}>
                <Film className="w-3.5 h-3.5" />
                <span>{sourceBadge.text}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Gratis · Tonton Penuh ({formatSeconds(elapsedSeconds)})</span>
              </span>
            </div>
            <h3 className="text-sm sm:text-lg font-bold text-white truncate">
              {movie.title} ({movie.year})
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center gap-1 bg-zinc-900/90 border border-zinc-700 rounded-lg p-1">
            {streamPool.map((src, idx) => (
              <button
                key={`${src.url}-${idx}`}
                type="button"
                onClick={() => handleServerSwitch(idx)}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  serverIdx === idx
                    ? 'bg-[#E50914] text-white'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {src.label}
              </button>
            ))}
          </div>

          <a
            href={currentStream.watchUrl || youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#E50914]" />
            <span className="hidden sm:inline">
              {currentStream.watchUrl ? 'Buka di YouTube' : 'Cari di YouTube'}
            </span>
          </a>

          {currentStream.type === 'mp4' && (
            <button
              type="button"
              onClick={handleSkipForward}
              title="Maju 10 Detik / Lewati Intro"
              className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">+10d</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup pemutar"
            className="p-2 rounded-full bg-zinc-800 hover:bg-[#E50914] text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex lg:hidden items-center justify-center gap-1.5 overflow-x-auto no-scrollbar bg-zinc-950 py-2 px-3 border-b border-zinc-900">
        {streamPool.map((src, idx) => (
          <button
            key={`${src.url}-mobile-${idx}`}
            type="button"
            onClick={() => handleServerSwitch(idx)}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              serverIdx === idx ? 'bg-[#E50914] text-white' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {src.label}
          </button>
        ))}
      </div>

      {movie.contentKind === 'catalog-preview' && (
        <div className="bg-zinc-900/95 border-b border-zinc-800 px-4 py-1.5 text-[11px] text-zinc-300 flex flex-wrap items-center justify-center gap-2 text-center">
          <span>
            Judul arsip katalog ini memutar demo pratinjau genre. Pilih filter <strong>Tontonan Asli (YouTube)</strong> untuk film penuh &amp; trailer resmi.
          </span>
          <a
            href={youtubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#E50914] font-bold hover:underline inline-flex items-center gap-1"
          >
            <span>Cari di YouTube</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
        {currentStream.type === 'mp4' ? (
          <>
            <video
              key={currentStream.url}
              ref={videoRef}
              src={currentStream.url}
              poster={thumbnail}
              preload="auto"
              onLoadedMetadata={handleVideoLoadedMetadata}
              onCanPlay={() => setIsBuffering(false)}
              onPlaying={() => setIsBuffering(false)}
              onWaiting={() => setIsBuffering(true)}
              onStalled={() => setIsBuffering(true)}
              onError={handleStreamError}
              onTimeUpdate={handleVideoTimeUpdate}
              className="w-full h-full max-h-[85vh] object-contain bg-black"
              controls
              autoPlay
              playsInline
            />
            {isBuffering && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40">
                <div className="px-4 py-2.5 rounded-lg bg-zinc-900/90 border border-zinc-700 flex items-center gap-2.5 text-xs font-semibold text-white shadow-xl">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E50914]" />
                  <span>Menyiapkan aliran video lancar...</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <iframe
            key={currentStream.url}
            src={currentStream.url}
            title={`Pemutar ${movie.title}`}
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
};
