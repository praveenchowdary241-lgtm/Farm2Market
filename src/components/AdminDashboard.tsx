import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BadgeCheck, Check, Database, LogOut, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS, t } from '../lib/i18n';
import {
  CategoryId,
  Complaint,
  FarmerProfile,
  Language,
  MarketPriceItem,
  Order,
  Product,
  UserProfile,
} from '../types';

interface AdminDashboardProps {
  lang: Language;
  profile: UserProfile;
  users: UserProfile[];
  farmers: FarmerProfile[];
  products: Product[];
  orders: Order[];
  complaints: Complaint[];
  marketRates: MarketPriceItem[];
  onVerifyFarmer: (farmerId: string, verified: boolean) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onResolveComplaint: (complaintId: string, status: Complaint['status'], note: string) => Promise<void>;
  onSaveMarketRate: (item: MarketPriceItem) => Promise<void>;
  onDeleteMarketRate: (rateId: string) => Promise<void>;
  onSyncDefaultRates: () => Promise<void>;
  onSeedSampleData: () => Promise<void>;
  onSignOut: () => void;
}

const EMPTY_RATE: Omit<MarketPriceItem, 'id' | 'updatedAt'> = {
  commodity: '',
  commodityTa: '',
  category: 'vegetables',
  unit: 'kg',
  mandiPrice: 30,
  directFarmPrice: 24,
  retailPrice: 42,
  trend: 'stable',
  changePct: 0,
  hub: 'Hyderabad, Telangana',
  updatedDate: new Date().toISOString().slice(0, 10),
};

