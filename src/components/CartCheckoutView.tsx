import { useState } from 'react';
import { Bike, CheckCircle2, Clock, Minus, Plus, Trash2 } from 'lucide-react';
import {
  formatINR,
  formatUnit,
  INDIA_HUBS,
  pickLocalRider,
  RIDER_VEHICLE_LABELS,
} from '../data/catalog';
import { t } from '../lib/i18n';
import {
  CartItem,
  DeliveryMethod,
  DeliveryRider,
  FarmerProfile,
  Language,
  PaymentMethod,
  UserProfile,
} from '../types';
import { ProductVisual } from './ProductVisual';
import { UpiPaymentPanel } from './UpiPaymentPanel';

interface CartCheckoutViewProps {
  lang: Language;
  items: CartItem[];
  farmers: FarmerProfile[];
  riders: DeliveryRider[];
  profile: UserProfile | null;
  isSignedIn: boolean;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrders: (checkout: {
    paymentMethod: PaymentMethod;
    deliveryMethod: DeliveryMethod;
    deliverySlot?: string;
    deliveryFee: number;
    deliveryAddress: string;
    deliveryDistrict: string;
    contactPhone: string;
    notes: string;
    upiId?: string;
  }) => Promise<string[]>;
  onConfirmUpiPaid: (orderIds: string[], upiRef: string) => Promise<void>;
  onOpenAuth: () => void;
  onBrowseMarket: () => void;
  onViewDashboard: () => void;
  onViewDelivery: () => void;
}

const DOOR_SLOTS = [
  'Today, 7:00 AM – 9:00 AM',
  'Today, 10:00 AM – 12:00 PM',
  'Today, 4:00 PM – 6:00 PM',
  'Today, 6:00 PM – 8:00 PM',
];

