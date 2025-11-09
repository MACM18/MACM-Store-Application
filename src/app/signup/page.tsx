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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plan } from "@/types";
import { AuthService } from "@/modules/auth/services/auth.service";
import { db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedPlanId = searchParams.get("plan");

  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    businessName: "",
    phoneNumber: "",
  });

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    if (selectedPlanId && plans.length > 0) {
      const plan = plans.find((p) => p.id === selectedPlanId);
      if (plan) {
        setSelectedPlan(plan);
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!selectedPlan) {
      alert("Please select a plan");
      return;
    }

    setLoading(true);

    try {
      // 1. Create Firebase Auth user + user doc
      const displayName = `${formData.firstName} ${formData.lastName}`.trim();

      const newUser = await AuthService.signUp(
        formData.email,
        formData.password,
        {
          displayName,
          firstName: formData.firstName,
          lastName: formData.lastName,
          businessName: formData.businessName,
          phoneNumber: formData.phoneNumber,
          role: "admin",
          permissions: [
            "pos_access",
            "inventory_read",
            "inventory_write",
            "billing_read",
            "billing_write",
            "analytics_read",
            "user_management",
            "subscription_management",
          ],
          signupSource: "landing",
        }
      );

      if (!newUser) {
        throw new Error("Failed to create user");
      }

      // 2. Create initial store for the user
      const storeId = `store_${Date.now()}`;
      const store = {
        id: storeId,
        name: formData.businessName || `${displayName}'s Store`,
        address: "",
        phone: formData.phoneNumber || "",
        email: formData.email,
        taxRate: 0,
        currency: "LKR",
        timezone: "Asia/Colombo",
        settings: {
          enableInventoryTracking: true,
          lowStockAlert: true,
          autoGenerateBarcode: false,
          requireCustomerInfo: false,
          enableDiscounts: true,
          enableTax: false,
          printReceipts: true,
          emailReceipts: false,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any;

      await setDoc(doc(db, "stores", storeId), store);

      // Optionally update user's storeId in their user doc
      await setDoc(doc(db, "users", newUser.uid), {
        ...newUser,
        storeId,
        updatedAt: new Date(),
      });

      // 3. Redirect: if plan has trialDays start trial; otherwise go to payment
      if (selectedPlan.trialDays && selectedPlan.trialDays > 0) {
        // Start trial, go to dashboard
        router.push("/dashboard");
      } else {
        // Go to payment
        router.push(`/payment?plan=${selectedPlan.id}`);
      }
    } catch (error) {
      console.error("Signup failed:", error);
      alert((error as any)?.message || "Signup failed. Please try again.");
    } finally {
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

      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold mb-2'>Create Your Account</h1>
          <p className='text-gray-600'>
            Start your journey with MACM Store POS system
          </p>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          {/* Signup Form */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>
                Fill in your details to create your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className='space-y-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label htmlFor='firstName'>First Name</Label>
                    <Input
                      id='firstName'
                      name='firstName'
                      type='text'
                      required
                      value={formData.firstName}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor='lastName'>Last Name</Label>
                    <Input
                      id='lastName'
                      name='lastName'
                      type='text'
                      required
                      value={formData.lastName}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor='email'>Email Address</Label>
                  <Input
                    id='email'
                    name='email'
                    type='email'
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor='businessName'>Business Name</Label>
                  <Input
                    id='businessName'
                    name='businessName'
                    type='text'
                    required
                    value={formData.businessName}
                    onChange={handleInputChange}
                  />
                </div>

                <div>
                  <Label htmlFor='phoneNumber'>Phone Number</Label>
                  <Input
                    id='phoneNumber'
                    name='phoneNumber'
                    type='tel'
                    required
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder='+94 77 123 4567'
                  />
                </div>

                <div>
                  <Label htmlFor='password'>Password</Label>
                  <Input
                    id='password'
                    name='password'
                    type='password'
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    minLength={8}
                  />
                </div>

                <div>
                  <Label htmlFor='confirmPassword'>Confirm Password</Label>
                  <Input
                    id='confirmPassword'
                    name='confirmPassword'
                    type='password'
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    minLength={8}
                  />
                </div>

                <Button
                  type='submit'
                  className='w-full'
                  disabled={loading || !selectedPlan}
                >
                  {loading
                    ? "Creating Account..."
                    : "Create Account & Start Trial"}
                </Button>

                <p className='text-sm text-gray-600 text-center'>
                  Already have an account?{" "}
                  <Link href='/login' className='text-primary hover:underline'>
                    Sign in
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>

          {/* Plan Selection */}
          <div className='space-y-6'>
            <Card>
              <CardHeader>
                <CardTitle>Select Your Plan</CardTitle>
                <CardDescription>
                  Choose the plan that best fits your business needs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {plans.map((plan) => (
                    <div
                      key={plan.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedPlan?.id === plan.id
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedPlan(plan)}
                    >
                      <div className='flex items-center justify-between mb-2'>
                        <h3 className='font-semibold text-lg'>{plan.name}</h3>
                        <div className='text-right'>
                          <div className='text-2xl font-bold'>
                            {formatCurrency(plan.price, plan.currency)}
                          </div>
                          <div className='text-sm text-gray-600'>
                            /{plan.interval}
                          </div>
                        </div>
                      </div>
                      <p className='text-gray-600 text-sm mb-3'>
                        {plan.description}
                      </p>
                      {plan.trialDays && (
                        <div className='text-green-600 text-sm font-medium mb-3'>
                          {plan.trialDays} days free trial included
                        </div>
                      )}
                      <ul className='space-y-1'>
                        {plan.features.slice(0, 4).map((feature, index) => (
                          <li
                            key={index}
                            className='flex items-center gap-2 text-sm'
                          >
                            <span className='text-green-500'>✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                        {plan.features.length > 4 && (
                          <li className='text-sm text-gray-500'>
                            + {plan.features.length - 4} more features
                          </li>
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {selectedPlan && (
              <Card className='border-green-200 bg-green-50'>
                <CardHeader>
                  <CardTitle className='text-green-800'>
                    Selected Plan: {selectedPlan.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='space-y-2 text-sm text-green-700'>
                    <p>
                      <strong>Price:</strong>{" "}
                      {formatCurrency(
                        selectedPlan.price,
                        selectedPlan.currency
                      )}
                      /{selectedPlan.interval}
                    </p>
                    {selectedPlan.trialDays && (
                      <p>
                        <strong>Free Trial:</strong> {selectedPlan.trialDays}{" "}
                        days
                      </p>
                    )}
                    <p>
                      <strong>What happens next:</strong> You'll start with a
                      free {selectedPlan.trialDays}-day trial. No payment
                      required until your trial ends.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className='min-h-screen flex items-center justify-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
