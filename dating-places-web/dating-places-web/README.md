# Dating Places - Find Perfect Dating Locations

A beautiful React Native app built with Expo that helps couples discover amazing dating places based on their preferences.

## Features

- 🔍 **Smart Search**: Find dating places by keyword, category, and location
- 📍 **Location-Based**: Search near your current location or any custom location
- 🎯 **Category Filtering**: Browse by restaurants, parks, entertainment, activities, and more
- ❤️ **Favorites**: Save your favorite places for future reference
- 🚗 **Find My Car**: Save your parking location and get directions back to your car
- 🗺️ **Trip Planner**: Create multi-location date itineraries with optimized routes
- 🚗 **Find My Car**: Save your parking location and get directions back to your car
- 🗺️ **Trip Planner**: Create multi-location date itineraries with optimized routes
- 👤 **User Profiles**: Create and manage your personal profile
- 📱 **Cross-Platform**: Works on iOS, Android, and Web

## Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dating-places-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Add your Google API keys to `.env`:
```
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_places_api_key_here
EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY=your_geocoding_api_key_here
```

### Getting Google API Keys

You need TWO separate API keys for optimal security and functionality:

#### 1. Google Places API Key (with referrer restrictions)
1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Places API (New)**
4. Go to "Credentials" and create an API key
5. **Configure restrictions**:
   - Under "Application restrictions", choose "HTTP referrers (web sites)"
   - Add these referrer patterns for development:
     - `localhost:*`
     - `*.webcontainer-api.io/*`
     - `*.local-credentialless.webcontainer-api.io/*`
     - `*--8081--*.local-credentialless.webcontainer-api.io/*`
   - For production, add your actual domain(s)
   - Under "API restrictions", select "Restrict key" and choose "Places API (New)"