export function CartCheckoutView({
  lang,
  items,
  farmers,
  riders,
  profile,
  isSignedIn,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrders,
  onConfirmUpiPaid,
  onOpenAuth,
  onBrowseMarket,
  onViewDashboard,
  onViewDelivery,
}: CartCheckoutViewProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('LOCAL_EXPRESS');
  const [deliverySlot, setDeliverySlot] = useState(DOOR_SLOTS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState(profile?.address || '');
  const [deliveryDistrict, setDeliveryDistrict] = useState(profile?.district || 'Chennai');
  const [contactPhone, setContactPhone] = useState(profile?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedIds, setConfirmedIds] = useState<string[] | null>(null);
  const [confirmedExpress, setConfirmedExpress] = useState(false);
  const [pendingUpi, setPendingUpi] = useState<{
    orderIds: string[];
    amount: number;
    payeeName: string;
    upiId?: string;
  } | null>(null);
  const [paidRef, setPaidRef] = useState<string | null>(null);

  const assignedPreview = pickLocalRider(deliveryDistrict, riders);

  const primaryFarmer = items[0]
    ? farmers.find((f) => f.farmerId === items[0].product.farmerId)
    : undefined;

  const linePricing = items.map((item) => {
    const isBulk = Boolean(
      item.product.bulkMinQty &&
        item.product.bulkPricePerUnit &&
        item.quantity >= item.product.bulkMinQty,
    );
    const unitPrice =
      isBulk && item.product.bulkPricePerUnit
        ? item.product.bulkPricePerUnit
        : item.product.pricePerUnit;
    return {
      ...item,
      isBulk,
      unitPrice,
      total: unitPrice * item.quantity,
    };
  });

  const subtotal = linePricing.reduce((sum, l) => sum + l.total, 0);
  const deliveryFee =
    deliveryMethod === 'BUYER_PICKUP'
      ? 0
      : deliveryMethod === 'LOCAL_EXPRESS'
        ? subtotal >= 499
          ? 0
          : 29
        : deliveryMethod === 'LOCAL_SLOT'
          ? subtotal >= 499
            ? 0
            : 19
          : subtotal >= 2500
            ? 0
            : 120;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onOpenAuth();
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      setError('Please enter a complete delivery address (at least 5 characters).');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const snapshotAmount = grandTotal;
      const snapshotPayee = primaryFarmer?.farmName || items[0]?.product.farmName || 'Verified Farm';
      const snapshotUpiId = primaryFarmer?.upiId || '';
      const isLocal = deliveryMethod === 'LOCAL_EXPRESS' || deliveryMethod === 'LOCAL_SLOT';
      const ids = await onPlaceOrders({
        paymentMethod,
        deliveryMethod,
        deliverySlot: deliveryMethod === 'LOCAL_SLOT' ? deliverySlot : undefined,
        deliveryFee,
        deliveryAddress: deliveryAddress.trim(),
        deliveryDistrict,
        contactPhone: contactPhone.trim(),
        notes: notes.trim(),
        upiId: snapshotUpiId || undefined,
      });
      setConfirmedExpress(isLocal);
      if (paymentMethod === 'UPI' && ids.length > 0) {
        setPendingUpi({
          orderIds: ids,
          amount: snapshotAmount,
          payeeName: snapshotPayee,
          upiId: snapshotUpiId || undefined,
        });
      } else {
        setConfirmedIds(ids);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (pendingUpi) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <UpiPaymentPanel
          orderRefs={pendingUpi.orderIds}
          payeeName={pendingUpi.payeeName}
          initialUpiId={pendingUpi.upiId}
          amount={pendingUpi.amount}
          onConfirmPaid={async (utr) => {
            await onConfirmUpiPaid(pendingUpi.orderIds, utr);
            setPaidRef(utr);
            setConfirmedIds(pendingUpi.orderIds);
            setPendingUpi(null);
          }}
          onPayLater={() => {
            setConfirmedIds(pendingUpi.orderIds);
            setPendingUpi(null);
          }}
        />
      </section>
    );
  }

  if (confirmedIds) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-8 sm:p-12 space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#F1F5EE] text-[#1B5E3A] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#14261B]">
            {paidRef ? 'Payment Confirmed & Order Placed' : 'Direct Order Placed'}
          </h1>
          <p className="text-sm text-[#4A5D50] leading-relaxed">
            {paidRef
              ? `Your direct UPI payment (UTR: ${paidRef}) has been recorded with zero broker commission. Track dispatch live from your Buyer Hub.`
              : 'Your order has been sent straight to the farmer with zero broker commission. You can pay via UPI or track live dispatch status from your dashboard.'}
          </p>
          <div className="py-3 px-4 rounded-lg bg-[#F1F5EE] font-mono tabular-nums text-xs text-[#14261B]">
            Order Ref: {confirmedIds.join(', ')}
            {paidRef ? ` · UTR: ${paidRef}` : ''}
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {confirmedExpress && (
              <button
                type="button"
                onClick={onViewDelivery}
                className="px-6 py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
              >
                Track Local Rider Live
              </button>
            )}
            <button
              type="button"
              onClick={onViewDashboard}
              className={`px-6 py-3 rounded-lg text-sm font-semibold cursor-pointer ${
                confirmedExpress
                  ? 'border border-[#DCE4D8] text-[#14261B] hover:bg-[#F1F5EE]'
                  : 'bg-[#1B5E3A] hover:bg-[#14472C] text-white'
              }`}
            >
              Track Orders
            </button>
            <button
              type="button"
              onClick={onBrowseMarket}
              className="px-6 py-3 rounded-lg border border-[#DCE4D8] text-[#14261B] hover:bg-[#F1F5EE] text-sm font-semibold cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B] mb-8">
        {t(lang, 'cartTitle')}
      </h1>

      {items.length === 0 ? (
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-12 text-center space-y-4">
          <p className="text-base text-[#4A5D50]">{t(lang, 'cartEmpty')}</p>
          <button
            type="button"
            onClick={onBrowseMarket}
            className="px-6 py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
          >
            {t(lang, 'browseProduce')}
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-7 space-y-4">
            {linePricing.map((line) => (
              <div
                key={line.product.productId}
                className="bg-white border border-[#DCE4D8] rounded-xl p-4 sm:p-5 flex gap-4"
              >
                <div className="w-24 sm:w-28 shrink-0 rounded-lg overflow-hidden">
                  <ProductVisual
                    category={line.product.category}
                    name={line.product.name}
                    imageUrl={line.product.imageUrl}
                    aspectClass="aspect-square"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-semibold text-sm sm:text-base text-[#14261B] truncate">
                        {lang === 'ta' && line.product.nameTa
                          ? line.product.nameTa
                          : line.product.name}
                      </h2>
                      <p className="text-xs text-[#4A5D50] mt-0.5">
                        {line.product.farmName} · {line.product.district}
                      </p>
                      {line.isBulk && (
                        <p className="text-xs font-medium text-[#1B5E3A] mt-0.5">
                          Bulk discount rate active
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(line.product.productId)}
                      aria-label="Remove item"
                      className="p-1.5 text-[#4A5D50] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3">
                    <div className="inline-flex items-center border border-[#DCE4D8] rounded-lg bg-[#FAFBF8]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          onUpdateQty(
                            line.product.productId,
                            Math.max(1, line.quantity - (line.product.minOrderQty || 1)),
                          )
                        }
                        className="p-2 hover:bg-[#F1F5EE] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 font-mono tabular-nums text-xs font-semibold">
                        {line.quantity} {formatUnit(line.product.unit)}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          onUpdateQty(
                            line.product.productId,
                            line.quantity + (line.product.minOrderQty || 1),
                          )
                        }
                        className="p-2 hover:bg-[#F1F5EE] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="font-mono tabular-nums font-semibold text-[#14261B]">
                        {formatINR(line.total)}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#4A5D50]">
                        {formatINR(line.unitPrice)}/{formatUnit(line.product.unit)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Form */}
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-5 bg-white border border-[#DCE4D8] rounded-xl p-6 space-y-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#14261B]">
              {t(lang, 'checkoutTitle')}
            </h2>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-2">
                {t(lang, 'paymentMethod')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['UPI', 'COD', 'BANK'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2.5 px-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      paymentMethod === m
                        ? 'border-[#1B5E3A] bg-[#F1F5EE] text-[#1B5E3A]'
                        : 'border-[#DCE4D8] text-[#4A5D50]'
                    }`}
                  >
                    {m === 'COD' ? 'Cash on Delivery' : m === 'BANK' ? 'Bank Transfer' : 'UPI Pay'}
                  </button>
                ))}
              </div>
              {paymentMethod === 'UPI' && (
                <p className="text-[11px] text-[#4A5D50] mt-2">
                  Next step shows a live scannable UPI QR code &amp; GPay / PhonePe / Paytm / BHIM
                  payment links{primaryFarmer?.upiId ? ` (${primaryFarmer.upiId})` : ''}.
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-medium text-[#14261B]">
                {t(lang, 'deliveryMethod')}
              </label>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('LOCAL_EXPRESS')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    deliveryMethod === 'LOCAL_EXPRESS'
                      ? 'border-[#1B5E3A] bg-[#F1F5EE]'
                      : 'border-[#DCE4D8] bg-[#FAFBF8]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <Bike className="w-4 h-4 text-[#1B5E3A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#14261B]">
                        Express Door Delivery (20–40 min)
                      </div>
                      <div className="text-[11px] text-[#4A5D50]">
                        Local rider near {deliveryDistrict} · Handover OTP
                      </div>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#1B5E3A] shrink-0">
                    {subtotal >= 499 ? 'Free' : '₹29'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('LOCAL_SLOT')}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    deliveryMethod === 'LOCAL_SLOT'
                      ? 'border-[#1B5E3A] bg-[#F1F5EE]'
                      : 'border-[#DCE4D8] bg-[#FAFBF8]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#1B5E3A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#14261B]">
                        Same-Day Door Delivery Slot
                      </div>
                      <div className="text-[11px] text-[#4A5D50]">
                        Pick your preferred 2-hour delivery window
                      </div>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#1B5E3A] shrink-0">
                    {subtotal >= 499 ? 'Free' : '₹19'}
                  </span>
                </button>
              </div>

              {deliveryMethod === 'LOCAL_SLOT' && (
                <select
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-xs"
                >
                  {DOOR_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              )}

              {(deliveryMethod === 'LOCAL_EXPRESS' || deliveryMethod === 'LOCAL_SLOT') && (
                <div className="text-[11px] text-[#4A5D50] bg-[#FAFBF8] border border-[#DCE4D8] rounded-lg px-3 py-2">
                  Nearest local rider ready: <strong className="text-[#14261B]">{assignedPreview.name}</strong>{' '}
                  ({RIDER_VEHICLE_LABELS[assignedPreview.vehicleType].en} · ~{assignedPreview.etaMins || 25} min ETA)
                </div>
              )}

              <select
                aria-label="Other delivery options"
                value={
                  deliveryMethod === 'LOCAL_EXPRESS' || deliveryMethod === 'LOCAL_SLOT'
                    ? ''
                    : deliveryMethod
                }
                onChange={(e) => {
                  if (e.target.value) setDeliveryMethod(e.target.value as DeliveryMethod);
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-[#DCE4D8] bg-white text-xs text-[#4A5D50]"
              >
                <option value="">Or switch to bulk transport / farm pickup…</option>
                <option value="FARM_TRANSPORT">Farm Direct Bulk Transport</option>
                <option value="PARTNER_TRUCK">Partner Mini-Truck Transport</option>
                <option value="BUYER_PICKUP">Pickup at Farm (Free)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">District</label>
                <select
                  value={deliveryDistrict}
                  onChange={(e) => setDeliveryDistrict(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                >
                  {INDIA_HUBS.map((d) => (
                    <option key={`${d.state}-${d.name}`} value={d.name}>
                      {d.name}, {d.state}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">
                  {t(lang, 'contactPhone')}
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98400 00000"
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                {t(lang, 'deliveryAddress')} *
              </label>
              <textarea
                rows={2}
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Door / shop name, street, landmark, pincode"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                {t(lang, 'orderNotes')}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Morning delivery preferred, crate packaging..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>

            <div className="pt-4 border-t border-[#DCE4D8] space-y-2 text-sm">
              <div className="flex justify-between text-[#4A5D50]">
                <span>Produce subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#4A5D50]">
                <span>Broker commission</span>
                <span className="font-mono tabular-nums text-[#1B5E3A]">₹0</span>
              </div>
              <div className="flex justify-between text-[#4A5D50]">
                <span>Delivery estimate</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#14261B] pt-2 border-t border-[#F1F5EE]">
                <span>Total payable</span>
                <span className="font-mono tabular-nums">{formatINR(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {submitting
                ? 'Preparing Order…'
                : !isSignedIn
                  ? t(lang, 'signInRequired')
                  : paymentMethod === 'UPI'
                    ? `Proceed to UPI Pay (${formatINR(grandTotal)})`
                    : t(lang, 'placeOrder')}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
