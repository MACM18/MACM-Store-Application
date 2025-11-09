import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
} from "firebase/firestore";
import { Sale, SaleItem, Customer, Cart, Product } from "@/types";
import { generateSaleNumber, calculateTax } from "@/lib/utils";

export class POSService {
  // Sales
  static async createSale(
    saleData: Omit<Sale, "id" | "saleNumber" | "createdAt" | "updatedAt">
  ): Promise<Sale> {
    try {
      const sale: Omit<Sale, "id"> = {
        ...saleData,
        saleNumber: generateSaleNumber(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(db, "sales"), sale);

      // Update product stock for each item
      for (const item of sale.items) {
        const productRef = doc(db, "products", item.productId);
        const productDoc = await getDocs(
          query(
            collection(db, "products"),
            where("__name__", "==", item.productId)
          )
        );

        if (!productDoc.empty) {
          const product = productDoc.docs[0].data() as Product;
          await updateDoc(productRef, {
            stock: Math.max(0, product.stock - item.quantity),
            updatedAt: new Date(),
          });
        }
      }

      return { id: docRef.id, ...sale };
    } catch (error) {
      console.error("Create sale error:", error);
      throw error;
    }
  }

  static async getSales(
    storeId: string,
    limitCount: number = 50
  ): Promise<Sale[]> {
    try {
      const q = query(
        collection(db, "sales"),
        where("storeId", "==", storeId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Sale[];
    } catch (error) {
      console.error("Get sales error:", error);
      throw error;
    }
  }

  static async getTodaySales(storeId: string): Promise<Sale[]> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const q = query(
        collection(db, "sales"),
        where("storeId", "==", storeId),
        where("createdAt", ">=", Timestamp.fromDate(today)),
        where("createdAt", "<", Timestamp.fromDate(tomorrow)),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Sale[];
    } catch (error) {
      console.error("Get today sales error:", error);
      throw error;
    }
  }

  static async refundSale(saleId: string, reason: string): Promise<void> {
    try {
      const saleRef = doc(db, "sales", saleId);
      await updateDoc(saleRef, {
        paymentStatus: "refunded",
        notes: reason,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Refund sale error:", error);
      throw error;
    }
  }

  // Customers
  static async createCustomer(
    customerData: Omit<
      Customer,
      "id" | "createdAt" | "updatedAt" | "totalPurchases"
    >
  ): Promise<Customer> {
    try {
      const customer: Omit<Customer, "id"> = {
        ...customerData,
        totalPurchases: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(db, "customers"), customer);
      return { id: docRef.id, ...customer };
    } catch (error) {
      console.error("Create customer error:", error);
      throw error;
    }
  }

  static async getCustomers(storeId: string): Promise<Customer[]> {
    try {
      const q = query(
        collection(db, "customers"),
        where("storeId", "==", storeId),
        orderBy("name")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Customer[];
    } catch (error) {
      console.error("Get customers error:", error);
      throw error;
    }
  }

  static async updateCustomerPurchase(
    customerId: string,
    saleAmount: number
  ): Promise<void> {
    try {
      const customerRef = doc(db, "customers", customerId);
      const customerDoc = await getDocs(
        query(collection(db, "customers"), where("__name__", "==", customerId))
      );

      if (!customerDoc.empty) {
        const customer = customerDoc.docs[0].data() as Customer;
        await updateDoc(customerRef, {
          totalPurchases: customer.totalPurchases + saleAmount,
          lastPurchase: new Date(),
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Update customer purchase error:", error);
      throw error;
    }
  }

  // Cart calculations
  static calculateCart(
    items: Array<{ product: Product; quantity: number; discount?: number }>,
    taxRate: number = 0
  ): Cart {
    const cartItems = items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      discount: item.discount || 0,
    }));

    const subtotal = cartItems.reduce((sum, item) => {
      const itemTotal = item.product.price * item.quantity;
      const discountAmount = (itemTotal * item.discount) / 100;
      return sum + (itemTotal - discountAmount);
    }, 0);

    const tax = calculateTax(subtotal, taxRate);
    const total = subtotal + tax;

    return {
      items: cartItems,
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      discount: 0, // This would be cart-level discount
      total: Number(total.toFixed(2)),
    };
  }

  static addToCart(cart: Cart, product: Product, quantity: number = 1): Cart {
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.id === product.id
    );

    if (existingItemIndex >= 0) {
      const newItems = [...cart.items];
      newItems[existingItemIndex].quantity += quantity;
      return this.calculateCart(newItems, 0); // Assuming 0% tax for simplicity
    } else {
      const newItems = [...cart.items, { product, quantity, discount: 0 }];
      return this.calculateCart(newItems, 0);
    }
  }

  static removeFromCart(cart: Cart, productId: string): Cart {
    const newItems = cart.items.filter((item) => item.product.id !== productId);
    return this.calculateCart(newItems, 0);
  }

  static updateCartItemQuantity(
    cart: Cart,
    productId: string,
    quantity: number
  ): Cart {
    const newItems = cart.items.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    return this.calculateCart(newItems, 0);
  }

  static clearCart(): Cart {
    return {
      items: [],
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: 0,
    };
  }

  // Receipt generation
  static generateReceipt(
    sale: Sale,
    storeName: string,
    storeAddress: string
  ): string {
    const receipt = `
==============================
        ${storeName}
==============================
${storeAddress}

Sale #: ${sale.saleNumber}
Date: ${sale.createdAt.toLocaleString()}
Cashier: ${sale.cashierId}

------------------------------
${sale.items
  .map(
    (item) => `
${item.productName}
  ${item.quantity} x ${item.unitPrice.toFixed(2)} = ${item.total.toFixed(2)}
  ${item.discount > 0 ? `  Discount: -${item.discount.toFixed(2)}` : ""}
`
  )
  .join("")}
------------------------------
Subtotal:     ${sale.subtotal.toFixed(2)}
${sale.discount > 0 ? `Discount:     -${sale.discount.toFixed(2)}` : ""}
Tax:          ${sale.tax.toFixed(2)}
------------------------------
TOTAL:        ${sale.total.toFixed(2)}
------------------------------
Payment: ${sale.paymentMethod.toUpperCase()}
Status: ${sale.paymentStatus.toUpperCase()}

${sale.notes ? `Notes: ${sale.notes}` : ""}

Thank you for your business!
==============================
    `;

    return receipt;
  }
}