#### 2. Google Geocoding API Key (NO referrer restrictions)
1. In the same Google Cloud project, create a SECOND API key
2. Enable the **Geocoding API**
3. **Configure restrictions**:
   - Under "Application restrictions", choose "None" (IMPORTANT: Geocoding API doesn't support referrer restrictions)
   - Under "API restrictions", select "Restrict key" and choose "Geocoding API"

### Why Two API Keys?

The Google Geocoding API doesn't support HTTP referrer restrictions, while the Places API does. Using separate keys allows you to:
- Keep your Places API key secure with referrer restrictions
- Use an unrestricted key only for geocoding (converting addresses to coordinates)
- Follow security best practices

### Alternative: Single API Key (Less Secure)

If you prefer to use a single API key:
1. Create one API key with NO application restrictions
2. Enable both "Places API (New)" and "Geocoding API"
3. Use the same key for both `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY` and `EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY`

**Note**: This approach is less secure as the key has no referrer restrictions.

### Required APIs

**CRITICAL**: Your Google Cloud Project must have BOTH APIs enabled:

- ✅ **Places API (New)** - For searching places and getting place details
- ✅ **Geocoding API** - For converting custom locations (addresses, ZIP codes, city names) into coordinates

Without the Geocoding API, custom location searches will fail with "Unable to find location" errors.

### Common Issues

#### API Key Referrer Blocked Error

If you see errors like "Requests from referer are blocked" or "API_KEY_HTTP_REFERRER_BLOCKED":

1. Go to [Google Cloud Console > Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your Places API key
3. Under "Application restrictions", ensure "HTTP referrers" is selected
4. Add these patterns to allow development environments:
   - `localhost:*`
   - `*.webcontainer-api.io/*`
   - `*.local-credentialless.webcontainer-api.io/*`
   - `*--8081--*.local-credentialless.webcontainer-api.io/*`
5. Save the changes and wait a few minutes for them to take effect

**Note**: The specific referrer pattern `*--8081--*.local-credentialless.webcontainer-api.io/*` is critical for WebContainer environments.

#### Geocoding API Referrer Restrictions Error

If you see "API keys with referer restrictions cannot be used with this API":

1. **Create a separate API key** for Geocoding API
2. Set "Application restrictions" to "None" for the Geocoding key
3. Use this unrestricted key for `EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY`
4. Keep your Places API key with referrer restrictions

#### Unable to Find Location Error

If you see "Unable to find location" errors when entering ZIP codes, addresses, or city names:

1. **Enable the Geocoding API**:
   - Go to [Google Cloud Console > APIs & Services > Library](https://console.cloud.google.com/apis/library)
   - Search for "Geocoding API"
   - Click on "Geocoding API" and press "Enable"

2. **Check API Key Restrictions**:
   - Ensure your Geocoding API key has the Geocoding API enabled
   - If using separate keys, make sure the Geocoding key has NO application restrictions

3. **Check API Quotas**:
   - Go to [Google Cloud Console > APIs & Services > Quotas](https://console.cloud.google.com/apis/api/geocoding-backend.googleapis.com/quotas)
   - Ensure you haven't exceeded your daily quota for the Geocoding API

### Running the App

Start the development server:
```bash
npm run dev
```

This will start the Expo development server. You can then:
- Press `w` to open in web browser
- Scan the QR code with Expo Go app on your phone
- Press `i` for iOS simulator (macOS only)
- Press `a` for Android emulator

### Building for Production

For web deployment:
```bash
npm run build:web
```

The built files will be in the `dist` directory.

## Project Structure

```
├── app/                    # App routes (Expo Router)
│   ├── (tabs)/            # Tab navigation screens
│   ├── auth/              # Authentication screens
│   ├── profile/           # Profile management
│   └── _layout.tsx        # Root layout
├── components/            # Reusable components
├── contexts/              # React contexts for state management
├── hooks/                 # Custom React hooks
├── services/              # API services
├── types/                 # TypeScript type definitions
└── data/                  # Mock data and constants
```

## Key Technologies

- **Expo Router**: File-based routing system
- **React Native**: Cross-platform mobile development
- **TypeScript**: Type-safe JavaScript
- **Google Places API**: Location data and search
- **Google Geocoding API**: Address to coordinate conversion
- **Expo Location**: Device location services
- **Lucide React Native**: Beautiful icons

## Configuration

### Environment Variables

The app uses the following environment variables:

- `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY`: Your Google Places API key (should have HTTP referrer restrictions)
- `EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY`: Your Google Geoc oding API key (should have NO application restrictions)

### App Configuration

Key configuration files:
- `app.json`: Expo app configuration
- `tsconfig.json`: TypeScript configuration
- `package.json`: Dependencies and scripts

## Features in Detail

### Search Functionality
- Keyword-based search for specific types of places
- Category filtering (food, parks, entertainment, etc.)
- Distance-based filtering
- Current location or custom location search

### Location Services
- Automatic location detection
- Manual location entry (requires Geocoding API)
- Distance calculations
- Address geocoding

### User Experience
- Smooth animations and transitions
- Responsive design for all screen sizes
- Offline-capable with mock data fallback
- Error handling and loading states

## API Key Security

### Development Environment
- Places API keys are restricted by HTTP referrer for security
- Geocoding API keys cannot use referrer restrictions (API limitation)
- Development environments require specific referrer patterns
- The app will show helpful error messages if restrictions are misconfigured

### Production Environment
- Always restrict Places API keys to your production domains
- Use separate unrestricted keys for Geocoding API
- Never expose unrestricted API keys in client-side code
- Monitor API usage in Google Cloud Console

### Best Practices
- Use separate API keys for Places and Geocoding APIs
- Restrict Places API key with HTTP referrers
- Leave Geocoding API key unrestricted (required by Google)
- Monitor usage and set quotas to prevent unexpected charges

## Deployment

The app is configured for deployment on Bolt Hosting and other platforms:

### Bolt Hosting Deployment
- Configured with server output for API routes
- Automatic domain configuration
- Built-in SSL and CDN

### Other Web Deployment Options
- Netlify
- Vercel
- Any hosting service that supports Node.js

### Mobile Deployment
- Expo Application Services (EAS)
- App Store (iOS)
- Google Play Store (Android)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.

## Contact Information

If you have any questions about this Privacy Policy, please contact us at:
- Email: support.datingplaces@1tr.app