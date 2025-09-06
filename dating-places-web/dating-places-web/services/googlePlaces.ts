import {
  GooglePlacesResponse,
  GooglePlace,
  Location,
  LocationCoordinates,
  PlacesSearchRequest,
  GooglePhoto,
} from '@/types';
import Constants from 'expo-constants';

// Store API keys in memory for runtime updates
let runtimePlacesApiKey: string | undefined = undefined;
let runtimeGeocodingApiKey: string | undefined = undefined;

const getPlacesApiKey = (): string | undefined => {
  // First check if we have a runtime API key (set through UI)
  if (runtimePlacesApiKey) {
    return runtimePlacesApiKey;
  }

  // Try to get from Expo Constants (works in both dev and production)
  const constantsKey =
    Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (constantsKey && constantsKey !== 'your_google_places_api_key_here') {
    return constantsKey;
  }

  // For web, try multiple ways to access the environment variable
  if (typeof window !== 'undefined') {
    const envKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
    if (envKey && envKey !== 'your_google_places_api_key_here') {
      return envKey;
    }

    const windowEnv = (window as any).__ENV__;
    if (windowEnv?.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY) {
      return windowEnv.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
    }

    const globalConfig = (window as any).__EXPO_CONFIG__;
    if (globalConfig?.extra?.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY) {
      return globalConfig.extra.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
    }
  }

  // Fall back to environment variable for native
  const envKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (envKey && envKey !== 'your_google_places_api_key_here') {
    return envKey;
  }

  return undefined;
};

const getGeocodingApiKey = (): string | undefined => {
  // First check if we have a runtime API key (set through UI)
  if (runtimeGeocodingApiKey) {
    return runtimeGeocodingApiKey;
  }

  // Try to get from Expo Constants (works in both dev and production)
  const constantsKey =
    Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY;
  if (constantsKey && constantsKey !== 'your_google_geocoding_api_key_here') {
    return constantsKey;
  }

  // For web, try multiple ways to access the environment variable
  if (typeof window !== 'undefined') {
    const envKey = process.env.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY;
    if (envKey && envKey !== 'your_google_geocoding_api_key_here') {
      return envKey;
    }

    const windowEnv = (window as any).__ENV__;
    if (windowEnv?.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY) {
      return windowEnv.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY;
    }

    const globalConfig = (window as any).__EXPO_CONFIG__;
    if (globalConfig?.extra?.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY) {
      return globalConfig.extra.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY;
    }
  }

  // Fall back to environment variable for native
  const envKey = process.env.EXPO_PUBLIC_GOOGLE_GEOCODING_API_KEY;
  if (envKey && envKey !== 'your_google_geocoding_api_key_here') {
    return envKey;
  }

  // Fallback to Places API key if no separate Geocoding key is provided
  if (runtimePlacesApiKey) {
    return runtimePlacesApiKey;
  }

  const placesConstantsKey =
    Constants.expoConfig?.extra?.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (
    placesConstantsKey &&
    placesConstantsKey !== 'your_google_places_api_key_here'
  ) {
    return placesConstantsKey;
  }

  if (typeof window !== 'undefined') {
    const placesEnvKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
    if (placesEnvKey && placesEnvKey !== 'your_google_places_api_key_here') {
      return placesEnvKey;
    }

    const windowEnv = (window as any).__ENV__;
    if (windowEnv?.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY) {
      return windowEnv.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
    }

    const globalConfig = (window as any).__EXPO_CONFIG__;
    if (globalConfig?.extra?.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY) {
      return globalConfig.extra.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
    }
  }

  const placesEnvKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (placesEnvKey && placesEnvKey !== 'your_google_places_api_key_here') {
    return placesEnvKey;
  }

  return undefined;
};

const PLACES_API_BASE_URL = 'https://places.googleapis.com/v1/places';
const GEOCODING_API_BASE_URL =
  'https://maps.googleapis.com/maps/api/geocode/json';

// Google Places API maximum radius in meters
const MAX_RADIUS_METERS = 50000;

