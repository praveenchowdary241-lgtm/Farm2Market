import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AppSidebar } from './components/AppSidebar';
import { AuthOnboarding } from './components/AuthOnboarding';
import { BuyerDashboard } from './components/BuyerDashboard';
import { CartCheckoutView } from './components/CartCheckoutView';
import { ChatView } from './components/ChatView';
import { DeliveryView } from './components/DeliveryView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmerDashboard } from './components/FarmerDashboard';
import { FarmersView } from './components/FarmersView';
import { HomeView } from './components/HomeView';
import { MarketView } from './components/MarketView';
import { PricesView } from './components/PricesView';
import { ProductDetailView } from './components/ProductDetailView';
import { SplashEntrance } from './components/SplashEntrance';
import { TransportView } from './components/TransportView';
import {
  generateDeliveryOtp,
  getHubCoord,
  LOCAL_DELIVERY_RIDERS,
  pickLocalRider,
  RIDER_VEHICLE_LABELS,
  SAMPLE_FARMERS,
  SAMPLE_PRODUCTS,
  SAMPLE_REVIEWS,
  TODAYS_MARKET_PRICES,
} from './data/catalog';
import {
  loadStore,
  LocalAuthUser,
  makeSafeId,
  saveStore,
  STORE_KEYS,
} from './lib/localStore';
import { signInWithGooglePopup, signOutGoogleAuth } from './lib/googleAuth';
import { t } from './lib/i18n';
import {
  AppView,
  BusinessType,
  CartItem,
  CategoryId,
  ChatMessage,
  ChatThread,
  Complaint,
  DeliveryMethod,
  DeliveryRider,
  FarmerProfile,
  HarvestAlert,
  Language,
  MarketPriceItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  RiderVehicleType,
  TransportRequest,
  UnitType,
  UserProfile,
  UserRole,
  VehicleType,
} from './types';

