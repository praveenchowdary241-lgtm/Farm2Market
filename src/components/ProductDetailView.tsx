import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { formatINR, formatUnit } from '../data/catalog';
import { CATEGORY_LABELS, t } from '../lib/i18n';
import { FarmerProfile, Language, Product, Review } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  lang: Language;
  product: Product;
  allProducts: Product[];
  farmer?: FarmerProfile;
  reviews: Review[];
  onBack: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onOrderNow: (product: Product, qty: number) => void;
  onStartChat: (product: Product) => void;
  onViewFarmer: (farmerId: string) => void;
  onSubmitReview: (product: Product, rating: number, comment: string) => Promise<void>;
  isSignedIn: boolean;
  onOpenAuth: () => void;
}

export function ProductDetailView({
  lang,
  product,
  allProducts,
  farmer,
  reviews,
  onBack,
  onAddToCart,
  onOrderNow,
  onStartChat,
  onViewFarmer,
  onSubmitReview,
  isSignedIn,
  onOpenAuth,
}: ProductDetailViewProps) {
  const minQty = product.minOrderQty || 1;
  const [qty, setQty] = useState(minQty);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const isBulk = Boolean(product.bulkMinQty && product.bulkPricePerUnit && qty >= product.bulkMinQty);
  const activePrice = isBulk && product.bulkPricePerUnit ? product.bulkPricePerUnit : product.pricePerUnit;
  const lineTotal = activePrice * qty;
  const savingsVsRetail =
    product.marketPrice && product.marketPrice > activePrice
      ? (product.marketPrice - activePrice) * qty
      : 0;

  const comparableProducts = allProducts
    .filter((p) => p.productId !== product.productId && p.category === product.category)
    .slice(0, 3);

  const productReviews = reviews.filter((r) => r.productId === product.productId);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onOpenAuth();
      return;
    }
    if (reviewComment.trim().length < 2) {
      setReviewError('Please write a short comment.');
      return;
    }
    setSubmittingReview(true);
    setReviewError('');
    try {
      await onSubmitReview(product, reviewRating, reviewComment.trim());
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Could not post review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5D50] hover:text-[#14261B] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to marketplace
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-[#DCE4D8] bg-white">
            <ProductVisual
              category={product.category}
              name={lang === 'ta' && product.nameTa ? product.nameTa : product.name}
              imageUrl={product.imageUrl}
              aspectClass="aspect-[4/3]"
            />
          </div>
          {product.description && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-[#14261B] mb-2">About this harvest</h2>
              <p className="text-sm sm:text-base text-[#4A5D50] leading-relaxed">
                {product.description}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D50] mb-2">
              <span>{CATEGORY_LABELS[product.category]?.[lang]}</span>
              <span aria-hidden="true">·</span>
              <span>
                {product.district}, {product.state || 'India'}
              </span>
              {product.isOrganic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1B5E3A] font-medium">Organic certified practice</span>
                </>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#14261B] leading-tight">
              {lang === 'ta' && product.nameTa ? product.nameTa : product.name}
            </h1>
            {product.nameTa && lang === 'en' && (
              <p className="text-sm text-[#4A5D50] mt-1">{product.nameTa}</p>
            )}
          </div>

          {/* Pricing Block */}
          <div className="pb-5 border-b border-[#DCE4D8]">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono tabular-nums text-3xl font-semibold text-[#14261B]">
                {formatINR(activePrice)}
              </span>
              <span className="text-sm text-[#4A5D50]">per {formatUnit(product.unit)}</span>
              {isBulk && (
                <span className="text-xs font-semibold text-[#1B5E3A]">Bulk rate applied</span>
              )}
            </div>
            {product.marketPrice && (
              <div className="text-xs text-[#4A5D50] mt-1.5 font-mono tabular-nums">
                Retail avg {formatINR(product.marketPrice)}/{formatUnit(product.unit)}
                {savingsVsRetail > 0 && (
                  <span className="text-[#1B5E3A] font-semibold">
                    {' '}
                    · Save {formatINR(savingsVsRetail)} on this order
                  </span>
                )}
              </div>
            )}
            {product.bulkMinQty && product.bulkPricePerUnit && (
              <div className="mt-3 p-3 rounded-lg bg-[#F1F5EE] text-xs text-[#14261B] flex items-center justify-between gap-2">
                <span>
                  Hotel / Wholesale Bulk Rate ({product.bulkMinQty}+ {formatUnit(product.unit)})
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#1B5E3A]">
                  {formatINR(product.bulkPricePerUnit)}/{formatUnit(product.unit)}
                </span>
              </div>
            )}
          </div>

          {/* Stock & Harvest metadata */}
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div>
              <div className="text-[#4A5D50]">{t(lang, 'availableStock')}</div>
              <div className="font-mono tabular-nums font-semibold text-[#14261B] mt-0.5">
                {product.availableQty} {formatUnit(product.unit)}
              </div>
            </div>
            <div>
              <div className="text-[#4A5D50]">{t(lang, 'harvestDate')}</div>
              <div className="font-mono tabular-nums font-semibold text-[#14261B] mt-0.5">
                {product.harvestDate}
              </div>
            </div>
            <div>
              <div className="text-[#4A5D50]">{t(lang, 'minOrder')}</div>
              <div className="font-mono tabular-nums font-semibold text-[#14261B] mt-0.5">
                {minQty} {formatUnit(product.unit)}
              </div>
            </div>
          </div>

          {/* Quantity Stepper */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="inline-flex items-center border border-[#DCE4D8] rounded-lg overflow-hidden bg-[#FAFBF8]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(minQty, q - minQty))}
                className="p-3 hover:bg-[#F1F5EE] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={minQty}
                max={product.availableQty || 9999}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || minQty))}
                className="w-20 text-center font-mono tabular-nums text-sm font-semibold bg-transparent focus:outline-none"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQty((q) => Math.min(product.availableQty || 9999, q + minQty))
                }
                className="p-3 hover:bg-[#F1F5EE] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#4A5D50]">Subtotal</div>
              <div className="font-mono tabular-nums text-xl font-semibold text-[#14261B]">
                {formatINR(lineTotal)}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOrderNow(product, qty)}
              disabled={product.availableQty <= 0}
              className="w-full py-3.5 px-5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:bg-[#DCE4D8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t(lang, 'orderNow')}
            </button>
            <button
              type="button"
              onClick={() => onAddToCart(product, qty)}
              disabled={product.availableQty <= 0}
              className="w-full py-3.5 px-5 rounded-lg border border-[#1B5E3A] text-[#1B5E3A] hover:bg-[#F1F5EE] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {t(lang, 'addToCart')}
            </button>
          </div>

          {/* Grower Card */}
          <div className="pt-5 border-t border-[#DCE4D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onViewFarmer(product.farmerId)}
              className="text-left group cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-semibold text-sm text-[#14261B] group-hover:text-[#1B5E3A]">
                {product.farmName}
                {farmer?.verified && <BadgeCheck className="w-4 h-4 text-[#1B5E3A]" />}
              </div>
              <div className="text-xs text-[#4A5D50] mt-0.5 flex items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {product.district}
                </span>
                {farmer?.transportAvailable && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Truck className="w-3 h-3" /> Farm delivery
                    </span>
                  </>
                )}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onStartChat(product)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F1F5EE] hover:bg-[#DCE4D8] text-sm font-medium text-[#14261B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-4 h-4 text-[#1B5E3A]" />
              {t(lang, 'chatFarmer')}
            </button>
          </div>
        </div>
      </div>

      {/* Fair Price Comparison */}
      {comparableProducts.length > 0 && (
        <div className="mt-14">
          <h2 className="font-display text-2xl font-semibold text-[#14261B] mb-5">
            {t(lang, 'comparePrices')}
          </h2>
          <div className="overflow-x-auto bg-white border border-[#DCE4D8] rounded-xl">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                  <th className="py-3.5 px-5">Produce</th>
                  <th className="py-3.5 px-4">Farm & District</th>
                  <th className="py-3.5 px-4 text-right">Direct Price</th>
                  <th className="py-3.5 px-4 text-right">Bulk Price</th>
                  <th className="py-3.5 px-5 text-right">Available</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5EE]">
                {[product, ...comparableProducts].map((item) => (
                  <tr key={item.productId} className="hover:bg-[#FAFBF8]">
                    <td className="py-3.5 px-5 font-medium text-[#14261B]">
                      {item.name}
                      {item.productId === product.productId && (
                        <span className="ml-2 text-xs text-[#1B5E3A]">(viewing)</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#4A5D50]">
                      {item.farmName} · {item.district}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#14261B]">
                      {formatINR(item.pricePerUnit)}/{formatUnit(item.unit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#1B5E3A]">
                      {item.bulkPricePerUnit ? `${formatINR(item.bulkPricePerUnit)}` : '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#4A5D50]">
                      {item.availableQty} {formatUnit(item.unit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Buyer Ratings & Reviews */}
      <div className="mt-14 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#14261B]">
            Verified Buyer Reviews
          </h2>
          {productReviews.length === 0 ? (
            <p className="text-sm text-[#4A5D50] bg-white border border-[#DCE4D8] rounded-xl p-6">
              No reviews yet for this harvest. Be the first buyer to share feedback.
            </p>
          ) : (
            <div className="space-y-3">
              {productReviews.map((rev) => (
                <div key={rev.reviewId} className="bg-white border border-[#DCE4D8] rounded-xl p-5">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="font-semibold text-sm text-[#14261B]">{rev.buyerName}</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-xs text-[#B4690E]">
                      <Star className="w-3.5 h-3.5 fill-[#B4690E]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[#4A5D50] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-white border border-[#DCE4D8] rounded-xl p-6 space-y-4"
        >
          <h3 className="font-semibold text-base text-[#14261B]">Rate this produce</h3>
          {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setReviewRating(n)}
                className="p-1 cursor-pointer"
                aria-label={`Rate ${n} stars`}
              >
                <Star
                  className={`w-6 h-6 ${
                    n <= reviewRating ? 'fill-[#B4690E] text-[#B4690E]' : 'text-[#DCE4D8]'
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Share freshness, weight accuracy, and farmer communication."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
          />
          <button
            type="submit"
            disabled={submittingReview}
            className="w-full py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
          >
            {submittingReview ? 'Posting…' : isSignedIn ? 'Submit Review' : 'Sign in to Review'}
          </button>
        </form>
      </div>
    </section>
  );
}
