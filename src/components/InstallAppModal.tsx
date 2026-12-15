import React, { useState } from 'react';
import { Check, Copy, Download, Smartphone, Terminal, X } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onClose: () => void;
  onTriggerPWAInstall: () => Promise<boolean>;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  isInstallable,
  isInstalled,
  isIOS,
  onClose,
  onTriggerPWAInstall,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!isOpen) return null;

  const apkBuildCmd = 'npm run android:apk';

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(apkBuildCmd);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // Clipboard access denied
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Build APK & Instal Aplikasi Android"
      onClick={onClose}
    >
      <div className="min-h-full flex items-center justify-center">
        <div
          className="relative w-full max-w-xl bg-[#181818] border border-zinc-800 rounded-xl p-6 sm:p-8 shadow-2xl space-y-6"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E50914]">
              <Smartphone className="w-4 h-4" />
              <span>Android APK & Mode Aplikasi Penuh</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Siap Dikompilasi Menjadi File APK
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Proyek Android Capacitor (folder <code className="text-zinc-200">android/</code>), ikon peluncur, manifest, dan skrip GitHub Actions sudah disiapkan. Lingkungan pratinjau web ini tidak memiliki Android SDK/Java untuk mengkompilasi biner <code className="text-zinc-200">.apk</code> secara langsung, namun Anda dapat langsung memasangnya atau mem-build APK melalui 3 cara berikut:
            </p>
          </div>

          {isInstallable && !isInstalled && (
            <div className="rounded-lg bg-zinc-900 border border-zinc-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white">
                  1. Instal Langsung di Perangkat Ini (Layar Penuh)
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Berjalan tanpa bilah alamat browser layaknya aplikasi Android native.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await onTriggerPWAInstall();
                }}
                className="shrink-0 px-4 py-2.5 rounded bg-[#E50914] hover:bg-[#f40612] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Instal Sekarang</span>
              </button>
            </div>
          )}

          {isIOS && !isInstalled && (
            <div className="rounded-lg bg-zinc-900 border border-zinc-700 p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-white">Pasang di iPhone / iPad</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Ketuk tombol <strong>Bagikan (Share)</strong> pada bilah Safari, lalu pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
              </p>
            </div>
          )}

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="rounded-lg bg-zinc-900/90 border border-zinc-800 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#E50914]" />
                  <span>Build APK via GitHub Actions (Otomatis & Gratis)</span>
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Ekspor/push kode proyek ini ke GitHub, lalu buka tab <strong>Actions → Build CINEFLIX Android APK</strong> dan jalankan workflow. File <code className="text-zinc-200">app-debug.apk</code> akan otomatis tersedia untuk diunduh di bagian <strong>Artifacts</strong>.
              </p>
            </div>

            <div className="rounded-lg bg-zinc-900/90 border border-zinc-800 p-4 space-y-2.5">
              <span className="font-bold text-white block">
                Build APK di Komputer Lokal (Android Studio / Gradle)
              </span>
              <p className="text-xs text-zinc-400">
                Ekspor proyek ini, pastikan Java 21 & Android SDK terpasang, lalu jalankan:
              </p>
              <div className="flex items-center justify-between gap-2 bg-black border border-zinc-800 rounded px-3 py-2 font-mono text-xs text-emerald-400">
                <span className="truncate">{apkBuildCmd}</span>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  aria-label="Salin perintah build APK"
                  className="text-zinc-400 hover:text-white shrink-0 cursor-pointer"
                >
                  {copiedCmd ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-zinc-400">
                Hasil file APK akan tersimpan di <code className="text-zinc-300">android/app/build/outputs/apk/debug/app-debug.apk</code>.
              </p>
            </div>

            <div className="rounded-lg bg-zinc-900/90 border border-zinc-800 p-4 space-y-1.5">
              <span className="font-bold text-white block">
                Cara Alternatif: Konversi URL ke APK via PWABuilder
              </span>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Karena aplikasi ini sudah memenuhi standar PWA lengkap (manifest & service worker), Anda juga bisa memasukkan URL aplikasi publik ke situs <strong>pwabuilder.com</strong> untuk langsung mengunduh paket APK Android siap pasang.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
