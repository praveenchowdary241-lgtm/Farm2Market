import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Language } from '../types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PWAInstallButtonProps {
  lang: Language;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (isInstalled || (!deferredPrompt && !isIos)) {
    return null;
  }

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0B1C13] hover:bg-[#143020] text-[#FBE7AE] border border-[#DFB153]/40 text-xs font-semibold transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Download className="w-4 h-4 text-[#DFB153]" />
          <span>{lang === 'ta' ? 'ஆப் நிறுவுக' : 'Install App'}</span>
        </span>
        <span className="text-[10px] uppercase tracking-wider text-[#DFB153]/90">PWA</span>
      </button>

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Farm2Market on iPhone or iPad"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1C13]/60 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-sm rounded-xl bg-white border border-[#DCE4D8] p-5 text-[#14261B] shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {lang === 'ta' ? 'முகப்புத் திரையில் சேர்' : 'Install Farm2Market'}
                </h3>
                <p className="text-xs text-[#4A5D50] mt-0.5">
                  Add this app to your iPhone or iPad home screen for quick full-screen access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label="Close install instructions"
                className="p-1 rounded-md text-[#4A5D50] hover:bg-[#F1F5EE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2.5 text-xs text-[#14261B] bg-[#F1F5EE] border border-[#DCE4D8] rounded-lg p-3.5">
              <li className="flex items-center gap-2">
                <span className="font-mono font-semibold text-[#1B5E3A]">1.</span>
                <span>Tap the</span>
                <Share className="w-3.5 h-3.5 text-[#1B5E3A]" />
                <span className="font-semibold">Share</span>
                <span>button in Safari.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="font-mono font-semibold text-[#1B5E3A]">2.</span>
                <span>Scroll down and select</span>
                <span className="font-semibold">Add to Home Screen</span>.
              </li>
              <li className="flex items-center gap-2">
                <span className="font-mono font-semibold text-[#1B5E3A]">3.</span>
                <span>Tap</span>
                <span className="font-semibold">Add</span>
                <span>in the top-right corner.</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-xs font-semibold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
