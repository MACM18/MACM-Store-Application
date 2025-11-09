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
import { Plan } from "@/types";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

export default function LandingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      // Mock plans data - replace with actual service call
      const mockPlans: Plan[] = [
        {
          id: "starter",
          name: "Starter",
          description: "Perfect for small businesses just getting started",
          price: 2500,
          currency: "LKR",
          interval: "month",
          intervalCount: 1,
          features: [
            "Up to 100 products",
            "1 user account",
            "1 store location",
            "Basic POS features",
            "Inventory management",
            "Email support",
            "Mobile app access",
          ],
          maxProducts: 100,
          maxUsers: 1,
          maxStores: 1,
          isActive: true,
          trialDays: 14,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "professional",
          name: "Professional",
          description: "Ideal for growing businesses with multiple staff",
          price: 5000,
          currency: "LKR",
          interval: "month",
          intervalCount: 1,
          features: [
            "Up to 1,000 products",
            "5 user accounts",
            "3 store locations",
            "Advanced POS features",
            "Inventory management",
            "Billing & invoicing",
            "Analytics & reports",
            "Priority email support",
            "Mobile app access",
            "API access",
          ],
          maxProducts: 1000,
          maxUsers: 5,
          maxStores: 3,
          isActive: true,
          isPopular: true,
          trialDays: 14,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "enterprise",
          name: "Enterprise",
          description: "For large businesses with advanced requirements",
          price: 10000,
          currency: "LKR",
          interval: "month",
          intervalCount: 1,
          features: [
            "Unlimited products",
            "Unlimited users",
            "Unlimited store locations",
            "All POS features",
            "Advanced inventory management",
            "Billing & invoicing",
            "Advanced analytics",
            "Custom reports",
            "Priority phone & email support",
            "Mobile app access",
            "Full API access",
            "Custom integrations",
            "Dedicated account manager",
          ],
          maxProducts: -1, // Unlimited
          maxUsers: -1, // Unlimited
          maxStores: -1, // Unlimited
          isActive: true,
          trialDays: 30,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setPlans(mockPlans);
    } catch (error) {
      console.error("Failed to load plans:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = (planId: string) => {
    // Redirect to signup with plan selection
    window.location.href = `/signup?plan=${planId}`;
  };

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-b from-blue-50 to-white'>
      {/* Header */}
      <header className='border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50'>
        <div className='container mx-auto px-4 py-4 flex items-center justify-between'>
          <div className='text-2xl font-bold text-primary'>MACM Store</div>
          <div className='flex gap-4'>
            <Link href='/login'>
              <Button variant='outline'>Sign In</Button>
            </Link>
            <Link href='/signup'>
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className='py-20 px-4'>
        <div className='container mx-auto text-center'>
          <h1 className='text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
            Complete POS Solution for Sri Lankan Businesses
          </h1>
          <p className='text-xl text-gray-600 mb-8 max-w-3xl mx-auto'>
            Streamline your business operations with our comprehensive Point of
            Sale system. Manage inventory, process sales, handle billing, and
            grow your business with powerful analytics.
          </p>
          <div className='flex gap-4 justify-center'>
            <Button size='lg' onClick={() => handleSubscribe("professional")}>
              Start Free Trial
            </Button>
            <Button variant='outline' size='lg' asChild>
              <Link href='#features'>Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id='features' className='py-20 px-4 bg-white'>
        <div className='container mx-auto'>
          <h2 className='text-3xl font-bold text-center mb-12'>
            Everything You Need to Run Your Business
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
            <Card>
              <CardHeader>
                <div className='text-4xl mb-4'>🛒</div>
                <CardTitle>Point of Sale</CardTitle>
                <CardDescription>
                  Fast and intuitive POS system with barcode scanning, multiple
                  payment methods, and receipt printing.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className='text-4xl mb-4'>📦</div>
                <CardTitle>Inventory Management</CardTitle>
                <CardDescription>
                  Track stock levels, manage products, set low stock alerts, and
                  handle multiple locations effortlessly.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className='text-4xl mb-4'>🧾</div>
                <CardTitle>Billing & Invoicing</CardTitle>
                <CardDescription>
                  Create professional invoices, track payments, manage customer
                  accounts, and automate billing processes.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className='text-4xl mb-4'>📊</div>
                <CardTitle>Analytics & Reports</CardTitle>
                <CardDescription>
                  Get insights into your business performance with detailed
                  sales reports, profit analysis, and trends.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className='text-4xl mb-4'>👥</div>
                <CardTitle>User Management</CardTitle>
                <CardDescription>
                  Manage staff accounts, set permissions, track activities, and
                  control access to sensitive features.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className='text-4xl mb-4'>📱</div>
                <CardTitle>Mobile Access</CardTitle>
                <CardDescription>
                  Access your business data anywhere with our mobile-responsive
                  design and dedicated mobile apps.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id='pricing' className='py-20 px-4'>
        <div className='container mx-auto'>
          <h2 className='text-3xl font-bold text-center mb-4'>
            Simple, Transparent Pricing
          </h2>
          <p className='text-center text-gray-600 mb-12'>
            Choose the perfect plan for your business. All plans include a free
            trial period.
          </p>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto'>
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={`relative ${
                  plan.isPopular ? "border-primary shadow-lg scale-105" : ""
                }`}
              >
                {plan.isPopular && (
                  <div className='absolute -top-3 left-1/2 transform -translate-x-1/2'>
                    <span className='bg-primary text-white px-4 py-1 rounded-full text-sm font-medium'>
                      Most Popular
                    </span>
                  </div>
                )}

                <CardHeader className='text-center'>
                  <CardTitle className='text-2xl'>{plan.name}</CardTitle>
                  <CardDescription className='mb-4'>
                    {plan.description}
                  </CardDescription>
                  <div className='mb-4'>
                    <span className='text-4xl font-bold'>
                      {formatCurrency(plan.price, plan.currency)}
                    </span>
                    <span className='text-gray-600'>/{plan.interval}</span>
                  </div>
                  {plan.trialDays && (
                    <p className='text-sm text-green-600 font-medium'>
                      {plan.trialDays} days free trial
                    </p>
                  )}
                </CardHeader>

                <CardContent>
                  <ul className='space-y-3 mb-6'>
                    {plan.features.map((feature, index) => (
                      <li key={index} className='flex items-start gap-2'>
                        <span className='text-green-500 mt-1'>✓</span>
                        <span className='text-sm'>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className='w-full'
                    variant={plan.isPopular ? "default" : "outline"}
                    onClick={() => handleSubscribe(plan.id)}
                  >
                    Start {plan.trialDays} Day Free Trial
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className='py-20 px-4 bg-primary text-white'>
        <div className='container mx-auto text-center'>
          <h2 className='text-3xl font-bold mb-4'>
            Ready to Transform Your Business?
          </h2>
          <p className='text-xl mb-8 opacity-90'>
            Join thousands of Sri Lankan businesses already using MACM Store to
            streamline their operations.
          </p>
          <Button
            size='lg'
            variant='secondary'
            onClick={() => handleSubscribe("professional")}
          >
            Start Your Free Trial Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className='py-12 px-4 bg-gray-900 text-white'>
        <div className='container mx-auto'>
          <div className='grid grid-cols-1 md:grid-cols-4 gap-8'>
            <div>
              <h3 className='text-xl font-bold mb-4'>MACM Store</h3>
              <p className='text-gray-400'>
                Complete POS solution designed for Sri Lankan businesses.
              </p>
            </div>
            <div>
              <h4 className='font-semibold mb-4'>Product</h4>
              <ul className='space-y-2 text-gray-400'>
                <li>
                  <a href='#features' className='hover:text-white'>
                    Features
                  </a>
                </li>
                <li>
                  <a href='#pricing' className='hover:text-white'>
                    Pricing
                  </a>
                </li>
                <li>
                  <a href='/demo' className='hover:text-white'>
                    Demo
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className='font-semibold mb-4'>Support</h4>
              <ul className='space-y-2 text-gray-400'>
                <li>
                  <a href='/help' className='hover:text-white'>
                    Help Center
                  </a>
                </li>
                <li>
                  <a href='/contact' className='hover:text-white'>
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href='/docs' className='hover:text-white'>
                    Documentation
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className='font-semibold mb-4'>Company</h4>
              <ul className='space-y-2 text-gray-400'>
                <li>
                  <a href='/about' className='hover:text-white'>
                    About Us
                  </a>
                </li>
                <li>
                  <a href='/privacy' className='hover:text-white'>
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href='/terms' className='hover:text-white'>
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className='border-t border-gray-800 mt-8 pt-8 text-center text-gray-400'>
            <p>&copy; 2025 MACM Store. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
