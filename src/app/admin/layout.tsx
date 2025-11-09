"use client";

import { useState } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

const sidebarItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: "📊" },
  { name: "POS", href: "/admin/pos", icon: "🛒" },
  { name: "Inventory", href: "/admin/inventory", icon: "📦" },
  { name: "Billing", href: "/admin/billing", icon: "🧾" },
  { name: "Analytics", href: "/admin/analytics", icon: "📈" },
  { name: "Users", href: "/admin/users", icon: "👥" },
  { name: "Subscriptions", href: "/admin/subscriptions", icon: "💳" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, signOut, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
      </div>
    );
  }

  if (!user) {
    router.push("/");
    return null;
  }

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <div className='flex h-screen bg-gray-100'>
      {/* Sidebar */}
      <div
        className={`bg-white shadow-lg transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-16"
        }`}
      >
        <div className='p-4'>
          <div className='flex items-center justify-between'>
            <h1
              className={`font-bold text-xl ${
                sidebarOpen ? "block" : "hidden"
              }`}
            >
              MACM Store
            </h1>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className='p-1 rounded-md hover:bg-gray-100'
            >
              {sidebarOpen ? "◀" : "▶"}
            </button>
          </div>
        </div>

        <nav className='mt-8'>
          {sidebarItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 ${
                pathname === item.href
                  ? "bg-blue-50 border-r-4 border-blue-500 text-blue-700"
                  : ""
              }`}
            >
              <span className='text-xl mr-3'>{item.icon}</span>
              <span className={`${sidebarOpen ? "block" : "hidden"}`}>
                {item.name}
              </span>
            </Link>
          ))}
        </nav>

        <div className='absolute bottom-4 left-4 right-4'>
          <div
            className={`flex items-center ${
              sidebarOpen ? "justify-between" : "justify-center"
            }`}
          >
            <div className={`${sidebarOpen ? "block" : "hidden"}`}>
              <p className='text-sm font-medium text-gray-900'>
                {user.displayName || user.email}
              </p>
              <p className='text-xs text-gray-500'>{user.role}</p>
            </div>
            <Button
              onClick={handleSignOut}
              variant='outline'
              size='sm'
              className={`${sidebarOpen ? "" : "p-2"}`}
            >
              {sidebarOpen ? "Sign Out" : "↪️"}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className='flex-1 flex flex-col overflow-hidden'>
        {/* Header */}
        <header className='bg-white shadow-sm border-b'>
          <div className='px-6 py-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-2xl font-semibold text-gray-800'>
                {sidebarItems.find((item) => item.href === pathname)?.name ||
                  "Dashboard"}
              </h2>
              <div className='flex items-center space-x-4'>
                <div className='text-sm text-gray-600'>
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
                <div className='w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center'>
                  {user.displayName
                    ? user.displayName[0].toUpperCase()
                    : user.email[0].toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className='flex-1 overflow-auto p-6'>{children}</main>
      </div>
    </div>
  );
}
