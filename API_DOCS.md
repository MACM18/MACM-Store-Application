# API Documentation - MACM Store Application

This document outlines the API structure and services used in the MACM Store Application.

## 🏗️ Architecture Overview

The application follows a **microservice-inspired architecture** with Firebase as the backend service. Each module has its own service layer that handles data operations.

## 🔥 Firebase Services

### Authentication Service (`AuthService`)

**Location**: `/src/modules/auth/services/auth.service.ts`

#### Methods:

```typescript
// Sign in user
static async signIn(email: string, password: string): Promise<User | null>

// Create new user
static async signUp(email: string, password: string, userData: Partial<User>): Promise<User | null>

// Sign out current user
static async signOut(): Promise<void>

// Get user data by ID
static async getUserData(uid: string): Promise<User | null>

// Listen to auth state changes
static onAuthStateChange(callback: (user: User | null) => void)

// Check user permissions
static hasPermission(user: User | null, permission: Permission): boolean

// Check user role access
static canAccess(user: User | null, requiredRole: UserRole): boolean
```

### Inventory Service (`InventoryService`)

**Location**: `/src/modules/inventory/services/inventory.service.ts`

#### Product Management:

```typescript
// Get all products for a store
static async getProducts(storeId: string): Promise<Product[]>

// Get product by ID
static async getProductById(productId: string): Promise<Product | null>

// Create new product
static async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>

// Update existing product
static async updateProduct(productId: string, updates: Partial<Product>): Promise<void>

// Soft delete product
static async deleteProduct(productId: string): Promise<void>

// Get low stock products
static async getLowStockProducts(storeId: string): Promise<Product[]>
```

#### Category Management:

```typescript
// Get all categories
static async getCategories(storeId: string): Promise<Category[]>

// Create new category
static async createCategory(categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category>
```

#### Stock Management:

```typescript
// Add stock movement
static async addStockMovement(movementData: Omit<StockMovement, 'id' | 'createdAt'>): Promise<void>

// Get stock movement history
static async getStockMovements(productId: string, limitCount?: number): Promise<StockMovement[]>
```

#### Real-time Subscriptions:

```typescript
// Subscribe to product changes
static subscribeToProducts(storeId: string, callback: (products: Product[]) => void)

// Subscribe to low stock alerts
static subscribeToLowStockProducts(storeId: string, callback: (products: Product[]) => void)
```

### POS Service (`POSService`)

**Location**: `/src/modules/pos/services/pos.service.ts`

#### Sales Management:

```typescript
// Create new sale
static async createSale(saleData: Omit<Sale, 'id' | 'saleNumber' | 'createdAt' | 'updatedAt'>): Promise<Sale>

// Get sales for a store
static async getSales(storeId: string, limitCount?: number): Promise<Sale[]>

// Get today's sales
static async getTodaySales(storeId: string): Promise<Sale[]>

// Process refund
static async refundSale(saleId: string, reason: string): Promise<void>
```

#### Customer Management:

```typescript
// Create new customer
static async createCustomer(customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalPurchases'>): Promise<Customer>

// Get all customers
static async getCustomers(storeId: string): Promise<Customer[]>

// Update customer purchase history
static async updateCustomerPurchase(customerId: string, saleAmount: number): Promise<void>
```

#### Cart Operations:

```typescript
// Calculate cart totals
static calculateCart(items: Array<{product: Product; quantity: number; discount?: number}>, taxRate?: number): Cart

// Add product to cart
static addToCart(cart: Cart, product: Product, quantity?: number): Cart

// Remove product from cart
static removeFromCart(cart: Cart, productId: string): Cart

// Update item quantity
static updateCartItemQuantity(cart: Cart, productId: string, quantity: number): Cart

// Clear entire cart
static clearCart(): Cart

// Generate receipt
static generateReceipt(sale: Sale, storeName: string, storeAddress: string): string
```

### Billing Service (`BillingService`)

**Location**: `/src/modules/billing/services/billing.service.ts`

#### Invoice Management:

```typescript
// Create new invoice
static async createInvoice(invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt' | 'updatedAt'>): Promise<Invoice>

// Get invoices for store
static async getInvoices(storeId: string, limitCount?: number): Promise<Invoice[]>

// Get invoices by status
static async getInvoicesByStatus(storeId: string, status: string): Promise<Invoice[]>

// Get overdue invoices
static async getOverdueInvoices(storeId: string): Promise<Invoice[]>

// Update invoice status
static async updateInvoiceStatus(invoiceId: string, status: string, paymentData?: {paymentMethod: string; paidAt: Date}): Promise<void>

// Mark invoice as paid
static async markInvoiceAsPaid(invoiceId: string, paymentMethod: string): Promise<void>

// Send invoice to customer
static async sendInvoice(invoiceId: string): Promise<void>
```

