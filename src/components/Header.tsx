import { Home, LayoutGrid, MessageSquare, ShoppingBag, Sprout, TrendingUp, Users } from 'lucide-react';
import { t } from '../lib/i18n';
import { AppView, Language, UserProfile } from '../types';

interface HeaderProps {
  view: AppView;
  setView: (view: AppView) => void;
  lang: Language;
  onToggleLang: () => void;
  cartCount: number;
  unreadNotifications: number;
  profile: UserProfile | null;
  isSignedIn: boolean;
  onOpenAuth: () => void;
}

export function Header({
  view,
  setView,
  lang,
  onToggleLang,
  cartCount,
  unreadNotifications,
  profile,
  isSignedIn,
  onOpenAuth,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'market', label: t(lang, 'navMarket') },
    { id: 'prices', label: t(lang, 'navPrices') },
    { id: 'farmers', label: t(lang, 'navFarmers') },
    { id: 'transport', label: t(lang, 'navTransport') },
    { id: 'dashboard', label: t(lang, 'navDashboard') },
  ];

  const isNavActive = (id: AppView) => {
    if (id === 'market') return view === 'market' || view === 'product';
    if (id === 'farmers') return view === 'farmers' || view === 'farmer_profile';
    return view === id;
  };

  return (
    <>
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#FAFBF8]/95 backdrop-blur-sm border-b border-[#DCE4D8]">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setView('home')}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#14261B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E3A] rounded"
          >
            {t(lang, 'brand')}
          </button>

          {/* Zone 2: 5 single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5D50]"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E3A] ${
                  isNavActive(item.id)
                    ? 'text-[#14261B] border-[#1B5E3A] font-semibold'
                    : 'border-transparent hover:text-[#14261B] hover:border-[#DCE4D8]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action group */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="text-xs font-medium text-[#4A5D50] hover:text-[#14261B] px-2 py-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E3A] rounded"
              title="Switch language between English and Tamil"
            >
              {t(lang, 'languageLabel')}
            </button>

            <button
              type="button"
              onClick={() => setView('chat')}
              aria-label={t(lang, 'navChat')}
              className="relative p-2 text-[#4A5D50] hover:text-[#14261B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E3A] rounded-lg hidden sm:inline-flex"
            >
              <MessageSquare className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B4690E]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setView('cart')}
              aria-label={t(lang, 'navCart')}
              className="relative p-2 text-[#4A5D50] hover:text-[#14261B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E3A] rounded-lg"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1B5E3A] text-white text-[11px] font-mono tabular-nums flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => (isSignedIn && profile ? setView('dashboard') : onOpenAuth())}
              className="px-4 py-2 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A]"
            >
              {isSignedIn && profile
                ? profile.role === 'admin'
                  ? 'Admin'
                  : profile.role === 'farmer'
                    ? lang === 'ta'
                      ? 'விவசாயி'
                      : 'Farmer Hub'
                    : lang === 'ta'
                      ? 'கணக்கு'
                      : 'Account'
                : t(lang, 'signIn')}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Thumb Navigation (<= 10% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-[#FAFBF8]/98 backdrop-blur-sm border-t border-[#DCE4D8] grid grid-cols-5"
      >
        {[
          { id: 'home' as AppView, label: lang === 'ta' ? 'முகப்பு' : 'Home', icon: Home },
          { id: 'market' as AppView, label: t(lang, 'navMarket'), icon: LayoutGrid },
          { id: 'prices' as AppView, label: t(lang, 'navPrices'), icon: TrendingUp },
          { id: 'farmers' as AppView, label: t(lang, 'navFarmers'), icon: Users },
          { id: 'dashboard' as AppView, label: t(lang, 'navDashboard'), icon: Sprout },
        ].map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id) || (item.id === 'home' && view === 'home');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[#1B5E3A]' : 'text-[#4A5D50]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
