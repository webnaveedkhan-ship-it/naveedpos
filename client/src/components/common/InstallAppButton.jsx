import React, { useState } from 'react';
import { Download, Smartphone, Check, X, Share } from 'lucide-react';
import usePwaInstall from '../../hooks/usePwaInstall';

const InstallAppButton = ({ className = '', variant = 'pill' }) => {
  const { isInstallable, isStandalone, isIOS, promptInstall } = usePwaInstall();
  const [showIosModal, setShowIosModal] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  // If already installed and running standalone, do not display the button
  if (isStandalone) return null;

  // Show if either browser fired beforeinstallprompt OR if device is iOS Safari (where manual Add to Home is needed)
  if (!isInstallable && !isIOS) return null;

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIosModal(true);
      return;
    }
    const accepted = await promptInstall();
    if (accepted) {
      setInstallSuccess(true);
      setTimeout(() => setInstallSuccess(false), 4000);
    }
  };

  return (
    <>
      {installSuccess ? (
        <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 animate-fadeIn">
          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>App Installed!</span>
        </div>
      ) : variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600/10 via-teal-600/10 to-indigo-600/10 hover:from-emerald-600/20 hover:to-indigo-600/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 transition-all active:scale-95 ${className}`}
          title="Install NaveedPOS on this device for offline counter use"
        >
          <div className="flex items-center space-x-2">
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Install Desktop / Mobile App</span>
          </div>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 uppercase font-black tracking-wider">
            PWA
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-sm shadow-emerald-600/20 active:scale-95 transition-all flex items-center space-x-1.5 ${className}`}
          title="Install NaveedPOS on your device for fast offline counter billing"
        >
          <Download className="w-3.5 h-3.5 text-white" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden">Install</span>
        </button>
      )}

      {/* iOS Safari Installation Instruction Modal */}
      {showIosModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-500">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Install on iPhone / iPad
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    NaveedPOS Offline Web App
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-850 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-start space-x-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-[11px] flex-shrink-0 mt-0.5">
                  1
                </span>
                <p>
                  Tap the <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1"><Share className="w-3.5 h-3.5" /> Share</strong> icon in your Safari bottom bar.
                </p>
              </div>

              <div className="flex items-start space-x-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-[11px] flex-shrink-0 mt-0.5">
                  2
                </span>
                <p>
                  Scroll down and tap <strong className="text-slate-900 dark:text-white">&quot;Add to Home Screen&quot;</strong>.
                </p>
              </div>

              <div className="flex items-start space-x-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-[11px] flex-shrink-0 mt-0.5">
                  3
                </span>
                <p>
                  Open from your home screen for full-screen standalone offline POS billing!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIosModal(false)}
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-95 transition"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default InstallAppButton;