// Enhanced category mapping for Google Places types with more specific searches
const CATEGORY_TYPE_MAPPING: Record<string, string[]> = {
  fast_food: [
    'restaurant',
    'meal_takeaway',
    'meal_delivery',
    'cafe',
    'bar',
    'bakery',
    'food',
    'fast_food',
    'pizza_restaurant',
    'sandwich_shop',
    'hamburger_restaurant',
    'american_restaurant',
    'mexican_restaurant',
    'chinese_restaurant',
    'italian_restaurant',
  ],
  parks: [
    'park',
    'tourist_attraction',
    'natural_feature',
    'campground',
    'zoo',
    'botanical_garden',
    'hiking_area',
    'national_park',
    'state_park',
    'recreation_area',
  ],
  picnics: [
    'park',
    'picnic_ground',
    'recreation_area',
    'campground',
    'tourist_attraction',
    'natural_feature',
    'state_park',
    'national_park',
  ],
  activities: [
    'amusement_park',
    'aquarium',
    'art_gallery',
    'bowling_alley',
    'gym',
    'spa',
    'tourist_attraction',
    'recreation_center',
    'sports_complex',
    'mini_golf',
    'escape_room',
    'arcade',
  ],
  beaches: [
    'natural_feature',
    'tourist_attraction',
    'park',
    'beach',
    'waterfront',
    'coastal_feature',
  ],
  waterfronts: [
    'natural_feature',
    'tourist_attraction',
    'marina',
    'pier',
    'waterfront',
    'lake',
    'river',
    'harbor',
  ],
  shopping: [
    'shopping_mall',
    'store',
    'clothing_store',
    'book_store',
    'jewelry_store',
    'shoe_store',
    'department_store',
    'electronics_store',
    'furniture_store',
  ],
  markets: [
    'market',
    'farmers_market',
    'flea_market',
    'grocery_store',
    'supermarket',
    'food_market',
    'outdoor_market',
  ],
  entertainment: [
    'movie_theater',
    'night_club',
    'amusement_park',
    'bowling_alley',
    'casino',
    'tourist_attraction',
    'performing_arts_theater',
    'concert_hall',
    'comedy_club',
    'live_music_venue',
  ],
  museums: [
    'museum',
    'art_gallery',
    'history_museum',
    'science_museum',
    'art_museum',
    'cultural_center',
    'exhibition_center',
    'planetarium',
  ],
  // New romantic categories
  romantic_restaurants: [
    'restaurant',
    'fine_dining_restaurant',
    'french_restaurant',
    'italian_restaurant',
    'seafood_restaurant',
    'steakhouse',
    'wine_bar',
    'cocktail_bar',
  ],
  rooftop_hangouts: [
    'bar',
    'rooftop_bar',
    'cocktail_bar',
    'restaurant',
    'lounge',
    'sky_bar',
  ],
  waterfront_dining: [
    'restaurant',
    'seafood_restaurant',
    'waterfront_restaurant',
    'marina',
    'pier',
    'lakefront_restaurant',
  ],
  outdoor_dining: [
    'restaurant',
    'cafe',
    'bistro',
    'patio_restaurant',
    'garden_restaurant',
    'outdoor_seating',
  ],
  sunset_spots: [
    'tourist_attraction',
    'scenic_lookout',
    'park',
    'beach',
    'waterfront',
    'observation_deck',
    'viewpoint',
  ],
  best_picnics: [
    'park',
    'picnic_ground',
    'recreation_area',
    'botanical_garden',
    'lakefront',
    'riverside',
  ],
  best_lookout_points: [
    'tourist_attraction',
    'scenic_lookout',
    'observation_deck',
    'viewpoint',
    'overlook',
    'mountain_peak',
  ],
  drive_in_movies: [
    'movie_theater',
    'drive_in_theater',
    'outdoor_movie',
    'entertainment',
  ],
  lake_riverside_walks: [
    'park',
    'walking_trail',
    'hiking_area',
    'lakefront',
    'riverside',
    'waterfront',
  ],
  romantic_walks: [
    'park',
    'botanical_garden',
    'walking_trail',
    'historic_district',
    'waterfront',
    'scenic_area',
  ],
  nighttime_date_spots: [
    'bar',
    'night_club',
    'cocktail_bar',
    'wine_bar',
    'lounge',
    'rooftop_bar',
    'live_music_venue',
  ],
  romantic_boat_rides: [
    'marina',
    'boat_rental',
    'harbor',
    'yacht_club',
    'ferry_terminal',
    'cruise_terminal',
  ],
  slow_dance_places: [
    'ballroom',
    'dance_studio',
    'wedding_venue',
    'event_venue',
    'live_music_venue',
  ],
  jazz_piano_bars: [
    'jazz_club',
    'piano_bar',
    'live_music_venue',
    'cocktail_bar',
    'wine_bar',
    'lounge',
  ],
};

