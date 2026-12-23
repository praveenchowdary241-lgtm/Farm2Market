export const STORE_KEYS = {
  session: 'f2m_store_session',
  users: 'f2m_store_users',
  products: 'f2m_store_products',
  farmers: 'f2m_store_farmers',
  reviews: 'f2m_store_reviews',
  rates: 'f2m_store_rates',
  riders: 'f2m_store_riders',
  orders: 'f2m_store_orders',
  threads: 'f2m_store_threads',
  messages: 'f2m_store_messages',
  alerts: 'f2m_store_alerts',
  complaints: 'f2m_store_complaints',
  transport: 'f2m_store_transport',
} as const;

export interface LocalAuthUser {
  uid: string;
  email: string | null;
  phoneNumber: string | null;
  displayName: string | null;
}

export function loadStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStore<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Unable to save local data:', err);
  }
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}