#### Calculations:

```typescript
// Calculate invoice totals
static calculateInvoiceTotal(items: InvoiceItem[], taxRate?: number): {subtotal: number; tax: number; total: number}

// Generate PDF invoice
static generateInvoicePDF(invoice: Invoice, storeName: string, storeAddress: string): string

// Get invoice statistics
static async getInvoiceStats(storeId: string): Promise<{totalInvoices: number; paidInvoices: number; overdueInvoices: number; totalRevenue: number}>
```

## 🎣 React Hooks

### useAuth Hook

**Location**: `/src/modules/auth/hooks/useAuth.ts`

```typescript
const useAuth = () => {
  // Returns:
  return {
    user: User | null,
    loading: boolean,
    signIn: (email: string, password: string) => Promise<User | null>,
    signUp: (email: string, password: string, userData: Partial<User>) =>
      Promise<User | null>,
    signOut: () => Promise<void>,
    isAuthenticated: boolean,
    hasPermission: (permission: string) => boolean,
    canAccess: (role: string) => boolean,
  };
};
```

## 🗄️ Database Schema

### Firestore Collections

#### `users`

```typescript
{
  uid: string,
  email: string,
  displayName: string,
  photoURL: string,
  role: 'admin' | 'manager' | 'cashier' | 'staff',
  permissions: Permission[],
  createdAt: Timestamp,
  updatedAt: Timestamp,
  isActive: boolean,
  storeId: string
}
```

#### `products`

```typescript
{
  id: string,
  name: string,
  description: string,
  sku: string,
  barcode: string,
  price: number,
  cost: number,
  category: string,
  subcategory: string,
  brand: string,
  unit: string,
  stock: number,
  minStock: number,
  maxStock: number,
  isActive: boolean,
  images: string[],
  tags: string[],
  createdAt: Timestamp,
  updatedAt: Timestamp,
  storeId: string
}
```

#### `sales`

```typescript
{
  id: string,
  saleNumber: string,
  customerId: string,
  items: SaleItem[],
  subtotal: number,
  tax: number,
  discount: number,
  total: number,
  paymentMethod: 'cash' | 'card' | 'mobile' | 'bank_transfer',
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded',
  cashierId: string,
  notes: string,
  createdAt: Timestamp,
  updatedAt: Timestamp,
  storeId: string
}
```

#### `invoices`

```typescript
{
  id: string,
  invoiceNumber: string,
  customerId: string,
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  customerAddress: string,
  items: InvoiceItem[],
  subtotal: number,
  tax: number,
  discount: number,
  total: number,
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled',
  dueDate: Timestamp,
  paidAt: Timestamp,
  paymentMethod: string,
  notes: string,
  createdAt: Timestamp,
  updatedAt: Timestamp,
  storeId: string
}
```

#### `customers`

```typescript
{
  id: string,
  name: string,
  email: string,
  phone: string,
  address: string,
  totalPurchases: number,
  lastPurchase: Timestamp,
  createdAt: Timestamp,
  updatedAt: Timestamp,
  storeId: string
}
```

#### `categories`

```typescript
{
  id: string,
  name: string,
  description: string,
  parentId: string,
  isActive: boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp,
  storeId: string
}
```

#### `stock-movements`

```typescript
{
  id: string,
  productId: string,
  type: 'in' | 'out' | 'adjustment',
  quantity: number,
  reason: string,
  reference: string,
  userId: string,
  createdAt: Timestamp,
  storeId: string
}
```

