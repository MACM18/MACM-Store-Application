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
import { Product, Cart, CartItem } from "@/types";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";

export default function POSPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Cart>({
    items: [],
    subtotal: 0,
    tax: 0,
    discount: 0,
    total: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.storeId) {
      loadProducts();
    }
  }, [user]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      // Mock data for demonstration
      const mockProducts: Product[] = [
        {
          id: "1",
          name: "MacBook Air M2",
          description: "Latest MacBook Air with M2 chip",
          sku: "MAC-001",
          barcode: "1234567890123",
          price: 1199.99,
          cost: 999.99,
          category: "Electronics",
          subcategory: "Laptops",
          brand: "Apple",
          unit: "piece",
          stock: 15,
          minStock: 5,
          maxStock: 50,
          isActive: true,
          images: [],
          tags: ["laptop", "apple", "m2"],
          createdAt: new Date(),
          updatedAt: new Date(),
          storeId: user?.storeId || "",
        },
        {
          id: "2",
          name: "iPhone 15 Pro",
          description: "Latest iPhone with Pro features",
          sku: "IPH-001",
          barcode: "1234567890124",
          price: 999.99,
          cost: 799.99,
          category: "Electronics",
          subcategory: "Smartphones",
          brand: "Apple",
          unit: "piece",
          stock: 25,
          minStock: 10,
          maxStock: 100,
          isActive: true,
          images: [],
          tags: ["phone", "apple", "pro"],
          createdAt: new Date(),
          updatedAt: new Date(),
          storeId: user?.storeId || "",
        },
      ];

      setProducts(mockProducts);
    } catch (error) {
      console.error("Failed to load products:", error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.id === product.id
    );
    let newItems: CartItem[];

    if (existingItemIndex >= 0) {
      newItems = [...cart.items];
      newItems[existingItemIndex].quantity += quantity;
    } else {
      newItems = [...cart.items, { product, quantity, discount: 0 }];
    }

    const subtotal = newItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + tax;

    setCart({
      items: newItems,
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      discount: 0,
      total: Number(total.toFixed(2)),
    });
  };

  const removeFromCart = (productId: string) => {
    const newItems = cart.items.filter((item) => item.product.id !== productId);
    const subtotal = newItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    setCart({
      items: newItems,
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      discount: 0,
      total: Number(total.toFixed(2)),
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const newItems = cart.items.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    const subtotal = newItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    setCart({
      items: newItems,
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      discount: 0,
      total: Number(total.toFixed(2)),
    });
  };

  const clearCart = () => {
    setCart({
      items: [],
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: 0,
    });
  };

  const checkout = () => {
    if (cart.items.length === 0) return;

    // Here you would process the sale
    alert("Sale processed successfully!");
    clearCart();
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto'></div>
          <p className='mt-2 text-muted-foreground'>Loading POS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex h-full gap-6'>
      {/* Products Section */}
      <div className='flex-1 space-y-6'>
        <div>
          <h1 className='text-3xl font-bold'>Point of Sale</h1>
          <p className='text-muted-foreground'>
            Process sales and manage transactions
          </p>
        </div>

        {/* Search */}
        <Input
          placeholder='Search products...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className='max-w-md'
        />

        {/* Products Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              className='cursor-pointer hover:shadow-md transition-shadow'
            >
              <CardHeader className='pb-2'>
                <CardTitle className='text-lg'>{product.name}</CardTitle>
                <CardDescription className='text-sm'>
                  {product.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-2xl font-bold text-green-600'>
                      {formatCurrency(product.price)}
                    </p>
                    <p className='text-sm text-gray-500'>
                      Stock: {product.stock}
                    </p>
                  </div>
                  <Button onClick={() => addToCart(product)}>
                    Add to Cart
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Cart Section */}
      <div className='w-96 space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>Shopping Cart</CardTitle>
            <CardDescription>
              {cart.items.length} item(s) in cart
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4 max-h-96 overflow-y-auto'>
              {cart.items.length === 0 ? (
                <p className='text-center text-gray-500 py-8'>Cart is empty</p>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item.product.id}
                    className='flex items-center justify-between p-3 border rounded'
                  >
                    <div className='flex-1'>
                      <p className='font-medium'>{item.product.name}</p>
                      <p className='text-sm text-gray-600'>
                        {formatCurrency(item.product.price)} each
                      </p>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                      >
                        -
                      </Button>
                      <span className='w-8 text-center'>{item.quantity}</span>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                      >
                        +
                      </Button>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className='mt-4 pt-4 border-t space-y-2'>
                <div className='flex justify-between'>
                  <span>Subtotal:</span>
                  <span>{formatCurrency(cart.subtotal)}</span>
                </div>
                <div className='flex justify-between'>
                  <span>Tax (8%):</span>
                  <span>{formatCurrency(cart.tax)}</span>
                </div>
                <div className='flex justify-between font-bold text-lg'>
                  <span>Total:</span>
                  <span>{formatCurrency(cart.total)}</span>
                </div>
                <div className='flex gap-2 mt-4'>
                  <Button
                    variant='outline'
                    onClick={clearCart}
                    className='flex-1'
                  >
                    Clear
                  </Button>
                  <Button onClick={checkout} className='flex-1'>
                    Checkout
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
