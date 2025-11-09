import { PayHerePayment, Plan, User } from "@/types";
import crypto from "crypto";

interface PayHereConfig {
  merchantId: string;
  merchantSecret: string;
  currency: string;
  sandbox: boolean;
}

interface PayHereCheckoutData {
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  amount: number;
  currency: string;
  hash: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  delivery_address?: string;
  delivery_city?: string;
  delivery_country?: string;
  custom_1?: string;
  custom_2?: string;
}

interface PayHereResponse {
  payment_id: string;
  payhere_amount: number;
  payhere_currency: string;
  status_code: number;
  md5sig: string;
  custom_1?: string;
  custom_2?: string;
  method: string;
  status_message: string;
  card_holder_name?: string;
  card_no?: string;
}

export class PayHereService {
  private config: PayHereConfig;
  // Subscription manager token cache
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    this.config = {
      merchantId: process.env.PAYHERE_MERCHANT_ID || "",
      merchantSecret: process.env.PAYHERE_MERCHANT_SECRET || "",
      currency: "LKR",
      sandbox: process.env.NODE_ENV !== "production",
    };
  }

  /**
   * Create a PayHere checkout session for subscription
   */
  async createCheckoutSession(
    plan: Plan,
    user: User,
    orderId: string
  ): Promise<PayHereCheckoutData> {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const checkoutData: Omit<PayHereCheckoutData, "hash"> = {
      merchant_id: this.config.merchantId,
      return_url: `${baseUrl}/payment/success`,
      cancel_url: `${baseUrl}/payment/cancel`,
      notify_url: `${baseUrl}/api/payment/notify`,
      order_id: orderId,
      items: `${plan.name} Subscription`,
      amount: plan.price,
      currency: plan.currency,
      first_name:
        user.firstName ||
        (user.displayName ? user.displayName.split(" ")[0] : ""),
      last_name:
        user.lastName ||
        (user.displayName
          ? user.displayName.split(" ").slice(1).join(" ")
          : ""),
      email: user.email,
      phone: user.phoneNumber || "",
      address: "N/A",
      city: "N/A",
      country: "Sri Lanka",
      custom_1: user.uid,
      custom_2: plan.id,
    };

    // Generate hash
    const hash = this.generateHash(checkoutData);

    return {
      ...checkoutData,
      hash,
    };
  }

  /**
   * Generate PayHere hash for security
   */
  private generateHash(data: Omit<PayHereCheckoutData, "hash">): string {
    const crypto = require("crypto");

    const hashString = [
      data.merchant_id,
      data.order_id,
      data.amount.toFixed(2),
      data.currency,
      this.generateMd5(this.config.merchantSecret),
    ].join("");

    return this.generateMd5(hashString).toUpperCase();
  }

  /**
   * Generate MD5 hash
   */
  private generateMd5(input: string): string {
    const crypto = require("crypto");
    return crypto.createHash("md5").update(input).digest("hex");
  }

  /**
   * Verify PayHere notification
   */
  verifyNotification(notification: PayHereResponse): boolean {
    const localHash = this.generateNotificationHash(notification);
    return localHash === notification.md5sig;
  }

  /**
   * Generate hash for notification verification
   */
  private generateNotificationHash(notification: PayHereResponse): string {
    const hashString = [
      this.config.merchantId,
      notification.payment_id,
      notification.payhere_amount.toFixed(2),
      notification.payhere_currency,
      notification.status_code,
      this.generateMd5(this.config.merchantSecret),
    ].join("");

    return this.generateMd5(hashString).toUpperCase();
  }

  /**
   * Process payment notification
   */
  async processPaymentNotification(
    notification: PayHereResponse
  ): Promise<{ success: boolean; payment?: PayHerePayment }> {
    try {
      if (!this.verifyNotification(notification)) {
        throw new Error("Invalid notification hash");
      }

      // Payment successful
      if (notification.status_code === 2) {
        const payment: PayHerePayment = {
          id: `pay_${Date.now()}`,
          userId: notification.custom_1 || "",
          subscriptionId: "", // Will be set when creating subscription
          planId: notification.custom_2 || "",
          amount: notification.payhere_amount,
          currency: notification.payhere_currency,
          status: "completed",
          payHereOrderId: "", // Extract from notification
          payHerePaymentId: notification.payment_id,
          paymentMethod: notification.method,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        return { success: true, payment };
      }

      // Payment failed or cancelled
      return { success: false };
    } catch (error) {
      console.error("PayHere notification processing failed:", error);
      return { success: false };
    }
  }

  /**
   * Create recurring subscription (if supported by PayHere)
   */
  async createRecurringSubscription(
    plan: Plan,
    user: User,
    paymentId: string
  ): Promise<{ success: boolean; subscriptionId?: string }> {
    // Recurring subscriptions are created via the Recurring/Checkout redirect flow
    // (merchant posts a form to https://sandbox.payhere.lk/pay/checkout or https://www.payhere.lk/pay/checkout
    // with `recurrence` and `duration` parameters). There is no direct "create subscription" REST
    // endpoint in the Subscription Manager — subscriptions are created when customers complete the
    // recurring checkout and PayHere issues a subscription_id in the notification.

    // For programmatic management of subscriptions (view/retry/cancel), use the Subscription
    // Manager API endpoints (see `getAccessToken`, `listSubscriptions`, `cancelSubscription`, etc.).

    console.warn(
      "createRecurringSubscription: use createCheckoutSession(plan, user, orderId) to redirect the customer to PayHere recurring checkout."
    );

    return { success: false };
  }

  /**
   * Get OAuth access token for Subscription Manager API.
   * Uses PAYHERE_APP_ID and PAYHERE_APP_SECRET env vars (App credentials from PayHere dashboard).
   */
  async getAccessToken(): Promise<string | null> {
    try {
      const apiBase = this.config.sandbox
        ? "https://sandbox.payhere.lk"
        : "https://www.payhere.lk";

      const appId = process.env.PAYHERE_APP_ID;
      const appSecret = process.env.PAYHERE_APP_SECRET;
      if (!appId || !appSecret) {
        console.warn("PAYHERE_APP_ID or PAYHERE_APP_SECRET not set");
        return null;
      }

      // Return cached token if still valid
      if (this.accessToken && Date.now() < this.tokenExpiresAt) {
        return this.accessToken;
      }

      const authCode = Buffer.from(`${appId}:${appSecret}`).toString("base64");

      const tokenUrl = `${apiBase}/merchant/v1/oauth/token`;

      const res = await fetch(tokenUrl, {
        method: "POST",
        headers: {
          Authorization: `Basic ${authCode}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "client_credentials" }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(
          `Failed to retrieve PayHere access token: ${res.status} ${txt}`
        );
      }

      const json = await res.json();
      const token = json.access_token;
      const expiresIn = json.expires_in || 600;
      this.accessToken = token;
      this.tokenExpiresAt = Date.now() + (expiresIn - 30) * 1000; // renew 30s early
      return token;
    } catch (error) {
      console.error("getAccessToken error:", error);
      return null;
    }
  }

  /**
   * List subscriptions via Subscription Manager API
   */
  async listSubscriptions(): Promise<any> {
    try {
      const apiBase = this.config.sandbox
        ? "https://sandbox.payhere.lk"
        : "https://www.payhere.lk";
      const token = await this.getAccessToken();
      if (!token) return null;

      const url = `${apiBase}/merchant/v1/subscription`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) throw new Error(await res.text());
      return await res.json();
    } catch (error) {
      console.error("listSubscriptions error:", error);
      return null;
    }
  }

  /**
   * Get payments for a subscription_id
   */
  async getSubscriptionPayments(subscriptionId: string): Promise<any> {
    try {
      const apiBase = this.config.sandbox
        ? "https://sandbox.payhere.lk"
        : "https://www.payhere.lk";
      const token = await this.getAccessToken();
      if (!token) return null;

      const url = `${apiBase}/merchant/v1/subscription/${subscriptionId}/payments`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) throw new Error(await res.text());
      return await res.json();
    } catch (error) {
      console.error("getSubscriptionPayments error:", error);
      return null;
    }
  }

  /**
   * Retry a failed subscription charge
   */
  async retrySubscription(subscriptionId: string): Promise<boolean> {
    try {
      const apiBase = this.config.sandbox
        ? "https://sandbox.payhere.lk"
        : "https://www.payhere.lk";
      const token = await this.getAccessToken();
      if (!token) return false;

      const url = `${apiBase}/merchant/v1/subscription/retry`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscription_id: subscriptionId }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      return json.status === 1;
    } catch (error) {
      console.error("retrySubscription error:", error);
      return false;
    }
  }

  /**
   * Cancel subscription via Subscription Manager API
   */
  async cancelSubscription(subscriptionId: string): Promise<boolean> {
    try {
      const apiBase = this.config.sandbox
        ? "https://sandbox.payhere.lk"
        : "https://www.payhere.lk";
      const token = await this.getAccessToken();
      if (!token) return false;

      const url = `${apiBase}/merchant/v1/subscription/cancel`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscription_id: subscriptionId }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      return json.status === 1;
    } catch (error) {
      console.error("cancelSubscription error:", error);
      return false;
    }
  }

  /**
   * Cancel recurring subscription
   */
  async cancelRecurringSubscription(subscriptionId: string): Promise<boolean> {
    try {
      const apiBase = process.env.PAYHERE_API_BASE;
      if (!apiBase) {
        console.warn(
          "PAYHERE_API_BASE not configured — falling back to mock cancelRecurringSubscription"
        );
        return true;
      }

      const endpoint = `${apiBase}/recurring/subscriptions/cancel`;

      const payload = {
        merchant_id: this.config.merchantId,
        subscription_id: subscriptionId,
      };

      const signature = this.generateMd5(
        `${this.config.merchantId}${subscriptionId}${this.config.merchantSecret}`
      );

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, signature }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `PayHere cancelRecurring failed: ${res.status} ${text}`
        );
      }

      const json = await res.json();
      return Boolean(json.success);
    } catch (error) {
      console.error("Failed to cancel PayHere subscription:", error);
      return false;
    }
  }

  /**
   * Get payment details from PayHere
   */
  async getPaymentDetails(paymentId: string): Promise<any> {
    try {
      const apiBase = process.env.PAYHERE_API_BASE;
      if (!apiBase) {
        console.warn(
          "PAYHERE_API_BASE not configured — falling back to mock getPaymentDetails"
        );
        return {
          payment_id: paymentId,
          amount: 5000,
          currency: "LKR",
          status: "completed",
          created_at: new Date().toISOString(),
        };
      }

      const endpoint = `${apiBase}/payments/details`;

      const payload = {
        merchant_id: this.config.merchantId,
        payment_id: paymentId,
      };

      const signature = this.generateMd5(
        `${this.config.merchantId}${paymentId}${this.generateMd5(
          this.config.merchantSecret
        )}`
      );

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, signature }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `PayHere getPaymentDetails failed: ${res.status} ${text}`
        );
      }

      const json = await res.json();
      return json;
    } catch (error) {
      console.error("Failed to get payment details:", error);
      return null;
    }
  }

  /**
   * Format amount for PayHere (ensure 2 decimal places)
   */
  formatAmount(amount: number): number {
    return Math.round(amount * 100) / 100;
  }

  /**
   * Get PayHere checkout URL
   */
  getCheckoutUrl(): string {
    return this.config.sandbox
      ? "https://sandbox.payhere.lk/pay/checkout"
      : "https://www.payhere.lk/pay/checkout";
  }
}

export const payHereService = new PayHereService();
