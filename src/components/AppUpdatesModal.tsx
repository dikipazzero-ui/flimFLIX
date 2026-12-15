import React from 'react';
import { BellRing, CheckCircle2, RefreshCw, Sparkles, X } from 'lucide-react';
import type { AppUpdateInfo } from '../types/movie';
import { APP_VERSION } from '../data/movies';

interface AppUpdatesModalProps {
  isOpen: boolean;
  updates: AppUpdateInfo[];
  hasPendingSwUpdate: boolean;
  hasUnreadUpdate: boolean;
  onClose: () => void;
  onApplyUpdate: () => void;
  onCheckUpdates: () => void;
}

export const AppUpdatesModal: React.FC<AppUpdatesModalProps> = ({
  isOpen,
  updates,
  hasPendingSwUpdate,
  hasUnreadUpdate,
  onClose,
  onApplyUpdate,
  onCheckUpdates,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pembaruan Aplikasi CINEFLIX"
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center">
        <div
          className="relative w-full max-w-lg bg-[#181818] border border-zinc-800 rounded-xl p-6 sm:p-7 shadow-2xl space-y-6"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pembaruan"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E50914]">
              <BellRing className="w-4 h-4" />
              <span>Pusat Pembaruan CINEFLIX</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Pembaruan Aplikasi v{APP_VERSION}
            </h2>
            <p className="text-xs text-zinc-400">
              {hasPendingSwUpdate
                ? 'Versi terbaru siap diterapkan sekarang agar seluruh fitur terbaru aktif.'
                : hasUnreadUpdate
                  ? 'Rilis terbaru telah tersedia di aplikasi Anda.'
                  : 'Aplikasi Anda berada di versi terbaru yang tersedia.'}
            </p>
          </div>

          <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
            {updates.map((rel, idx) => (
              <div
                key={rel.version}
                className={`rounded-lg p-4 border space-y-2 ${
                  idx === 0
                    ? 'bg-[#E50914]/10 border-[#E50914]/40'
                    : 'bg-zinc-900/80 border-zinc-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#E50914]" />
                    <span>Versi {rel.version}</span>
                  </span>
                  <span className="text-zinc-400 tabular-nums">{rel.releaseDate}</span>
                </div>
                <h3 className="text-sm font-bold text-white">{rel.title}</h3>
                <ul className="space-y-1.5 text-xs text-zinc-300">
                  {rel.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onCheckUpdates}
              className="px-4 py-2 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Periksa Pembaruan</span>
            </button>
            <button
              type="button"
              onClick={onApplyUpdate}
              className="px-5 py-2 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              {hasPendingSwUpdate ? 'Terapkan & Muat Ulang Sekarang' : 'Akses & Tandai Dibaca'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
