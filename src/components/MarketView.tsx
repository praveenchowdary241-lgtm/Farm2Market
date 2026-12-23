import { useMemo, useState } from 'react';
import { Bell, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { formatINR, formatUnit, INDIA_HUBS, INDIA_STATES } from '../data/catalog';
import { CATEGORY_LABELS, t } from '../lib/i18n';
import { CategoryId, Language, Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface MarketViewProps {
  lang: Language;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onCreateAlert: (category: string, district: string, keyword: string) => Promise<void>;
  isSignedIn: boolean;
  onOpenAuth: () => void;
}

const CATEGORY_KEYS: (CategoryId | 'all')[] = [
  'all',
  'rice_grains',
  'vegetables',
  'fruits',
  'pulses_cereals',
  'spices',
  'coconut_oilseeds',
  'organic',
  'flowers',
  'other',
];

export function MarketView({
  lang,
  products,
  onSelectProduct,
  onAddToCart,
  onCreateAlert,
  isSignedIn,
  onOpenAuth,
}: MarketViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [district, setDistrict] = useState('all');
  const [organicOnly, setOrganicOnly] = useState(false);
  const [bulkOnly, setBulkOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating'>('newest');
  const [alertSaved, setAlertSaved] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const availableHubs = useMemo(
    () =>
      stateFilter === 'all'
        ? INDIA_HUBS
        : INDIA_HUBS.filter((h) => h.state === stateFilter),
    [stateFilter],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => p.status !== 'paused')
      .filter((p) => {
        if (category !== 'all' && p.category !== category) return false;
        if (stateFilter !== 'all' && (p.state || '') !== stateFilter) return false;
        if (district !== 'all' && p.district !== district) return false;
        if (organicOnly && !p.isOrganic) return false;
        if (bulkOnly && !p.bulkPricePerUnit) return false;
        if (q) {
          const hay = `${p.name} ${p.nameTa || ''} ${p.farmName} ${p.district} ${p.state || ''} ${p.description || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.pricePerUnit - b.pricePerUnit;
        if (sortBy === 'price_desc') return b.pricePerUnit - a.pricePerUnit;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        return b.harvestDate.localeCompare(a.harvestDate);
      });
  }, [products, search, category, stateFilter, district, organicOnly, bulkOnly, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setStateFilter('all');
    setDistrict('all');
    setOrganicOnly(false);
    setBulkOnly(false);
    setSortBy('newest');
  };

  const handleAlertClick = async () => {
    if (!isSignedIn) {
      onOpenAuth();
      return;
    }
    const loc = district !== 'all' ? district : stateFilter;
    await onCreateAlert(category, loc, search);
    setAlertSaved(true);
    setTimeout(() => setAlertSaved(false), 3500);
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B]">
            {lang === 'ta' ? 'அகில இந்திய நேரடி விவசாய சந்தை' : 'All-India Direct Farm Marketplace'}
          </h1>
          <p className="text-sm text-[#4A5D50] mt-1.5">
            <span className="font-mono tabular-nums font-semibold text-[#14261B]">
              {filtered.length}
            </span>{' '}
            {lang === 'ta'
              ? 'பண்ணை விளைபொருட்கள் நேரடி ஆர்டருக்கு தயாராக உள்ளன.'
              : 'fresh farm listings available directly from growers across India.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAlertClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-sm font-medium text-[#14261B] transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap shrink-0"
        >
          <Bell className="w-4 h-4 text-[#1B5E3A]" />
          {alertSaved
            ? lang === 'ta'
              ? 'எச்சரிக்கை சேமிக்கப்பட்டது'
              : 'Harvest alert saved'
            : t(lang, 'harvestAlertCta')}
        </button>
      </div>

      {/* Search & Controls Bar */}
      <div className="bg-white border border-[#DCE4D8] rounded-xl p-4 mb-6 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4A5D50] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5D50] hover:text-[#14261B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setDistrict('all');
              }}
              aria-label="Filter by state"
              className="px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A] flex-1 sm:flex-none"
            >
              <option value="all">{lang === 'ta' ? 'அனைத்து மாநிலங்கள்' : 'All States'}</option>
              {INDIA_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label="Filter by district or hub"
              className="px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A] flex-1 sm:flex-none"
            >
              <option value="all">{t(lang, 'allDistricts')}</option>
              {availableHubs.map((d) => (
                <option key={`${d.state}-${d.name}`} value={d.name}>
                  {lang === 'ta' ? `${d.nameTa} (${d.state})` : `${d.name}, ${d.state}`}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A] hidden sm:block"
            >
              <option value="newest">{t(lang, 'sortNewest')}</option>
              <option value="price_asc">{t(lang, 'sortPriceAsc')}</option>
              <option value="price_desc">{t(lang, 'sortPriceDesc')}</option>
              <option value="rating">{t(lang, 'sortRating')}</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-medium text-[#14261B]"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Segmented Interactive Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_KEYS.map((key) => {
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1B5E3A] text-white'
                    : 'bg-[#F1F5EE] text-[#4A5D50] hover:text-[#14261B]'
                }`}
              >
                {key === 'all' ? t(lang, 'allCategories') : CATEGORY_LABELS[key][lang]}
              </button>
            );
          })}
        </div>

        {/* Secondary toggle row */}
        <div
          className={`flex-wrap items-center gap-5 pt-2 border-t border-[#F1F5EE] text-sm ${
            showFilters ? 'flex' : 'hidden sm:flex'
          }`}
        >
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#14261B]">
            <input
              type="checkbox"
              checked={organicOnly}
              onChange={(e) => setOrganicOnly(e.target.checked)}
              className="w-4 h-4 accent-[#1B5E3A]"
            />
            <span>{t(lang, 'organicOnly')}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-[#14261B]">
            <input
              type="checkbox"
              checked={bulkOnly}
              onChange={(e) => setBulkOnly(e.target.checked)}
              className="w-4 h-4 accent-[#1B5E3A]"
            />
            <span>{t(lang, 'bulkReady')}</span>
          </label>
          {(category !== 'all' || stateFilter !== 'all' || district !== 'all' || organicOnly || bulkOnly || search) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#1B5E3A] hover:underline ml-auto cursor-pointer"
            >
              {t(lang, 'resetFilters')}
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE4D8] rounded-xl py-16 px-6 text-center">
          <p className="font-display text-xl text-[#14261B] mb-2">{t(lang, 'noResults')}</p>
          <p className="text-sm text-[#4A5D50] mb-5">
            Try switching category, expanding to all states, or saving a harvest alert above.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] text-white text-sm font-medium cursor-pointer"
          >
            {t(lang, 'resetFilters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((product) => {
            const savings =
              product.marketPrice && product.marketPrice > product.pricePerUnit
                ? Math.round(
                    ((product.marketPrice - product.pricePerUnit) / product.marketPrice) * 100,
                  )
                : 0;
            return (
              <article
                key={product.productId}
                className="group bg-white border border-[#DCE4D8] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="w-full text-left cursor-pointer block"
                >
                  <ProductVisual
                    category={product.category}
                    name={lang === 'ta' && product.nameTa ? product.nameTa : product.name}
                    imageUrl={product.imageUrl}
                    aspectClass="aspect-[4/3]"
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#4A5D50] mb-1.5">
                    <span className="truncate">{CATEGORY_LABELS[product.category]?.[lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {product.district}
                      {product.state ? `, ${product.state}` : ''}
                    </span>
                    {product.isOrganic && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1B5E3A] font-medium">Organic</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="text-left cursor-pointer"
                  >
                    <h2 className="font-semibold text-base text-[#14261B] group-hover:text-[#1B5E3A] transition-colors line-clamp-1">
                      {lang === 'ta' && product.nameTa ? product.nameTa : product.name}
                    </h2>
                  </button>
                  <div className="text-xs text-[#4A5D50] mt-1 flex items-center gap-2">
                    <span className="truncate">{product.farmName}</span>
                    {product.rating ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#14261B]">
                          <Star className="w-3 h-3 fill-[#B4690E] text-[#B4690E]" />
                          {product.rating.toFixed(1)}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <div className="text-xs text-[#4A5D50] mt-2 font-mono tabular-nums">
                    {product.availableQty} {formatUnit(product.unit)} {t(lang, 'availableStock')} ·{' '}
                    {t(lang, 'harvestDate')} {product.harvestDate}
                  </div>

                  <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-[#F1F5EE]">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono tabular-nums text-lg font-semibold text-[#14261B]">
                          {formatINR(product.pricePerUnit)}
                        </span>
                        <span className="text-xs text-[#4A5D50]">/{formatUnit(product.unit)}</span>
                      </div>
                      <div className="text-xs text-[#1B5E3A] tabular-nums mt-0.5">
                        {product.bulkPricePerUnit
                          ? `Bulk ${formatINR(product.bulkPricePerUnit)} (${product.bulkMinQty}+)`
                          : savings > 0
                            ? `${savings}% ${t(lang, 'fairSavings')}`
                            : 'Direct farm rate'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart(product, product.minOrderQty || 1)}
                      disabled={product.availableQty <= 0}
                      className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:bg-[#DCE4D8] disabled:text-[#4A5D50] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {product.availableQty <= 0 ? 'Sold out' : t(lang, 'addToCart')}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
