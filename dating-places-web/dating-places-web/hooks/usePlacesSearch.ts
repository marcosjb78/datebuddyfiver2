import { useState, useCallback } from 'react';
import { Location, LocationCoordinates } from '@/types';
import { googlePlacesService } from '@/services/googlePlaces';

interface SearchParams {
  categories: string[];
  userLocation?: LocationCoordinates;
  customLocation?: string;
  maxDistance: number;
  keyword?: string;
}

export function usePlacesSearch() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Location[]>([]);

  const searchPlaces = useCallback(async (params: SearchParams): Promise<Location[]> => {
    console.log('usePlacesSearch: Starting search with params:', params);
    
    setIsLoading(true);
    setError(null);

    try {
      // Use the Google Places service directly
      const places = await googlePlacesService.searchPlaces(
        params.categories,
        params.userLocation,
        params.customLocation,
        params.maxDistance,
        params.keyword
      );

      console.log('usePlacesSearch: Search completed, found', places.length, 'places');
      setResults(places);
      return places;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search places';
      console.error('usePlacesSearch: Search error:', err);
      setError(errorMessage);
      
      // Return empty array on error
      setResults([]);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    searchPlaces,
    isLoading,
    error,
    results,
    clearResults,
    clearError,
  };
}