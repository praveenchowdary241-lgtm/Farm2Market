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
import { LogOut, Pencil, Plus, Trash2, TrendingUp } from 'lucide-react';
import {
  CATEGORY_IMAGES,
  formatINR,
  formatUnit,
  IMG_COCONUT,
  IMG_FRUITS,
  IMG_RICE,
  IMG_SPICES,
  IMG_VEG,
  INDIA_HUBS,
  INDIA_STATES,
} from '../data/catalog';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS, t } from '../lib/i18n';
import {
  CategoryId,
  FarmerProfile,
  Language,
  MarketPriceItem,
  Order,
  OrderStatus,
  Product,
  UnitType,
  UserProfile,
} from '../types';

interface FarmerProductPatch {
  name: string;
  nameTa: string;
  category: CategoryId;
  description: string;
  pricePerUnit: number;
  marketPrice: number;
  unit: UnitType;
  availableQty: number;
  minOrderQty: number;
  bulkMinQty?: number;
  bulkPricePerUnit?: number;
  harvestDate: string;
  isOrganic: boolean;
  imageUrl: string;
  status: Product['status'];
}

interface FarmerDashboardProps {
  lang: Language;
  profile: UserProfile;
  farmerProfile: FarmerProfile | null;
  myProducts: Product[];
  myOrders: Order[];
  marketRates: MarketPriceItem[];
  onAddProduct: (data: Omit<Product, 'productId' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'>) => Promise<void>;
  onUpdateProduct: (productId: string, patch: FarmerProductPatch) => Promise<void>;
  onUpdateProductStock: (productId: string, qty: number, status: Product['status']) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, paymentStatus?: Order['paymentStatus']) => Promise<void>;
  onSaveFarmProfile: (data: {
    farmName: string;
    farmerName: string;
    state: string;
    district: string;
    farmSizeAcres: number;
    farmingType: 'Organic' | 'Natural' | 'Conventional';
    primaryCrops: string;
    bio: string;
    transportAvailable: boolean;
    upiId: string;
  }) => Promise<void>;
  onOpenChat: () => void;
  onSignOut: () => void;
}

const STUDIO_PHOTOS = [
  { label: 'Rice & Grains', url: IMG_RICE },
  { label: 'Vegetables', url: IMG_VEG },
  { label: 'Fruits', url: IMG_FRUITS },
  { label: 'Spices', url: IMG_SPICES },
  { label: 'Coconut & Oilseeds', url: IMG_COCONUT },
];

