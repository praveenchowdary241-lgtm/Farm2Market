import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { t } from '../lib/i18n';
import { Language } from '../types';
import { BrandLogo } from './BrandLogo';

interface SplashEntranceProps {
  lang: Language;
  onEnter: () => void;
}

export function SplashEntrance({ lang, onEnter }: SplashEntranceProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onEnter();
    }, 2600);
    return () => clearTimeout(timer);
  }, [onEnter]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0B1C13] text-white flex flex-col items-center justify-center px-6">
      {/* Calm radial depth glow behind the posh emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_44%,rgba(34,102,64,0.42),rgba(11,28,19,0.92)_58%,#06110B_100%)]"
      />

      {/* Focused Icon + App Name Entrance */}
      <div className="relative z-10 f2m-entrance flex flex-col items-center text-center max-w-md space-y-7">
        <div className="p-2.5 rounded-[26px] bg-white/[0.04] border border-[#DFB153]/30 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.8)]">
          <BrandLogo size={108} variant="obsidian" />
        </div>

        <div className="space-y-2.5">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#FAFBF8]">
            {t(lang, 'brand')}
          </h1>
          <p className="text-sm text-[#D6E0D3]/85 font-medium tracking-wide">
            {lang === 'ta'
              ? 'விவசாயி முதல் வாங்குபவர் வரை நேரடி இணைப்பு'
              : 'Farmer to Buyer Direct Link'}
          </p>
        </div>

        {/* Hairline animated progress bar */}
        <div className="w-36 h-[2px] rounded-full bg-white/15 overflow-hidden">
          <div className="f2m-progress-bar h-full w-full bg-[#DFB153] rounded-full" />
        </div>

        <button
          type="button"
          onClick={onEnter}
          className="inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-[#DFB153] hover:bg-[#EBC269] text-[#0B1C13] text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>{lang === 'ta' ? 'தொடரவும்' : 'Continue'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
