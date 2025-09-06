# Dating Places - Deployment Guide

This guide covers deploying Dating Places to Apple App Store, Google Play Store, and web platforms.

## Prerequisites

Before deploying, ensure you have:
- ✅ Expo CLI installed (`npm install -g @expo/cli`)
- ✅ EAS CLI installed (`npm install -g eas-cli`)
- ✅ Apple Developer Account (for iOS)
- ✅ Google Play Developer Account (for Android)
- ✅ All environment variables configured

## Environment Setup

### 1. Configure Environment Variables

Create production environment file:

```bash
# .env.production
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_production_places_api_key
EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY=your_production_geocoding_api_key
EXPO_PUBLIC_SUPABASE_URL=your_production_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_production_supabase_anon_key
EXPO_PUBLIC_REVENUECAT_API_KEY=your_production_revenuecat_api_key
```

### 2. Update app.json

Ensure your `app.json` has the correct configuration:
- Bundle identifier: `com.datingplaces.app`
- Version: `1.0.0`
- Build numbers set correctly

## EAS Build Setup

### 1. Initialize EAS

```bash
eas login
eas build:configure
```

### 2. Configure EAS Project

```bash
eas project:init
```

This will create an EAS project and update your `app.json` with the project ID.

## iOS Deployment

### 1. Build for iOS

```bash
# Production build
eas build --platform ios --profile production

# Preview build for testing
eas build --platform ios --profile preview
```

### 2. Submit to App Store

```bash
eas submit --platform ios --profile production
```

### 3. App Store Connect Setup

1. **App Information**
   - Name: "Dating Places"
   - Subtitle: "Find Perfect Dating Places"
   - Category: Lifestyle
   - Age Rating: 17+ (Mature/Suggestive Themes)

2. **App Description**
   ```
   Dating Places helps couples discover amazing dating places based on their preferences and location. Find romantic restaurants, fun activities, beautiful parks, and entertainment venues perfect for memorable dates.

   Features:
   • Smart location-based search
   • Personalized recommendations
   • Save favorite places
   • Get directions to any location
   • Trip planning for multiple locations
   • Beautiful, intuitive interface

   Whether you're planning a first date, anniversary dinner, or just want to explore new places together, Dating Places makes it easy to find the perfect place for any occasion.
   ```

3. **Keywords**
   ```
   dating,dating places,romantic,restaurants,couples,activities,date ideas,romance,love,relationship
   ```

4. **Screenshots Required**
   - iPhone 6.7" (1290x2796): 3-10 screenshots
   - iPhone 6.5" (1242x2688): 3-10 screenshots
   - iPad Pro 12.9" (2048x2732): 3-10 screenshots

5. **App Review Information**
   - Contact: support.datingplaces@1tr.app
   - Phone: 860-440-7575
   - Review Notes: Include test account if needed

## Android Deployment

### 1. Build for Android

```bash
# Production build (AAB)
eas build --platform android --profile production

# Preview build (APK) for testing
eas build --platform android --profile preview
```

### 2. Submit to Google Play

```bash
eas submit --platform android --profile production
```

### 3. Google Play Console Setup

1. **App Details**
   - App name: "Dating Places - Find Perfect Dating Places"
   - Short description: "Discover amazing dating locations and plan perfect romantic experiences together."
   - Category: Lifestyle
   - Content rating: Teen (Dating/Simulated Gambling)

2. **Store Listing**
   - Full description: (See detailed description in store-config.json)
   - Graphics: Feature graphic (1024x500), Icon (512x512)
   - Screenshots: Phone (1080x1920), Tablet (1600x2560)

3. **Content Rating**
   - Complete content rating questionnaire
   - Likely rating: Teen due to dating content

4. **App Signing**
   - Use Google Play App Signing (recommended)
   - Upload your app bundle (.aab file)

## Web Deployment

### 1. Build for Web

```bash
npx expo export --platform web
```

### 2. Deploy to Netlify

The app is already configured for Netlify deployment with `netlify.toml`.

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy to Netlify
netlify deploy --prod --dir=dist
```

### 3. Custom Domain Setup

1. Configure custom domain in Netlify
2. Update `app.json` with production origin:
   ```json
   {
     "plugins": [
       [
         "expo-router",
             "origin": "https://datingplaces.1tr.app"
           "origin": "https://datingplaces.app"
         }
       ]
     ]
   }
   ```

## Pre-Launch Checklist

### Technical Requirements
- [ ] All API keys configured for production
- [ ] Database migrations applied
- [ ] Error tracking configured
- [ ] Analytics configured
- [ ] Performance monitoring set up

### App Store Requirements
- [ ] App icons (1024x1024 for iOS, 512x512 for Android)
- [ ] Screenshots for all required device sizes
- [ ] App descriptions optimized
- [ ] Keywords researched and implemented
- [ ] Privacy policy accessible
- [ ] Terms of service accessible
- [ ] Age rating appropriate
- [ ] Content rating completed

### Legal Requirements
- [ ] Privacy policy updated and accessible
- [ ] Terms of service created
- [ ] Data processing agreements in place
- [ ] GDPR compliance (if applicable)
- [ ] CCPA compliance (if applicable)

### Testing
- [ ] Functionality testing on iOS devices
- [ ] Functionality testing on Android devices
- [ ] Location services testing
- [ ] Payment flow testing (if applicable)
- [ ] Performance testing
- [ ] Accessibility testing

## Post-Launch

### Monitoring
- Set up crash reporting
- Monitor app performance
- Track user analytics
- Monitor app store reviews

### Updates
- Plan regular updates
- Monitor for OS compatibility
- Update dependencies regularly
- Respond to user feedback

## Support

For deployment issues:
- Expo Documentation: https://docs.expo.dev/
- EAS Build: https://docs.expo.dev/build/introduction/
- App Store Connect: https://developer.apple.com/app-store-connect/
- Google Play Console: https://support.google.com/googleplay/android-developer/

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check environment variables
   - Verify dependencies are compatible
   - Review build logs for specific errors

2. **App Store Rejection**
   - Review Apple's App Store Review Guidelines
   - Ensure all required metadata is complete
   - Test on actual devices

3. **Google Play Rejection**
   - Complete content rating questionnaire
   - Ensure privacy policy is accessible
   - Review Google Play policies

4. **Web Deployment Issues**
   - Check build output directory
   - Verify environment variables for web
   - Test locally before deploying

Remember to test thoroughly on actual devices before submitting to app stores!