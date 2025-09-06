export interface Location {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  price: number;
  distance: number;
  rating: number;
  address: string;
  directionsUrl: string;
  placeId?: string;
  coordinates?: LocationCoordinates;
  priceLevel?: number;
  isOpen?: boolean;
  website?: string;
  phoneNumber?: string;
  googlePhotos?: GooglePhoto[];
}

export interface GooglePhoto {
  name: string;
  url: string;
  widthPx: number;
  heightPx: number;
}

export interface SearchFilters {
  distance: number;
  location: 'current' | 'custom';
  customLocation: string;
  categories: string[];
  keyword: string;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface GooglePlacesResponse {
  places: GooglePlace[];
  nextPageToken?: string;
}

export interface GooglePlace {
  id: string;
  displayName: {
    text: string;
    languageCode: string;
  };
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
  rating?: number;
  userRatingCount?: number;
  priceLevel?: 'PRICE_LEVEL_FREE' | 'PRICE_LEVEL_INEXPENSIVE' | 'PRICE_LEVEL_MODERATE' | 'PRICE_LEVEL_EXPENSIVE' | 'PRICE_LEVEL_VERY_EXPENSIVE';
  businessStatus?: string;
  types: string[];
  photos?: Array<{
    name: string;
    widthPx: number;
    heightPx: number;
  }>;
  currentOpeningHours?: {
    openNow: boolean;
  };
  websiteUri?: string;
  nationalPhoneNumber?: string;
  editorialSummary?: {
    text: string;
  };
}

export interface PlacesSearchRequest {
  textQuery?: string;
  locationBias?: {
    circle: {
      center: LocationCoordinates;
      radius: number;
    };
  };
  includedTypes?: string[];
  maxResultCount?: number;
  priceLevel?: string[];
  openNow?: boolean;
}