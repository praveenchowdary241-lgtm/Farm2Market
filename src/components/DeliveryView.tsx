import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bike,
  Clock,
  KeyRound,
  MapPin,
  Phone,
  Search,
  Star,
  UserPlus,
} from 'lucide-react';
import {
  formatINR,
  formatUnit,
  INDIA_HUBS,
  INDIA_STATES,
  RIDER_VEHICLE_LABELS,
} from '../data/catalog';
import { ORDER_STATUS_LABELS } from '../lib/i18n';
import {
  DeliveryRider,
  Language,
  Order,
  OrderStatus,
  RiderVehicleType,
  UserProfile,
} from '../types';

interface DeliveryViewProps {
  lang: Language;
  profile: UserProfile;
  orders: Order[];
  riders: DeliveryRider[];
  onUpdateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    paymentStatus?: Order['paymentStatus'],
    riderAssign?: { riderName: string; riderPhone: string; riderVehicle: string; deliveryEtaMins: number },
  ) => Promise<void>;
  onRegisterRider: (data: {
    name: string;
    phone: string;
    state: string;
    district: string;
    vehicleType: RiderVehicleType;
    ratePerKm: number;
  }) => Promise<void>;
  onToggleRiderAvailability: (riderId: string, available: boolean) => Promise<void>;
  onBrowseMarket: () => void;
}

const TRACK_STEPS: { status: OrderStatus; en: string; ta: string }[] = [
  { status: 'pending', en: 'Placed', ta: 'பதிவு' },
  { status: 'accepted', en: 'Rider Assigned', ta: 'டெலிவரி நபர்' },
  { status: 'packed', en: 'Picked Up', ta: 'எடுக்கப்பட்டது' },
  { status: 'in_transit', en: 'On The Way', ta: 'வழியில் உள்ளது' },
  { status: 'delivered', en: 'At Your Door', ta: 'வழங்கப்பட்டது' },
];

