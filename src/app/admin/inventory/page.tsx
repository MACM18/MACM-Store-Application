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
import { Product, Category } from "@/types";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function InventoryPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.storeId) {
      loadInventoryData();
    }
  }, [user]);

  const loadInventoryData = async () => {
    try {
      setLoading(true);
      // This would load real data from services
      // const [productsData, categoriesData] = await Promise.all([
      //   InventoryService.getProducts(user.storeId),
      //   InventoryService.getCategories(user.storeId),
      // ]);

      // Mock data for now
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
          stock: 3, // Low stock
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

      const mockCategories: Category[] = [
        {
          id: "1",
          name: "Electronics",
          description: "Electronic devices and accessories",
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          storeId: user?.storeId || "",
        },
      ];

      setProducts(mockProducts);
      setCategories(mockCategories);
    } catch (error) {
      console.error("Failed to load inventory data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockProducts = products.filter(
    (product) => product.stock <= product.minStock
  );

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto'></div>
          <p className='mt-2 text-muted-foreground'>Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold'>Inventory Management</h1>
          <p className='text-muted-foreground'>
            Manage your products and stock levels
          </p>
        </div>
        <Button>Add Product</Button>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Products
            </CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>📦</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{products.length}</div>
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
            <div className='text-2xl font-bold text-red-600'>
              {lowStockProducts.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Value</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>💰</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {formatCurrency(
                products.reduce(
                  (sum, product) => sum + product.price * product.stock,
                  0
                )
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Categories</CardTitle>
            <div className='h-4 w-4 text-muted-foreground'>🏷️</div>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{categories.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className='flex gap-4'>
        <Input
          placeholder='Search products...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className='max-w-sm'
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className='px-3 py-2 border rounded-md'
        >
          <option value='all'>All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Card className='border-red-200 bg-red-50'>
          <CardHeader>
            <CardTitle className='text-red-800'>⚠️ Low Stock Alert</CardTitle>
            <CardDescription className='text-red-600'>
              {lowStockProducts.length} product(s) are running low on stock
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-2'>
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className='flex items-center justify-between p-2 bg-white rounded border'
                >
                  <div>
                    <p className='font-medium'>{product.name}</p>
                    <p className='text-sm text-gray-600'>SKU: {product.sku}</p>
                  </div>
                  <div className='text-right'>
                    <p className='text-red-600 font-medium'>
                      Stock: {product.stock}
                    </p>
                    <p className='text-sm text-gray-600'>
                      Min: {product.minStock}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            Showing {filteredProducts.length} of {products.length} products
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead>
                <tr className='border-b'>
                  <th className='text-left p-4'>Product</th>
                  <th className='text-left p-4'>SKU</th>
                  <th className='text-left p-4'>Category</th>
                  <th className='text-left p-4'>Price</th>
                  <th className='text-left p-4'>Stock</th>
                  <th className='text-left p-4'>Status</th>
                  <th className='text-left p-4'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className='border-b hover:bg-gray-50'>
                    <td className='p-4'>
                      <div>
                        <p className='font-medium'>{product.name}</p>
                        <p className='text-sm text-gray-600'>
                          {product.description}
                        </p>
                      </div>
                    </td>
                    <td className='p-4'>{product.sku}</td>
                    <td className='p-4'>{product.category}</td>
                    <td className='p-4'>{formatCurrency(product.price)}</td>
                    <td className='p-4'>
                      <span
                        className={`${
                          product.stock <= product.minStock
                            ? "text-red-600 font-medium"
                            : ""
                        }`}
                      >
                        {product.stock} {product.unit}
                      </span>
                    </td>
                    <td className='p-4'>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          product.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className='p-4'>
                      <div className='flex gap-2'>
                        <Button variant='outline' size='sm'>
                          Edit
                        </Button>
                        <Button variant='outline' size='sm'>
                          Stock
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
