export type Language = 'en' | 'ta';

export type UserRole = 'farmer' | 'buyer' | 'admin';

export type BusinessType =
  | 'individual'
  | 'retailer'
  | 'wholesaler'
  | 'hotel'
  | 'supermarket'
  | 'processor'
  | 'farm';

export type CategoryId =
  | 'rice_grains'
  | 'vegetables'
  | 'fruits'
  | 'pulses_cereals'
  | 'spices'
  | 'coconut_oilseeds'
  | 'organic'
  | 'flowers'
  | 'other';

export type UnitType =
  | 'kg'
  | 'quintal'
  | 'bunch'
  | 'dozen'
  | 'piece'
  | 'litre'
  | 'bag_25kg'
  | 'bag_50kg';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'packed'
  | 'in_transit'
  | 'delivered'
  | 'rejected'
  | 'cancelled';

export type PaymentMethod = 'UPI' | 'COD' | 'BANK';
export type PaymentStatus = 'pending' | 'paid' | 'cod_due';
export type DeliveryMethod =
  | 'LOCAL_EXPRESS'
  | 'LOCAL_SLOT'
  | 'FARM_TRANSPORT'
  | 'BUYER_PICKUP'
  | 'PARTNER_TRUCK';
export type RiderVehicleType = 'ev_scooter' | 'motorcycle' | 'cargo_etrike' | 'mini_van';
export type VehicleType = 'mini_truck' | 'pickup_van' | 'tractor_trailer' | 'cold_van';
export type AppView =
  | 'home'
  | 'market'
  | 'product'
  | 'prices'
  | 'farmers'
  | 'farmer_profile'
  | 'delivery'
  | 'transport'
  | 'cart'
  | 'chat'
  | 'dashboard'
  | 'onboarding';

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  address?: string;
  district?: string;
  state?: string;
  role: UserRole;
  businessType?: BusinessType;
  language: Language;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FarmerProfile {
  farmerId: string;
  ownerId: string;
  farmName: string;
  farmerName: string;
  district: string;
  state: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  farmSizeAcres?: number;
  farmingType: 'Organic' | 'Natural' | 'Conventional';
  bio?: string;
  primaryCrops?: string;
  verified: boolean;
  transportAvailable?: boolean;
  upiAccepted?: boolean;
  upiId?: string;
  rating?: number;
  reviewCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  productId: string;
  farmerId: string;
  ownerId: string;
  farmerName?: string;
  farmName: string;
  district: string;
  state?: string;
  name: string;
  nameTa?: string;
  category: CategoryId;
  description?: string;
  pricePerUnit: number;
  marketPrice?: number;
  unit: UnitType;
  availableQty: number;
  minOrderQty?: number;
  bulkMinQty?: number;
  bulkPricePerUnit?: number;
  harvestDate: string;
  isOrganic: boolean;
  imageUrl?: string;
  status: 'active' | 'low_stock' | 'sold_out' | 'paused';
  rating?: number;
  reviewCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Order {
  orderId: string;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  farmerOwnerId: string;
  farmerName?: string;
  productId: string;
  productName: string;
  category?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalAmount: number;
  isBulkOrder?: boolean;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  upiId?: string;
  upiRef?: string;
  deliveryMethod: DeliveryMethod;
  deliverySlot?: string;
  deliveryEtaMins?: number;
  deliveryFee?: number;
  deliveryOtp?: string;
  riderName?: string;
  riderPhone?: string;
  riderVehicle?: string;
  deliveryAddress: string;
  deliveryDistrict?: string;
  contactPhone?: string;
  notes?: string;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DeliveryRider {
  riderId: string;
  ownerId: string;
  name: string;
  phone: string;
  district: string;
  state: string;
  vehicleType: RiderVehicleType;
  available: boolean;
  verified: boolean;
  rating?: number;
  tripsCompleted?: number;
  etaMins?: number;
  ratePerKm?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatThread {
  threadId: string;
  buyerId: string;
  buyerName: string;
  farmerOwnerId: string;
  farmerName: string;
  productId?: string;
  productName?: string;
  lastMessage: string;
  lastSenderId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  messageId: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  offerPrice?: number;
  offerQty?: number;
  createdAt?: unknown;
}

export interface Review {
  reviewId: string;
  productId: string;
  farmerId: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export interface Complaint {
  complaintId: string;
  reporterId: string;
  reporterName: string;
  reporterRole: UserRole;
  orderId?: string;
  subject: string;
  details: string;
  status: 'open' | 'investigating' | 'resolved';
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HarvestAlert {
  alertId: string;
  buyerId: string;
  category: string;
  district?: string;
  keyword?: string;
  active: boolean;
  createdAt?: unknown;
}

export interface TransportRequest {
  reqId: string;
  ownerId: string;
  farmerName: string;
  pickupDistrict: string;
  dropDistrict: string;
  vehicleType: VehicleType;
  cargoWeightKg: number;
  preferredDate: string;
  estimatedCost?: number;
  status: 'requested' | 'assigned' | 'in_transit' | 'completed' | 'cancelled';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface MarketPriceItem {
  id: string;
  commodity: string;
  commodityTa: string;
  category: CategoryId;
  unit: string;
  mandiPrice: number;
  directFarmPrice: number;
  retailPrice: number;
  trend: 'up' | 'down' | 'stable';
  changePct: number;
  hub: string;
  updatedDate?: string;
  updatedAt?: unknown;
}

export interface DistrictCoord {
  name: string;
  nameTa: string;
  state: string;
  stateTa?: string;
  lat: number;
  lng: number;
}
