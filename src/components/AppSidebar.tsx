import { useState } from 'react';
import {
  Bike,
  Globe,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { t } from '../lib/i18n';
import { AppView, Language, UserProfile } from '../types';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface AppSidebarProps {
  view: AppView;
  setView: (view: AppView) => void;
  lang: Language;
  onToggleLang: () => void;
  cartCount: number;
  unreadNotifications: number;
  profile: UserProfile;
  onSignOut: () => void;
}

export function AppSidebar({
  view,
  setView,
  lang,
  onToggleLang,
  cartCount,
  unreadNotifications,
  profile,
  onSignOut,
}: AppSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    id: AppView;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { id: 'home', label: lang === 'ta' ? 'முகப்பு' : 'Home', icon: Home },
    { id: 'market', label: t(lang, 'navMarket'), icon: LayoutGrid },
    { id: 'prices', label: t(lang, 'navPrices'), icon: TrendingUp },
    { id: 'farmers', label: t(lang, 'navFarmers'), icon: Users },
    { id: 'delivery', label: t(lang, 'navDelivery'), icon: Bike },
    { id: 'transport', label: t(lang, 'navTransport'), icon: Truck },
    {
      id: 'chat',
      label: t(lang, 'navChat'),
      icon: MessageSquare,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    {
      id: 'cart',
      label: t(lang, 'navCart'),
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined,
    },
    {
      id: 'dashboard',
      label:
        profile.role === 'admin'
          ? lang === 'ta'
            ? 'நிர்வாகம்'
            : 'Admin Console'
          : profile.role === 'farmer'
            ? lang === 'ta'
              ? 'விவசாயி மையம்'
              : 'Farmer Hub'
            : lang === 'ta'
              ? 'என் ஆர்டர்கள்'
              : 'Buyer Hub',
      icon: LayoutDashboard,
    },
  ];

  const isNavActive = (id: AppView) => {
    if (id === 'market') return view === 'market' || view === 'product';
    if (id === 'farmers') return view === 'farmers' || view === 'farmer_profile';
    return view === id;
  };

  const handleSelect = (id: AppView) => {
    setView(id);
    setMobileOpen(false);
  };

  const roleLabel =
    profile.role === 'admin'
      ? 'Platform Admin'
      : profile.role === 'farmer'
        ? lang === 'ta'
          ? 'விவசாயி'
          : 'Farmer'
        : lang === 'ta'
          ? 'வாங்குபவர்'
          : 'Buyer';

  const initials = (profile.displayName || 'F')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#F1F5EE] border-r border-[#DCE4D8] text-[#14261B]">
      {/* Brand */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between border-b border-[#DCE4D8]">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <BrandLogo size={36} />
          <div>
            <div className="font-display text-xl font-semibold tracking-tight text-[#14261B] leading-tight">
              {t(lang, 'brand')}
            </div>
            <div className="text-[11px] text-[#4A5D50]">
              {lang === 'ta' ? 'நேரடி பண்ணை இணைப்பு' : 'Farmer to Buyer Direct'}
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar menu"
          className="lg:hidden p-1.5 rounded-lg text-[#4A5D50] hover:bg-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Signed-in user summary */}
      <div className="px-4 py-3.5 border-b border-[#DCE4D8]">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-white border border-[#DCE4D8]">
          <div className="w-9 h-9 rounded-lg bg-[#1B5E3A] text-white font-semibold text-xs flex items-center justify-center shrink-0">
            {initials || 'FM'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-[#14261B] truncate">
              {profile.displayName}
            </div>
            <div className="text-[11px] text-[#4A5D50] truncate">
              {roleLabel}
              {profile.district ? ` · ${profile.district}` : ''}
            </div>
          </div>
        </div>
      </div>

      {/* Single Unified Navigation List */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B5E3A] text-white'
                  : 'text-[#4A5D50] hover:bg-white hover:text-[#14261B]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`min-w-[20px] h-5 px-1.5 rounded-md font-mono tabular-nums text-[11px] font-semibold flex items-center justify-center ${
                    active ? 'bg-white/20 text-white' : 'bg-[#B4690E] text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom Utilities */}
      <div className="p-3 border-t border-[#DCE4D8] space-y-1.5">
        <PWAInstallButton lang={lang} />
        <button
          type="button"
          onClick={onToggleLang}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white border border-[#DCE4D8] text-xs font-semibold text-[#14261B] hover:bg-[#FAFBF8] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#1B5E3A]" />
            <span>{lang === 'en' ? 'Language' : 'மொழி'}</span>
          </span>
          <span className="text-[#1B5E3A]">{lang === 'en' ? 'தமிழ்' : 'English'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onSignOut();
          }}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-[#4A5D50] hover:bg-white hover:text-red-700 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t(lang, 'signOut')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Compact Header + Slide-Over Sidebar Drawer */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-[#FAFBF8]/95 backdrop-blur-sm border-b border-[#DCE4D8] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="p-2 -ml-2 rounded-lg text-[#14261B] hover:bg-[#F1F5EE] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex items-center gap-2 font-display text-xl font-semibold text-[#14261B] truncate cursor-pointer"
          >
            <BrandLogo size={28} />
            <span className="truncate">{t(lang, 'brand')}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleSelect('cart')}
          aria-label={t(lang, 'navCart')}
          className="relative p-2 rounded-lg text-[#14261B] hover:bg-[#F1F5EE] cursor-pointer"
        >
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1B5E3A] text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#14261B]/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
