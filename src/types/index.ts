export interface User {
  // Core identifiers
  uid: string;
  id?: string; // convenience id for UI layers
  email: string;
  // Profile
  firstName?: string;
  lastName?: string;
  displayName?: string;
  photoURL?: string;
  // Roles & permissions
  role: UserRole | "super_admin";
  permissions: Permission[];
  // Timestamps & status
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  lastLogin?: Date;
  // Tenant/store
  tenantId?: string;
  storeId?: string;
  subscriptionId?: string;
  // Business profile (SaaS landing/signup)
  businessName?: string;
  phoneNumber?: string;
  // Onboarding
  onboardingCompleted?: boolean;
  signupSource?: "landing" | "referral" | "admin";
}

export type UserRole = "admin" | "manager" | "cashier" | "staff";

export type Permission =
  | "pos_access"
  | "inventory_read"
  | "inventory_write"
  | "billing_read"
  | "billing_write"
  | "analytics_read"
  | "user_management"
  | "subscription_management";

export interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  barcode?: string;
  price: number;
  cost: number;
  category: string;
  subcategory?: string;
  brand?: string;
  unit: string;
  stock: number;
  minStock: number;
  maxStock?: number;
  isActive: boolean;
  images: string[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  storeId: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  parentId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  storeId: string;
}

export interface Sale {
  id: string;
  saleNumber: string;
  customerId?: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  cashierId: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  storeId: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}

export type PaymentMethod = "cash" | "card" | "mobile" | "bank_transfer";
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: InvoiceStatus;
  dueDate: Date;
  paidAt?: Date;
  paymentMethod?: PaymentMethod;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  storeId: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: number;
  total: number;
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  totalPurchases: number;
  lastPurchase?: Date;
  createdAt: Date;
  updatedAt: Date;
  storeId: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: "in" | "out" | "adjustment";
  quantity: number;
  reason: string;
  reference?: string;
  userId: string;
  createdAt: Date;
  storeId: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  taxRate: number;
  currency: string;
  timezone: string;
  settings: StoreSettings;
  subscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StoreSettings {
  enableInventoryTracking: boolean;
  lowStockAlert: boolean;
  autoGenerateBarcode: boolean;
  requireCustomerInfo: boolean;
  enableDiscounts: boolean;
  enableTax: boolean;
  printReceipts: boolean;
  emailReceipts: boolean;
}

export interface Subscription {
  id: string;
  userId: string;
  tenantId?: string;
  storeId: string;
  planId: string;
  status: "active" | "cancelled" | "past_due" | "expired" | "trialing";
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  payHereSubscriptionId?: string;
  trialEndsAt?: Date;
  // Extended SaaS fields
  paymentMethod?: "payhere" | "manual";
  paymentDetails?: any;
  canceledAt?: Date | null;
  trialStart?: Date;
  trialEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: "month" | "year";
  intervalCount: number;
  features: string[];
  maxProducts: number;
  maxUsers: number;
  maxStores: number;
  isActive: boolean;
  isPopular?: boolean;
  trialDays?: number;
  payHereItemId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discount?: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}

export interface DashboardStats {
  todaySales: number;
  todayOrders: number;
  lowStockProducts: number;
  totalCustomers: number;
  recentSales: Sale[];
  topProducts: Array<{
    product: Product;
    totalSold: number;
    revenue: number;
  }>;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface ProductForm {
  name: string;
  description: string;
  sku: string;
  barcode?: string;
  price: number;
  cost: number;
  category: string;
  subcategory?: string;
  brand?: string;
  unit: string;
  stock: number;
  minStock: number;
  maxStock?: number;
  isActive: boolean;
  images: File[];
  tags: string[];
}

export interface CustomerForm {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface UserForm {
  email: string;
  displayName: string;
  role: UserRole;
  permissions: Permission[];
  isActive: boolean;
}

// SaaS specific types
export interface PayHerePayment {
  id: string;
  userId: string;
  subscriptionId: string;
  planId: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "cancelled";
  payHereOrderId: string;
  payHerePaymentId?: string;
  paymentMethod?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SuperAdmin {
  id: string;
  email: string;
  displayName: string;
  role: "super_admin";
  permissions: string[];
  createdAt: Date;
  lastLogin?: Date;
  isActive: boolean;
}

export interface SaasMetrics {
  totalUsers: number;
  activeSubscriptions: number;
  monthlyRevenue: number; // legacy
  // Extended metrics used by super-admin dashboard
  monthlyRecurringRevenue: number;
  churnRate: number;
  newSignups: number; // legacy
  newSignupsThisMonth: number;
  totalRevenue: number;
  conversionRate: number;
  lifetimeValue: number;
  averageRevenuePerUser: number;
  planDistribution: Record<string, number>;
  recentSignups: User[];
  recentPayments: PayHerePayment[];
}

export interface PayHereConfig {
  merchantId: string;
  merchantSecret: string;
  currency: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
  sandbox: boolean;
}