export function AdminDashboard({
  lang,
  profile,
  users,
  farmers,
  products,
  orders,
  complaints,
  marketRates,
  onVerifyFarmer,
  onDeleteProduct,
  onResolveComplaint,
  onSaveMarketRate,
  onDeleteMarketRate,
  onSyncDefaultRates,
  onSeedSampleData,
  onSignOut,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<'stats' | 'rates' | 'farmers' | 'products' | 'orders' | 'complaints' | 'users'>('stats');
  const [seeding, setSeeding] = useState(false);
  const [syncingRates, setSyncingRates] = useState(false);
  const [notice, setNotice] = useState('');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  // Daily rate editor state
  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [showRateForm, setShowRateForm] = useState(false);
  const [rateDraft, setRateDraft] = useState<Omit<MarketPriceItem, 'id' | 'updatedAt'>>(EMPTY_RATE);
  const [savingRate, setSavingRate] = useState(false);

  const gmv = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled' && o.status !== 'rejected')
        .reduce((s, o) => s + o.totalAmount, 0),
    [orders],
  );

  const listingsByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return Object.entries(map).map(([cat, count]) => ({
      name: CATEGORY_LABELS[cat as CategoryId]?.en || cat,
      count,
    }));
  }, [products]);

  const handleSeed = async () => {
    setSeeding(true);
    setNotice('');
    try {
      await onSeedSampleData();
      setNotice('Sample farmers and produce catalog restored.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to restore sample data.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSyncRates = async () => {
    setSyncingRates(true);
    setNotice('');
    try {
      await onSyncDefaultRates();
      setNotice('All-India daily market rates refreshed.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to sync default market rates.');
    } finally {
      setSyncingRates(false);
    }
  };

  const startEditRate = (item: MarketPriceItem) => {
    setEditingRateId(item.id);
    setShowRateForm(true);
    setRateDraft({
      commodity: item.commodity,
      commodityTa: item.commodityTa || '',
      category: item.category,
      unit: item.unit,
      mandiPrice: item.mandiPrice,
      directFarmPrice: item.directFarmPrice,
      retailPrice: item.retailPrice,
      trend: item.trend,
      changePct: item.changePct,
      hub: item.hub,
      updatedDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rateDraft.commodity.trim() || !rateDraft.hub.trim()) return;
    setSavingRate(true);
    setNotice('');
    try {
      const id =
        editingRateId ||
        `mp_${rateDraft.commodity.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32)}_${Date.now().toString(36)}`;
      await onSaveMarketRate({
        ...rateDraft,
        id,
        commodity: rateDraft.commodity.trim(),
        commodityTa: (rateDraft.commodityTa || '').trim(),
        hub: rateDraft.hub.trim(),
        mandiPrice: Number(rateDraft.mandiPrice),
        directFarmPrice: Number(rateDraft.directFarmPrice),
        retailPrice: Number(rateDraft.retailPrice),
        changePct: Math.max(0, Math.min(100, Number(rateDraft.changePct) || 0)),
        updatedDate: new Date().toISOString().slice(0, 10),
      });
      setEditingRateId(null);
      setShowRateForm(false);
      setRateDraft({ ...EMPTY_RATE, updatedDate: new Date().toISOString().slice(0, 10) });
      setNotice('Daily market rate published live.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save market rate.');
    } finally {
      setSavingRate(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE4D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#1B5E3A] mb-1">
            Platform Administration · {profile.email || profile.phone || 'Admin'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#14261B]">
            {t(lang, 'adminDashboardTitle')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            <Database className="w-4 h-4" />
            {seeding ? 'Seeding…' : t(lang, 'seedCatalog')}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white text-sm text-[#4A5D50] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t(lang, 'signOut')}
          </button>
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
          { id: 'stats', label: 'Statistics' },
          { id: 'rates', label: `Daily Rates (${marketRates.length})` },
          { id: 'farmers', label: `Farmers (${farmers.length})` },
          { id: 'products', label: `Listings (${products.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'complaints', label: `Complaints (${complaints.length})` },
          { id: 'users', label: `Users (${users.length})` },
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

      {tab === 'stats' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Platform Order Volume', value: formatINR(gmv) },
              { label: 'Verified Farmers', value: String(farmers.filter((f) => f.verified).length) },
              { label: 'Active Listings', value: String(products.length) },
              {
                label: 'Open Complaints',
                value: String(complaints.filter((c) => c.status !== 'resolved').length),
              },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-[#DCE4D8] rounded-xl p-5">
                <div className="text-xs text-[#4A5D50]">{s.label}</div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-[#14261B] mt-1">
                  {s.value}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#DCE4D8] rounded-xl p-6">
            <h2 className="font-semibold text-base text-[#14261B] mb-4">
              Listings Distribution by Agricultural Category
            </h2>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={listingsByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4A5D50' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4A5D50' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1B5E3A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'rates' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#14261B]">
                Daily Mandi &amp; Direct Farm Rates
              </h2>
              <p className="text-xs text-[#4A5D50] mt-0.5">
                Changes published here update Today&apos;s Prices, the Home rate strip, and Seller
                benchmarks immediately.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSyncRates}
                disabled={syncingRates}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-xs font-semibold text-[#14261B] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {syncingRates ? 'Syncing…' : 'Sync Default Rates'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingRateId(null);
                  setRateDraft({ ...EMPTY_RATE, updatedDate: new Date().toISOString().slice(0, 10) });
                  setShowRateForm(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Rate
              </button>
            </div>
          </div>

          {showRateForm && (
            <form
              onSubmit={handleRateSubmit}
              className="bg-white border border-[#1B5E3A] rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base text-[#14261B]">
                  {editingRateId ? 'Edit Commodity Rate' : 'Add Commodity Rate'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingRateId(null);
                    setShowRateForm(false);
                  }}
                  aria-label="Close rate form"
                  className="p-1 text-[#4A5D50] hover:text-[#14261B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Commodity *
                  </label>
                  <input
                    type="text"
                    required
                    value={rateDraft.commodity}
                    onChange={(e) => setRateDraft((d) => ({ ...d, commodity: e.target.value }))}
                    placeholder="e.g., Country Tomato"
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Tamil Name
                  </label>
                  <input
                    type="text"
                    value={rateDraft.commodityTa}
                    onChange={(e) => setRateDraft((d) => ({ ...d, commodityTa: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Mandi Hub *
                  </label>
                  <input
                    type="text"
                    required
                    value={rateDraft.hub}
                    onChange={(e) => setRateDraft((d) => ({ ...d, hub: e.target.value }))}
                    placeholder="City, State"
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">Category</label>
                  <select
                    value={rateDraft.category}
                    onChange={(e) =>
                      setRateDraft((d) => ({ ...d, category: e.target.value as CategoryId }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-xs"
                  >
                    {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((k) => (
                      <option key={k} value={k}>
                        {CATEGORY_LABELS[k].en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Direct (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={rateDraft.directFarmPrice}
                    onChange={(e) =>
                      setRateDraft((d) => ({ ...d, directFarmPrice: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Mandi (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={rateDraft.mandiPrice}
                    onChange={(e) =>
                      setRateDraft((d) => ({ ...d, mandiPrice: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Retail (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={rateDraft.retailPrice}
                    onChange={(e) =>
                      setRateDraft((d) => ({ ...d, retailPrice: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">Trend</label>
                  <select
                    value={rateDraft.trend}
                    onChange={(e) =>
                      setRateDraft((d) => ({
                        ...d,
                        trend: e.target.value as MarketPriceItem['trend'],
                      }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-xs"
                  >
                    <option value="up">Rising</option>
                    <option value="down">Falling</option>
                    <option value="stable">Steady</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#14261B] mb-1">
                    Change %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.1"
                    value={rateDraft.changePct}
                    onChange={(e) =>
                      setRateDraft((d) => ({ ...d, changePct: Number(e.target.value) }))
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRateId(null);
                    setShowRateForm(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-[#DCE4D8] text-xs font-medium text-[#4A5D50] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  {savingRate ? 'Saving…' : 'Save Daily Rate'}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                    <th className="py-3 px-5">Commodity &amp; Hub</th>
                    <th className="py-3 px-4 text-right">Direct</th>
                    <th className="py-3 px-4 text-right">Mandi</th>
                    <th className="py-3 px-4 text-right">Retail</th>
                    <th className="py-3 px-4">Trend</th>
                    <th className="py-3 px-4">Updated</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5EE]">
                  {marketRates.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-5">
                        <div className="font-semibold text-[#14261B]">{item.commodity}</div>
                        <div className="text-xs text-[#4A5D50]">
                          {CATEGORY_LABELS[item.category].en} · {item.hub} · per {item.unit}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#1B5E3A]">
                        {formatINR(item.directFarmPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4A5D50]">
                        {formatINR(item.mandiPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4A5D50]">
                        {formatINR(item.retailPrice)}
                      </td>
                      <td className="py-3 px-4 text-xs capitalize text-[#4A5D50]">
                        {item.trend} ({item.changePct}%)
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#4A5D50]">
                        {item.updatedDate || '—'}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => startEditRate(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#DCE4D8] text-xs font-medium text-[#14261B] hover:bg-[#F1F5EE] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMarketRate(item.id)}
                          aria-label="Delete market rate"
                          className="inline-flex align-middle p-1 text-[#4A5D50] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'farmers' && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                  <th className="py-3 px-5">Farm</th>
                  <th className="py-3 px-4">Grower & District</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5EE]">
                {farmers.map((f) => (
                  <tr key={f.farmerId}>
                    <td className="py-3.5 px-5 font-semibold text-[#14261B] flex items-center gap-1.5">
                      {f.farmName}
                      {f.verified && <BadgeCheck className="w-4 h-4 text-[#1B5E3A]" />}
                    </td>
                    <td className="py-3.5 px-4 text-[#4A5D50]">
                      {f.farmerName} · {f.district}
                    </td>
                    <td className="py-3.5 px-4 text-[#4A5D50]">{f.farmingType}</td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#1B5E3A]">
                      {f.verified ? 'Verified' : 'Pending'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onVerifyFarmer(f.farmerId, !f.verified)}
                        className="px-3 py-1.5 rounded-md border border-[#DCE4D8] text-xs font-semibold hover:bg-[#F1F5EE] cursor-pointer"
                      >
                        {f.verified ? 'Revoke' : 'Verify Farm'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                  <th className="py-3 px-5">Product</th>
                  <th className="py-3 px-4">Farm</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Stock</th>
                  <th className="py-3 px-5 text-right">Moderate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5EE]">
                {products.map((p) => (
                  <tr key={p.productId}>
                    <td className="py-3 px-5 font-medium text-[#14261B]">{p.name}</td>
                    <td className="py-3 px-4 text-[#4A5D50]">
                      {p.farmName} · {p.district}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {formatINR(p.pricePerUnit)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {p.availableQty}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(p.productId)}
                        aria-label="Remove listing"
                        className="p-1.5 text-[#4A5D50] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                  <th className="py-3 px-5">Order ID</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Buyer</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5EE]">
                {orders.map((o) => (
                  <tr key={o.orderId}>
                    <td className="py-3 px-5 font-mono text-xs text-[#4A5D50]">{o.orderId}</td>
                    <td className="py-3 px-4 font-medium text-[#14261B]">{o.productName}</td>
                    <td className="py-3 px-4 text-[#4A5D50]">{o.buyerName}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td className="py-3 px-5 text-right text-xs font-medium text-[#1B5E3A]">
                      {ORDER_STATUS_LABELS[o.status][lang]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-4">
          {complaints.length === 0 ? (
            <div className="bg-white border border-[#DCE4D8] rounded-xl p-10 text-center text-sm text-[#4A5D50]">
              No platform complaints filed.
            </div>
          ) : (
            complaints.map((c) => (
              <div key={c.complaintId} className="bg-white border border-[#DCE4D8] rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-[#4A5D50]">
                  <span>
                    {c.reporterName} ({c.reporterRole}) · Order: {c.orderId || 'General'}
                  </span>
                  <span className="capitalize font-semibold text-[#1B5E3A]">{c.status}</span>
                </div>
                <h3 className="font-semibold text-base text-[#14261B]">{c.subject}</h3>
                <p className="text-sm text-[#4A5D50]">{c.details}</p>
                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Admin resolution note..."
                    value={adminNotes[c.complaintId] ?? c.adminNote ?? ''}
                    onChange={(e) =>
                      setAdminNotes((prev) => ({ ...prev, [c.complaintId]: e.target.value }))
                    }
                    className="flex-1 px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onResolveComplaint(
                        c.complaintId,
                        'resolved',
                        adminNotes[c.complaintId] || 'Resolved by admin.',
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-4">Email / Phone</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-5">District</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5EE]">
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 px-5 font-medium text-[#14261B]">{u.displayName}</td>
                    <td className="py-3 px-4 text-[#4A5D50]">{u.email || u.phone || '—'}</td>
                    <td className="py-3 px-4 capitalize text-[#1B5E3A] font-medium">{u.role}</td>
                    <td className="py-3 px-5 text-[#4A5D50]">{u.district || '—'}</td>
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
