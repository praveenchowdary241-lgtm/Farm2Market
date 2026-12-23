import { ArrowRight, Star, TrendingDown } from 'lucide-react';
import { formatINR, formatUnit, IMG_HERO } from '../data/catalog';
import { CATEGORY_LABELS, t } from '../lib/i18n';
import { AppView, FarmerProfile, Language, MarketPriceItem, Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface HomeViewProps {
  lang: Language;
  products: Product[];
  farmers: FarmerProfile[];
  marketRates: MarketPriceItem[];
  onNavigate: (view: AppView) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onJoinAsFarmer: () => void;
}

export function HomeView({
  lang,
  products,
  farmers,
  marketRates,
  onNavigate,
  onSelectProduct,
  onAddToCart,
  onJoinAsFarmer,
}: HomeViewProps) {
  const featured = products.slice(0, 6);
  const pricePreview = marketRates.slice(0, 5);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section with Full-Bleed Atmospheric Harvest Photo */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="relative rounded-2xl overflow-hidden bg-[#14261B] min-h-[460px] sm:min-h-[520px] flex items-end">
          <img
            src={IMG_HERO}
            alt="Lush green rice paddies and freshly harvested vegetables from Indian farms"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1A12]/90 via-[#0D1A12]/50 to-[#0D1A12]/15" />

          <div className="relative z-10 w-full p-7 sm:p-12 lg:p-14 max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-[#E5EDE2] mb-3 tracking-wide">
              {t(lang, 'heroKicker')}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-semibold text-white leading-[1.08] tracking-tight mb-5 [text-wrap:balance]">
              {t(lang, 'heroTitle')}
            </h1>
            <p className="text-sm sm:text-lg text-[#E5EDE2]/92 max-w-[58ch] leading-relaxed mb-8">
              {t(lang, 'heroSubtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('market')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t(lang, 'browseProduce')}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onJoinAsFarmer}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t(lang, 'joinAsFarmer')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('delivery')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#D8A845] hover:bg-[#E5BC63] text-[#0B1C13] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {lang === 'ta' ? '20–40 நிமிட டெலிவரி' : 'Door Delivery · 20–40 min'}
              </button>
            </div>
          </div>
        </div>

        {/* 4-Column Metric Strip directly below hero */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 pb-2 border-b border-[#DCE4D8]">
          {[
            { value: t(lang, 'heroMetric1'), label: t(lang, 'heroMetric1Label') },
            { value: t(lang, 'heroMetric2'), label: t(lang, 'heroMetric2Label') },
            { value: t(lang, 'heroMetric3'), label: t(lang, 'heroMetric3Label') },
            { value: t(lang, 'heroMetric4'), label: t(lang, 'heroMetric4Label') },
          ].map((m) => (
            <div key={m.label} className="pb-4">
              <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#14261B]">
                {m.value}
              </div>
              <div className="text-xs sm:text-sm text-[#4A5D50] mt-1">{m.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Produce Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14261B] [text-wrap:balance]">
              {t(lang, 'featuredTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D50] mt-1.5 max-w-xl">
              {t(lang, 'featuredSub')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('market')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'viewAll')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {featured.map((product) => {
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
                  className="text-left cursor-pointer block w-full"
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
                    <span>{CATEGORY_LABELS[product.category]?.[lang] || product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.district}</span>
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
                    <h3 className="font-semibold text-base text-[#14261B] group-hover:text-[#1B5E3A] transition-colors line-clamp-1">
                      {lang === 'ta' && product.nameTa ? product.nameTa : product.name}
                    </h3>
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

                  <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-[#F1F5EE]">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono tabular-nums text-lg font-semibold text-[#14261B]">
                          {formatINR(product.pricePerUnit)}
                        </span>
                        <span className="text-xs text-[#4A5D50]">/{formatUnit(product.unit)}</span>
                      </div>
                      {savings > 0 && (
                        <div className="text-xs text-[#1B5E3A] font-medium tabular-nums mt-0.5">
                          {savings}% {t(lang, 'fairSavings')}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart(product, product.minOrderQty || 1)}
                      className="px-3.5 py-2 rounded-lg bg-[#F1F5EE] hover:bg-[#1B5E3A] text-[#14261B] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t(lang, 'addToCart')}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Today's Price Snapshot + Direct Trade Steps */}
      <section className="bg-[#F1F5EE] border-y border-[#DCE4D8] py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14261B] [text-wrap:balance]">
              {t(lang, 'howTitle')}
            </h2>
            <div className="space-y-5 pt-2">
              {[
                { title: t(lang, 'howStep1Title'), body: t(lang, 'howStep1Body') },
                { title: t(lang, 'howStep2Title'), body: t(lang, 'howStep2Body') },
                { title: t(lang, 'howStep3Title'), body: t(lang, 'howStep3Body') },
              ].map((step) => (
                <div key={step.title} className="pb-5 border-b border-[#DCE4D8] last:border-b-0 last:pb-0">
                  <h3 className="font-semibold text-base text-[#14261B]">{step.title}</h3>
                  <p className="text-sm text-[#4A5D50] mt-1 leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
            <div className="text-sm text-[#4A5D50] pt-1">
              <strong className="font-mono tabular-nums text-[#14261B]">{farmers.length}</strong>{' '}
              verified farms currently active across India.
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#14261B]">
                  {t(lang, 'todaysPricesTitle')}
                </h3>
                <p className="text-xs text-[#4A5D50] mt-0.5">{t(lang, 'todaysPricesSub')}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('prices')}
                className="text-xs font-semibold text-[#1B5E3A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Full table
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                    <th className="pb-3 pr-4">Commodity</th>
                    <th className="pb-3 px-3 text-right">{t(lang, 'directPrice')}</th>
                    <th className="pb-3 px-3 text-right">{t(lang, 'retailAvg')}</th>
                    <th className="pb-3 pl-3 text-right">Buyer Saving</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5EE]">
                  {pricePreview.map((item) => {
                    const savePct = Math.round(
                      ((item.retailPrice - item.directFarmPrice) / item.retailPrice) * 100,
                    );
                    return (
                      <tr key={item.id} className="hover:bg-[#FAFBF8]">
                        <td className="py-3.5 pr-4">
                          <div className="font-medium text-[#14261B]">
                            {lang === 'ta' ? item.commodityTa : item.commodity}
                          </div>
                          <div className="text-xs text-[#4A5D50]">
                            {item.hub} · per {item.unit}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums font-semibold text-[#1B5E3A]">
                          {formatINR(item.directFarmPrice)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#4A5D50]">
                          {formatINR(item.retailPrice)}
                        </td>
                        <td className="py-3.5 pl-3 text-right font-mono tabular-nums font-medium text-[#14261B]">
                          <span className="inline-flex items-center gap-1 text-[#1B5E3A]">
                            <TrendingDown className="w-3.5 h-3.5" />
                            {savePct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