// Enhanced search queries for each category - made more specific
const CATEGORY_SEARCH_QUERIES: Record<string, string[]> = {
  fast_food: ['fast food', 'quick service restaurants', 'casual dining'],
  parks: ['parks', 'nature areas', 'botanical gardens'],
  picnics: ['picnic areas', 'picnic grounds', 'outdoor dining areas'],
  activities: [
    'recreational activities',
    'entertainment centers',
    'fun activities',
  ],
  beaches: ['beaches', 'beach access', 'coastal beaches'],
  waterfronts: ['waterfront', 'marina', 'lakefront'],
  shopping: ['shopping', 'retail stores', 'shopping centers'],
  markets: ['markets', 'farmers markets', 'local markets'],
  entertainment: ['entertainment', 'theaters', 'live entertainment'],
  museums: ['museums', 'art galleries', 'cultural museums'],
  // New romantic category search queries
  romantic_restaurants: [
    'romantic restaurants',
    'fine dining',
    'intimate restaurants',
  ],
  rooftop_hangouts: ['rooftop bars', 'rooftop restaurants', 'sky lounges'],
  waterfront_dining: [
    'waterfront restaurants',
    'lakefront dining',
    'riverside restaurants',
  ],
  outdoor_dining: ['outdoor dining', 'patio restaurants', 'garden restaurants'],
  sunset_spots: [
    'sunset viewpoints',
    'scenic overlooks',
    'sunset watching places',
  ],
  best_picnics: ['picnic places', 'picnic areas', 'outdoor picnic locations'],
  best_lookout_points: [
    'scenic viewpoints',
    'observation decks',
    'lookout points',
  ],
  drive_in_movies: ['drive-in theaters', 'outdoor movies', 'drive-in cinema'],
  lake_riverside_walks: [
    'lakefront walks',
    'riverside trails',
    'waterfront walking paths',
  ],
  romantic_walks: [
    'romantic walking places',
    'scenic walks',
    'romantic trails',
  ],
  nighttime_date_spots: [
    'nightlife',
    'evening entertainment',
    'night date places',
  ],
  romantic_boat_rides: ['boat tours', 'romantic cruises', 'boat rentals'],
  slow_dance_places: ['dance venues', 'ballrooms', 'dancing places'],
  jazz_piano_bars: ['jazz clubs', 'piano bars', 'live jazz music'],
};

// Price level mapping
const PRICE_LEVEL_MAPPING: Record<string, number> = {
  PRICE_LEVEL_FREE: 0,
  PRICE_LEVEL_INEXPENSIVE: 25,
  PRICE_LEVEL_MODERATE: 50,
  PRICE_LEVEL_EXPENSIVE: 75,
  PRICE_LEVEL_VERY_EXPENSIVE: 100,
};

