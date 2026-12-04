import { useState, useEffect, useCallback } from 'react';

/**
 * Hook to manage PWA installation status and prompt.
 * Captures `beforeinstallprompt` on Android/Chrome/Edge and detects standalone mode on iOS/Desktop.
 */
export const usePwaInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true ||
      document.referrer.includes('android-app://')
    );
  });
  const [isIOS, setIsIOS] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream
    );
  });

  useEffect(() => {
    // Re-check display mode
    const mediaMatcher = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e) => {
      setIsStandalone(e.matches);
    };

    if (mediaMatcher.addEventListener) {
      mediaMatcher.addEventListener('change', handleDisplayModeChange);
    } else {
      mediaMatcher.addListener(handleDisplayModeChange);
    }

    const handleBeforeInstallPrompt = (e) => {
      // Prevent automatic mini-infobar on mobile Chrome
      e.preventDefault();
      // Stash event for manual button click
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstallable(false);
      setIsStandalone(true);
      setDeferredPrompt(null);
      console.log('NaveedPOS PWA was installed successfully!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      if (mediaMatcher.removeEventListener) {
        mediaMatcher.removeEventListener('change', handleDisplayModeChange);
      } else {
        mediaMatcher.removeListener(handleDisplayModeChange);
      }
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsInstallable(false);
        setIsStandalone(true);
      }
      setDeferredPrompt(null);
      return choiceResult.outcome === 'accepted';
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: isInstallable && !isStandalone,
    isStandalone,
    isIOS: isIOS && !isStandalone,
    promptInstall,
  };
};

export default usePwaInstall;
