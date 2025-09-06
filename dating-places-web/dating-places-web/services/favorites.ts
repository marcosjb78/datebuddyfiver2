import { supabase } from '@/lib/supabase';
import { Location } from '@/types';

export interface FavoriteLocation extends Location {
  favoriteId: string;
  createdAt: string;
}

class FavoritesService {
  private static instance: FavoritesService;

  public static getInstance(): FavoritesService {
    if (!FavoritesService.instance) {
      FavoritesService.instance = new FavoritesService();
    }
    return FavoritesService.instance;
  }

  private constructor() {}

  // Get all favorites for the current user
  async getFavorites(userId: string): Promise<FavoriteLocation[]> {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching favorites:', error);
        throw new Error('Failed to load favorites');
      }

      return data.map(favorite => ({
        ...favorite.location_data,
        favoriteId: favorite.id,
        createdAt: favorite.created_at,
      }));
    } catch (error) {
      console.error('Error in getFavorites:', error);
      throw error;
    }
  }

  // Add a location to favorites
  async addToFavorites(userId: string, location: Location): Promise<FavoriteLocation> {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .insert({
          user_id: userId,
          location_id: location.id,
          location_data: location,
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          throw new Error('This location is already in your favorites');
        }
        console.error('Error adding to favorites:', error);
        throw new Error('Failed to add to favorites');
      }

      return {
        ...data.location_data,
        favoriteId: data.id,
        createdAt: data.created_at,
      };
    } catch (error) {
      console.error('Error in addToFavorites:', error);
      throw error;
    }
  }

  // Remove a location from favorites
  async removeFromFavorites(userId: string, locationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('location_id', locationId);

      if (error) {
        console.error('Error removing from favorites:', error);
        throw new Error('Failed to remove from favorites');
      }
    } catch (error) {
      console.error('Error in removeFromFavorites:', error);
      throw error;
    }
  }

  // Check if a location is favorited
  async isFavorite(userId: string, locationId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', userId)
        .eq('location_id', locationId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found" error
        console.error('Error checking favorite status:', error);
        return false;
      }

      return !!data;
    } catch (error) {
      console.error('Error in isFavorite:', error);
      return false;
    }
  }

  // Get favorites count for user
  async getFavoritesCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (error) {
        console.error('Error getting favorites count:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error in getFavoritesCount:', error);
      return 0;
    }
  }

  // Listen to favorites changes for real-time updates
  subscribeFavoritesChanges(userId: string, callback: (favorites: FavoriteLocation[]) => void) {
    const subscription = supabase
      .channel('favorites_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'favorites',
          filter: `user_id=eq.${userId}`,
        },
        async () => {
          // Refetch favorites when changes occur
          try {
            const favorites = await this.getFavorites(userId);
            callback(favorites);
          } catch (error) {
            console.error('Error refetching favorites after change:', error);
          }
        }
      )
      .subscribe();

    return subscription;
  }
}

export const favoritesService = FavoritesService.getInstance();