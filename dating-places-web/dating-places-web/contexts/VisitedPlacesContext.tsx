import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Location } from '@/types';
import { visitedPlacesService, VisitedPlace } from '@/services/visitedPlaces';
import { useUser } from './UserContext';

interface VisitedPlacesContextType {
  visitedPlaces: VisitedPlace[];
  loading: boolean;
  markAsVisited: (location: Location) => Promise<void>;
  removeFromVisited: (locationId: string) => Promise<void>;
  isVisited: (locationId: string) => boolean;
  visitedCount: number;
  error: string | null;
}

const VisitedPlacesContext = createContext<VisitedPlacesContextType | undefined>(undefined);

export function VisitedPlacesProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [visitedPlaces, setVisitedPlaces] = useState<VisitedPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load visited places when user changes
  useEffect(() => {
    if (user) {
      loadVisitedPlaces();
      
      // Subscribe to real-time changes
      const subscription = visitedPlacesService.subscribeVisitedChanges(
        user.id,
        (updatedVisitedPlaces) => {
          setVisitedPlaces(updatedVisitedPlaces);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Clear visited places when user logs out
      setVisitedPlaces([]);
      setError(null);
      setLoading(false);
    }
  }, [user]);

  const loadVisitedPlaces = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    
    try {
      const userVisitedPlaces = await visitedPlacesService.getVisitedPlaces(user.id);
      setVisitedPlaces(userVisitedPlaces);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load visited places';
      setError(errorMessage);
      console.error('Error loading visited places:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsVisited = async (location: Location): Promise<void> => {
    if (!user) {
      throw new Error('You must be signed in to mark places as visited');
    }

    setError(null);

    try {
      const visitedPlace = await visitedPlacesService.markAsVisited(user.id, location);
      
      // Update local state optimistically
      setVisitedPlaces(prev => {
        const existing = prev.find(v => v.id === location.id);
        if (existing) {
          // Update existing visited place
          return prev.map(v => v.id === location.id ? visitedPlace : v);
        } else {
          // Add new visited place
          return [visitedPlace, ...prev];
        }
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to mark as visited';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const removeFromVisited = async (locationId: string): Promise<void> => {
    if (!user) {
      throw new Error('You must be signed in to remove visited places');
    }

    setError(null);

    // Optimistically remove from local state first for instant UI update
    const originalVisitedPlaces = visitedPlaces;
    setVisitedPlaces(prev => prev.filter(v => v.id !== locationId));

    try {
      await visitedPlacesService.removeFromVisited(user.id, locationId);
    } catch (err) {
      // Restore the original visited places on error
      setVisitedPlaces(originalVisitedPlaces);
      
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove from visited places';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const isVisited = (locationId: string): boolean => {
    return visitedPlaces.some(visited => visited.id === locationId);
  };

  const visitedCount = visitedPlaces.length;

  return (
    <VisitedPlacesContext.Provider value={{
      visitedPlaces,
      loading,
      markAsVisited,
      removeFromVisited,
      isVisited,
      visitedCount,
      error,
    }}>
      {children}
    </VisitedPlacesContext.Provider>
  );
}

export function useVisitedPlaces() {
  const context = useContext(VisitedPlacesContext);
  if (context === undefined) {
    throw new Error('useVisitedPlaces must be used within a VisitedPlacesProvider');
  }
  return context;
}