## 🔒 Security Rules

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Store-based access control function
    function isStoreUser(storeId) {
      return request.auth != null &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId == storeId;
    }

    // Products: store-based access
    match /products/{productId} {
      allow read, write: if isStoreUser(resource.data.storeId);
    }

    // Sales: store-based access
    match /sales/{saleId} {
      allow read, write: if isStoreUser(resource.data.storeId);
    }

    // Invoices: store-based access
    match /invoices/{invoiceId} {
      allow read, write: if isStoreUser(resource.data.storeId);
    }

    // Customers: store-based access
    match /customers/{customerId} {
      allow read, write: if isStoreUser(resource.data.storeId);
    }

    // Categories: store-based access
    match /categories/{categoryId} {
      allow read, write: if isStoreUser(resource.data.storeId);
    }

    // Stock movements: store-based access
    match /stock-movements/{movementId} {
      allow read, write: if isStoreUser(resource.data.storeId);
    }
  }
}
```

## 🚀 API Endpoints (Future Cloud Functions)

### Authentication Endpoints

```
POST /api/auth/signup
POST /api/auth/signin
POST /api/auth/signout
GET  /api/auth/me
```

### Product Endpoints

```
GET    /api/products
GET    /api/products/:id
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
GET    /api/products/low-stock
```

### Sales Endpoints

```
GET  /api/sales
GET  /api/sales/:id
POST /api/sales
PUT  /api/sales/:id
GET  /api/sales/today
POST /api/sales/:id/refund
```

### Invoice Endpoints

```
GET    /api/invoices
GET    /api/invoices/:id
POST   /api/invoices
PUT    /api/invoices/:id
DELETE /api/invoices/:id
POST   /api/invoices/:id/send
POST   /api/invoices/:id/pay
GET    /api/invoices/overdue
GET    /api/invoices/stats
```

### Customer Endpoints

```
GET    /api/customers
GET    /api/customers/:id
POST   /api/customers
PUT    /api/customers/:id
DELETE /api/customers/:id
```

## 🔌 Integration APIs

### Stripe Integration

```typescript
// Subscription management
POST / api / stripe / create - subscription;
POST / api / stripe / cancel - subscription;
POST / api / stripe / update - subscription;
POST / api / webhooks / stripe;

// Payment processing
POST / api / stripe / create - payment - intent;
POST / api / stripe / confirm - payment;
```

### Email Integration (Future)

```typescript
// Email notifications
POST / api / email / send - invoice;
POST / api / email / send - receipt;
POST / api / email / send - notification;
```

## 📊 Analytics APIs (Future)

```typescript
// Dashboard analytics
GET / api / analytics / dashboard;
GET / api / analytics / sales;
GET / api / analytics / products;
GET / api / analytics / customers;
GET / api / analytics / inventory;

// Reports
GET / api / reports / sales;
GET / api / reports / inventory;
GET / api / reports / financial;
```

## 🛠️ Utility Functions

### Location: `/src/lib/utils.ts`

```typescript
// Formatting
formatCurrency(amount: number, currency?: string): string
formatDate(date: Date | string, format?: 'short' | 'long' | 'time'): string

// Generation
generateId(): string
generateSaleNumber(): string
generateInvoiceNumber(): string
generateSKU(productName: string, category: string): string

// Calculations
calculateTax(amount: number, taxRate: number): number
calculateDiscount(amount: number, discount: number): number

// Validation
isValidEmail(email: string): boolean
isValidPhone(phone: string): boolean

// Utilities
debounce(func: Function, wait: number): Function
slugify(text: string): string
truncate(text: string, length: number): string
copyToClipboard(text: string): Promise<void>
downloadCSV(data: any[], filename: string): void
```

## 📝 Type Definitions

All TypeScript interfaces and types are defined in `/src/types/index.ts`:

- `User`, `UserRole`, `Permission`
- `Product`, `Category`, `StockMovement`
- `Sale`, `SaleItem`, `Customer`
- `Invoice`, `InvoiceItem`
- `Cart`, `CartItem`
- `Store`, `Subscription`, `Plan`
- `DashboardStats`
- Form types and API response types

## 🔄 Error Handling

All service methods include try-catch blocks and log errors to the console. In production, you should implement proper error tracking (e.g., Sentry).

## 🎯 Best Practices

1. **Always validate user permissions** before data operations
2. **Use transactions** for operations that affect multiple documents
3. **Implement optimistic updates** for better UX
4. **Cache frequently accessed data** (categories, user permissions)
5. **Use real-time subscriptions** sparingly to avoid excessive reads
6. **Implement proper pagination** for large datasets
7. **Validate all user inputs** on both client and server side

## 🚀 Future Enhancements

- GraphQL API layer
- Real-time notifications
- Advanced analytics
- Multi-language support
- Mobile app API
- Third-party integrations (accounting software, email marketing)
- Advanced reporting with PDF generation
- Barcode scanning API
- Inventory forecasting algorithms

This API documentation provides a comprehensive overview of the current system and future expansion possibilities.
