"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { payHereService } from "@/modules/payments/services/PayHereService";

const DEV_MODE = process.env.NEXT_PUBLIC_DEV_PAYMENT === "true";

function PaymentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlanId = searchParams.get("plan");

  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [checkoutData, setCheckoutData] = useState<any>(null);

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    if (selectedPlanId && plans.length > 0) {
      const plan = plans.find((p) => p.id === selectedPlanId);
      if (plan) {
        setSelectedPlan(plan);
        // Create mock user for demo
        const mockUser = {
          id: "demo_user",
          firstName: "Demo",
          lastName: "User",
          email: "demo@example.com",
          phoneNumber: "+947701234567",
        } as any;

        // Create checkout session
        payHereService
          .createCheckoutSession(plan, mockUser, `order_${Date.now()}`)
          .then(setCheckoutData)
          .catch(console.error);
      }
    }
  }, [selectedPlanId, plans]);

  const loadPlans = async () => {
    try {
      // Mock plans data - same as landing page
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
          maxProducts: -1,
          maxUsers: -1,
          maxStores: -1,
          isActive: true,
          trialDays: 30,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setPlans(mockPlans);
    } catch (error) {
      console.error("Failed to load plans:", error);
    }
  };

  const handlePay = async () => {
    if (DEV_MODE) {
      setLoading(true);
      setTimeout(() => {
        router.push("/payment/success");
      }, 1000);
      return;
    }
    if (!checkoutData) return;
    setLoading(true);
    try {
      // Redirect to PayHere checkout
      const form = document.createElement("form");
      form.method = "POST";
      form.action = payHereService.getCheckoutUrl();
      form.style.display = "none";
      Object.entries(checkoutData).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      console.error("Payment failed:", error);
      alert("Payment failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-b from-blue-50 to-white'>
      {/* Header */}
      <header className='border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50'>
        <div className='container mx-auto px-4 py-4 flex items-center justify-between'>
          <Link href='/' className='text-2xl font-bold text-primary'>
            MACM Store
          </Link>
          <div className='flex gap-4'>
            <Link href='/login'>
              <Button variant='outline'>Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className='container mx-auto px-4 py-8 max-w-3xl'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold mb-2'>
            Complete Your Subscription
          </h1>
          <p className='text-gray-600'>
            Review your plan details and proceed to secure payment
          </p>
        </div>

        {selectedPlan ? (
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
              <CardDescription>
                You're subscribing to the {selectedPlan.name} plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='space-y-4'>
                <div className='flex items-center justify-between'>
                  <span className='text-gray-600'>Plan</span>
                  <span className='font-medium'>{selectedPlan.name}</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-gray-600'>Billing Cycle</span>
                  <span className='font-medium'>{selectedPlan.interval}</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-gray-600'>Price</span>
                  <span className='font-medium'>
                    {formatCurrency(selectedPlan.price, selectedPlan.currency)}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-gray-600'>Total Due Today</span>
                  <span className='text-2xl font-bold'>
                    {formatCurrency(selectedPlan.price, selectedPlan.currency)}
                  </span>
                </div>

                {DEV_MODE ? (
                  <>
                    <button
                      className='w-full px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition mb-2'
                      onClick={() => {
                        window.location.href = "/payment/success";
                      }}
                    >
                      Dev Pay (Simulate Success)
                    </button>
                    <button
                      className='w-full px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition'
                      onClick={() => {
                        window.location.href = "/payment/cancel";
                      }}
                    >
                      Cancel (Simulate Cancel)
                    </button>
                    <p className='text-xs text-gray-500 text-center mt-2'>
                      DEV MODE: Simulate payment success or cancellation for
                      local testing.
                    </p>
                  </>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className='py-8 text-center'>
              <p className='text-gray-600'>
                No plan selected. Please go back and choose a plan.
              </p>
              <div className='mt-4'>
                <Button asChild>
                  <Link href='/signup'>Back to Signup</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className='min-h-screen flex items-center justify-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
        </div>
      }
    >
      <PaymentForm />
    </Suspense>
  );
}
