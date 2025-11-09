# MACM Store Application

A comprehensive dashboard application for Point of Sale (POS), inventory management, and billing built with Next.js 14 and Firebase.

## 🚀 Features

### 🛒 Point of Sale (POS)

- Real-time sales processing
- Product barcode scanning
- Multiple payment methods (cash, card, mobile, bank transfer)
- Receipt generation and printing
- Customer management
- Cart functionality with discount support

### 📦 Inventory Management

- Product catalog with categories
- Stock level tracking with low stock alerts
- Barcode generation and management
- Stock movement history
- Product search and filtering
- Multi-location inventory support

### 🧾 Billing & Invoicing

- Professional invoice generation
- PDF export functionality
- Payment tracking and status updates
- Overdue invoice alerts
- Customer billing history
- Tax calculation and management

### 👥 User Management

- Role-based access control (Admin, Manager, Cashier, Staff)
- Permission-based feature access
- Multi-store support
- User activity tracking

### 📊 Analytics & Reporting

- Sales analytics and trends
- Inventory reports
- Revenue tracking
- Customer insights
- Export capabilities (CSV, PDF)

### 💳 Subscription Management

- Multiple pricing tiers
- Stripe integration
- Usage tracking
- Plan upgrades/downgrades

## 🏗️ Architecture

This application follows a microservice-inspired architecture with modular design:

```
src/
├── modules/              # Feature modules
│   ├── auth/            # Authentication & authorization
│   ├── pos/             # Point of sale functionality
│   ├── inventory/       # Inventory management
│   ├── billing/         # Billing & invoicing
│   ├── users/           # User management
│   ├── analytics/       # Analytics & reporting
│   ├── notifications/   # Notification system
│   └── subscriptions/   # Subscription management
├── components/          # Shared UI components
├── lib/                 # Utilities & Firebase config
├── types/              # TypeScript type definitions
└── app/                # Next.js 14 app directory
```

Each module contains:

- `services/` - Business logic and API calls
- `components/` - UI components specific to the module
- `hooks/` - Custom React hooks
- `types.ts` - Module-specific type definitions

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 with App Router, React 18, TypeScript
- **Backend**: Firebase (Firestore, Auth, Cloud Functions, Storage)
- **UI Framework**: Tailwind CSS with Radix UI components
- **State Management**: Zustand
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Payments**: Stripe
- **Icons**: Lucide React

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Firebase project
- Stripe account (for subscription features)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/MACM-Store-Application.git
   cd MACM-Store-Application
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables:

   ```bash
   cp .env.local.example .env.local
   ```

4. Configure your Firebase project:

   - Create a new Firebase project
   - Enable Firestore, Authentication, and Storage
   - Add your Firebase config to `.env.local`

5. Set up Stripe (optional):

   - Add your Stripe keys to `.env.local`
   - Configure webhook endpoints

6. Run the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Local dev payments

For fast local testing of the subscription checkout flow we provide a DEV payment bypass. This is useful when you don't want to hit the PayHere sandbox during development.

- Enable dev payments by setting the following in your `.env.local` (copy from `.env.local.example`):

```bash
NEXT_PUBLIC_DEV_PAYMENT=true
```

- When enabled, the payment page (`/payment?plan=<id>`) will show two simulation buttons:

  - "Dev Pay (Simulate Success)" → redirects to `/payment/success`
  - "Cancel (Simulate Cancel)" → redirects to `/payment/cancel`

- Important: Always set `NEXT_PUBLIC_DEV_PAYMENT=false` (or remove the variable) in production. The live integration in this repo uses PayHere (not Stripe); see `src/modules/payments/services/PayHereService.ts` and `src/app/api/payment/notify/route.ts` for notify/verification logic.

## 📦 Database Schema

### Firestore Collections

- `users` - User profiles and roles
- `stores` - Store information and settings
- `products` - Product catalog
- `categories` - Product categories
- `sales` - Transaction records
- `customers` - Customer information
- `invoices` - Billing and invoices
- `stock-movements` - Inventory movement history
- `subscriptions` - Subscription plans and status

## 🔐 Security

- Firebase Security Rules for data protection
- Role-based access control
- Input validation with Zod schemas
- Secure API endpoints with authentication
- Environment variable protection

## 🧪 Testing

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Build for production
npm run build
```

## 📱 Mobile Responsiveness

The application is fully responsive and works seamlessly across:

- Desktop computers
- Tablets
- Mobile phones
- POS terminals

## 🔧 Configuration

### Firebase Security Rules

Update your Firestore security rules to protect your data:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Store-based access control
    match /products/{productId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }
  }
}
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on every push

### Firebase Hosting

1. Build the application:

   ```bash
   npm run build
   ```

2. Deploy to Firebase:
   ```bash
   firebase deploy
   ```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@macmstore.com or create an issue on GitHub.

## 🗺️ Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Multi-currency support
- [ ] Barcode scanner integration
- [ ] Email marketing integration
- [ ] Advanced reporting
- [ ] API for third-party integrations
- [ ] Offline mode support

## ⭐ Show your support

Give a ⭐️ if this project helped you!
