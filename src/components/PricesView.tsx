import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, Check, Minus, Pencil, Plus, Search, X } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { CATEGORY_LABELS, t } from '../lib/i18n';
import { CategoryId, Language, MarketPriceItem } from '../types';

interface PricesViewProps {
  lang: Language;
  marketRates: MarketPriceItem[];
  isAdmin: boolean;
  onSaveMarketRate: (item: MarketPriceItem) => Promise<void>;
  onExploreMarket: () => void;
}

const EMPTY_FORM: Omit<MarketPriceItem, 'id' | 'updatedAt'> = {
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

export function PricesView({
  lang,
  marketRates,
  isAdmin,
  onSaveMarketRate,
  onExploreMarket,
}: PricesViewProps) {
  const [catFilter, setCatFilter] = useState<CategoryId | 'all'>('all');
  const [trendFilter, setTrendFilter] = useState<'all' | 'up' | 'down' | 'stable'>('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<MarketPriceItem, 'id' | 'updatedAt'>>(EMPTY_FORM);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const latestDate = useMemo(() => {
    const dates = marketRates.map((r) => r.updatedDate || '2026-12-23').sort();
    return dates[dates.length - 1] || new Date().toISOString().slice(0, 10);
  }, [marketRates]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return marketRates.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (trendFilter !== 'all' && item.trend !== trendFilter) return false;
      if (q) {
        const hay = `${item.commodity} ${item.commodityTa} ${item.hub}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [marketRates, catFilter, trendFilter, search]);

  const chartData = rows
    .filter((r) => r.retailPrice < 700)
    .slice(0, 10)
    .map((r) => ({
      name: r.commodity.split(' ')[0],
      'Direct Farm': r.directFarmPrice,
      'Mandi Avg': r.mandiPrice,
      'Retail Avg': r.retailPrice,
    }));

  const categories = Array.from(new Set(marketRates.map((p) => p.category)));

  const startEdit = (item: MarketPriceItem) => {
    setShowAdd(false);
    setEditingId(item.id);
    setDraft({
      commodity: item.commodity,
      commodityTa: item.commodityTa,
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.commodity.trim() || !draft.hub.trim()) return;
    setSaving(true);
    setNotice('');
    try {
      const id =
        editingId ||
        `mp_${draft.commodity.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32)}_${Date.now().toString(36)}`;
      await onSaveMarketRate({
        ...draft,
        id,
        commodity: draft.commodity.trim(),
        commodityTa: draft.commodityTa.trim(),
        hub: draft.hub.trim(),
        mandiPrice: Number(draft.mandiPrice),
        directFarmPrice: Number(draft.directFarmPrice),
        retailPrice: Number(draft.retailPrice),
        changePct: Math.max(0, Math.min(100, Number(draft.changePct) || 0)),
        updatedDate: new Date().toISOString().slice(0, 10),
      });
      setEditingId(null);
      setShowAdd(false);
      setDraft(EMPTY_FORM);
      setNotice('Daily market rate updated live.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save market rate.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-20 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono tabular-nums text-[#1B5E3A] mb-1">
            Daily Rate Sheet · Last updated {latestDate}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B]">
            {t(lang, 'todaysPricesTitle')}
          </h1>
          <p className="text-sm sm:text-base text-[#4A5D50] mt-1.5 max-w-2xl">
            {t(lang, 'todaysPricesSub')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start md:self-auto">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setDraft({ ...EMPTY_FORM, updatedDate: new Date().toISOString().slice(0, 10) });
                setShowAdd((s) => !s);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1B5E3A] text-[#1B5E3A] hover:bg-[#F1F5EE] text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Daily Rate
            </button>
          )}
          <button
            type="button"
            onClick={onExploreMarket}
            className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            {t(lang, 'browseProduce')}
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-sm text-[#14261B]">
          {notice}
        </div>
      )}

      {/* Admin Add / Edit Daily Rate Panel */}
      {isAdmin && (showAdd || editingId) && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#1B5E3A] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#14261B]">
              {editingId ? 'Update Daily Market Rate' : 'Publish New Commodity Rate'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setShowAdd(false);
              }}
              className="p-1.5 text-[#4A5D50] hover:text-[#14261B] cursor-pointer"
              aria-label="Close rate editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Commodity Name *</label>
              <input
                type="text"
                required
                value={draft.commodity}
                onChange={(e) => setDraft((d) => ({ ...d, commodity: e.target.value }))}
                placeholder="e.g., Country Tomato"
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Tamil Name</label>
              <input
                type="text"
                value={draft.commodityTa}
                onChange={(e) => setDraft((d) => ({ ...d, commodityTa: e.target.value }))}
                placeholder="நாட்டுத் தக்காளி"
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Mandi Hub (City, State) *</label>
              <input
                type="text"
                required
                value={draft.hub}
                onChange={(e) => setDraft((d) => ({ ...d, hub: e.target.value }))}
                placeholder="e.g., Nashik, Maharashtra"
                className="w-full px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Category</label>
              <select
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as CategoryId }))}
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
              <label className="block text-xs font-medium text-[#14261B] mb-1">Direct Farm (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={draft.directFarmPrice}
                onChange={(e) => setDraft((d) => ({ ...d, directFarmPrice: Number(e.target.value) }))}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Mandi Avg (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={draft.mandiPrice}
                onChange={(e) => setDraft((d) => ({ ...d, mandiPrice: Number(e.target.value) }))}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Retail Avg (₹)</label>
              <input
                type="number"
                required
                min={1}
                value={draft.retailPrice}
                onChange={(e) => setDraft((d) => ({ ...d, retailPrice: Number(e.target.value) }))}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Trend</label>
              <select
                value={draft.trend}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, trend: e.target.value as MarketPriceItem['trend'] }))
                }
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-xs"
              >
                <option value="up">Rising</option>
                <option value="down">Falling</option>
                <option value="stable">Steady</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Change %</label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={draft.changePct}
                onChange={(e) => setDraft((d) => ({ ...d, changePct: Number(e.target.value) }))}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setShowAdd(false);
              }}
              className="px-4 py-2 rounded-lg border border-[#DCE4D8] text-sm text-[#4A5D50] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {saving ? 'Saving…' : 'Publish Rate'}
            </button>
          </div>
        </form>
      )}

      {/* Search + Trend + Category Filters */}
      <div className="bg-white border border-[#DCE4D8] rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4A5D50] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search commodity or mandi hub (e.g. Nashik, Basmati, Turmeric)…"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['all', 'up', 'down', 'stable'] as const).map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setTrendFilter(tr)}
                className={`px-3 py-2 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  trendFilter === tr
                    ? 'bg-[#1B5E3A] text-white'
                    : 'bg-[#F1F5EE] text-[#4A5D50]'
                }`}
              >
                {tr === 'all' ? 'All Trends' : tr === 'up' ? 'Rising' : tr === 'down' ? 'Falling' : 'Steady'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              catFilter === 'all' ? 'bg-[#1B5E3A] text-white' : 'bg-[#F1F5EE] text-[#4A5D50]'
            }`}
          >
            {t(lang, 'allCategories')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                catFilter === cat ? 'bg-[#1B5E3A] text-white' : 'bg-[#F1F5EE] text-[#4A5D50]'
              }`}
            >
              {CATEGORY_LABELS[cat][lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Chart */}
      {chartData.length > 0 && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-6">
          <h2 className="text-base font-semibold text-[#14261B] mb-1">
            Price Benchmark Comparison (₹ per unit)
          </h2>
          <p className="text-xs text-[#4A5D50] mb-6">
            Lower direct farm rates keep buyer costs fair while returning higher net profit than
            traditional broker chains.
          </p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE4" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4A5D50' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4A5D50' }} />
                <Tooltip
                  formatter={(value) => formatINR(Number(value))}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #DCE4D8',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Direct Farm" fill="#1B5E3A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Mandi Avg" fill="#7D9684" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Retail Avg" fill="#B4690E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Detailed Tabular Price Sheet */}
      <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                <th className="py-3.5 px-5">Commodity & Hub</th>
                <th className="py-3.5 px-4 text-right">{t(lang, 'directPrice')}</th>
                <th className="py-3.5 px-4 text-right">{t(lang, 'mandiAvg')}</th>
                <th className="py-3.5 px-4 text-right">{t(lang, 'retailAvg')}</th>
                <th className="py-3.5 px-4 text-right">Buyer Saving</th>
                <th className="py-3.5 px-5 text-right">Daily Trend</th>
                {isAdmin && <th className="py-3.5 px-4 text-right">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5EE]">
              {rows.map((item) => {
                const savingPct = Math.round(
                  ((item.retailPrice - item.directFarmPrice) / item.retailPrice) * 100,
                );
                return (
                  <tr key={item.id} className="hover:bg-[#FAFBF8]">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-[#14261B]">
                        {lang === 'ta' && item.commodityTa ? item.commodityTa : item.commodity}
                      </div>
                      <div className="text-xs text-[#4A5D50] mt-0.5">
                        {CATEGORY_LABELS[item.category][lang]} · {item.hub} · per {item.unit}
                        {item.updatedDate ? ` · Updated ${item.updatedDate}` : ''}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-[#1B5E3A]">
                      {formatINR(item.directFarmPrice)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-[#4A5D50]">
                      {formatINR(item.mandiPrice)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-[#4A5D50]">
                      {formatINR(item.retailPrice)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-[#1B5E3A]">
                      {savingPct}%
                    </td>
                    <td className="py-4 px-5 text-right font-mono tabular-nums text-xs">
                      {item.trend === 'up' && (
                        <span className="inline-flex items-center gap-1 text-[#B4690E] font-medium">
                          <ArrowUpRight className="w-3.5 h-3.5" />+{item.changePct}%
                        </span>
                      )}
                      {item.trend === 'down' && (
                        <span className="inline-flex items-center gap-1 text-[#1B5E3A] font-medium">
                          <ArrowDownRight className="w-3.5 h-3.5" />-{item.changePct}%
                        </span>
                      )}
                      {item.trend === 'stable' && (
                        <span className="inline-flex items-center gap-1 text-[#4A5D50]">
                          <Minus className="w-3.5 h-3.5" /> Steady
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-4 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#DCE4D8] text-xs font-medium text-[#14261B] hover:bg-[#F1F5EE] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