// Default images for categories
const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
  fast_food:
    'https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg?auto=compress&cs=tinysrgb&w=800',
  parks:
    'https://images.pexels.com/photos/1105019/pexels-photo-1105019.jpeg?auto=compress&cs=tinysrgb&w=800',
  picnics:
    'https://images.pexels.com/photos/1387174/pexels-photo-1387174.jpeg?auto=compress&cs=tinysrgb&w=800',
  activities:
    'https://images.pexels.com/photos/2148216/pexels-photo-2148216.jpeg?auto=compress&cs=tinysrgb&w=800',
  beaches:
    'https://images.pexels.com/photos/457882/pexels-photo-457882.jpeg?auto=compress&cs=tinysrgb&w=800',
  waterfronts:
    'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg?auto=compress&cs=tinysrgb&w=800',
  shopping:
    'https://images.pexels.com/photos/1005638/pexels-photo-1005638.jpeg?auto=compress&cs=tinysrgb&w=800',
  markets:
    'https://images.pexels.com/photos/1005638/pexels-photo-1005638.jpeg?auto=compress&cs=tinysrgb&w=800',
  entertainment:
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
  museums:
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
  // New romantic category images
  romantic_restaurants:
    'https://images.pexels.com/photos/941861/pexels-photo-941861.jpeg?auto=compress&cs=tinysrgb&w=800',
  rooftop_hangouts:
    'https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg?auto=compress&cs=tinysrgb&w=800',
  waterfront_dining:
    'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=800',
  outdoor_dining:
    'https://images.pexels.com/photos/1387174/pexels-photo-1387174.jpeg?auto=compress&cs=tinysrgb&w=800',
  sunset_spots:
    'https://images.pexels.com/photos/457882/pexels-photo-457882.jpeg?auto=compress&cs=tinysrgb&w=800',
  best_picnics:
    'https://images.pexels.com/photos/1387174/pexels-photo-1387174.jpeg?auto=compress&cs=tinysrgb&w=800',
  best_lookout_points:
    'https://images.pexels.com/photos/247599/pexels-photo-247599.jpeg?auto=compress&cs=tinysrgb&w=800',
  drive_in_movies:
    'https://images.pexels.com/photos/109669/pexels-photo-109669.jpeg?auto=compress&cs=tinysrgb&w=800',
  lake_riverside_walks:
    'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg?auto=compress&cs=tinysrgb&w=800',
  romantic_walks:
    'https://images.pexels.com/photos/247599/pexels-photo-247599.jpeg?auto=compress&cs=tinysrgb&w=800',
  nighttime_date_spots:
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
  romantic_boat_rides:
    'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg?auto=compress&cs=tinysrgb&w=800',
  slow_dance_places:
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
  jazz_piano_bars:
    'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
};

export class GooglePlacesService {
  private static instance: GooglePlacesService;
  private requestCache: Map<string, { data: any; timestamp: number }> =
    new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache
  private readonly REQUEST_DELAY = 100; // small delay to avoid rate limits

  public static getInstance(): GooglePlacesService {
    if (!GooglePlacesService.instance) {
      GooglePlacesService.instance = new GooglePlacesService();
    }
    return GooglePlacesService.instance;
  }

  private constructor() {}

  public getApiKey(): string | undefined {
    return getPlacesApiKey();
  }

  public getGeocodingApiKey(): string | undefined {
    return getGeocodingApiKey();
  }

  public setApiKey(placesApiKey: string, geocodingApiKey?: string): void {
    runtimePlacesApiKey = placesApiKey;

    if (geocodingApiKey) {
      runtimeGeocodingApiKey = geocodingApiKey;
    } else {
      runtimeGeocodingApiKey = placesApiKey;
    }
  }

  private isValidApiKey(): boolean {
    const placesApiKey = this.getApiKey();
    const geocodingApiKey = this.getGeocodingApiKey();

    if (!placesApiKey) {
      return false;
    }

    if (placesApiKey === 'your_google_places_api_key_here') {
      return false;
    }

    if (placesApiKey.length < 20) {
      return false;
    }

    if (!placesApiKey.startsWith('AIza')) {
      return false;
    }

    // Check geocoding key if it's different from places key
    if (geocodingApiKey && geocodingApiKey !== placesApiKey) {
      if (geocodingApiKey === 'your_google_geocoding_api_key_here') {
        return false;
      }

      if (geocodingApiKey.length < 20) {
        return false;
      }

      if (!geocodingApiKey.startsWith('AIza')) {
        return false;
      }
    }

    return true;
  }

  private isReferrerError(error: any): boolean {
    const errorString =
      typeof error === 'string' ? error : error?.message || '';
    return (
      errorString.includes('API_KEY_HTTP_REFERRER_BLOCKED') ||
      errorString.includes('Requests from referer') ||
      errorString.includes('are blocked') ||
      errorString.includes('PERMISSION_DENIED')
    );
  }

  private getCurrentReferrer(): string {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'unknown-referrer';
  }

  private getCacheKey(endpoint: string, body: any): string {
    return `${endpoint}-${JSON.stringify(body)}`;
  }

  private getFromCache(key: string): any | null {
    const cached = this.requestCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    return null;
  }

