"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Invoice } from "@/types";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function BillingPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.storeId) {
      loadInvoices();
    }
  }, [user]);

  const loadInvoices = async () => {
    try {
      setLoading(true);

      // Mock data for demonstration
      const mockInvoices: Invoice[] = [
        {
          id: "1",
          invoiceNumber: "INV-001",
          customerId: "cust1",
          customerName: "John Doe",
          customerEmail: "john@example.com",
          customerPhone: "+1-555-0123",
          customerAddress: "123 Main St, City, State 12345",
          items: [
            {
              productId: "1",
              productName: "MacBook Air M2",
              quantity: 1,
              unitPrice: 1199.99,
              discount: 0,
              tax: 96.0,
              total: 1295.99,
            },
          ],
          subtotal: 1199.99,
          tax: 96.0,
          discount: 0,
          total: 1295.99,
          status: "sent",
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          createdAt: new Date(),
          updatedAt: new Date(),
          storeId: user?.storeId || "",
        },
        {
          id: "2",
          invoiceNumber: "INV-002",
          customerId: "cust2",
          customerName: "Jane Smith",
          customerEmail: "jane@example.com",
          customerPhone: "+1-555-0124",
          items: [
            {
              productId: "2",
              productName: "iPhone 15 Pro",
              quantity: 2,
              unitPrice: 999.99,
              discount: 100.0,
              tax: 144.0,
              total: 2043.98,
            },
          ],
          subtotal: 1999.98,
          tax: 144.0,
          discount: 100.0,
          total: 2043.98,
          status: "paid",
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
          paidAt: new Date(),
          paymentMethod: "card",
          createdAt: new Date(),
          updatedAt: new Date(),
          storeId: user?.storeId || "",
        },
        {
          id: "3",
          invoiceNumber: "INV-003",
          customerId: "cust3",
          customerName: "Bob Wilson",
          customerEmail: "bob@example.com",
          items: [
            {
              productId: "1",
              productName: "MacBook Air M2",
              quantity: 1,
              unitPrice: 1199.99,
              discount: 0,
              tax: 96.0,
              total: 1295.99,
            },
          ],
          subtotal: 1199.99,
          tax: 96.0,
          discount: 0,
          total: 1295.99,
          status: "overdue",
          dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
          createdAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(),
          storeId: user?.storeId || "",
        },
      ];

      setInvoices(mockInvoices);
    } catch (error) {
      console.error("Failed to load invoices:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAsPaid = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              status: "paid" as const,
              paidAt: new Date(),
              paymentMethod: "card" as const,
            }
          : invoice
      )
    );
  };

  const sendInvoice = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((invoice) =>
        invoice.id === invoiceId
          ? { ...invoice, status: "sent" as const }
          : invoice
      )
    );
    alert("Invoice sent successfully!");
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: invoices.length,
    paid: invoices.filter((inv) => inv.status === "paid").length,
    pending: invoices.filter((inv) => inv.status === "sent").length,
    overdue: invoices.filter(
      (inv) =>
        inv.status === "overdue" ||
        (inv.status === "sent" && inv.dueDate < new Date())
    ).length,
    totalRevenue: invoices
      .filter((inv) => inv.status === "paid")
      .reduce((sum, inv) => sum + inv.total, 0),
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto'></div>
          <p className='mt-2 text-muted-foreground'>Loading billing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>Billing & Invoices</h1>
          <p className='text-muted-foreground'>
            Manage invoices and track payments
          </p>
        </div>
        <Button>Create Invoice</Button>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-5 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Invoices
            </CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>📄</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Paid</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>✅</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-green-600'>
              {stats.paid}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Pending</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>⏳</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-yellow-600'>
              {stats.pending}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Overdue</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>⚠️</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-red-600'>
              {stats.overdue}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Revenue</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>💰</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {formatCurrency(stats.totalRevenue)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className='flex gap-4'>
        <Input
          placeholder='Search invoices...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className='max-w-sm'
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className='px-3 py-2 border rounded-md'
        >
          <option value='all'>All Status</option>
          <option value='draft'>Draft</option>
          <option value='sent'>Sent</option>
          <option value='paid'>Paid</option>
          <option value='overdue'>Overdue</option>
        </select>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
          <CardDescription>
            Showing {filteredInvoices.length} of {invoices.length} invoices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b'>
                  <th className='text-left p-4'>Invoice #</th>
                  <th className='text-left p-4'>Customer</th>
                  <th className='text-left p-4'>Amount</th>
                  <th className='text-left p-4'>Due Date</th>
                  <th className='text-left p-4'>Status</th>
                  <th className='text-left p-4'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className='border-b hover:bg-gray-50'>
                    <td className='p-4'>
                      <div>
                        <p className='font-medium'>{invoice.invoiceNumber}</p>
                        <p className='text-sm text-gray-600'>
                          {formatDate(invoice.createdAt)}
                        </p>
                      </div>
                    </td>
                    <td className='p-4'>
                      <div>
                        <p className='font-medium'>{invoice.customerName}</p>
                        <p className='text-sm text-gray-600'>
                          {invoice.customerEmail}
                        </p>
                      </div>
                    </td>
                    <td className='p-4'>{formatCurrency(invoice.total)}</td>
                    <td className='p-4'>
                      <span
                        className={`${
                          invoice.dueDate < new Date() &&
                          invoice.status !== "paid"
                            ? "text-red-600 font-medium"
                            : ""
                        }`}
                      >
                        {formatDate(invoice.dueDate)}
                      </span>
                    </td>
                    <td className='p-4'>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          invoice.status === "paid"
                            ? "bg-green-100 text-green-800"
                            : invoice.status === "sent"
                            ? "bg-blue-100 text-blue-800"
                            : invoice.status === "overdue"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {invoice.status.charAt(0).toUpperCase() +
                          invoice.status.slice(1)}
                      </span>
                    </td>
                    <td className='p-4'>
                      <div className='flex gap-2'>
                        {invoice.status !== "paid" && (
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => markAsPaid(invoice.id)}
                          >
                            Mark Paid
                          </Button>
                        )}
                        {invoice.status === "draft" && (
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => sendInvoice(invoice.id)}
                          >
                            Send
                          </Button>
                        )}
                        <Button variant='outline' size='sm'>
                          View
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
