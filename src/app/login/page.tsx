"use client";

import { useState } from "react";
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
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Here you would implement the actual login logic
      console.log("Login data:", formData);

      // Mock successful login
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Check user role and redirect appropriately
      // For now, redirect to dashboard
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please check your credentials.");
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
            <Link href='/signup'>
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className='container mx-auto px-4 py-16 max-w-md'>
        <Card>
          <CardHeader className='text-center'>
            <CardTitle className='text-2xl'>Welcome Back</CardTitle>
            <CardDescription>
              Sign in to your MACM Store account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <Label htmlFor='email'>Email Address</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder='your@email.com'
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
                  placeholder='Enter your password'
                />
              </div>

              <div className='flex items-center justify-between'>
                <Link
                  href='/forgot-password'
                  className='text-sm text-primary hover:underline'
                >
                  Forgot password?
                </Link>
              </div>

              <Button type='submit' className='w-full' disabled={loading}>
                {loading ? "Signing In..." : "Sign In"}
              </Button>

              <div className='text-center'>
                <p className='text-sm text-gray-600'>
                  Don't have an account?{" "}
                  <Link href='/signup' className='text-primary hover:underline'>
                    Sign up for free
                  </Link>
                </p>
              </div>
            </form>

            {/* Demo Accounts */}
            <div className='mt-8 p-4 bg-gray-50 rounded-lg'>
              <h3 className='font-semibold mb-2 text-sm'>Demo Accounts</h3>
              <div className='space-y-2 text-xs text-gray-600'>
                <div>
                  <strong>Business Owner:</strong> owner@demo.com / password123
                </div>
                <div>
                  <strong>Staff Member:</strong> staff@demo.com / password123
                </div>
                <div>
                  <strong>Super Admin:</strong> admin@macmstore.com / admin123
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