  private setCache(key: string, data: any): void {
    this.requestCache.set(key, { data, timestamp: Date.now() });

    // Clean old cache entries
    if (this.requestCache.size > 100) {
      const now = Date.now();
      for (const [k, v] of this.requestCache.entries()) {
        if (now - v.timestamp > this.CACHE_DURATION) {
          this.requestCache.delete(k);
        }
      }
    }
  }

  private async makeRequest(endpoint: string, body: any): Promise<any> {
    if (!this.isValidApiKey()) {
      throw new Error(
        'Google Places API key not configured properly. Please add your API key to search for real places.'
      );
    }

    // Check cache first
    const cacheKey = this.getCacheKey(endpoint, body);
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    const apiKey = this.getApiKey()!;

    try {
      const response = await fetch(`${PLACES_API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.priceLevel,places.businessStatus,places.types,places.photos,places.currentOpeningHours,places.websiteUri,places.nationalPhoneNumber,places.editorialSummary',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();

        // Check if this is a referrer restriction error
        if (response.status === 403 && this.isReferrerError(errorText)) {
          const currentReferrer = this.getCurrentReferrer();
          throw new Error(`🔒 API Key Referrer Restriction Error

Your Google Places API key is blocking requests from this production environment.

CURRENT REFERRER: ${currentReferrer}

TO FIX THIS ISSUE:
1. Go to Google Cloud Console → APIs & Services → Credentials
2. Click on your API key
3. Under "Application restrictions", select "HTTP referrers (web sites)"
4. Add these EXACT referrer patterns:

   • localhost:*
   • *.webcontainer-api.io/*
   • *.local-credentialless.webcontainer-api.io/*
   • *--8081--*.local-credentialless.webcontainer-api.io/*
   • datingplaces.1tr.app/*
   • https://datingplaces.1tr.app/*
   • ${currentReferrer}/*

5. Save and wait 2-3 minutes for changes to take effect

The production domain "${currentReferrer}" must be added to your API key restrictions.`);
        }

        throw new Error(
          `Google Places API Error: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      const data = await response.json();

      // Cache the response
      this.setCache(cacheKey, data);

      return data;
    } catch (error) {
      if (this.isReferrerError(error)) {
        const currentReferrer = this.getCurrentReferrer();
        throw new Error(`🔒 API Key Configuration Issue

Your Google Places API key needs to be configured to allow requests from this production environment.

CURRENT DOMAIN: ${currentReferrer}

QUICK FIX:
1. Open Google Cloud Console
2. Go to APIs & Services → Credentials  
3. Select your API key
4. Add these referrer patterns:
   • localhost:*
   • *.webcontainer-api.io/*
   • *.local-credentialless.webcontainer-api.io/*
   • *--8081--*.local-credentialless.webcontainer-api.io/*
   • datingplaces.1tr.app/*
   • https://datingplaces.1tr.app/*
   • ${currentReferrer}/*

Need help? Check the API Key Setup guide in the app.`);
      }

      throw error;
    }
  }

  // GET helper specifically for single place details (requires field mask header)
  private async makeGetPlace(
    endpoint: string,
    fieldMask: string
  ): Promise<any> {
    if (!this.isValidApiKey()) {
      throw new Error(
        'Google Places API key not configured properly. Please add your API key to search for real places.'
      );
    }

    const apiKey = this.getApiKey()!;

    try {
      const response = await fetch(`${PLACES_API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': fieldMask,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 403 && this.isReferrerError(errorText)) {
          const currentReferrer = this.getCurrentReferrer();
          throw new Error(
            `🔒 API Key Referrer Restriction Error\n\nCURRENT REFERRER: ${currentReferrer}\n\nEnsure this referrer is allowed in your API key restrictions.`
          );
        }
        throw new Error(
          `Google Places API Error: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      return await response.json();
    } catch (error) {
      if (this.isReferrerError(error)) {
        const currentReferrer = this.getCurrentReferrer();
        throw new Error(
          `🔒 API Key Configuration Issue\n\nCURRENT DOMAIN: ${currentReferrer}\n\nAdd this domain to your API key referrer restrictions.`
        );
      }
      throw error;
    }
  }

  // Geocoding function to convert address to coordinates with caching
  private async geocodeAddress(
    address: string
  ): Promise<LocationCoordinates | null> {
    if (!this.isValidApiKey()) {
      throw new Error('Google Places API key not configured properly.');
    }

    // Check cache first
    const cacheKey = `geocode-${address}`;
    const cached = this.getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    const geocodingApiKey = this.getGeocodingApiKey()!;
    const encodedAddress = encodeURIComponent(address);
    const geocodingUrl = `${GEOCODING_API_BASE_URL}?address=${encodedAddress}&key=${geocodingApiKey}`;

    try {
      const response = await fetch(geocodingUrl);

      if (!response.ok) {
        const errorText = await response.text();

        if (response.status === 403) {
          if (
            errorText.includes(
              'API keys with referer restrictions cannot be used with this API'
            )
          ) {
            throw new Error(`🔧 Geocoding API Referrer Restriction Issue

The Geocoding API doesn't support HTTP referrer restrictions. You need a separate API key for geocoding.

SOLUTION:
1. Create a NEW API key in Google Cloud Console
2. For this NEW key, set "Application restrictions" to "None" (or use IP restrictions if server-side)
3. Under "API restrictions", enable only "Geocoding API"
4. Use this unrestricted key specifically for geocoding requests

Your existing Places API key can keep its referrer restrictions.

ALTERNATIVE: Use server-side geocoding with IP restrictions instead of client-side with referrer restrictions.`);
          } else if (
            errorText.includes('Geocoding API') ||
            errorText.includes('SERVICE_DISABLED')
          ) {
            throw new Error(`🔧 Geocoding API Not Enabled

The Geocoding API is not enabled for your Google Cloud Project. This API is required to convert addresses, ZIP codes, and city names into coordinates.

TO FIX THIS ISSUE:
1. Go to Google Cloud Console → APIs & Services → Library
2. Search for "Geocoding API"
3. Click on "Geocoding API" and press "Enable"
4. Wait a few minutes for the API to be activated

Without the Geocoding API, you can only search using your current location, not custom locations like ZIP codes or addresses.`);
          }
        }

        throw new Error(
          `Geocoding failed: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      const data = await response.json();

      if (data.status === 'REQUEST_DENIED') {
        if (data.error_message && data.error_message.includes('API key')) {
          throw new Error(`🔧 Geocoding API Access Denied

Your API key doesn't have access to the Geocoding API, or the API is not enabled.

TO FIX THIS ISSUE:
1. Go to Google Cloud Console → APIs & Services → Library
2. Search for "Geocoding API" and enable it
3. Go to APIs & Services → Credentials
4. Click on your API key
5. Under "API restrictions", ensure "Geocoding API" is selected
6. Save and wait 2-3 minutes

Error details: ${data.error_message}`);
        } else {
          throw new Error(
            `🔧 Geocoding API Request Denied: ${
              data.error_message || 'Unknown error'
            }`
          );
        }
      }

      if (data.status === 'ZERO_RESULTS') {
        throw new Error(`Location not found: "${address}". Please try:

• A more specific location (e.g., "New York, NY" instead of just "New York")
• A different ZIP code or postal code
• A nearby city or landmark
• Check the spelling of the location

Examples that work well:
• "10001" (ZIP code)
• "Los Angeles, CA"
• "Times Square, New York"
• "Miami Beach, FL"`);
      }

      if (data.status === 'OVER_QUERY_LIMIT') {
        throw new Error(`⚠️ Geocoding API Quota Exceeded

You've exceeded your daily quota for the Geocoding API. You can:

1. Wait until tomorrow for the quota to reset
2. Increase your quota in Google Cloud Console
3. Use your current location instead of custom locations

For now, try using "Use Current Location" instead of entering a custom location.`);
      }

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        const coordinates = {
          latitude: location.lat,
          longitude: location.lng,
        };

        // Cache the result
        this.setCache(cacheKey, coordinates);

        return coordinates;
      } else {
        throw new Error(
          `Unable to find location: "${address}". Please try a different location like a city, state, or ZIP code.`
        );
      }
    } catch (error) {
      // Re-throw our custom errors
      if (
        error instanceof Error &&
        (error.message.includes('🔒') ||
          error.message.includes('🔧') ||
          error.message.includes('⚠️') ||
          error.message.includes('Location not found:'))
      ) {
        throw error;
      }

      // Handle network errors
      throw new Error(
        `Unable to find location: "${address}". Please check your internet connection and try again, or try a different location like a city, state, or ZIP code.`
      );
    }
  }

  private determineCategory(types: string[]): string {
    // Check each category to see which types match
    for (const [category, categoryTypes] of Object.entries(
      CATEGORY_TYPE_MAPPING
    )) {
      if (types.some((type) => categoryTypes.includes(type))) {
        return category;
      }
    }

    // Default fallback
    return 'activities';
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 3959; // Earth's radius in miles
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private convertGooglePlaceToLocation(
    place: GooglePlace,
    userLocation?: LocationCoordinates,
    category?: string
  ): Location {
    const determinedCategory = category || this.determineCategory(place.types);
    const distance = userLocation
      ? this.calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          place.location.latitude,
          place.location.longitude
        )
      : 0;

    const price = place.priceLevel
      ? PRICE_LEVEL_MAPPING[place.priceLevel] || 50
      : 50;

    // Prioritize Google Photos over category defaults for real images
    const placesApiKey = this.getApiKey();
    let imageUrl =
      CATEGORY_DEFAULT_IMAGES[determinedCategory] ||
      CATEGORY_DEFAULT_IMAGES.activities;

    // Use first Google Photo as main image if available
    if (place.photos && place.photos.length > 0 && placesApiKey) {
      imageUrl = `https://places.googleapis.com/v1/${place.photos[0].name}/media?maxWidthPx=800&key=${placesApiKey}`;
    }

    // Convert Google Photos to our format with CORRECT URLs
    const googlePhotos: GooglePhoto[] =
      place.photos && place.photos.length > 0 && placesApiKey
        ? place.photos.map((photo) => ({
            name: photo.name,
            url: `https://places.googleapis.com/v1/${photo.name}/media?maxWidthPx=800&key=${placesApiKey}`,
            widthPx: photo.widthPx,
            heightPx: photo.heightPx,
          }))
        : [];

    return {
      id: place.id,
      title: place.displayName.text,
      category: determinedCategory,
      description:
        place.editorialSummary?.text ||
        `Discover this amazing ${determinedCategory} spot in your area. Perfect for a memorable date experience.`,
      image: imageUrl,
      price,
      distance: Math.round(distance * 10) / 10,
      rating: place.rating || 4.0,
      address: place.formattedAddress,
      directionsUrl: `https://www.google.com/maps/place/?q=place_id:${place.id}`,
      placeId: place.id,
      coordinates: place.location,
      priceLevel: place.priceLevel
        ? PRICE_LEVEL_MAPPING[place.priceLevel]
        : undefined,
      isOpen: place.currentOpeningHours?.openNow,
      website: place.websiteUri,
      phoneNumber: place.nationalPhoneNumber,
      googlePhotos,
    };
  }

  public async searchPlaces(
    categories: string[],
    userLocation?: LocationCoordinates,
    customLocation?: string,
    maxDistance: number = 25,
    keyword?: string
  ): Promise<Location[]> {
    // Check if we have a valid API key - if not, throw an error
    if (!this.isValidApiKey()) {
      throw new Error(
        'Google Places API key not configured. Please add your API key to search for real places near you.'
      );
    }

    // Determine search location
    let searchLocation: LocationCoordinates;

    if (customLocation && customLocation.trim()) {
      try {
        // Geocode the custom location first
        const geocodedLocation = await this.geocodeAddress(
          customLocation.trim()
        );

        if (!geocodedLocation) {
          throw new Error(
            `Unable to find location: "${customLocation}". Please try a different location like a city, state, or ZIP code.`
          );
        }

        searchLocation = geocodedLocation;
      } catch (error) {
        throw error;
      }
    } else if (userLocation) {
      searchLocation = userLocation;
    } else {
      // Fallback to Birmingham, AL
      searchLocation = { latitude: 33.5186, longitude: -86.8104 };
    }

    try {
      const allResults: Location[] = [];

      // Convert miles to meters for the API radius
      const radiusInMeters = Math.min(maxDistance * 1609.34, MAX_RADIUS_METERS);

      // If keyword is provided, prioritize keyword search
      if (keyword) {
        // Create search request with keyword and location
        const searchRequest: any = {
          textQuery: keyword,
          maxResultCount: 50,
        };

        // Add location bias using the determined search location with USER-SELECTED DISTANCE
        if (customLocation) {
          searchRequest.textQuery = `${keyword} near ${customLocation}`;
        }

        searchRequest.locationBias = {
          circle: {
            center: searchLocation,
            radius: radiusInMeters,
          },
        };

        try {
          const response: GooglePlacesResponse = await this.makeRequest(
            ':searchText',
            searchRequest
          );

          if (response.places && response.places.length > 0) {
            const locations = response.places
              .map((place) =>
                this.convertGooglePlaceToLocation(place, searchLocation)
              )
              .filter((location) => {
                const matchesCategories =
                  categories.length === 0 ||
                  categories.includes(location.category);
                const withinDistance = location.distance <= maxDistance;
                return withinDistance && matchesCategories;
              });

            allResults.push(...locations);
          }
        } catch (error) {
          throw error;
        }
      } else {
        // If no keyword, search by categories with location-specific queries
        const categoriesToSearch =
          categories.length > 0
            ? categories
            : Object.keys(CATEGORY_TYPE_MAPPING);

        for (const category of categoriesToSearch) {
          const searchQueries = CATEGORY_SEARCH_QUERIES[category] || [
            `${category}`,
          ];

          // Try the first search query for each category (most specific)
          const baseQuery = searchQueries[0];

          // Create search request with enhanced queries
          const searchRequest: any = {
            textQuery: baseQuery,
            maxResultCount: 50,
          };

          // Add location bias using the determined search location with USER-SELECTED DISTANCE
          if (customLocation) {
            searchRequest.textQuery = `${baseQuery} near ${customLocation}`;
          }

          searchRequest.locationBias = {
            circle: {
              center: searchLocation,
              radius: radiusInMeters,
            },
          };

          try {
            const response: GooglePlacesResponse = await this.makeRequest(
              ':searchText',
              searchRequest
            );

            if (response.places && response.places.length > 0) {
              const locations = response.places
                .map((place) =>
                  this.convertGooglePlaceToLocation(
                    place,
                    searchLocation,
                    category
                  )
                )
                .filter((location) => {
                  const withinDistance = location.distance <= maxDistance;
                  return withinDistance;
                });

              allResults.push(...locations);
            }
          } catch (error) {
            // If this is a referrer error, throw it immediately instead of continuing
            if (this.isReferrerError(error)) {
              throw error;
            }
          }

          // Add a small delay between requests to avoid rate limiting
          await new Promise((resolve) =>
            setTimeout(resolve, this.REQUEST_DELAY)
          ); // Further reduced delay
        }
      }

      // Remove duplicates and sort by distance
      const uniqueResults = allResults.filter(
        (location, index, self) =>
          index === self.findIndex((l) => l.placeId === location.placeId)
      );

      const finalResults = uniqueResults
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 100);

      return finalResults;
    } catch (error) {
      throw error;
    }
  }

  public async getPlaceDetails(placeId: string): Promise<Location | null> {
    try {
      if (!this.isValidApiKey()) {
        console.warn('No valid API key for place details, returning null');
        return null;
      }
      // For details, use GET and set a field mask for a single place (no 'places.' prefix)
      const fieldMask =
        'id,displayName,formattedAddress,location,rating,userRatingCount,priceLevel,businessStatus,types,photos,currentOpeningHours,websiteUri,nationalPhoneNumber,editorialSummary';
      const response = await this.makeGetPlace(`/${placeId}`, fieldMask);

      if (response) {
        return this.convertGooglePlaceToLocation(response);
      }

      return null;
    } catch (error) {
      console.error('Error getting place details:', error);
      return null;
    }
  }

  public async searchNearbyPlaces(
    location: LocationCoordinates,
    radius: number = 25,
    categories: string[] = [],
    keyword?: string
  ): Promise<Location[]> {
    return this.searchPlaces(categories, location, undefined, radius, keyword);
  }
}

export const googlePlacesService = GooglePlacesService.getInstance();
