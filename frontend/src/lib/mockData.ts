/**
 * MOCK DATA — Swasthanand Frontend (No Backend Required)
 *
 * This file replaces all backend API calls with realistic in-memory data.
 * Login credentials:
 *   Admin  → 9284993994 / Admin@2024
 *   Dealer → 9284939947 / Dealer@2024
 *   User   → 9876543210 / Ashish123
 * OTP is always: 123456
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MockUser {
  id: string;
  name: string;
  phone: string;
  password: string;
  role: 'ADMIN' | 'DEALER' | 'CUSTOMER' | 'FARMER';
  email?: string;
  addresses: MockAddress[];
}

export interface MockAddress {
  label: string;
  pincode: string;
  state: string;
  district: string;
  village: string;
  landMark?: string;
  isDefault: boolean;
}

export interface MockProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  batchId: string;
  category: string;
  description: string;
  origin: string;
  sku?: string;
  stock?: number;
  harvestDate?: string;
  weatherTemp?: string;
  growthQuality?: string;
  organicMatter?: string;
  nitrogen?: string;
  zeroPesticides?: string;
  certificateUrl?: string;
}

export interface MockOrder {
  id: string;
  userId: string;
  user?: { name: string; phone: string };
  status: 'PENDING' | 'CONFIRMED' | 'TRANSIT' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  createdAt: string;
  razorpayOrderId?: string;
  cancellationReason?: string;
  items?: { productName: string; qty: number; price: number }[];
}

// ─── Users ────────────────────────────────────────────────────────────────────

export const MOCK_USERS: MockUser[] = [
  {
    id: 'user-admin-001',
    name: 'Swasthanand Admin',
    phone: '9284993994',
    password: 'Admin@2024',
    role: 'ADMIN',
    email: 'admin@swasthanand.com',
    addresses: [{ label: 'HQ', pincode: '415001', state: 'Maharashtra', district: 'Satara', village: 'Satara City', isDefault: true }],
  },
  {
    id: 'user-dealer-001',
    name: 'Swasthanand Dealer',
    phone: '9284939947',
    password: 'Dealer@2024',
    role: 'DEALER',
    email: 'dealer@swasthanand.com',
    addresses: [{ label: 'Warehouse', pincode: '416101', state: 'Maharashtra', district: 'Sangli', village: 'Sangli City', isDefault: true }],
  },
  {
    id: 'user-cust-001',
    name: 'Ashish Kumar',
    phone: '9876543210',
    password: 'Ashish123',
    role: 'CUSTOMER',
    email: 'ashish@example.com',
    addresses: [{ label: 'Home', pincode: '400001', state: 'Maharashtra', district: 'Mumbai', village: 'Bandra West', landMark: 'Near Linking Road', isDefault: true }],
  },
  {
    id: 'user-cust-002',
    name: 'Priya Sharma',
    phone: '9823456789',
    password: 'Priya@123',
    role: 'CUSTOMER',
    email: 'priya@example.com',
    addresses: [],
  },
];

// ─── Products ─────────────────────────────────────────────────────────────────

export const MOCK_PRODUCTS: MockProduct[] = [
  {
    id: 'prod-001',
    name: 'Organic Turmeric Finger',
    price: 299,
    image: '/images/products/organic-turmeric-finger.jpg',
    batchId: 'BATCH-8A19',
    category: 'Spices',
    description: 'Premium organic turmeric fingers sourced from Sangli. Cold-processed, high curcumin content.',
    origin: 'Sangli, Maharashtra',
    stock: 85,
    harvestDate: '2024-11-10',
    weatherTemp: '28°C',
    growthQuality: 'Excellent',
    organicMatter: '4.2%',
    nitrogen: '1.8%',
    zeroPesticides: 'Verified',
  },
  {
    id: 'prod-002',
    name: 'Pure A2 Vedic Ghee',
    price: 850,
    image: '/images/products/pure-a2-vedic-ghee.jpg',
    batchId: 'BATCH-3C72',
    category: 'Dairy',
    description: 'Hand-churned A2 ghee from grass-fed Desi cows. Bilona method, rich in Omega-3 fatty acids.',
    origin: 'Satara, Maharashtra',
    stock: 42,
    harvestDate: '2024-12-01',
    weatherTemp: '24°C',
    growthQuality: 'Premium',
    organicMatter: '3.8%',
    nitrogen: '2.1%',
    zeroPesticides: 'Verified',
  },
  {
    id: 'prod-003',
    name: 'Moringa Powder (Shigru)',
    price: 199,
    image: '/images/products/moringa-powder-(shigru).jpg',
    batchId: 'BATCH-5F44',
    category: 'Supplements',
    description: 'Organic moringa leaf powder. Cold-dried to preserve all 92 nutrients. Zero additives.',
    origin: 'Kolhapur, Maharashtra',
    stock: 120,
    harvestDate: '2024-10-25',
    weatherTemp: '31°C',
    growthQuality: 'Excellent',
    organicMatter: '5.1%',
    nitrogen: '2.4%',
    zeroPesticides: 'Verified',
  },
  {
    id: 'prod-004',
    name: 'Cold Pressed Mustard Oil',
    price: 420,
    image: '/images/products/cold-pressed-mustard-oil.jpg',
    batchId: 'BATCH-4B99',
    category: 'Essential Oils',
    description: 'Cold pressed organic mustard oil with high pungency.',
    origin: 'Alwar, Rajasthan',
    stock: 60,
    harvestDate: '2024-11-15',
    weatherTemp: '26°C',
    growthQuality: 'Excellent',
    organicMatter: '4.5%',
    nitrogen: '2.0%',
    zeroPesticides: 'Verified',
  },
  {
    id: 'prod-005',
    name: 'Stone Ground Wheat Flour',
    price: 180,
    image: '/images/products/stone-ground-wheat-flour.jpg',
    batchId: 'BATCH-9E33',
    category: 'Grains',
    description: 'Stone ground sharbati wheat flour, rich in fiber.',
    origin: 'Sehore, Madhya Pradesh',
    stock: 150,
    harvestDate: '2024-10-20',
    weatherTemp: '29°C',
    growthQuality: 'Premium',
    organicMatter: '4.8%',
    nitrogen: '2.2%',
    zeroPesticides: 'Verified',
  },
];

// ─── Orders ───────────────────────────────────────────────────────────────────

export const MOCK_ORDERS: MockOrder[] = [
  {
    id: 'ord-uuid-0001-abcd',
    userId: 'user-cust-001',
    user: { name: 'Ashish Kumar', phone: '9876543210' },
    status: 'DELIVERED',
    totalAmount: 1148,
    createdAt: '2024-12-10T09:30:00Z',
    razorpayOrderId: 'COD-001',
    items: [{ productName: 'Organic Turmeric Finger', qty: 1, price: 299 }, { productName: 'Pure A2 Vedic Ghee', qty: 1, price: 850 }],
  },
  {
    id: 'ord-uuid-0002-efgh',
    userId: 'user-cust-001',
    user: { name: 'Ashish Kumar', phone: '9876543210' },
    status: 'TRANSIT',
    totalAmount: 199,
    createdAt: '2024-12-18T14:20:00Z',
    razorpayOrderId: 'PAY-B2KL9',
    items: [{ productName: 'Moringa Powder (Shigru)', qty: 1, price: 199 }],
  },
  {
    id: 'ord-uuid-0003-ijkl',
    userId: 'user-cust-002',
    user: { name: 'Priya Sharma', phone: '9823456789' },
    status: 'PENDING',
    totalAmount: 850,
    createdAt: '2024-12-20T11:00:00Z',
    razorpayOrderId: 'COD-002',
    items: [{ productName: 'Pure A2 Vedic Ghee', qty: 1, price: 850 }],
  },
  {
    id: 'ord-uuid-0004-mnop',
    userId: 'user-cust-002',
    user: { name: 'Priya Sharma', phone: '9823456789' },
    status: 'CONFIRMED',
    totalAmount: 498,
    createdAt: '2024-12-21T08:15:00Z',
    razorpayOrderId: 'PAY-N7QR2',
    items: [{ productName: 'Moringa Powder (Shigru)', qty: 2, price: 199 }, { productName: 'Organic Turmeric Finger', qty: 0, price: 299 }],
  },
  {
    id: 'ord-uuid-0005-qrst',
    userId: 'user-cust-001',
    user: { name: 'Ashish Kumar', phone: '9876543210' },
    status: 'CANCELLED',
    totalAmount: 299,
    createdAt: '2024-12-05T16:45:00Z',
    razorpayOrderId: 'COD-003',
    cancellationReason: 'Out of stock at time of processing.',
    items: [{ productName: 'Organic Turmeric Finger', qty: 1, price: 299 }],
  },
];

// ─── In-Memory Store (mutable — persists until page refresh) ──────────────────

let _users = [...MOCK_USERS];
let _products = [...MOCK_PRODUCTS];
let _orders = [...MOCK_ORDERS];

export const mockStore = {
  // Users
  getUsers: () => [..._users],
  getUserByPhone: (phone: string) => _users.find(u => u.phone === phone) || null,
  getUserById: (id: string) => _users.find(u => u.id === id) || null,
  addUser: (user: MockUser) => { _users = [..._users, user]; },
  updateUser: (id: string, data: Partial<MockUser>) => {
    _users = _users.map(u => u.id === id ? { ...u, ...data } : u);
  },

  // Products
  getProducts: () => [..._products],
  addProduct: (product: MockProduct) => { _products = [..._products, product]; },
  updateProduct: (id: string, data: Partial<MockProduct>) => {
    _products = _products.map(p => p.id === id ? { ...p, ...data } : p);
  },
  deleteProduct: (id: string) => { _products = _products.filter(p => p.id !== id); },

  // Orders
  getOrders: () => [..._orders],
  getOrdersByUserId: (userId: string) => _orders.filter(o => o.userId === userId),
  addOrder: (order: MockOrder) => { _orders = [..._orders, order]; },
  updateOrderStatus: (id: string, status: MockOrder['status'], reason?: string) => {
    _orders = _orders.map(o =>
      o.id === id ? { ...o, status, cancellationReason: reason || o.cancellationReason } : o
    );
  },
};
