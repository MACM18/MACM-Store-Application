"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Subscription, SaasMetrics } from "@/types";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface UserWithSubscription extends User {
  subscription?: Subscription;
  tenant?: {
    id: string;
    name: string;
    createdAt: Date;
    isActive: boolean;
  };
}

export default function SuperAdminDashboard() {
  const { user, loading: authLoading, signOut, canAccess } = useAuth();

  const [metrics, setMetrics] = useState<SaasMetrics | null>(null);
  const [users, setUsers] = useState<UserWithSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  useEffect(() => {
    // redirect if not authorized
    if (!authLoading) {
      if (!user || !canAccess("super_admin")) {
        router.push("/");
        return;
      }

      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  const loadDashboardData = async () => {
    try {
      // Mock data - replace with actual service calls
      const mockMetrics: SaasMetrics = {
        totalUsers: 1247,
        activeSubscriptions: 892,
        monthlyRevenue: 4250000,
        monthlyRecurringRevenue: 4250000, // LKR
        churnRate: 2.8,
        averageRevenuePerUser: 4765,
        newSignups: 156,
        newSignupsThisMonth: 156,
        totalRevenue: 18750000,
        conversionRate: 12.5,
        lifetimeValue: 85000,
        planDistribution: { starter: 400, professional: 380, enterprise: 112 },
        recentSignups: [],
        recentPayments: [],
      };

      const mockUsers: UserWithSubscription[] = [
        {
          uid: "1",
          email: "john@example.com",
          firstName: "John",
          lastName: "Doe",
          role: "admin",
          permissions: ["subscription_management", "user_management"],
          isActive: true,
          createdAt: new Date("2024-01-15"),
          updatedAt: new Date(),
          businessName: "Doe Electronics",
          phoneNumber: "+94771234567",
          tenantId: "tenant_1",
          subscription: {
            id: "sub_1",
            userId: "1",
            storeId: "store_1",
            tenantId: "tenant_1",
            planId: "professional",
            status: "active",
            currentPeriodStart: new Date("2025-01-01"),
            currentPeriodEnd: new Date("2025-02-01"),
            createdAt: new Date("2024-01-15"),
            updatedAt: new Date(),
            paymentMethod: "payhere",
            paymentDetails: {
              merchantId: "MERCHANT123",
              orderId: "ORDER123",
              paymentId: "PAY123",
            },
            cancelAtPeriodEnd: false,
            canceledAt: null,
            trialStart: new Date("2024-01-15"),
            trialEnd: new Date("2024-01-29"),
          },
          tenant: {
            id: "tenant_1",
            name: "Doe Electronics",
            createdAt: new Date("2024-01-15"),
            isActive: true,
          },
        },
        {
          uid: "2",
          email: "jane@example.com",
          firstName: "Jane",
          lastName: "Smith",
          role: "admin",
          permissions: ["subscription_management", "user_management"],
          isActive: true,
          createdAt: new Date("2024-02-10"),
          updatedAt: new Date(),
          businessName: "Smith Boutique",
          phoneNumber: "+94777654321",
          tenantId: "tenant_2",
          subscription: {
            id: "sub_2",
            userId: "2",
            storeId: "store_2",
            tenantId: "tenant_2",
            planId: "starter",
            status: "trialing",
            currentPeriodStart: new Date("2025-01-10"),
            currentPeriodEnd: new Date("2025-01-24"),
            createdAt: new Date("2024-02-10"),
            updatedAt: new Date(),
            paymentMethod: "payhere",
            cancelAtPeriodEnd: false,
            canceledAt: null,
            trialStart: new Date("2025-01-10"),
            trialEnd: new Date("2025-01-24"),
          },
          tenant: {
            id: "tenant_2",
            name: "Smith Boutique",
            createdAt: new Date("2024-02-10"),
            isActive: true,
          },
        },
      ];

      setMetrics(mockMetrics);
      setUsers(mockUsers);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserAction = async (
    userId: string,
    action: "suspend" | "activate" | "delete"
  ) => {
    try {
      console.log(`Performing ${action} on user ${userId}`);
      // Implement actual user actions
      await loadDashboardData(); // Reload data
    } catch (error) {
      console.error(`Failed to ${action} user:`, error);
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${user.firstName} ${user.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  if (authLoading || loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
      </div>
    );
  }

  if (!user || !canAccess("super_admin")) {
    // If we got here and the user is not authorized, redirect to home
    router.push("/");
    return null;
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header */}
      <header className='border-b bg-white shadow-sm'>
        <div className='container mx-auto px-4 py-4 flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <Link href='/' className='text-2xl font-bold text-primary'>
              MACM Store
            </Link>
            <span className='text-sm bg-red-100 text-red-800 px-2 py-1 rounded'>
              Super Admin
            </span>
          </div>
          <div className='flex gap-4'>
            <Button variant='outline' asChild>
              <Link href='/dashboard'>Business Dashboard</Link>
            </Button>
            <Button
              variant='outline'
              onClick={async () => {
                await signOut();
                router.push("/");
              }}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className='container mx-auto px-4 py-8'>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold mb-2'>Super Admin Dashboard</h1>
          <p className='text-gray-600'>
            Manage all users, subscriptions, and platform metrics
          </p>
        </div>

        {/* Metrics Cards */}
        {metrics && (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium text-gray-600'>
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {metrics.totalUsers.toLocaleString()}
                </div>
                <p className='text-xs text-green-600'>
                  +{metrics.newSignupsThisMonth} this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium text-gray-600'>
                  Active Subscriptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {metrics.activeSubscriptions.toLocaleString()}
                </div>
                <p className='text-xs text-gray-600'>
                  {metrics.churnRate}% churn rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium text-gray-600'>
                  Monthly Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {formatCurrency(metrics.monthlyRecurringRevenue, "LKR")}
                </div>
                <p className='text-xs text-green-600'>MRR</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium text-gray-600'>
                  Conversion Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {metrics.conversionRate}%
                </div>
                <p className='text-xs text-gray-600'>Trial to paid</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* User Management */}
        <Card>
          <CardHeader>
            <CardTitle>User Management</CardTitle>
            <CardDescription>
              Manage all registered users and their subscriptions
            </CardDescription>
            <div className='flex gap-4 items-center'>
              <div className='flex-1'>
                <Label htmlFor='search'>Search Users</Label>
                <Input
                  id='search'
                  placeholder='Search by name, email, or business...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead>
                  <tr className='border-b'>
                    <th className='text-left py-3 px-2'>User</th>
                    <th className='text-left py-3 px-2'>Business</th>
                    <th className='text-left py-3 px-2'>Plan</th>
                    <th className='text-left py-3 px-2'>Status</th>
                    <th className='text-left py-3 px-2'>Created</th>
                    <th className='text-left py-3 px-2'>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.uid} className='border-b hover:bg-gray-50'>
                      <td className='py-3 px-2'>
                        <div>
                          <div className='font-medium'>
                            {user.firstName} {user.lastName}
                          </div>
                          <div className='text-sm text-gray-600'>
                            {user.email}
                          </div>
                        </div>
                      </td>
                      <td className='py-3 px-2'>
                        <div>
                          <div className='font-medium'>{user.businessName}</div>
                          <div className='text-sm text-gray-600'>
                            {user.phoneNumber}
                          </div>
                        </div>
                      </td>
                      <td className='py-3 px-2'>
                        {user.subscription ? (
                          <div>
                            <div className='font-medium capitalize'>
                              {user.subscription.planId}
                            </div>
                            <div className='text-sm text-gray-600'>
                              {user.subscription.status === "trialing"
                                ? "Trial"
                                : "Paid"}
                            </div>
                          </div>
                        ) : (
                          <span className='text-gray-400'>No subscription</span>
                        )}
                      </td>
                      <td className='py-3 px-2'>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            user.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {user.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className='py-3 px-2 text-sm text-gray-600'>
                        {user.createdAt.toLocaleDateString()}
                      </td>
                      <td className='py-3 px-2'>
                        <div className='flex gap-1'>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() =>
                              handleUserAction(
                                user.uid!,
                                user.isActive ? "suspend" : "activate"
                              )
                            }
                          >
                            {user.isActive ? "Suspend" : "Activate"}
                          </Button>
                          <Button size='sm' variant='outline' asChild>
                            <Link href={`/super-admin/users/${user.uid}`}>
                              View
                            </Link>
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
    </div>
  );
}
