import { useMemo, useState } from 'react';
import { Truck } from 'lucide-react';
import {
  formatINR,
  getHubCoord,
  haversineKm,
  INDIA_HUBS,
  TRANSPORT_OPTIONS,
} from '../data/catalog';
import { t } from '../lib/i18n';
import { Language, TransportRequest, VehicleType } from '../types';

interface TransportViewProps {
  lang: Language;
  requests: TransportRequest[];
  isSignedIn: boolean;
  onOpenAuth: () => void;
  onBookTransport: (data: {
    pickupDistrict: string;
    dropDistrict: string;
    vehicleType: VehicleType;
    cargoWeightKg: number;
    preferredDate: string;
    estimatedCost: number;
  }) => Promise<void>;
}

export function TransportView({
  lang,
  requests,
  isSignedIn,
  onOpenAuth,
  onBookTransport,
}: TransportViewProps) {
  const [pickupDistrict, setPickupDistrict] = useState('Nashik');
  const [dropDistrict, setDropDistrict] = useState('Bengaluru');
  const [vehicleType, setVehicleType] = useState<VehicleType>('mini_truck');
  const [cargoWeightKg, setCargoWeightKg] = useState('800');
  const [preferredDate, setPreferredDate] = useState('2026-12-26');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const estimate = useMemo(() => {
    const p = getHubCoord(pickupDistrict);
    const dr = getHubCoord(dropDistrict);
    const km = Math.max(20, Math.round(haversineKm(p.lat, p.lng, dr.lat, dr.lng) * 1.22));
    const v = TRANSPORT_OPTIONS.find((o) => o.id === vehicleType) || TRANSPORT_OPTIONS[0];
    return { km, cost: Math.round(v.baseFare + km * v.ratePerKm) };
  }, [pickupDistrict, dropDistrict, vehicleType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onOpenAuth();
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      await onBookTransport({
        pickupDistrict,
        dropDistrict,
        vehicleType,
        cargoWeightKg: Math.max(10, Number(cargoWeightKg) || 100),
        preferredDate,
        estimatedCost: estimate.cost,
      });
      setMessage('Transport request submitted. Our regional dispatch coordinator will confirm.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Unable to book transport.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20 space-y-10">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B]">
          {t(lang, 'transportTitle')}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5D50] mt-1.5 max-w-2xl">
          {t(lang, 'transportSub')}
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
          {TRANSPORT_OPTIONS.map((opt) => {
            const active = vehicleType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVehicleType(opt.id)}
                className={`p-5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1B5E3A] bg-[#F1F5EE]'
                    : 'border-[#DCE4D8] bg-white hover:bg-[#FAFBF8]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <Truck className="w-5 h-5 text-[#1B5E3A]" />
                  <span className="font-mono tabular-nums text-xs text-[#4A5D50]">
                    Up to {opt.capacityKg} kg
                  </span>
                </div>
                <h2 className="font-semibold text-base text-[#14261B]">
                  {lang === 'ta' ? opt.labelTa : opt.label}
                </h2>
                <p className="text-xs text-[#4A5D50] mt-1 leading-relaxed">{opt.bestFor}</p>
                <div className="mt-4 pt-3 border-t border-[#DCE4D8]/60 text-xs font-mono tabular-nums text-[#14261B]">
                  Base {formatINR(opt.baseFare)} · {formatINR(opt.ratePerKm)}/km
                </div>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#DCE4D8] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#14261B]">
            Request Farm Pickup Vehicle
          </h2>
          {message && (
            <div className="p-3 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-xs text-[#14261B]">
              {message}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Pickup Hub</label>
              <select
                value={pickupDistrict}
                onChange={(e) => setPickupDistrict(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              >
                {INDIA_HUBS.map((d) => (
                  <option key={`p-${d.state}-${d.name}`} value={d.name}>
                    {d.name}, {d.state}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Drop Hub</label>
              <select
                value={dropDistrict}
                onChange={(e) => setDropDistrict(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              >
                {INDIA_HUBS.map((d) => (
                  <option key={`d-${d.state}-${d.name}`} value={d.name}>
                    {d.name}, {d.state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Cargo Weight (kg)
              </label>
              <input
                type="number"
                min={10}
                max={50000}
                value={cargoWeightKg}
                onChange={(e) => setCargoWeightKg(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Pickup Date</label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#F1F5EE] flex items-center justify-between">
            <div>
              <div className="text-xs text-[#4A5D50]">Estimated road distance</div>
              <div className="font-mono tabular-nums font-semibold text-[#14261B]">
                ~{estimate.km} km
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#4A5D50]">Estimated fare</div>
              <div className="font-mono tabular-nums text-xl font-semibold text-[#1B5E3A]">
                {formatINR(estimate.cost)}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
          >
            {saving
              ? 'Booking…'
              : isSignedIn
                ? 'Confirm Transport Request'
                : 'Sign in to Request Vehicle'}
          </button>
        </form>
      </div>

      {/* Existing Transport Requests */}
      {requests.length > 0 && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#DCE4D8]">
            <h2 className="font-semibold text-base text-[#14261B]">Your Transport Bookings</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                  <th className="py-3 px-5">Route</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4 text-right">Weight</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Est. Fare</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5EE]">
                {requests.map((r) => (
                  <tr key={r.reqId}>
                    <td className="py-3 px-5 font-medium text-[#14261B]">
                      {r.pickupDistrict} → {r.dropDistrict}
                    </td>
                    <td className="py-3 px-4 text-[#4A5D50]">{r.vehicleType.replace('_', ' ')}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {r.cargoWeightKg} kg
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#4A5D50]">
                      {r.preferredDate}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {r.estimatedCost ? formatINR(r.estimatedCost) : '—'}
                    </td>
                    <td className="py-3 px-5 text-right capitalize text-[#1B5E3A] font-medium">
                      {r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