function Farm2MarketApp() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('f2m_lang');
    return saved === 'ta' ? 'ta' : 'en';
  });
  const [view, setView] = useState<AppView>('home');
  const [showEntrance, setShowEntrance] = useState(true);

  // Normal local session & user directory
  const [sessionUser, setSessionUser] = useState<LocalAuthUser | null>(() =>
    loadStore<LocalAuthUser | null>(STORE_KEYS.session, null),
  );
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() =>
    loadStore<UserProfile[]>(STORE_KEYS.users, []),
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Normal phone OTP state (generated locally with zero external setup)
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);
  const [demoOtpCode, setDemoOtpCode] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  // Local persistent marketplace data
  const [products, setProducts] = useState<Product[]>(() =>
    loadStore<Product[]>(STORE_KEYS.products, SAMPLE_PRODUCTS),
  );
  const [farmers, setFarmers] = useState<FarmerProfile[]>(() =>
    loadStore<FarmerProfile[]>(STORE_KEYS.farmers, SAMPLE_FARMERS),
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    loadStore<Review[]>(STORE_KEYS.reviews, SAMPLE_REVIEWS),
  );
  const [marketRates, setMarketRates] = useState<MarketPriceItem[]>(() =>
    loadStore<MarketPriceItem[]>(STORE_KEYS.rates, TODAYS_MARKET_PRICES),
  );
  const [riders, setRiders] = useState<DeliveryRider[]>(() =>
    loadStore<DeliveryRider[]>(STORE_KEYS.riders, LOCAL_DELIVERY_RIDERS),
  );

  // Local operational data
  const [allOrders, setAllOrders] = useState<Order[]>(() =>
    loadStore<Order[]>(STORE_KEYS.orders, []),
  );
  const [allThreads, setAllThreads] = useState<ChatThread[]>(() =>
    loadStore<ChatThread[]>(STORE_KEYS.threads, []),
  );
  const [messagesByThread, setMessagesByThread] = useState<Record<string, ChatMessage[]>>(() =>
    loadStore<Record<string, ChatMessage[]>>(STORE_KEYS.messages, {}),
  );
  const [allAlerts, setAllAlerts] = useState<HarvestAlert[]>(() =>
    loadStore<HarvestAlert[]>(STORE_KEYS.alerts, []),
  );
  const [allComplaints, setAllComplaints] = useState<Complaint[]>(() =>
    loadStore<Complaint[]>(STORE_KEYS.complaints, []),
  );
  const [allTransport, setAllTransport] = useState<TransportRequest[]>(() =>
    loadStore<TransportRequest[]>(STORE_KEYS.transport, []),
  );

  // Navigation selection state
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  // Persistent cart
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStore<CartItem[]>('f2m_cart', []),
  );

  // Simple non-blocking toast
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3000);
  }, []);

  // Sync all state slices to localStorage
  useEffect(() => {
    localStorage.setItem('f2m_lang', lang);
  }, [lang]);
  useEffect(() => saveStore(STORE_KEYS.session, sessionUser), [sessionUser]);
  useEffect(() => saveStore(STORE_KEYS.users, allUsers), [allUsers]);
  useEffect(() => saveStore(STORE_KEYS.products, products), [products]);
  useEffect(() => saveStore(STORE_KEYS.farmers, farmers), [farmers]);
  useEffect(() => saveStore(STORE_KEYS.reviews, reviews), [reviews]);
  useEffect(() => saveStore(STORE_KEYS.rates, marketRates), [marketRates]);
  useEffect(() => saveStore(STORE_KEYS.riders, riders), [riders]);
  useEffect(() => saveStore(STORE_KEYS.orders, allOrders), [allOrders]);
  useEffect(() => saveStore(STORE_KEYS.threads, allThreads), [allThreads]);
  useEffect(() => saveStore(STORE_KEYS.messages, messagesByThread), [messagesByThread]);
  useEffect(() => saveStore(STORE_KEYS.alerts, allAlerts), [allAlerts]);
  useEffect(() => saveStore(STORE_KEYS.complaints, allComplaints), [allComplaints]);
  useEffect(() => saveStore(STORE_KEYS.transport, allTransport), [allTransport]);
  useEffect(() => saveStore('f2m_cart', cart), [cart]);

  const profile = useMemo(() => {
    if (!sessionUser) return null;
    return allUsers.find((u) => u.uid === sessionUser.uid) || null;
  }, [sessionUser, allUsers]);

  // Scoped views for active role (keeps Buyer / Farmer / Admin experience crisp)
  const orders = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'admin') return allOrders;
    if (profile.role === 'farmer') {
      return allOrders.filter(
        (o) => o.farmerOwnerId === profile.uid || o.buyerId === profile.uid,
      );
    }
    return allOrders.filter((o) => o.buyerId === profile.uid);
  }, [allOrders, profile]);

  const threads = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'admin') return allThreads;
    return allThreads.filter(
      (th) => th.buyerId === profile.uid || th.farmerOwnerId === profile.uid,
    );
  }, [allThreads, profile]);

  const alerts = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'admin') return allAlerts;
    return allAlerts.filter((a) => a.buyerId === profile.uid);
  }, [allAlerts, profile]);

  const complaints = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'admin') return allComplaints;
    return allComplaints.filter((c) => c.reporterId === profile.uid);
  }, [allComplaints, profile]);

  const transportRequests = useMemo(() => {
    if (!profile) return [];
    if (profile.role === 'admin') return allTransport;
    return allTransport.filter((tr) => tr.ownerId === profile.uid);
  }, [allTransport, profile]);

  const navigate = (next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Normal Phone OTP handlers (instant, zero external config)
  const handleSendPhoneOtp = async (fullPhoneE164: string) => {
    setAuthError(null);
    setSendingOtp(true);
    try {
      const code = String(100000 + Math.floor(Math.random() * 900000));
      setPendingPhone(fullPhoneE164);
      setDemoOtpCode(code);
      setPhoneOtpSent(true);
      showToast(`OTP generated: ${code}`);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyPhoneOtp = async (code: string) => {
    if (!demoOtpCode || !pendingPhone) {
      setAuthError('Session expired. Please request a new OTP.');
      return;
    }
    setAuthError(null);
    setVerifyingOtp(true);
    try {
      if (code.trim() !== demoOtpCode) {
        setAuthError('The 6-digit OTP does not match. Check the code shown above and try again.');
        throw new Error('Invalid OTP');
      }
      const cleanId = `usr_${pendingPhone.replace(/\D/g, '')}`;
      const existing = allUsers.find((u) => u.uid === cleanId);
      setSessionUser({
        uid: cleanId,
        email: existing?.email || null,
        phoneNumber: pendingPhone,
        displayName: existing?.displayName || null,
      });
      setPhoneOtpSent(false);
      setDemoOtpCode(null);
      setPendingPhone(null);
      navigate(existing ? 'home' : 'onboarding');
      showToast('Signed in successfully');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleResetPhoneAuth = () => {
    setPhoneOtpSent(false);
    setDemoOtpCode(null);
    setPendingPhone(null);
    setAuthError(null);
  };

  // Instant normal sign-in by role preset
  const handleQuickSignIn = async (preset?: { name?: string; email?: string; role?: UserRole }) => {
    setAuthError(null);
    const role: UserRole = preset?.role || 'buyer';
    const uid = `usr_quick_${role}`;
    const defaultName =
      preset?.name ||
      (role === 'admin' ? 'Platform Admin' : role === 'farmer' ? 'Local Farmer' : 'Guest Buyer');
    const existing = allUsers.find((u) => u.uid === uid);

    if (!existing) {
      const now = new Date().toISOString();
      const newProfile: UserProfile = {
        uid,
        displayName: defaultName,
        email: preset?.email || `${role}@farm2market.local`,
        phone: '+91 98400 00000',
        address: role === 'farmer' ? 'Green Belt Road, Harvest Hub' : 'Main Street, City Center',
        district: role === 'farmer' ? 'Nashik' : 'Chennai',
        state: role === 'farmer' ? 'Maharashtra' : 'Tamil Nadu',
        role,
        businessType: role === 'farmer' ? 'farm' : 'individual',
        language: lang,
        createdAt: now,
        updatedAt: now,
      };
      setAllUsers((prev) => [newProfile, ...prev.filter((u) => u.uid !== uid)]);

      if (role === 'farmer') {
        const coord = getHubCoord('Nashik', 'Maharashtra');
        setFarmers((prev) => {
          if (prev.some((f) => f.ownerId === uid)) return prev;
          return [
            {
              farmerId: uid,
              ownerId: uid,
              farmName: 'Harvest Valley Farm',
              farmerName: defaultName,
              district: 'Nashik',
              state: 'Maharashtra',
              latitude: coord.lat,
              longitude: coord.lng,
              farmSizeAcres: 6,
              farmingType: 'Organic',
              primaryCrops: 'Onions, Tomatoes, Grapes',
              bio: 'Direct farm storefront selling daily fresh harvests with zero middlemen.',
              verified: true,
              transportAvailable: true,
              upiAccepted: true,
              upiId: 'harvestvalley@upi',
              rating: 4.9,
              reviewCount: 12,
              createdAt: now,
              updatedAt: now,
            },
            ...prev,
          ];
        });
      }
    }

    setSessionUser({
      uid,
      email: existing?.email || preset?.email || `${role}@farm2market.local`,
      phoneNumber: existing?.phone || '+91 98400 00000',
      displayName: existing?.displayName || defaultName,
    });
    navigate('home');
    showToast(`Signed in as ${role}`);
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setGoogleLoading(true);
    try {
      const googleUser = await signInWithGooglePopup();
      const existing = allUsers.find(
        (u) =>
          u.uid === googleUser.uid ||
          (googleUser.email && u.email && u.email.toLowerCase() === googleUser.email.toLowerCase()),
      );
      if (existing && existing.uid !== googleUser.uid) {
        setSessionUser({
          ...googleUser,
          uid: existing.uid,
          displayName: existing.displayName || googleUser.displayName,
          phoneNumber: existing.phone || googleUser.phoneNumber,
        });
      } else {
        setSessionUser(googleUser);
      }
      navigate(existing ? 'home' : 'onboarding');
      showToast(
        googleUser.displayName
          ? `Signed in as ${googleUser.displayName}`
          : 'Signed in with Google',
      );
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups for this site and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not yet authorized for Google Sign-In. Please use Phone OTP or Quick Sign In below.');
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Google Sign-In could not be completed. Please try Phone OTP or Quick Sign In.',
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSignOut = async () => {
    handleResetPhoneAuth();
    await signOutGoogleAuth();
    setSessionUser(null);
    navigate('home');
    showToast('Signed out');
  };

  const handleCompleteOnboarding = async (data: {
    role: UserRole;
    displayName: string;
    phone: string;
    state: string;
    district: string;
    address: string;
    businessType: BusinessType;
    farmName?: string;
    farmSizeAcres?: number;
    farmingType?: 'Organic' | 'Natural' | 'Conventional';
    primaryCrops?: string;
    bio?: string;
    transportAvailable?: boolean;
  }) => {
    if (!sessionUser) return;
    setSavingProfile(true);
    try {
      const now = new Date().toISOString();
      const userDoc: UserProfile = {
        uid: sessionUser.uid,
        displayName: data.displayName.slice(0, 100),
        email: sessionUser.email || undefined,
        phone: (data.phone || sessionUser.phoneNumber || '').slice(0, 30),
        address: data.address.slice(0, 240),
        district: data.district.slice(0, 80),
        state: data.state.slice(0, 80),
        role: data.role,
        businessType: data.businessType,
        language: lang,
        createdAt: now,
        updatedAt: now,
      };
      setAllUsers((prev) => [userDoc, ...prev.filter((u) => u.uid !== sessionUser.uid)]);

      if (data.role === 'farmer') {
        const coord = getHubCoord(data.district, data.state);
        const farmerDoc: FarmerProfile = {
          farmerId: sessionUser.uid,
          ownerId: sessionUser.uid,
          farmName: (data.farmName || `${data.displayName}'s Farm`).slice(0, 100),
          farmerName: data.displayName.slice(0, 100),
          district: data.district,
          state: data.state,
          latitude: coord.lat,
          longitude: coord.lng,
          farmSizeAcres: data.farmSizeAcres || 1,
          farmingType: data.farmingType || 'Organic',
          primaryCrops: (data.primaryCrops || '').slice(0, 200),
          bio: (data.bio || '').slice(0, 500),
          verified: true,
          transportAvailable: Boolean(data.transportAvailable),
          upiAccepted: true,
          rating: 5,
          reviewCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        setFarmers((prev) => [farmerDoc, ...prev.filter((f) => f.ownerId !== sessionUser.uid)]);
      }

      navigate('home');
      showToast('Profile saved');
    } finally {
      setSavingProfile(false);
    }
  };

  // Cart actions
  const handleAddToCart = (product: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.productId === product.productId);
      if (existing) {
        return prev.map((i) =>
          i.product.productId === product.productId ? { ...i, quantity: i.quantity + qty } : i,
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleOrderNow = (product: Product, qty: number) => {
    handleAddToCart(product, qty);
    navigate('cart');
  };

  const handlePlaceOrders = async (checkout: {
    paymentMethod: PaymentMethod;
    deliveryMethod: DeliveryMethod;
    deliverySlot?: string;
    deliveryFee: number;
    deliveryAddress: string;
    deliveryDistrict: string;
    contactPhone: string;
    notes: string;
    upiId?: string;
  }): Promise<string[]> => {
    if (!profile) {
      navigate('onboarding');
      return [];
    }
    const createdIds: string[] = [];
    const newOrders: Order[] = [];
    const now = new Date().toISOString();
    const isLocalDoor =
      checkout.deliveryMethod === 'LOCAL_EXPRESS' || checkout.deliveryMethod === 'LOCAL_SLOT';
    const assignedRider = isLocalDoor ? pickLocalRider(checkout.deliveryDistrict, riders) : null;
    const handoverOtp = isLocalDoor ? generateDeliveryOtp() : undefined;

    for (const item of cart) {
      const orderId = makeSafeId('ord');
      const isBulk = Boolean(
        item.product.bulkMinQty &&
          item.product.bulkPricePerUnit &&
          item.quantity >= item.product.bulkMinQty,
      );
      const unitPrice =
        isBulk && item.product.bulkPricePerUnit
          ? item.product.bulkPricePerUnit
          : item.product.pricePerUnit;
      const totalAmount = unitPrice * item.quantity;

      newOrders.push({
        orderId,
        buyerId: profile.uid,
        buyerName: profile.displayName.slice(0, 100),
        farmerId: item.product.farmerId,
        farmerOwnerId: item.product.ownerId,
        farmerName: (item.product.farmName || item.product.farmerName || 'Farm').slice(0, 100),
        productId: item.product.productId,
        productName: item.product.name.slice(0, 120),
        category: item.product.category,
        quantity: item.quantity,
        unit: item.product.unit,
        unitPrice,
        totalAmount,
        isBulkOrder: isBulk,
        paymentMethod: checkout.paymentMethod,
        paymentStatus: checkout.paymentMethod === 'COD' ? 'cod_due' : 'pending',
        upiId: checkout.upiId?.slice(0, 100),
        deliveryMethod: checkout.deliveryMethod,
        deliverySlot: checkout.deliverySlot?.slice(0, 60),
        deliveryFee: checkout.deliveryFee,
        deliveryOtp: handoverOtp,
        deliveryEtaMins:
          isLocalDoor && assignedRider
            ? checkout.deliveryMethod === 'LOCAL_EXPRESS'
              ? assignedRider.etaMins || 28
              : 120
            : undefined,
        riderName: isLocalDoor && assignedRider ? assignedRider.name : undefined,
        riderPhone: isLocalDoor && assignedRider ? assignedRider.phone : undefined,
        riderVehicle:
          isLocalDoor && assignedRider
            ? RIDER_VEHICLE_LABELS[assignedRider.vehicleType].en
            : undefined,
        deliveryAddress: checkout.deliveryAddress.slice(0, 260),
        deliveryDistrict: checkout.deliveryDistrict.slice(0, 80),
        contactPhone: checkout.contactPhone.slice(0, 30),
        notes: checkout.notes.slice(0, 300),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });
      createdIds.push(orderId);
    }

    setAllOrders((prev) => [...newOrders, ...prev]);
    setCart([]);
    showToast(isLocalDoor ? 'Express order placed · local rider assigned' : 'Direct order placed');
    return createdIds;
  };

  // Start direct chat thread
  const handleStartChat = async (product: Product) => {
    if (!profile) {
      navigate('onboarding');
      return;
    }
    const existing = allThreads.find(
      (th) =>
        th.buyerId === profile.uid &&
        th.farmerOwnerId === product.ownerId &&
        th.productId === product.productId,
    );
    if (existing) {
      setActiveThreadId(existing.threadId);
      navigate('chat');
      return;
    }
    const threadId = makeSafeId('thr');
    const now = new Date().toISOString();
    const newThread: ChatThread = {
      threadId,
      buyerId: profile.uid,
      buyerName: profile.displayName.slice(0, 100),
      farmerOwnerId: product.ownerId,
      farmerName: (product.farmName || product.farmerName || 'Farmer').slice(0, 100),
      productId: product.productId,
      productName: product.name.slice(0, 120),
      lastMessage: `Started inquiry about ${product.name}`.slice(0, 280),
      lastSenderId: profile.uid,
      createdAt: now,
      updatedAt: now,
    };
    setAllThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(threadId);
    navigate('chat');
  };

  const handleStartChatWithFarmer = async (farmer: FarmerProfile) => {
    if (!profile) {
      navigate('onboarding');
      return;
    }
    const existing = allThreads.find(
      (th) => th.buyerId === profile.uid && th.farmerOwnerId === farmer.ownerId,
    );
    if (existing) {
      setActiveThreadId(existing.threadId);
      navigate('chat');
      return;
    }
    const threadId = makeSafeId('thr');
    const now = new Date().toISOString();
    const newThread: ChatThread = {
      threadId,
      buyerId: profile.uid,
      buyerName: profile.displayName.slice(0, 100),
      farmerOwnerId: farmer.ownerId,
      farmerName: farmer.farmName.slice(0, 100),
      productId: '',
      productName: 'Direct farm inquiry',
      lastMessage: `Connected with ${farmer.farmName}`,
      lastSenderId: profile.uid,
      createdAt: now,
      updatedAt: now,
    };
    setAllThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(threadId);
    navigate('chat');
  };

  const handleSendMessage = async (
    threadId: string,
    text: string,
    offerPrice?: number,
    offerQty?: number,
  ) => {
    if (!profile) return;
    const now = new Date().toISOString();
    const msg: ChatMessage = {
      messageId: makeSafeId('msg'),
      threadId,
      senderId: profile.uid,
      senderName: profile.displayName,
      senderRole: profile.role,
      text,
      offerPrice,
      offerQty,
      createdAt: now,
    };
    setMessagesByThread((prev) => ({
      ...prev,
      [threadId]: [...(prev[threadId] || []), msg],
    }));
    setAllThreads((prev) =>
      prev.map((th) =>
        th.threadId === threadId
          ? { ...th, lastMessage: text.slice(0, 280), lastSenderId: profile.uid, updatedAt: now }
          : th,
      ),
    );
  };

  // Farmer product actions
  const handleAddProduct = async (
    data: Omit<Product, 'productId' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'>,
  ) => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...data,
      productId: makeSafeId('prod'),
      rating: 5,
      reviewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast('Product published live');
  };

  const handleUpdateProduct = async (
    productId: string,
    patch: {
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
    },
  ) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) => (p.productId === productId ? { ...p, ...patch, updatedAt: now } : p)),
    );
    showToast('Product updated live');
  };

  const handleUpdateProductStock = async (
    productId: string,
    qty: number,
    status: Product['status'],
  ) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, availableQty: qty, status, updatedAt: now } : p,
      ),
    );
    showToast('Stock updated');
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.productId !== productId));
    showToast('Listing removed');
  };

  const handleSaveFarmProfile = async (data: {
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
  }) => {
    if (!profile) return;
    const coord = getHubCoord(data.district, data.state);
    const now = new Date().toISOString();
    setFarmers((prev) => {
      const existing = prev.find((f) => f.ownerId === profile.uid);
      if (existing) {
        return prev.map((f) =>
          f.ownerId === profile.uid
            ? {
                ...f,
                farmName: data.farmName,
                farmerName: data.farmerName,
                state: data.state,
                district: data.district,
                latitude: coord.lat,
                longitude: coord.lng,
                farmSizeAcres: data.farmSizeAcres,
                farmingType: data.farmingType,
                primaryCrops: data.primaryCrops,
                bio: data.bio,
                transportAvailable: data.transportAvailable,
                upiId: data.upiId.trim() || undefined,
                updatedAt: now,
              }
            : f,
        );
      }
      return [
        {
          farmerId: profile.uid,
          ownerId: profile.uid,
          farmName: data.farmName,
          farmerName: data.farmerName,
          district: data.district,
          state: data.state,
          latitude: coord.lat,
          longitude: coord.lng,
          farmSizeAcres: data.farmSizeAcres,
          farmingType: data.farmingType,
          primaryCrops: data.primaryCrops,
          bio: data.bio,
          verified: true,
          transportAvailable: data.transportAvailable,
          upiAccepted: true,
          upiId: data.upiId.trim() || undefined,
          rating: 5,
          reviewCount: 0,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ];
    });
    showToast('Farm profile saved');
  };

  // Order updates
  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatus,
    paymentStatus?: Order['paymentStatus'],
    riderAssign?: {
      riderName: string;
      riderPhone: string;
      riderVehicle: string;
      deliveryEtaMins: number;
    },
  ) => {
    const now = new Date().toISOString();
    setAllOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              status,
              ...(paymentStatus ? { paymentStatus } : {}),
              ...(riderAssign ? riderAssign : {}),
              updatedAt: now,
            }
          : o,
      ),
    );
    showToast(`Order marked ${status.replace('_', ' ')}`);
  };

  const handleRegisterRider = async (data: {
    name: string;
    phone: string;
    state: string;
    district: string;
    vehicleType: RiderVehicleType;
    ratePerKm: number;
  }) => {
    if (!profile) return;
    const now = new Date().toISOString();
    setRiders((prev) => {
      const existing = prev.find((r) => r.ownerId === profile.uid);
      if (existing) {
        return prev.map((r) =>
          r.ownerId === profile.uid
            ? { ...r, ...data, available: true, updatedAt: now }
            : r,
        );
      }
      return [
        {
          riderId: profile.uid,
          ownerId: profile.uid,
          ...data,
          available: true,
          verified: true,
          rating: 5,
          tripsCompleted: 0,
          etaMins: 25,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ];
    });
    showToast('Local rider profile saved');
  };

  const handleToggleRiderAvailability = async (riderId: string, available: boolean) => {
    const now = new Date().toISOString();
    setRiders((prev) =>
      prev.map((r) => (r.riderId === riderId ? { ...r, available, updatedAt: now } : r)),
    );
    showToast(available ? 'You are now Online for deliveries' : 'Switched to Offline');
  };

  const handleMarkPaid = async (orderId: string, upiRef?: string) => {
    const now = new Date().toISOString();
    setAllOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              paymentStatus: 'paid',
              ...(upiRef && upiRef.trim() ? { upiRef: upiRef.trim().slice(0, 60) } : {}),
              updatedAt: now,
            }
          : o,
      ),
    );
    showToast('UPI payment confirmed');
  };

  const handleConfirmUpiPaid = async (orderIds: string[], upiRef: string) => {
    const cleanRef = upiRef.trim().slice(0, 60);
    const idSet = new Set(orderIds);
    const now = new Date().toISOString();
    setAllOrders((prev) =>
      prev.map((o) =>
        idSet.has(o.orderId) ? { ...o, paymentStatus: 'paid', upiRef: cleanRef, updatedAt: now } : o,
      ),
    );
    showToast('UPI payment confirmed');
  };

  // Reviews, alerts, transport, complaints
  const handleSubmitReview = async (product: Product, rating: number, comment: string) => {
    if (!profile) return;
    const rev: Review = {
      reviewId: makeSafeId('rev'),
      productId: product.productId,
      farmerId: product.farmerId,
      buyerId: profile.uid,
      buyerName: profile.displayName.slice(0, 100),
      rating,
      comment: comment.slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [rev, ...prev]);
    showToast('Review posted');
  };

  const handleCreateAlert = async (category: string, district: string, keyword: string) => {
    if (!profile) return;
    const alrt: HarvestAlert = {
      alertId: makeSafeId('alrt'),
      buyerId: profile.uid,
      category: category.slice(0, 40),
      district: district.slice(0, 80),
      keyword: keyword.slice(0, 80),
      active: true,
      createdAt: new Date().toISOString(),
    };
    setAllAlerts((prev) => [alrt, ...prev]);
    showToast('Harvest alert saved');
  };

  const handleDeleteAlert = async (alertId: string) => {
    setAllAlerts((prev) => prev.filter((a) => a.alertId !== alertId));
  };

  const handleBookTransport = async (data: {
    pickupDistrict: string;
    dropDistrict: string;
    vehicleType: VehicleType;
    cargoWeightKg: number;
    preferredDate: string;
    estimatedCost: number;
  }) => {
    if (!profile) return;
    const now = new Date().toISOString();
    const tr: TransportRequest = {
      reqId: makeSafeId('tr'),
      ownerId: profile.uid,
      farmerName: profile.displayName.slice(0, 100),
      pickupDistrict: data.pickupDistrict,
      dropDistrict: data.dropDistrict,
      vehicleType: data.vehicleType,
      cargoWeightKg: data.cargoWeightKg,
      preferredDate: data.preferredDate,
      estimatedCost: data.estimatedCost,
      status: 'requested',
      createdAt: now,
      updatedAt: now,
    };
    setAllTransport((prev) => [tr, ...prev]);
    showToast('Transport request submitted');
  };

  const handleSubmitComplaint = async (subject: string, details: string, orderId: string) => {
    if (!profile) return;
    const now = new Date().toISOString();
    const cmp: Complaint = {
      complaintId: makeSafeId('cmp'),
      reporterId: profile.uid,
      reporterName: profile.displayName.slice(0, 100),
      reporterRole: profile.role,
      orderId: orderId.slice(0, 128),
      subject: subject.slice(0, 120),
      details: details.slice(0, 800),
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };
    setAllComplaints((prev) => [cmp, ...prev]);
    showToast('Issue submitted');
  };

  // Admin actions
  const handleVerifyFarmer = async (farmerId: string, verified: boolean) => {
    const now = new Date().toISOString();
    setFarmers((prev) =>
      prev.map((f) => (f.farmerId === farmerId ? { ...f, verified, updatedAt: now } : f)),
    );
    showToast(verified ? 'Farmer verified' : 'Verification revoked');
  };

  const handleResolveComplaint = async (
    complaintId: string,
    status: Complaint['status'],
    note: string,
  ) => {
    const now = new Date().toISOString();
    setAllComplaints((prev) =>
      prev.map((c) =>
        c.complaintId === complaintId
          ? { ...c, status, adminNote: note.slice(0, 400), updatedAt: now }
          : c,
      ),
    );
    showToast('Complaint updated');
  };

  const handleSaveMarketRate = async (item: MarketPriceItem) => {
    const safeId = /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : makeSafeId('mp');
    const updatedDate = item.updatedDate || new Date().toISOString().slice(0, 10);
    const updated: MarketPriceItem = {
      ...item,
      id: safeId,
      updatedDate,
      updatedAt: new Date().toISOString(),
    };
    setMarketRates((prev) => {
      const idx = prev.findIndex((r) => r.id === safeId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [updated, ...prev];
    });
    showToast('Daily market rate updated');
  };

  const handleDeleteMarketRate = async (rateId: string) => {
    setMarketRates((prev) => prev.filter((r) => r.id !== rateId));
    showToast('Market rate removed');
  };

  const handleSyncDefaultRates = async () => {
    const today = new Date().toISOString().slice(0, 10);
    setMarketRates(TODAYS_MARKET_PRICES.map((item) => ({ ...item, updatedDate: today })));
    showToast('All-India daily market rates refreshed');
  };

  const handleSeedSampleData = async () => {
    setFarmers(SAMPLE_FARMERS);
    setProducts(SAMPLE_PRODUCTS);
    setReviews(SAMPLE_REVIEWS);
    setRiders(LOCAL_DELIVERY_RIDERS);
    showToast('Sample marketplace data restored');
  };

  const selectedProduct = products.find((p) => p.productId === selectedProductId) || products[0];
  const selectedProductFarmer = farmers.find((f) => f.farmerId === selectedProduct?.farmerId);
  const myFarmerProfile = farmers.find((f) => f.ownerId === profile?.uid) || null;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications =
    orders.filter((o) => o.status === 'pending').length +
    threads.filter((th) => th.lastSenderId !== profile?.uid).length;

  // App entrance splash screen with posh icon and app name
  if (showEntrance) {
    return (
      <SplashEntrance
        lang={lang}
        onEnter={() => setShowEntrance(false)}
      />
    );
  }

  // First-app login & onboarding gate (Phone OTP or Quick Buyer/Farmer/Admin)
  if (!sessionUser || !profile) {
    return (
      <>
        <AuthOnboarding
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
          firebaseUser={sessionUser}
          onQuickSignIn={handleQuickSignIn}
          onGoogleSignIn={handleGoogleSignIn}
          googleLoading={googleLoading}
          onSendPhoneOtp={handleSendPhoneOtp}
          onVerifyPhoneOtp={handleVerifyPhoneOtp}
          onResetPhoneAuth={handleResetPhoneAuth}
          phoneOtpSent={phoneOtpSent}
          demoOtpCode={demoOtpCode}
          sendingOtp={sendingOtp}
          verifyingOtp={verifyingOtp}
          onCompleteOnboarding={handleCompleteOnboarding}
          authError={authError}
          saving={savingProfile}
          onSignOut={sessionUser ? handleSignOut : undefined}
        />
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg bg-[#14261B] text-white text-sm font-medium shadow-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  // Authenticated workspace — all navigation lives in one unified sidebar
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAFBF8] text-[#14261B]">
      <AppSidebar
        view={view}
        setView={(next) => {
          if (next === 'farmers') setSelectedFarmerId(null);
          navigate(next);
        }}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
        cartCount={cartCount}
        unreadNotifications={unreadNotifications}
        profile={profile}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <main className="flex-1">
          {view === 'home' && (
            <HomeView
              lang={lang}
              products={products}
              farmers={farmers}
              marketRates={marketRates}
              onNavigate={navigate}
              onSelectProduct={(p) => {
                setSelectedProductId(p.productId);
                navigate('product');
              }}
              onAddToCart={handleAddToCart}
              onJoinAsFarmer={() => navigate('dashboard')}
            />
          )}

          {view === 'market' && (
            <MarketView
              lang={lang}
              products={products}
              onSelectProduct={(p) => {
                setSelectedProductId(p.productId);
                navigate('product');
              }}
              onAddToCart={handleAddToCart}
              onCreateAlert={handleCreateAlert}
              isSignedIn
              onOpenAuth={() => navigate('dashboard')}
            />
          )}

          {view === 'product' && selectedProduct && (
            <ProductDetailView
              lang={lang}
              product={selectedProduct}
              allProducts={products}
              farmer={selectedProductFarmer}
              reviews={reviews}
              onBack={() => navigate('market')}
              onAddToCart={handleAddToCart}
              onOrderNow={handleOrderNow}
              onStartChat={handleStartChat}
              onViewFarmer={(fid) => {
                setSelectedFarmerId(fid);
                navigate('farmers');
              }}
              onSubmitReview={handleSubmitReview}
              isSignedIn
              onOpenAuth={() => navigate('dashboard')}
            />
          )}

          {view === 'prices' && (
            <PricesView
              lang={lang}
              marketRates={marketRates}
              isAdmin={profile.role === 'admin'}
              onSaveMarketRate={handleSaveMarketRate}
              onExploreMarket={() => navigate('market')}
            />
          )}

          {(view === 'farmers' || view === 'farmer_profile') && (
            <FarmersView
              lang={lang}
              farmers={farmers}
              products={products}
              selectedFarmerId={selectedFarmerId}
              onSelectFarmer={setSelectedFarmerId}
              onSelectProduct={(p) => {
                setSelectedProductId(p.productId);
                navigate('product');
              }}
              onStartChatWithFarmer={handleStartChatWithFarmer}
            />
          )}

          {view === 'delivery' && (
            <DeliveryView
              lang={lang}
              profile={profile}
              orders={orders}
              riders={riders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onRegisterRider={handleRegisterRider}
              onToggleRiderAvailability={handleToggleRiderAvailability}
              onBrowseMarket={() => navigate('market')}
            />
          )}

          {view === 'transport' && (
            <TransportView
              lang={lang}
              requests={transportRequests}
              isSignedIn
              onOpenAuth={() => navigate('dashboard')}
              onBookTransport={handleBookTransport}
            />
          )}

          {view === 'cart' && (
            <CartCheckoutView
              lang={lang}
              items={cart}
              farmers={farmers}
              riders={riders}
              profile={profile}
              isSignedIn
              onUpdateQty={(pid, qty) =>
                setCart((prev) =>
                  prev.map((i) => (i.product.productId === pid ? { ...i, quantity: qty } : i)),
                )
              }
              onRemoveItem={(pid) =>
                setCart((prev) => prev.filter((i) => i.product.productId !== pid))
              }
              onPlaceOrders={handlePlaceOrders}
              onConfirmUpiPaid={handleConfirmUpiPaid}
              onOpenAuth={() => navigate('dashboard')}
              onBrowseMarket={() => navigate('market')}
              onViewDashboard={() => navigate('dashboard')}
              onViewDelivery={() => navigate('delivery')}
            />
          )}

          {view === 'chat' && (
            <ChatView
              lang={lang}
              profile={profile}
              isSignedIn
              threads={threads}
              messagesByThread={messagesByThread}
              activeThreadId={activeThreadId}
              onSelectThread={setActiveThreadId}
              onSendMessage={handleSendMessage}
              onOpenAuth={() => navigate('dashboard')}
            />
          )}

          {(view === 'dashboard' || view === 'onboarding') && profile.role === 'farmer' && (
            <FarmerDashboard
              lang={lang}
              profile={profile}
              farmerProfile={myFarmerProfile}
              myProducts={products.filter((p) => p.ownerId === profile.uid)}
              myOrders={orders}
              marketRates={marketRates}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onUpdateProductStock={handleUpdateProductStock}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onSaveFarmProfile={handleSaveFarmProfile}
              onOpenChat={() => navigate('chat')}
              onSignOut={handleSignOut}
            />
          )}

          {(view === 'dashboard' || view === 'onboarding') && profile.role === 'buyer' && (
            <BuyerDashboard
              lang={lang}
              profile={profile}
              orders={orders}
              alerts={alerts}
              complaints={complaints}
              onCancelOrder={(oid) => handleUpdateOrderStatus(oid, 'cancelled')}
              onMarkPaid={handleMarkPaid}
              onDeleteAlert={handleDeleteAlert}
              onSubmitComplaint={handleSubmitComplaint}
              onOpenChat={() => navigate('chat')}
              onBrowseMarket={() => navigate('market')}
              onSignOut={handleSignOut}
            />
          )}

          {(view === 'dashboard' || view === 'onboarding') && profile.role === 'admin' && (
            <AdminDashboard
              lang={lang}
              profile={profile}
              users={allUsers}
              farmers={farmers}
              products={products}
              orders={orders}
              complaints={complaints}
              marketRates={marketRates}
              onVerifyFarmer={handleVerifyFarmer}
              onDeleteProduct={handleDeleteProduct}
              onResolveComplaint={handleResolveComplaint}
              onSaveMarketRate={handleSaveMarketRate}
              onDeleteMarketRate={handleDeleteMarketRate}
              onSyncDefaultRates={handleSyncDefaultRates}
              onSeedSampleData={handleSeedSampleData}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#DCE4D8] bg-white mt-auto">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#4A5D50]">
            <span className="font-display text-base font-semibold text-[#14261B]">
              {t(lang, 'brand')}
            </span>
            <span>{t(lang, 'footerTagline')}</span>
          </div>
        </footer>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg bg-[#14261B] text-white text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Farm2MarketApp />
    </ErrorBoundary>
  );
}