export function FarmerDashboard({
  lang,
  profile,
  farmerProfile,
  myProducts,
  myOrders,
  marketRates,
  onAddProduct,
  onUpdateProduct,
  onUpdateProductStock,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSaveFarmProfile,
  onOpenChat,
  onSignOut,
}: FarmerDashboardProps) {
  const [tab, setTab] = useState<'overview' | 'add' | 'products' | 'orders' | 'profile'>('overview');

  // Add / Edit Product state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [category, setCategory] = useState<CategoryId>('vegetables');
  const [pricePerUnit, setPricePerUnit] = useState('35');
  const [marketPrice, setMarketPrice] = useState('52');
  const [unit, setUnit] = useState<UnitType>('kg');
  const [availableQty, setAvailableQty] = useState('200');
  const [minOrderQty, setMinOrderQty] = useState('5');
  const [bulkMinQty, setBulkMinQty] = useState('50');
  const [bulkPricePerUnit, setBulkPricePerUnit] = useState('30');
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().slice(0, 10));
  const [isOrganic, setIsOrganic] = useState(true);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState<Product['status']>('active');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  const benchmarkRate = useMemo(() => {
    const q = name.trim().toLowerCase();
    if (q.length >= 3) {
      const byName = marketRates.find(
        (r) => r.commodity.toLowerCase().includes(q) || q.includes(r.commodity.split(' ')[0].toLowerCase()),
      );
      if (byName) return byName;
    }
    return marketRates.find((r) => r.category === category) || null;
  }, [marketRates, category, name]);

  const resetProductForm = () => {
    setEditingProductId(null);
    setName('');
    setNameTa('');
    setCategory('vegetables');
    setPricePerUnit('35');
    setMarketPrice('52');
    setUnit('kg');
    setAvailableQty('200');
    setMinOrderQty('5');
    setBulkMinQty('50');
    setBulkPricePerUnit('30');
    setHarvestDate(new Date().toISOString().slice(0, 10));
    setIsOrganic(true);
    setDescription('');
    setImageUrl('');
    setStatus('active');
  };

  const startEditProduct = (product: Product) => {
    setEditingProductId(product.productId);
    setName(product.name);
    setNameTa(product.nameTa || '');
    setCategory(product.category);
    setPricePerUnit(String(product.pricePerUnit));
    setMarketPrice(String(product.marketPrice ?? 0));
    setUnit(product.unit);
    setAvailableQty(String(product.availableQty));
    setMinOrderQty(String(product.minOrderQty || 1));
    setBulkMinQty(product.bulkMinQty ? String(product.bulkMinQty) : '');
    setBulkPricePerUnit(product.bulkPricePerUnit ? String(product.bulkPricePerUnit) : '');
    setHarvestDate(product.harvestDate || new Date().toISOString().slice(0, 10));
    setIsOrganic(Boolean(product.isOrganic));
    setDescription(product.description || '');
    setImageUrl(product.imageUrl || '');
    setStatus(product.status || 'active');
    setNotice('');
    setTab('add');
  };

  // Farm profile edit state
  const [farmName, setFarmName] = useState(farmerProfile?.farmName || `${profile.displayName}'s Farm`);
  const [stateName, setStateName] = useState(farmerProfile?.state || profile.state || 'Maharashtra');
  const [district, setDistrict] = useState(farmerProfile?.district || profile.district || 'Nashik');
  const [farmSizeAcres, setFarmSizeAcres] = useState(String(farmerProfile?.farmSizeAcres || 5));
  const [farmingType, setFarmingType] = useState<'Organic' | 'Natural' | 'Conventional'>(
    farmerProfile?.farmingType || 'Organic',
  );
  const [primaryCrops, setPrimaryCrops] = useState(farmerProfile?.primaryCrops || '');
  const [bio, setBio] = useState(farmerProfile?.bio || '');
  const [transportAvailable, setTransportAvailable] = useState(
    farmerProfile?.transportAvailable ?? true,
  );
  const [upiId, setUpiId] = useState(farmerProfile?.upiId || '');

  const totalEarnings = useMemo(
    () =>
      myOrders
        .filter((o) => o.status !== 'rejected' && o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [myOrders],
  );
  const pendingOrders = myOrders.filter((o) => o.status === 'pending').length;

  const salesByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    myOrders
      .filter((o) => o.status !== 'rejected' && o.status !== 'cancelled')
      .forEach((o) => {
        const key = o.category || 'other';
        map[key] = (map[key] || 0) + o.totalAmount;
      });
    return Object.entries(map).map(([k, total]) => ({
      name: CATEGORY_LABELS[k as CategoryId]?.en || k,
      total,
    }));
  }, [myOrders]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice('');
    const parsedQty = Math.max(0, Number(availableQty));
    const parsedBulkMin = Number(bulkMinQty);
    const parsedBulkPrice = Number(bulkPricePerUnit);
    try {
      if (editingProductId) {
        const nextStatus: Product['status'] =
          parsedQty === 0 ? 'sold_out' : status === 'sold_out' ? 'active' : status;
        await onUpdateProduct(editingProductId, {
          name: name.trim(),
          nameTa: nameTa.trim(),
          category,
          description: description.trim(),
          pricePerUnit: Number(pricePerUnit),
          marketPrice: Number(marketPrice) || 0,
          unit,
          availableQty: parsedQty,
          minOrderQty: Number(minOrderQty) || 1,
          bulkMinQty: parsedBulkMin > 0 ? parsedBulkMin : undefined,
          bulkPricePerUnit: parsedBulkPrice > 0 ? parsedBulkPrice : undefined,
          harvestDate,
          isOrganic,
          imageUrl: imageUrl.trim() || CATEGORY_IMAGES[category] || '',
          status: nextStatus,
        });
        resetProductForm();
        setNotice('Product listing updated live.');
        setTab('products');
      } else {
        await onAddProduct({
          farmerId: farmerProfile?.farmerId || profile.uid,
          ownerId: profile.uid,
          farmerName: farmerProfile?.farmerName || profile.displayName,
          farmName: farmerProfile?.farmName || farmName,
          district: farmerProfile?.district || district,
          state: farmerProfile?.state || stateName,
          name: name.trim(),
          nameTa: nameTa.trim(),
          category,
          description: description.trim(),
          pricePerUnit: Number(pricePerUnit),
          marketPrice: Number(marketPrice) || 0,
          unit,
          availableQty: parsedQty,
          minOrderQty: Number(minOrderQty) || 1,
          bulkMinQty: parsedBulkMin > 0 ? parsedBulkMin : undefined,
          bulkPricePerUnit: parsedBulkPrice > 0 ? parsedBulkPrice : undefined,
          harvestDate,
          isOrganic,
          imageUrl: imageUrl.trim() || CATEGORY_IMAGES[category] || '',
          status: parsedQty === 0 ? 'sold_out' : parsedQty < 20 ? 'low_stock' : 'active',
        });
        resetProductForm();
        setNotice('Product published live to the direct marketplace.');
        setTab('products');
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice('');
    try {
      await onSaveFarmProfile({
        farmName: farmName.trim(),
        farmerName: profile.displayName,
        state: stateName,
        district: district.trim() || stateName,
        farmSizeAcres: Number(farmSizeAcres) || 1,
        farmingType,
        primaryCrops: primaryCrops.trim(),
        bio: bio.trim(),
        transportAvailable,
        upiId: upiId.trim(),
      });
      setNotice('Farm profile updated.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to update farm profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE4D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#1B5E3A] mb-1">
            {farmerProfile?.verified ? t(lang, 'verifiedFarm') : t(lang, 'pendingVerify')} ·{' '}
            {farmerProfile?.district || profile.district || 'India'},{' '}
            {farmerProfile?.state || profile.state || 'India'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#14261B]">
            {t(lang, 'farmerDashboardTitle')}
          </h1>
          <p className="text-sm text-[#4A5D50] mt-1">
            {farmerProfile?.farmName || profile.displayName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetProductForm();
              setTab('add');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Produce
          </button>
          <button
            type="button"
            onClick={onOpenChat}
            className="px-4 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-sm font-medium text-[#14261B] cursor-pointer"
          >
            Buyer Messages
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-sm text-[#4A5D50] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t(lang, 'signOut')}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: 'Overview & Earnings' },
          { id: 'orders', label: `Orders (${pendingOrders} new)` },
          { id: 'products', label: `My Stock (${myProducts.length})` },
          { id: 'add', label: editingProductId ? 'Edit Product' : 'Add Product' },
          { id: 'profile', label: 'Farm Profile' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-[#1B5E3A] text-white'
                : 'bg-[#F1F5EE] text-[#4A5D50] hover:text-[#14261B]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-sm text-[#14261B]">
          {notice}
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Total Direct Sales', value: formatINR(totalEarnings) },
              { label: 'Pending Orders', value: String(pendingOrders) },
              { label: 'Active Listings', value: String(myProducts.length) },
              {
                label: 'Total Stock Units',
                value: String(myProducts.reduce((s, p) => s + p.availableQty, 0)),
              },
            ].map((stat) => (
              <div key={stat.label} className="bg-white border border-[#DCE4D8] rounded-xl p-5">
                <div className="text-xs text-[#4A5D50]">{stat.label}</div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-[#14261B] mt-1">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#DCE4D8] rounded-xl p-6">
            <h2 className="font-semibold text-base text-[#14261B] mb-4">
              Sales History by Category
            </h2>
            {salesByCategory.length === 0 ? (
              <p className="text-sm text-[#4A5D50]">
                Earnings will appear here once buyers place orders on your produce.
              </p>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7ECE4" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4A5D50' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#4A5D50' }} />
                    <Tooltip formatter={(v) => formatINR(Number(v))} />
                    <Bar dataKey="total" fill="#1B5E3A" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'add' && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 max-w-3xl space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#14261B]">
                {editingProductId ? 'Edit Produce Listing' : 'List Fresh Agricultural Produce'}
              </h2>
              {editingProductId && (
                <p className="text-xs text-[#4A5D50] mt-0.5">
                  Update price, stock, photo, or harvest notes and save changes live.
                </p>
              )}
            </div>
            {editingProductId && (
              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  setTab('products');
                }}
                className="self-start sm:self-auto px-3.5 py-2 rounded-lg border border-[#DCE4D8] text-xs font-semibold text-[#4A5D50] hover:bg-[#F1F5EE] cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {benchmarkRate && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8]">
              <div className="flex items-start gap-2.5 text-xs">
                <TrendingUp className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#14261B]">
                    Today&apos;s Benchmark · {benchmarkRate.commodity} ({benchmarkRate.hub})
                  </div>
                  <div className="text-[#4A5D50] font-mono tabular-nums mt-0.5">
                    Direct Farm: {formatINR(benchmarkRate.directFarmPrice)}/{benchmarkRate.unit} ·
                    Mandi: {formatINR(benchmarkRate.mandiPrice)} · Retail:{' '}
                    {formatINR(benchmarkRate.retailPrice)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPricePerUnit(String(benchmarkRate.directFarmPrice));
                  setMarketPrice(String(benchmarkRate.retailPrice));
                }}
                className="self-start sm:self-auto px-3 py-1.5 rounded-md border border-[#1B5E3A] text-xs font-semibold text-[#1B5E3A] hover:bg-white whitespace-nowrap cursor-pointer"
              >
                Apply Benchmark
              </button>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Product Name (English) *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Fresh Country Tomatoes"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Product Name (Tamil optional)
              </label>
              <input
                type="text"
                value={nameTa}
                onChange={(e) => setNameTa(e.target.value)}
                placeholder="எ.கா., நாட்டுத் தக்காளி"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              >
                {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((k) => (
                  <option key={k} value={k}>
                    {CATEGORY_LABELS[k][lang]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Unit *</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitType)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              >
                <option value="kg">kg</option>
                <option value="quintal">quintal</option>
                <option value="piece">piece</option>
                <option value="dozen">dozen</option>
                <option value="bunch">bunch</option>
                <option value="litre">litre</option>
                <option value="bag_25kg">25kg bag</option>
                <option value="bag_50kg">50kg bag</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Harvest Date *
              </label>
              <input
                type="date"
                required
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Direct Price (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={pricePerUnit}
                onChange={(e) => setPricePerUnit(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Retail Avg (₹)
              </label>
              <input
                type="number"
                min={0}
                value={marketPrice}
                onChange={(e) => setMarketPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Available Qty *
              </label>
              <input
                type="number"
                required
                min={editingProductId ? 0 : 1}
                value={availableQty}
                onChange={(e) => setAvailableQty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Min Order Qty
              </label>
              <input
                type="number"
                min={1}
                value={minOrderQty}
                onChange={(e) => setMinOrderQty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Bulk Threshold Qty (for hotels/wholesalers)
              </label>
              <input
                type="number"
                min={1}
                value={bulkMinQty}
                onChange={(e) => setBulkMinQty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Bulk Price per Unit (₹)
              </label>
              <input
                type="number"
                min={1}
                value={bulkPricePerUnit}
                onChange={(e) => setBulkPricePerUnit(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-[#14261B]">
              Product Photo URL or Quick Studio Photo
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://... or select a studio photo below"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
            />
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {STUDIO_PHOTOS.map((photo) => {
                const selected = (imageUrl || CATEGORY_IMAGES[category]) === photo.url;
                return (
                  <button
                    key={photo.url}
                    type="button"
                    onClick={() => setImageUrl(photo.url)}
                    className={`rounded-lg overflow-hidden border text-left cursor-pointer ${
                      selected ? 'border-[#1B5E3A] ring-2 ring-[#1B5E3A]/30' : 'border-[#DCE4D8]'
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.label}
                      className="w-full h-14 object-cover"
                    />
                    <div className="px-1.5 py-1 text-[10px] font-medium text-[#4A5D50] truncate bg-[#FAFBF8]">
                      {photo.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#14261B] mb-1">
              Harvest Details & Quality Notes
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe variety, freshness, packaging, and irrigation method."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isOrganic}
                onChange={(e) => setIsOrganic(e.target.checked)}
                className="w-4 h-4 accent-[#1B5E3A]"
              />
              <span>Grown using organic / chemical-free practices</span>
            </label>

            {editingProductId && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-[#14261B]">Listing Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Product['status'])}
                  className="px-3 py-2 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-xs font-medium"
                >
                  <option value="active">Active</option>
                  <option value="low_stock">Low Stock</option>
                  <option value="sold_out">Sold Out</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {submitting
                ? editingProductId
                  ? 'Saving…'
                  : 'Publishing…'
                : editingProductId
                  ? 'Save Changes'
                  : 'Publish Product Live'}
            </button>
            {editingProductId && (
              <button
                type="button"
                onClick={() => {
                  resetProductForm();
                  setTab('products');
                }}
                className="px-5 py-3 rounded-lg border border-[#DCE4D8] text-sm font-medium text-[#4A5D50] hover:bg-[#F1F5EE] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {tab === 'products' && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          {myProducts.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-[#4A5D50]">You have not listed any produce yet.</p>
              <button
                type="button"
                onClick={() => setTab('add')}
                className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold cursor-pointer"
              >
                Add First Harvest
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F1F5EE] border-b border-[#DCE4D8] text-left text-xs font-medium text-[#4A5D50]">
                    <th className="py-3 px-5">Produce</th>
                    <th className="py-3 px-4 text-right">Price</th>
                    <th className="py-3 px-4 text-right">Stock</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5EE]">
                  {myProducts.map((p) => (
                    <tr key={p.productId}>
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#14261B]">{p.name}</div>
                        <div className="text-xs text-[#4A5D50]">
                          {CATEGORY_LABELS[p.category][lang]} · Harvested {p.harvestDate}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                        {formatINR(p.pricePerUnit)}/{formatUnit(p.unit)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                        {p.availableQty} {formatUnit(p.unit)}
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs font-medium text-[#1B5E3A]">
                        {p.status.replace('_', ' ')}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#DCE4D8] text-xs font-semibold text-[#14261B] hover:bg-[#F1F5EE] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProductStock(
                              p.productId,
                              p.availableQty + 50,
                              'active',
                            )
                          }
                          className="text-xs font-medium text-[#1B5E3A] hover:underline cursor-pointer"
                        >
                          +50 Stock
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProductStock(
                              p.productId,
                              p.availableQty,
                              p.status === 'paused' ? 'active' : 'paused',
                            )
                          }
                          className="text-xs font-medium text-[#4A5D50] hover:underline cursor-pointer"
                        >
                          {p.status === 'paused' ? 'Resume' : 'Pause'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.productId)}
                          aria-label="Delete product"
                          className="inline-flex align-middle text-[#4A5D50] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {myOrders.length === 0 ? (
            <div className="bg-white border border-[#DCE4D8] rounded-xl p-10 text-center text-sm text-[#4A5D50]">
              No buyer orders yet. Once buyers place orders, you can accept, pack, and dispatch
              them here.
            </div>
          ) : (
            myOrders.map((order) => (
              <div
                key={order.orderId}
                className="bg-white border border-[#DCE4D8] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs text-[#4A5D50] font-mono tabular-nums">
                    {order.orderId} · {ORDER_STATUS_LABELS[order.status][lang]} ·{' '}
                    {order.paymentMethod} ({order.paymentStatus})
                    {order.upiRef ? ` · UTR: ${order.upiRef}` : ''}
                  </div>
                  <div className="font-semibold text-base text-[#14261B]">
                    {order.productName} — {order.quantity} {formatUnit(order.unit)}
                  </div>
                  <div className="text-sm text-[#4A5D50]">
                    Buyer: {order.buyerName} · {order.deliveryAddress} ({order.deliveryDistrict})
                  </div>
                  {(order.riderName || order.deliveryMethod === 'LOCAL_EXPRESS' || order.deliveryMethod === 'LOCAL_SLOT') && (
                    <div className="text-xs font-medium text-[#1B5E3A]">
                      {order.deliveryMethod === 'LOCAL_EXPRESS'
                        ? 'Express Local Door Delivery (20–40 min)'
                        : order.deliverySlot || 'Local Door Delivery'}
                      {order.riderName ? ` · Rider: ${order.riderName}` : ''}
                      {order.riderPhone ? ` (${order.riderPhone})` : ''}
                    </div>
                  )}
                </div>
                <div className="flex flex-col sm:items-end gap-2">
                  <div className="font-mono tabular-nums text-lg font-semibold text-[#14261B]">
                    {formatINR(order.totalAmount)}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.orderId, 'accepted')}
                          className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                        >
                          Accept Order
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.orderId, 'rejected')}
                          className="px-3.5 py-2 rounded-lg border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {order.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.orderId, 'packed')}
                        className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Harvested & Packed
                      </button>
                    )}
                    {order.status === 'packed' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.orderId, 'in_transit')}
                        className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Dispatch / In Transit
                      </button>
                    )}
                    {order.status === 'in_transit' && (
                      <button
                        type="button"
                        onClick={() => onUpdateOrderStatus(order.orderId, 'delivered', 'paid')}
                        className="px-3.5 py-2 rounded-lg bg-[#1B5E3A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleProfileSave}
          className="bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 max-w-2xl space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#14261B]">
            Update Public Farm Profile
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Farm Name</label>
              <input
                type="text"
                required
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">State / UT</label>
              <select
                value={stateName}
                onChange={(e) => {
                  const ns = e.target.value;
                  setStateName(ns);
                  const m = INDIA_HUBS.find((h) => h.state === ns);
                  if (m) setDistrict(m.name);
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
              <label className="block text-xs font-medium text-[#14261B] mb-1">District / City</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Farming Method
              </label>
              <select
                value={farmingType}
                onChange={(e) =>
                  setFarmingType(e.target.value as 'Organic' | 'Natural' | 'Conventional')
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              >
                <option value="Organic">Organic</option>
                <option value="Natural">Natural</option>
                <option value="Conventional">Conventional</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Farm Size (Acres)
              </label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={farmSizeAcres}
                onChange={(e) => setFarmSizeAcres(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#14261B] mb-1">Primary Crops</label>
            <input
              type="text"
              value={primaryCrops}
              onChange={(e) => setPrimaryCrops(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#14261B] mb-1">
              UPI ID for Direct Payouts (GPay / PhonePe / Paytm)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g., myfarm@okicici or 9876543210@ybl"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono focus:outline-none focus:border-[#1B5E3A]"
            />
            <p className="text-[11px] text-[#4A5D50] mt-1">
              Buyers will see a live UPI QR code linked directly to this UPI ID at checkout with
              0% platform fee.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#14261B] mb-1">Farm Story</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={transportAvailable}
              onChange={(e) => setTransportAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#1B5E3A]"
            />
            <span>Direct farm transport available</span>
          </label>
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
            >
              {submitting ? 'Saving…' : 'Save Farm Profile'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
