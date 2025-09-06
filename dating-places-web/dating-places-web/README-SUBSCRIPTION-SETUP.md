# Dating Places - Subscription Setup Guide

This guide will help you set up RevenueCat subscriptions for your Dating Places app.

## Prerequisites

Before you begin, make sure you have:
- ✅ RevenueCat account
- ✅ Google Play Developer account
- ✅ Apple Developer account
- ✅ Expo CLI installed locally
- ✅ Development environment set up (Xcode for iOS, Android Studio for Android)

## Important: Native Development Required

**RevenueCat requires native code and will NOT work in Bolt's browser preview.** You must:

1. Download this project as a ZIP file
2. Extract and open it in your local development environment (VS Code, Cursor, etc.)
3. Install dependencies and create development builds

## Setup Steps

### 1. Download and Setup Project Locally

```bash
# Extract the ZIP file and navigate to the project
cd dating-places-app

# Install dependencies
npm install

# Create development build (required for RevenueCat)
npx expo install expo-dev-client
npx expo prebuild

# For iOS
npx expo run:ios

# For Android
npx expo run:android
```

### 2. RevenueCat Configuration

#### A. Create Products in RevenueCat Dashboard

1. Go to [RevenueCat Dashboard](https://app.revenuecat.com)
2. Create a new project or select existing one
3. Go to **Products** section
4. Create two products:

**Monthly Plan:**
- Product ID: `pro_monthly`
- Type: Subscription
- Duration: 1 month
- Price: $4.99

**Yearly Plan:**
- Product ID: `pro_yearly`
- Type: Subscription  
- Duration: 1 year
- Price: $49.99 (17% savings)

#### B. Create Entitlement

1. Go to **Entitlements** section
2. Create entitlement with identifier: `pro`
3. Attach both products (`pro_monthly` and `pro_yearly`) to this entitlement

#### C. Create Offering

1. Go to **Offerings** section
2. Create a new offering (or use default)
3. Add both packages:
   - Monthly package with `pro_monthly` product
   - Annual package with `pro_yearly` product
4. Set the annual package as "Popular" if desired

#### D. Get API Keys

1. Go to **API Keys** section
2. Copy your **Public API Key**
3. Update your environment variables:

```bash
# In your .env file
EXPO_PUBLIC_REVENUECAT_API_KEY=your_revenuecat_public_api_key_here
```

### 3. Apple App Store Setup

#### A. Create App in App Store Connect

1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. Create new app with bundle ID: `com.datingplaces.app`
3. Fill in app information

#### B. Create In-App Purchases

1. Go to **Features** → **In-App Purchases**
2. Create two Auto-Renewable Subscriptions:

**Monthly Subscription:**
- Product ID: `pro_monthly`
- Reference Name: Dating Places Pro Monthly
- Subscription Group: Dating Places Pro
- Duration: 1 Month
- Price: $4.99

**Yearly Subscription:**
- Product ID: `pro_yearly`
- Reference Name: Dating Places Pro Yearly
- Subscription Group: Dating Places Pro
- Duration: 1 Year
- Price: $49.99

3. Submit for review once ready

#### C. Configure RevenueCat

1. In RevenueCat dashboard, go to **Project Settings** → **Apps**
2. Add iOS app with your bundle ID
3. Upload App Store Connect API Key or configure App Store Server Notifications

### 4. Google Play Store Setup

#### A. Create App in Google Play Console

1. Go to [Google Play Console](https://play.google.com/console)
2. Create new app with package name: `com.datingplaces.app`
3. Fill in app information

#### B. Create Subscriptions

1. Go to **Monetize** → **Products** → **Subscriptions**
2. Create subscription group: "Dating Places Pro"
3. Create two subscriptions:

**Monthly Subscription:**
- Product ID: `pro_monthly`
- Name: Dating Places Pro Monthly
- Billing period: 1 month
- Price: $4.99

**Yearly Subscription:**
- Product ID: `pro_yearly`
- Name: Dating Places Pro Yearly
- Billing period: 1 year
- Price: $49.99

#### C. Configure RevenueCat

1. In RevenueCat dashboard, go to **Project Settings** → **Apps**
2. Add Android app with your package name
3. Upload Google Play Service Account JSON key

### 5. Testing Subscriptions

#### A. iOS Testing

1. Create sandbox test accounts in App Store Connect
2. Use these accounts to test purchases in development builds
3. Test both monthly and yearly subscriptions

#### B. Android Testing

1. Add test accounts in Google Play Console
2. Upload a signed APK to Internal Testing track
3. Test purchases with test accounts

### 6. App Store Submission

#### A. iOS App Store

1. Create app screenshots showing subscription features
2. Fill in App Store metadata
3. Submit for review
4. Include subscription terms in app description

#### B. Google Play Store

1. Create app screenshots and store listing
2. Upload signed AAB file
3. Submit for review
4. Configure subscription terms

### 7. Production Configuration

Once approved:

1. Update RevenueCat to use production API keys
2. Test with real payment methods
3. Monitor subscription analytics in RevenueCat dashboard

## File Structure

The subscription system includes these key files:

```
services/
├── subscription.ts          # RevenueCat service integration
contexts/
├── SubscriptionContext.tsx  # React context for subscription state
components/
├── SubscriptionPrompt.tsx   # Upgrade prompts for free users
app/
├── subscription/
│   └── index.tsx            # Subscription plans screen
```

## Key Features Implemented

✅ **Subscription Limits**: Free users limited to 3 search results and 3 favorites
✅ **Upgrade Prompts**: Shown when limits are reached
✅ **Subscription Management**: View current plan, upgrade, restore purchases
✅ **Real-time Entitlements**: Subscription status updates immediately
✅ **Cross-platform**: Works on both iOS and Android

## Environment Variables

Make sure to set these in your production environment:

```bash
EXPO_PUBLIC_REVENUECAT_API_KEY=your_production_api_key
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_key
EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY=your_google_geocoding_key
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Building for Production

### iOS (.ipa file)

```bash
# Build for iOS App Store
npx expo build:ios --type archive

# Or using EAS Build (recommended)
npx eas build --platform ios
```

### Android (.aab file)

```bash
# Build for Google Play Store
npx expo build:android --type app-bundle

# Or using EAS Build (recommended)
npx eas build --platform android
```

## Support

For RevenueCat specific issues:
- [RevenueCat Documentation](https://docs.revenuecat.com/)
- [RevenueCat Support](https://support.revenuecat.com/)

For Expo/React Native issues:
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)

## Next Steps

1. Download the project ZIP file
2. Set up your local development environment
3. Configure RevenueCat, Apple, and Google accounts
4. Test subscriptions thoroughly
5. Submit to app stores
6. Launch your subscription-based dating app! 🚀