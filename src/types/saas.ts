export interface Subscription {
  id: string;
  userId: string;
  tenantId: string;
  storeId: string;
  planId: string;
  status: "active" | "cancelled" | "past_due" | "expired" | "trialing";
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  payHereSubscriptionId?: string;
  trialEndsAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  paymentMethod?: "payhere" | "manual";
  paymentDetails?: any;
  canceledAt?: Date;
  trialStart?: Date;
  trialEnd?: Date;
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
  monthlyRecurringRevenue: number;
  churnRate: number;
  averageRevenuePerUser: number;
  newSignupsThisMonth: number;
  totalRevenue: number;
  conversionRate: number;
  lifetimeValue: number;
  planDistribution: Record<string, number>;
  recentSignups: User[];
  recentPayments: PayHerePayment[];
}

// Extended User interface for SaaS
export interface User {
  id: string;
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  photoURL?: string;
  role: "admin" | "staff" | "super_admin";
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  storeId?: string;
  tenantId?: string;
  subscriptionId?: string;
  onboardingCompleted: boolean;
  lastLogin?: Date;
  signupSource?: "landing" | "referral" | "admin";
  businessName?: string;
  phoneNumber?: string;
}
