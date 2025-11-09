"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardStats, Product, Sale } from "@/types";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";

export function DashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    todaySales: 0,
    todayOrders: 0,
    lowStockProducts: 0,
    totalCustomers: 0,
    recentSales: [],
    topProducts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.storeId) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // This would load real data from services
      // const [todaySales, customers, lowStock] = await Promise.all([
      //   POSService.getTodaySales(user.storeId),
      //   POSService.getCustomers(user.storeId),
      //   InventoryService.getLowStockProducts(user.storeId),
      // ]);

      // Mock data for now
      const mockStats: DashboardStats = {
        todaySales: 1250.0,
        todayOrders: 28,
        lowStockProducts: 5,
        totalCustomers: 156,
        recentSales: [
          {
            id: "1",
            saleNumber: "SALE-001",
            customerId: "cust1",
            items: [],
            subtotal: 45.99,
            tax: 3.68,
            discount: 0,
            total: 49.67,
            paymentMethod: "card",
            paymentStatus: "completed",
            cashierId: user?.uid || "",
            createdAt: new Date(),
            updatedAt: new Date(),
            storeId: user?.storeId || "",
          },
        ],
        topProducts: [],
      };

      setStats(mockStats);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto'></div>
          <p className='mt-2 text-muted-foreground'>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Today's Sales</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>💰</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {formatCurrency(stats.todaySales)}
            </div>
            <p className='text-xs text-muted-foreground'>+12% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Today's Orders
            </CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>📦</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats.todayOrders}</div>
            <p className='text-xs text-muted-foreground'>+8% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Low Stock Items
            </CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>⚠️</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats.lowStockProducts}</div>
            <p className='text-xs text-muted-foreground'>Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Customers
            </CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>👥</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{stats.totalCustomers}</div>
            <p className='text-xs text-muted-foreground'>+3 new this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sales */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        <Card>
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>Latest transactions from today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {stats.recentSales.length > 0 ? (
                stats.recentSales.map((sale) => (
                  <div
                    key={sale.id}
                    className='flex items-center justify-between p-3 border rounded-lg'
                  >
                    <div>
                      <p className='font-medium'>{sale.saleNumber}</p>
                      <p className='text-sm text-muted-foreground'>
                        {formatDate(sale.createdAt, "time")}
                      </p>
                    </div>
                    <div className='text-right'>
                      <p className='font-medium'>
                        {formatCurrency(sale.total)}
                      </p>
                      <p
                        className={`text-sm capitalize ${
                          sale.paymentStatus === "completed"
                            ? "text-green-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {sale.paymentStatus}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className='text-muted-foreground text-center py-4'>
                  No sales today
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-2 gap-4'>
              <button className='flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50 transition-colors'>
                <div className='text-2xl mb-2'>🛒</div>
                <span className='text-sm font-medium'>New Sale</span>
              </button>
              <button className='flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50 transition-colors'>
                <div className='text-2xl mb-2'>📦</div>
                <span className='text-sm font-medium'>Add Product</span>
              </button>
              <button className='flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50 transition-colors'>
                <div className='text-2xl mb-2'>🧾</div>
                <span className='text-sm font-medium'>Create Invoice</span>
              </button>
              <button className='flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50 transition-colors'>
                <div className='text-2xl mb-2'>👥</div>
                <span className='text-sm font-medium'>Add Customer</span>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
