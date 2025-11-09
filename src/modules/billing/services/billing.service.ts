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
} from "firebase/firestore";
import { Invoice, InvoiceItem, Customer } from "@/types";
import { generateInvoiceNumber, calculateTax } from "@/lib/utils";

export class BillingService {
  static async createInvoice(
    invoiceData: Omit<
      Invoice,
      "id" | "invoiceNumber" | "createdAt" | "updatedAt"
    >
  ): Promise<Invoice> {
    try {
      const invoice: Omit<Invoice, "id"> = {
        ...invoiceData,
        invoiceNumber: generateInvoiceNumber(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(db, "invoices"), invoice);
      return { id: docRef.id, ...invoice };
    } catch (error) {
      console.error("Create invoice error:", error);
      throw error;
    }
  }

  static async getInvoices(
    storeId: string,
    limitCount: number = 50
  ): Promise<Invoice[]> {
    try {
      const q = query(
        collection(db, "invoices"),
        where("storeId", "==", storeId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Invoice[];
    } catch (error) {
      console.error("Get invoices error:", error);
      throw error;
    }
  }

  static async getInvoicesByStatus(
    storeId: string,
    status: string
  ): Promise<Invoice[]> {
    try {
      const q = query(
        collection(db, "invoices"),
        where("storeId", "==", storeId),
        where("status", "==", status),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Invoice[];
    } catch (error) {
      console.error("Get invoices by status error:", error);
      throw error;
    }
  }

  static async getOverdueInvoices(storeId: string): Promise<Invoice[]> {
    try {
      const today = new Date();
      const q = query(
        collection(db, "invoices"),
        where("storeId", "==", storeId),
        where("status", "in", ["sent", "overdue"]),
        where("dueDate", "<", today),
        orderBy("dueDate")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Invoice[];
    } catch (error) {
      console.error("Get overdue invoices error:", error);
      throw error;
    }
  }

  static async updateInvoiceStatus(
    invoiceId: string,
    status: string,
    paymentData?: { paymentMethod: string; paidAt: Date }
  ): Promise<void> {
    try {
      const invoiceRef = doc(db, "invoices", invoiceId);
      const updateData: any = {
        status,
        updatedAt: new Date(),
      };

      if (paymentData) {
        updateData.paymentMethod = paymentData.paymentMethod;
        updateData.paidAt = paymentData.paidAt;
      }

      await updateDoc(invoiceRef, updateData);
    } catch (error) {
      console.error("Update invoice status error:", error);
      throw error;
    }
  }

  static async markInvoiceAsPaid(
    invoiceId: string,
    paymentMethod: string
  ): Promise<void> {
    try {
      const invoiceRef = doc(db, "invoices", invoiceId);
      await updateDoc(invoiceRef, {
        status: "paid",
        paymentMethod,
        paidAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Mark invoice as paid error:", error);
      throw error;
    }
  }

  static async sendInvoice(invoiceId: string): Promise<void> {
    try {
      const invoiceRef = doc(db, "invoices", invoiceId);
      await updateDoc(invoiceRef, {
        status: "sent",
        updatedAt: new Date(),
      });

      // Here you would integrate with email service
      // await EmailService.sendInvoice(invoice);
    } catch (error) {
      console.error("Send invoice error:", error);
      throw error;
    }
  }

  static calculateInvoiceTotal(
    items: InvoiceItem[],
    taxRate: number = 0
  ): { subtotal: number; tax: number; total: number } {
    const subtotal = items.reduce((sum, item) => {
      return sum + item.total;
    }, 0);

    const tax = calculateTax(subtotal, taxRate);
    const total = subtotal + tax;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      total: Number(total.toFixed(2)),
    };
  }

  static generateInvoicePDF(
    invoice: Invoice,
    storeName: string,
    storeAddress: string
  ): string {
    // This would integrate with a PDF generation library
    const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { text-align: center; margin-bottom: 30px; }
            .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .customer-details { margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
            .total-section { text-align: right; }
            .total { font-weight: bold; font-size: 18px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${storeName}</h1>
            <p>${storeAddress}</p>
        </div>
        
        <div class="invoice-details">
            <div>
                <h2>Invoice</h2>
                <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
                <p><strong>Date:</strong> ${invoice.createdAt.toLocaleDateString()}</p>
                <p><strong>Due Date:</strong> ${invoice.dueDate.toLocaleDateString()}</p>
            </div>
            <div>
                <p><strong>Status:</strong> ${invoice.status.toUpperCase()}</p>
            </div>
        </div>

        <div class="customer-details">
            <h3>Bill To:</h3>
            <p><strong>${invoice.customerName}</strong></p>
            ${invoice.customerEmail ? `<p>${invoice.customerEmail}</p>` : ""}
            ${invoice.customerPhone ? `<p>${invoice.customerPhone}</p>` : ""}
            ${
              invoice.customerAddress ? `<p>${invoice.customerAddress}</p>` : ""
            }
        </div>

        <table>
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Discount</th>
                    <th>Tax</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${invoice.items
                  .map(
                    (item) => `
                    <tr>
                        <td>${item.productName}</td>
                        <td>${item.quantity}</td>
                        <td>$${item.unitPrice.toFixed(2)}</td>
                        <td>$${item.discount.toFixed(2)}</td>
                        <td>$${item.tax.toFixed(2)}</td>
                        <td>$${item.total.toFixed(2)}</td>
                    </tr>
                `
                  )
                  .join("")}
            </tbody>
        </table>

        <div class="total-section">
            <p><strong>Subtotal:</strong> $${invoice.subtotal.toFixed(2)}</p>
            <p><strong>Discount:</strong> -$${invoice.discount.toFixed(2)}</p>
            <p><strong>Tax:</strong> $${invoice.tax.toFixed(2)}</p>
            <p class="total"><strong>Total:</strong> $${invoice.total.toFixed(
              2
            )}</p>
        </div>

        ${
          invoice.notes
            ? `<div><h3>Notes:</h3><p>${invoice.notes}</p></div>`
            : ""
        }
    </body>
    </html>
    `;

    return invoiceHTML;
  }

  static async getInvoiceStats(storeId: string): Promise<{
    totalInvoices: number;
    paidInvoices: number;
    overdueInvoices: number;
    totalRevenue: number;
  }> {
    try {
      const invoicesSnapshot = await getDocs(
        query(collection(db, "invoices"), where("storeId", "==", storeId))
      );

      const invoices = invoicesSnapshot.docs.map((doc) =>
        doc.data()
      ) as Invoice[];

      const stats = {
        totalInvoices: invoices.length,
        paidInvoices: invoices.filter((inv) => inv.status === "paid").length,
        overdueInvoices: invoices.filter(
          (inv) =>
            inv.status === "overdue" ||
            (inv.status === "sent" && inv.dueDate < new Date())
        ).length,
        totalRevenue: invoices
          .filter((inv) => inv.status === "paid")
          .reduce((sum, inv) => sum + inv.total, 0),
      };

      return stats;
    } catch (error) {
      console.error("Get invoice stats error:", error);
      throw error;
    }
  }
}
