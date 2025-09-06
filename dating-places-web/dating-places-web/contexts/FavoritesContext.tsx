import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Location } from '@/types';
import { favoritesService, FavoriteLocation } from '@/services/favorites';
import { useUser } from './UserContext';

interface FavoritesContextType {
  favorites: Location[];
  loading: boolean;
  addToFavorites: (location: Location) => Promise<void>;
  removeFromFavorites: (locationId: string) => Promise<void>;
  isFavorite: (locationId: string) => boolean;
  favoritesCount: number;
  error: string | null;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [favorites, setFavorites] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load favorites when user changes
  useEffect(() => {
    if (user) {
      loadFavorites();
      
      // Subscribe to real-time changes
      const subscription = favoritesService.subscribeFavoritesChanges(
        user.id,
        (updatedFavorites) => {
          setFavorites(updatedFavorites);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Clear favorites when user logs out
      setFavorites([]);
      setError(null);
      setLoading(false);
    }
  }, [user]);

  const loadFavorites = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    
    try {
      const userFavorites = await favoritesService.getFavorites(user.id);
      setFavorites(userFavorites);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load favorites';
      setError(errorMessage);
      console.error('Error loading favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToFavorites = async (location: Location): Promise<void> => {
    if (!user) {
      throw new Error('You must be signed in to add favorites');
    }

    setError(null);

    // Optimistically add to local state first for instant UI update
    const optimisticFavorite: Location = {
      ...location,
      favoriteId: 'temp-' + Date.now(),
      createdAt: new Date().toISOString(),
    } as any;
    
    setFavorites(prev => [optimisticFavorite, ...prev]);

    try {
      const favoriteLocation = await favoritesService.addToFavorites(user.id, location);
      
      // Replace the optimistic favorite with the real one
      setFavorites(prev => prev.map(fav => 
        fav.id === location.id ? favoriteLocation : fav
      ));
    } catch (err) {
      // Remove the optimistic favorite on error
      setFavorites(prev => prev.filter(fav => fav.id !== location.id));
      
      const errorMessage = err instanceof Error ? err.message : 'Failed to add to favorites';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const removeFromFavorites = async (locationId: string): Promise<void> => {
    if (!user) {
      throw new Error('You must be signed in to remove favorites');
    }

    setError(null);

    // Optimistically remove from local state first for instant UI update
    const originalFavorites = favorites;
    setFavorites(prev => prev.filter(fav => fav.id !== locationId));

    try {
      await favoritesService.removeFromFavorites(user.id, locationId);
    } catch (err) {
      // Restore the original favorites on error
      setFavorites(originalFavorites);
      
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove from favorites';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const isFavorite = (locationId: string): boolean => {
    return favorites.some(favorite => favorite.id === locationId);
  };

  const favoritesCount = favorites.length;

  return (
    <FavoritesContext.Provider value={{
      favorites,
      loading,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      favoritesCount,
      error,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}