export function DeliveryView({
  lang,
  profile,
  orders,
  riders,
  onUpdateOrderStatus,
  onRegisterRider,
  onToggleRiderAvailability,
  onBrowseMarket,
}: DeliveryViewProps) {
  const [tab, setTab] = useState<'track' | 'riders' | 'join'>('track');
  const [cityFilter, setCityFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Join as local rider form state
  const [rName, setRName] = useState(profile.displayName || '');
  const [rPhone, setRPhone] = useState(profile.phone || '');
  const [rState, setRState] = useState(profile.state || 'Tamil Nadu');
  const [rDistrict, setRDistrict] = useState(profile.district || 'Chennai');
  const [rVehicle, setRVehicle] = useState<RiderVehicleType>('ev_scooter');
  const [rRate, setRRate] = useState('8');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const doorOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.deliveryMethod === 'LOCAL_EXPRESS' ||
          o.deliveryMethod === 'LOCAL_SLOT' ||
          Boolean(o.riderName),
      ),
    [orders],
  );

  const myRiderProfile = useMemo(
    () => riders.find((r) => r.ownerId === profile.uid) || null,
    [riders, profile.uid],
  );

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    riders.forEach((r) => set.add(r.district));
    return Array.from(set).sort();
  }, [riders]);

  const filteredRiders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return riders.filter((r) => {
      if (cityFilter !== 'all' && r.district !== cityFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q)
      );
    });
  }, [riders, cityFilter, search]);

  const onlineCount = riders.filter((r) => r.available).length;

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rName.trim().length < 2 || rPhone.trim().length < 7) {
      setNotice('Please enter a valid name and mobile number.');
      return;
    }
    setSaving(true);
    setNotice('');
    try {
      await onRegisterRider({
        name: rName.trim(),
        phone: rPhone.trim(),
        state: rState,
        district: rDistrict.trim() || rState,
        vehicleType: rVehicle,
        ratePerKm: Math.max(1, Math.min(200, Number(rRate) || 8)),
      });
      setNotice('You are now listed as a Local Door Delivery Partner!');
      setTab('riders');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to register rider profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DCE4D8] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1B5E3A]">
            {lang === 'ta'
              ? 'உள்ளூர் டெலிவரி · 20–40 நிமிட விரைவு விநியோகம்'
              : 'Hyperlocal Door Delivery · 20–40 Min Express'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B] [text-wrap:balance]">
            {lang === 'ta'
              ? 'பண்ணையிலிருந்து நேராக உங்கள் வீட்டு வாசலுக்கு'
              : 'Quick Local Door Delivery'}
          </h1>
          <p className="text-sm text-[#4A5D50] max-w-2xl leading-relaxed">
            {lang === 'ta'
              ? 'அருகிலுள்ள உள்ளூர் டெலிவரி நபர்கள் மூலம் புதிய காய்கறிகள், பழங்கள் மற்றும் மளிகை பொருட்களை விரைவாக வீட்டிற்கே பெறுங்கள்.'
              : 'Get fresh farm produce delivered straight to your doorstep by verified local delivery partners on EV scooters, bikes, and cargo e-trikes—with live handover OTP.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onBrowseMarket}
          className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          {lang === 'ta' ? 'விரைவு ஆர்டர் செய்' : 'Order Express Now'}
        </button>
      </div>

      {/* 3-Column Snapshot Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#F1F5EE] text-[#1B5E3A] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-xl font-semibold text-[#14261B]">
              20–40 min
            </div>
            <div className="text-xs text-[#4A5D50] mt-0.5">
              Express local pickup from farm hub to door
            </div>
          </div>
        </div>
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#F1F5EE] text-[#1B5E3A] flex items-center justify-center shrink-0">
            <Bike className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-xl font-semibold text-[#14261B]">
              {onlineCount} Online
            </div>
            <div className="text-xs text-[#4A5D50] mt-0.5">
              Local delivery riders ready across hubs
            </div>
          </div>
        </div>
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#F1F5EE] text-[#1B5E3A] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-xl font-semibold text-[#14261B]">
              ₹29 / Free
            </div>
            <div className="text-xs text-[#4A5D50] mt-0.5">
              Free express delivery on orders ₹499+
            </div>
          </div>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-sm text-[#14261B]">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'track', label: `Live Door Deliveries (${doorOrders.length})` },
          { id: 'riders', label: `Local Riders (${riders.length})` },
          {
            id: 'join',
            label: myRiderProfile ? 'My Rider Profile' : 'Join as Local Rider',
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id ? 'bg-[#1B5E3A] text-white' : 'bg-[#F1F5EE] text-[#4A5D50]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Live Door Deliveries Tab */}
      {tab === 'track' && (
        <div className="space-y-4">
          {doorOrders.length === 0 ? (
            <div className="bg-white border border-[#DCE4D8] rounded-xl p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F1F5EE] text-[#1B5E3A] mx-auto flex items-center justify-center">
                <Bike className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-xl font-semibold text-[#14261B]">
                  No active express door deliveries yet
                </h2>
                <p className="text-sm text-[#4A5D50] max-w-md mx-auto">
                  Add fresh produce to your cart and choose &ldquo;Express Door Delivery (20–40
                  min)&rdquo; at checkout to get an instant local rider and handover OTP.
                </p>
              </div>
              <button
                type="button"
                onClick={onBrowseMarket}
                className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
              >
                Shop Fresh Produce
              </button>
            </div>
          ) : (
            doorOrders.map((order) => {
              const idx = TRACK_STEPS.findIndex((s) => s.status === order.status);
              const isTerminalNeg = order.status === 'cancelled' || order.status === 'rejected';
              const isSellerOrAdmin = profile.role === 'farmer' || profile.role === 'admin';
              const fallbackRider =
                riders.find(
                  (r) =>
                    r.available &&
                    r.district.toLowerCase() === (order.deliveryDistrict || '').toLowerCase(),
                ) || riders.find((r) => r.available);

              return (
                <article
                  key={order.orderId}
                  className="bg-white border border-[#DCE4D8] rounded-xl p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D50]">
                        <span className="font-mono tabular-nums">{order.orderId}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#1B5E3A]">
                          {order.deliveryMethod === 'LOCAL_EXPRESS'
                            ? 'Express 20–40 min'
                            : order.deliverySlot || 'Same-Day Door Slot'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ORDER_STATUS_LABELS[order.status][lang]}</span>
                      </div>
                      <h3 className="font-semibold text-base sm:text-lg text-[#14261B]">
                        {order.productName} — {order.quantity} {formatUnit(order.unit)}
                      </h3>
                      <p className="text-xs text-[#4A5D50] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {order.deliveryAddress}
                          {order.deliveryDistrict ? `, ${order.deliveryDistrict}` : ''}
                        </span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col sm:items-end justify-between gap-2 shrink-0">
                      <div className="font-mono tabular-nums text-lg font-semibold text-[#14261B]">
                        {formatINR(order.totalAmount)}
                      </div>
                      {order.deliveryOtp && !isTerminalNeg && order.status !== 'delivered' && (
                        <div className="px-3 py-1.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-xs text-[#14261B] font-mono tabular-nums">
                          Door OTP: <strong>{order.deliveryOtp}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Assigned Local Rider Card */}
                  {order.riderName && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#FAFBF8] border border-[#DCE4D8]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#1B5E3A] text-white flex items-center justify-center shrink-0">
                          <Bike className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[#14261B]">
                            {order.riderName}
                          </div>
                          <div className="text-xs text-[#4A5D50]">
                            {order.riderVehicle || 'EV Scooter'} ·{' '}
                            {order.deliveryEtaMins ? `ETA ~${order.deliveryEtaMins} mins` : 'Assigned'}
                          </div>
                        </div>
                      </div>
                      {order.riderPhone && (
                        <a
                          href={`tel:${order.riderPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-xs font-semibold text-[#14261B]"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#1B5E3A]" />
                          Call Rider
                        </a>
                      )}
                    </div>
                  )}

                  {/* 5-Stage Progress Bar */}
                  {!isTerminalNeg && (
                    <div className="grid grid-cols-5 gap-2">
                      {TRACK_STEPS.map((st, sIdx) => {
                        const active = idx >= sIdx;
                        return (
                          <div key={st.status} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                active ? 'bg-[#1B5E3A]' : 'bg-[#E5ECE2]'
                              }`}
                            />
                            <div
                              className={`text-[11px] truncate ${
                                active ? 'font-semibold text-[#14261B]' : 'text-[#4A5D50]'
                              }`}
                            >
                              {lang === 'ta' ? st.ta : st.en}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Farmer/Admin quick dispatch actions */}
                  {isSellerOrAdmin && !isTerminalNeg && order.status !== 'delivered' && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F1F5EE]">
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateOrderStatus(
                              order.orderId,
                              'accepted',
                              undefined,
                              fallbackRider
                                ? {
                                    riderName: order.riderName || fallbackRider.name,
                                    riderPhone: order.riderPhone || fallbackRider.phone,
                                    riderVehicle:
                                      order.riderVehicle ||
                                      RIDER_VEHICLE_LABELS[fallbackRider.vehicleType].en,
                                    deliveryEtaMins: order.deliveryEtaMins || fallbackRider.etaMins || 28,
                                  }
                                : undefined,
                            )
                          }
                          className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Accept &amp; Assign Local Rider
                        </button>
                      )}
                      {order.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.orderId, 'packed')}
                          className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Handed to Rider
                        </button>
                      )}
                      {order.status === 'packed' && (
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.orderId, 'in_transit')}
                          className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Rider Out for Door Delivery
                        </button>
                      )}
                      {order.status === 'in_transit' && (
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.orderId, 'delivered', 'paid')}
                          className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm OTP &amp; Mark Delivered
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* Nearby Local Riders Tab */}
      {tab === 'riders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4A5D50] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search local rider, city, or state..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#DCE4D8] bg-white text-sm focus:outline-none focus:border-[#1B5E3A]"
              />
            </div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filter riders by city"
              className="px-4 py-2.5 rounded-lg border border-[#DCE4D8] bg-white text-sm focus:outline-none focus:border-[#1B5E3A]"
            >
              <option value="all">All Cities / Hubs</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRiders.map((rider) => {
              const vInfo = RIDER_VEHICLE_LABELS[rider.vehicleType];
              const isMine = rider.ownerId === profile.uid;
              return (
                <div
                  key={rider.riderId}
                  className="bg-white border border-[#DCE4D8] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold text-base text-[#14261B]">{rider.name}</h3>
                          {rider.verified && <BadgeCheck className="w-4 h-4 text-[#1B5E3A]" />}
                        </div>
                        <p className="text-xs text-[#4A5D50] mt-0.5">
                          {rider.district}, {rider.state}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          rider.available ? 'text-[#1B5E3A]' : 'text-[#4A5D50]'
                        }`}
                      >
                        {rider.available ? 'Online' : 'Offline'}
                      </span>
                    </div>

                    <div className="text-xs text-[#4A5D50] space-y-1.5 pt-2 border-t border-[#F1F5EE]">
                      <div className="flex justify-between">
                        <span>Vehicle</span>
                        <span className="font-medium text-[#14261B]">
                          {lang === 'ta' ? vInfo.ta : vInfo.en} ({vInfo.capacity})
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Pickup ETA</span>
                        <span className="font-mono tabular-nums font-medium text-[#14261B]">
                          ~{rider.etaMins || 25} min
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Local Rate</span>
                        <span className="font-mono tabular-nums font-medium text-[#14261B]">
                          ₹{rider.ratePerKm || 8}/km
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rating &amp; Trips</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#14261B]">
                          <Star className="w-3 h-3 fill-[#B4690E] text-[#B4690E]" />
                          {(rider.rating || 4.8).toFixed(1)} · {rider.tripsCompleted || 0} trips
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`tel:${rider.phone.replace(/\s+/g, '')}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F1F5EE] hover:bg-[#1B5E3A] text-[#14261B] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call {rider.phone.slice(-5)}
                    </a>
                    {isMine && (
                      <button
                        type="button"
                        onClick={() => onToggleRiderAvailability(rider.riderId, !rider.available)}
                        className="px-3 py-2 rounded-lg border border-[#DCE4D8] text-xs font-semibold text-[#14261B] hover:bg-[#FAFBF8] cursor-pointer"
                      >
                        {rider.available ? 'Go Offline' : 'Go Online'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Join as Local Delivery Rider Tab */}
      {tab === 'join' && (
        <div className="max-w-2xl bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F1F5EE] text-[#1B5E3A] flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#14261B]">
                {myRiderProfile
                  ? 'Manage Your Local Rider Status'
                  : 'Register as a Local Delivery Guy'}
              </h2>
              <p className="text-sm text-[#4A5D50] mt-1">
                Earn directly on every neighborhood farm-to-door delivery with your EV scooter,
                bike, cargo e-trike, or mini van.
              </p>
            </div>
          </div>

          {myRiderProfile && (
            <div className="p-4 rounded-xl bg-[#F1F5EE] border border-[#DCE4D8] flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#14261B]">{myRiderProfile.name}</div>
                <div className="text-xs text-[#4A5D50]">
                  {myRiderProfile.district}, {myRiderProfile.state} ·{' '}
                  {RIDER_VEHICLE_LABELS[myRiderProfile.vehicleType].en} ·{' '}
                  {myRiderProfile.available ? 'Online for deliveries' : 'Currently Offline'}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onToggleRiderAvailability(myRiderProfile.riderId, !myRiderProfile.available)
                }
                className="px-4 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {myRiderProfile.available ? 'Switch Offline' : 'Go Online Now'}
              </button>
            </div>
          )}

          <form onSubmit={handleJoinSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={rName}
                  onChange={(e) => setRName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={rPhone}
                  onChange={(e) => setRPhone(e.target.value)}
                  placeholder="+91 98400 00000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">State / UT</label>
                <select
                  value={rState}
                  onChange={(e) => {
                    const st = e.target.value;
                    setRState(st);
                    const match = INDIA_HUBS.find((h) => h.state === st);
                    if (match) setRDistrict(match.name);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                >
                  {INDIA_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">
                  City / Hub Area *
                </label>
                <input
                  type="text"
                  required
                  value={rDistrict}
                  onChange={(e) => setRDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">
                  Delivery Vehicle
                </label>
                <select
                  value={rVehicle}
                  onChange={(e) => setRVehicle(e.target.value as RiderVehicleType)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                >
                  {(Object.keys(RIDER_VEHICLE_LABELS) as RiderVehicleType[]).map((vk) => (
                    <option key={vk} value={vk}>
                      {RIDER_VEHICLE_LABELS[vk].en} ({RIDER_VEHICLE_LABELS[vk].capacity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#14261B] mb-1">
                  Rate per km (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={rRate}
                  onChange={(e) => setRRate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {saving
                ? 'Saving…'
                : myRiderProfile
                  ? 'Update Rider Profile'
                  : 'Register & Go Online'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
