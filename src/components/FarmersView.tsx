import { useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, MapPin, MessageSquare, Star, Truck, Wallet } from 'lucide-react';
import {
  formatINR,
  formatUnit,
  getHubCoord,
  haversineKm,
  INDIA_HUBS,
  INDIA_STATES,
} from '../data/catalog';
import { t } from '../lib/i18n';
import { FarmerProfile, Language, Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface FarmersViewProps {
  lang: Language;
  farmers: FarmerProfile[];
  products: Product[];
  selectedFarmerId: string | null;
  onSelectFarmer: (farmerId: string | null) => void;
  onSelectProduct: (product: Product) => void;
  onStartChatWithFarmer: (farmer: FarmerProfile) => void;
}

export function FarmersView({
  lang,
  farmers,
  products,
  selectedFarmerId,
  onSelectFarmer,
  onSelectProduct,
  onStartChatWithFarmer,
}: FarmersViewProps) {
  const [userHub, setUserHub] = useState('Hyderabad');
  const [stateFilter, setStateFilter] = useState('all');
  const [maxKm, setMaxKm] = useState(2500);
  const [methodFilter, setMethodFilter] = useState<'all' | 'Organic' | 'Natural' | 'Conventional'>('all');

  const origin = useMemo(() => getHubCoord(userHub), [userHub]);

  const enriched = useMemo(() => {
    return farmers
      .map((f) => {
        const fallback = getHubCoord(f.district, f.state);
        const lat = f.latitude ?? fallback.lat;
        const lng = f.longitude ?? fallback.lng;
        const distanceKm = haversineKm(origin.lat, origin.lng, lat, lng);
        const farmProducts = products.filter((p) => p.farmerId === f.farmerId);
        return { ...f, lat, lng, distanceKm, farmProducts };
      })
      .filter((f) => stateFilter === 'all' || f.state === stateFilter)
      .filter((f) => f.distanceKm <= maxKm)
      .filter((f) => methodFilter === 'all' || f.farmingType === methodFilter)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [farmers, products, origin, stateFilter, maxKm, methodFilter]);

  const activeFarmer = selectedFarmerId
    ? (() => {
        const found = farmers.find((f) => f.farmerId === selectedFarmerId);
        if (!found) return null;
        const fallback = getHubCoord(found.district, found.state);
        const lat = found.latitude ?? fallback.lat;
        const lng = found.longitude ?? fallback.lng;
        return {
          ...found,
          lat,
          lng,
          distanceKm: haversineKm(origin.lat, origin.lng, lat, lng),
          farmProducts: products.filter((p) => p.farmerId === found.farmerId),
        };
      })()
    : null;

  // All-India bounding box projection
  const project = (lat: number, lng: number) => {
    const minLat = 6.5;
    const maxLat = 36.5;
    const minLng = 67.5;
    const maxLng = 97.5;
    const x = ((lng - minLng) / (maxLng - minLng)) * 320 + 40;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 290 + 18;
    return { x, y };
  };

  // Simplified stylized India geographic silhouette mapped to the same lat/lng box
  const indiaOutlineCoords: [number, number][] = [
    [35.2, 74.5], [34.4, 77.5], [32.3, 78.9], [30.2, 80.5], [28.0, 81.2],
    [27.2, 84.5], [26.8, 88.2], [27.9, 89.2], [27.5, 92.2], [28.2, 95.8],
    [26.5, 95.2], [24.2, 94.0], [22.0, 92.9], [23.8, 91.5], [25.1, 89.8],
    [22.4, 89.0], [21.6, 87.2], [19.8, 85.8], [17.7, 83.3], [15.9, 80.8],
    [13.1, 80.3], [10.3, 79.8], [8.1, 77.5], [9.9, 76.2], [12.9, 74.8],
    [15.4, 73.8], [19.1, 72.8], [21.7, 72.1], [20.9, 70.4], [22.5, 69.0],
    [23.7, 68.5], [24.8, 70.8], [27.5, 70.2], [29.8, 73.2], [32.1, 74.5],
  ];
  const outlinePath =
    indiaOutlineCoords
      .map(([lat, lng], idx) => {
        const pt = project(lat, lng);
        return `${idx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  if (activeFarmer) {
    return (
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-10">
        <button
          type="button"
          onClick={() => onSelectFarmer(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A5D50] hover:text-[#14261B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to farmers across India
        </button>

        <div className="bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D50]">
              <span>{activeFarmer.farmingType} Farm</span>
              <span aria-hidden="true">·</span>
              <span>
                {activeFarmer.district}, {activeFarmer.state}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {activeFarmer.distanceKm} km from {userHub}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B] flex items-center gap-2.5 flex-wrap">
              {activeFarmer.farmName}
              {activeFarmer.verified && <BadgeCheck className="w-6 h-6 text-[#1B5E3A]" />}
            </h1>
            <p className="text-sm font-medium text-[#1B5E3A]">
              Grower: {activeFarmer.farmerName} ·{' '}
              {activeFarmer.verified ? t(lang, 'verifiedFarm') : t(lang, 'pendingVerify')}
            </p>
            <p className="text-sm sm:text-base text-[#4A5D50] leading-relaxed max-w-2xl">
              {activeFarmer.bio ||
                'Direct-from-field agricultural producer partnering with Farm2Market buyers across India.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-6 text-sm text-[#14261B]">
              <div>
                <span className="text-xs text-[#4A5D50] block">Farm Size</span>
                <span className="font-mono tabular-nums font-semibold">
                  {activeFarmer.farmSizeAcres || 0} acres
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Rating</span>
                <span className="font-mono tabular-nums font-semibold inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#B4690E] text-[#B4690E]" />
                  {(activeFarmer.rating || 4.8).toFixed(1)} ({activeFarmer.reviewCount || 0})
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Transport</span>
                <span className="font-medium inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#1B5E3A]" />
                  {activeFarmer.transportAvailable ? 'Farm / interstate truck' : 'Partner truck'}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#4A5D50] block">Direct Pay</span>
                <span className="font-medium inline-flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-[#1B5E3A]" />
                  UPI & COD
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3 lg:items-end justify-center">
            <button
              type="button"
              onClick={() => onStartChatWithFarmer(activeFarmer)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              {t(lang, 'chatFarmer')}
            </button>
            {activeFarmer.primaryCrops && (
              <p className="text-xs text-[#4A5D50] lg:text-right max-w-xs">
                Primary crops: {activeFarmer.primaryCrops}
              </p>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-[#14261B] mb-6">
            Produce from {activeFarmer.farmName}
          </h2>
          {activeFarmer.farmProducts.length === 0 ? (
            <p className="text-sm text-[#4A5D50] bg-white border border-[#DCE4D8] rounded-xl p-6">
              This farmer has no active produce listings right now. Send a message to pre-book the
              next harvest.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeFarmer.farmProducts.map((product) => (
                <button
                  key={product.productId}
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="group text-left bg-white border border-[#DCE4D8] rounded-xl overflow-hidden cursor-pointer"
                >
                  <ProductVisual
                    category={product.category}
                    name={product.name}
                    imageUrl={product.imageUrl}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-sm text-[#14261B] group-hover:text-[#1B5E3A]">
                      {lang === 'ta' && product.nameTa ? product.nameTa : product.name}
                    </h3>
                    <div className="flex items-baseline justify-between mt-2">
                      <span className="font-mono tabular-nums font-semibold text-[#1B5E3A]">
                        {formatINR(product.pricePerUnit)}/{formatUnit(product.unit)}
                      </span>
                      <span className="text-xs text-[#4A5D50] font-mono tabular-nums">
                        {product.availableQty} left
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  const originPt = project(origin.lat, origin.lng);

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B]">
          {t(lang, 'nearbyFarmersTitle')}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5D50] mt-1.5 max-w-2xl">
          {t(lang, 'nearbyFarmersSub')}
        </p>
      </div>

      {/* Location Controls + All-India Spatial Map */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#DCE4D8] rounded-xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                Your City / Buyer Hub
              </label>
              <select
                value={userHub}
                onChange={(e) => setUserHub(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
              >
                {INDIA_HUBS.map((d) => (
                  <option key={`${d.state}-${d.name}`} value={d.name}>
                    {lang === 'ta' ? `${d.nameTa} — ${d.state}` : `${d.name}, ${d.state}`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                Filter Farmers by State
              </label>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
              >
                <option value="all">All States & UTs</option>
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="font-medium text-[#14261B]">Search Radius</label>
                <span className="font-mono tabular-nums font-semibold text-[#1B5E3A]">
                  {maxKm} km
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={3000}
                step={50}
                value={maxKm}
                onChange={(e) => setMaxKm(Number(e.target.value))}
                className="w-full accent-[#1B5E3A]"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-[#14261B] mb-2">Farming Method</span>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'Organic', 'Natural', 'Conventional'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethodFilter(m)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                      methodFilter === m
                        ? 'bg-[#1B5E3A] text-white'
                        : 'bg-[#F1F5EE] text-[#4A5D50] hover:text-[#14261B]'
                    }`}
                  >
                    {m === 'all' ? 'All Farms' : m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs text-[#4A5D50] pt-4 border-t border-[#F1F5EE]">
            Showing <strong className="font-mono tabular-nums text-[#14261B]">{enriched.length}</strong>{' '}
            verified farms within {maxKm} km of {userHub}, sorted by distance.
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#F1F5EE] border border-[#DCE4D8] rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between text-xs text-[#4A5D50] mb-3">
            <span className="font-medium text-[#14261B]">All-India Direct Sourcing Map</span>
            <span>Click any farm marker to inspect profile</span>
          </div>
          <svg
            viewBox="0 0 400 326"
            className="w-full h-[300px] sm:h-[326px] rounded-lg bg-[#E9F0E5] border border-[#DCE4D8]"
            role="img"
            aria-label="Pan-India verified farm locations"
          >
            {/* India silhouette */}
            <path
              d={outlinePath}
              fill="#FFFFFF"
              fillOpacity="0.88"
              stroke="#B7C7B2"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />

            {/* Direct sourcing links */}
            {enriched.map((f) => {
              const pt = project(f.lat, f.lng);
              return (
                <line
                  key={`line-${f.farmerId}`}
                  x1={originPt.x}
                  y1={originPt.y}
                  x2={pt.x}
                  y2={pt.y}
                  stroke="#1B5E3A"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Farmer pins */}
            {enriched.map((f) => {
              const pt = project(f.lat, f.lng);
              return (
                <g
                  key={f.farmerId}
                  onClick={() => onSelectFarmer(f.farmerId)}
                  className="cursor-pointer"
                >
                  <circle cx={pt.x} cy={pt.y} r="5.5" fill="#1B5E3A" stroke="#FFFFFF" strokeWidth="1.8" />
                  <text
                    x={pt.x + 8}
                    y={pt.y + 3.5}
                    fontSize="9"
                    fill="#14261B"
                    fontWeight="600"
                  >
                    {f.district}
                  </text>
                </g>
              );
            })}

            {/* Buyer origin pin */}
            <g>
              <circle cx={originPt.x} cy={originPt.y} r="7" fill="#B4690E" stroke="#FFFFFF" strokeWidth="2.2" />
              <text
                x={originPt.x}
                y={originPt.y - 10}
                textAnchor="middle"
                fontSize="9.5"
                fill="#B4690E"
                fontWeight="700"
              >
                You: {userHub}
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Farmer Directory Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {enriched.map((farmer) => (
          <article
            key={farmer.farmerId}
            className="bg-white border border-[#DCE4D8] rounded-xl p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[#4A5D50] mb-2">
                <span>{farmer.farmingType} · {farmer.state}</span>
                <span className="font-mono tabular-nums font-medium text-[#1B5E3A]">
                  {farmer.distanceKm} km away
                </span>
              </div>
              <h2 className="font-display text-xl font-semibold text-[#14261B] flex items-center gap-1.5">
                <span className="truncate">{farmer.farmName}</span>
                {farmer.verified && <BadgeCheck className="w-4 h-4 text-[#1B5E3A] shrink-0" />}
              </h2>
              <p className="text-xs text-[#4A5D50] mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {farmer.farmerName} · {farmer.district}
              </p>
              <p className="text-sm text-[#4A5D50] mt-3 line-clamp-2 leading-relaxed">
                {farmer.bio || farmer.primaryCrops}
              </p>
            </div>

            <div className="pt-4 border-t border-[#F1F5EE] flex items-center justify-between gap-3">
              <div className="text-xs text-[#4A5D50] tabular-nums">
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#14261B]">
                  <Star className="w-3.5 h-3.5 fill-[#B4690E] text-[#B4690E]" />
                  {(farmer.rating || 4.8).toFixed(1)}
                </span>{' '}
                · {farmer.farmProducts.length} active lots
              </div>
              <button
                type="button"
                onClick={() => onSelectFarmer(farmer.farmerId)}
                className="px-4 py-2 rounded-lg bg-[#F1F5EE] hover:bg-[#1B5E3A] text-[#14261B] hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                View Farm
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
