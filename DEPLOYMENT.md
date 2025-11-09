# MACM Store Application - Deployment Guide

This guide will walk you through deploying your MACM Store Application to production.

## 🚀 Quick Deployment (Recommended)

### Deploy to Vercel

1. **Push to GitHub**:

   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy to Vercel**:
   - Visit [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Configure environment variables (see below)
   - Deploy!

### Environment Variables

Add these variables in your Vercel dashboard or `.env.local`:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key-here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456

# Payments (PayHere)
PAYHERE_MERCHANT_ID=your-merchant-id
PAYHERE_MERCHANT_SECRET=your-merchant-secret
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Application
NEXTAUTH_SECRET=your-super-secret-jwt-secret-key
NEXTAUTH_URL=https://your-domain.vercel.app
```

## 🔥 Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project"
3. Follow the setup wizard
4. Enable Google Analytics (optional)

### 2. Configure Authentication

1. Go to Authentication > Sign-in method
2. Enable Email/Password
3. Configure authorized domains (add your Vercel domain)

### 3. Set up Firestore Database

1. Go to Firestore Database
2. Create database in production mode
3. Set up security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Store-based access control
    match /products/{productId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }

    match /sales/{saleId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }

    match /invoices/{invoiceId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }

    match /customers/{customerId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }

    match /categories/{categoryId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }

    match /stock-movements/{movementId} {
      allow read, write: if request.auth != null &&
        resource.data.storeId == get(/databases/$(database)/documents/users/$(request.auth.uid)).data.storeId;
    }
  }
}
```

### 4. Enable Storage

1. Go to Storage
2. Get started
3. Set up security rules for file uploads

### 5. Get Firebase Configuration

1. Go to Project Settings
2. Scroll down to "Your apps"
3. Click "Web app" icon
4. Register your app
5. Copy the configuration object

## 💳 PayHere Setup

1. Create a PayHere merchant account and obtain your Merchant ID and Merchant Secret.
2. Add environment variables in your deployment platform:

```bash
PAYHERE_MERCHANT_ID=...
PAYHERE_MERCHANT_SECRET=...
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

3. Set your return/cancel/notify URLs in the checkout form. This app posts to:

- Return: `${NEXT_PUBLIC_APP_URL}/payment/success`
- Cancel: `${NEXT_PUBLIC_APP_URL}/payment/cancel`
- Notify (server to server): `${NEXT_PUBLIC_APP_URL}/api/payment/notify`

4. If you enable sandbox mode, ensure your account is configured for sandbox and test card flows.

## 🏗️ Alternative Deployment Options

### Deploy to Netlify

1. Build the application:

   ```bash
   npm run build
   npm run export
   ```

2. Upload `out` folder to Netlify
3. Configure environment variables
4. Set up redirects for SPA routing

### Deploy to Railway

1. Connect your GitHub repository
2. Add environment variables
3. Deploy automatically

### Self-Hosted with Docker

1. Create `Dockerfile`:

   ```dockerfile
   FROM node:18-alpine

   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production

   COPY . .
   RUN npm run build

   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. Build and run:
   ```bash
   docker build -t macm-store .
   docker run -p 3000:3000 macm-store
   ```

## 🔒 Security Checklist

- [ ] Environment variables configured
- [ ] Firebase security rules deployed
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] CORS configured properly
- [ ] Rate limiting enabled
- [ ] User input validation
- [ ] SQL injection prevention
- [ ] XSS protection

## 📊 Performance Optimization

### 1. Next.js Optimizations

- [ ] Image optimization with `next/image`
- [ ] Code splitting with dynamic imports
- [ ] Static generation where possible
- [ ] Bundle analysis with `@next/bundle-analyzer`

### 2. Firebase Optimizations

- [ ] Firestore query optimization
- [ ] Proper indexing
- [ ] Connection pooling
- [ ] Caching strategies

### 3. Monitoring

- [ ] Set up error tracking (Sentry)
- [ ] Performance monitoring (Vercel Analytics)
- [ ] User analytics (Google Analytics)
- [ ] Uptime monitoring

## 🚀 Going Live

### 1. Pre-Launch Checklist

- [ ] All features tested
- [ ] Security audit completed
- [ ] Performance optimized
- [ ] Backup strategy in place
- [ ] Monitoring set up
- [ ] Documentation updated

### 2. Launch Steps

1. Deploy to production
2. Update DNS settings
3. Test all functionality
4. Monitor for issues
5. Announce to users

### 3. Post-Launch

- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Gather user feedback
- [ ] Plan future updates

## 🆘 Troubleshooting

### Common Issues

1. **Build Fails**:

   - Check environment variables
   - Verify all dependencies installed
   - Review build logs

2. **Firebase Connection Issues**:

   - Verify configuration
   - Check network rules
   - Validate API keys

3. **Authentication Problems**:
   - Check authorized domains
   - Verify redirect URLs
   - Review security rules

### Support

- Check GitHub Issues
- Review Firebase documentation
- Contact support team

## 🔄 Continuous Deployment

Set up automatic deployments:

1. **GitHub Actions** (if not using Vercel):

   ```yaml
   name: Deploy
   on:
     push:
       branches: [main]
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v2
         - uses: actions/setup-node@v2
         - run: npm ci
         - run: npm run build
         - run: npm run deploy
   ```

2. **Vercel** (automatic):
   - Automatically deploys on git push
   - Preview deployments for PRs
   - Production deployment for main branch

Your MACM Store Application is now ready for production! 🎉
