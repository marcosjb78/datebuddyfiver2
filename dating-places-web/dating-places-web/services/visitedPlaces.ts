import { supabase } from '@/lib/supabase';
import { Location } from '@/types';

export interface VisitedPlace extends Location {
  visitedId: string;
  visitedAt: string;
  visitCount: number;
}

class VisitedPlacesService {
  private static instance: VisitedPlacesService;

  public static getInstance(): VisitedPlacesService {
    if (!VisitedPlacesService.instance) {
      VisitedPlacesService.instance = new VisitedPlacesService();
    }
    return VisitedPlacesService.instance;
  }

  private constructor() {}

  // Get all visited places for the current user
  async getVisitedPlaces(userId: string): Promise<VisitedPlace[]> {
    try {
      const { data, error } = await supabase
        .from('visited_places')
        .select('*')
        .eq('user_id', userId)
        .order('visited_at', { ascending: false });

      if (error) {
        console.error('Error fetching visited places:', error);
        throw new Error('Failed to load visited places');
      }

      return data.map(visited => ({
        ...visited.location_data,
        visitedId: visited.id,
        visitedAt: visited.visited_at,
        visitCount: visited.visit_count,
      }));
    } catch (error) {
      console.error('Error in getVisitedPlaces:', error);
      throw error;
    }
  }

  // Mark a location as visited
  async markAsVisited(userId: string, location: Location): Promise<VisitedPlace> {
    try {
      // Check if already visited
      const { data: existing, error: checkError } = await supabase
        .from('visited_places')
        .select('*')
        .eq('user_id', userId)
        .eq('location_id', location.id)
        .maybeSingle();

      if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is "not found" error
        console.error('Error checking visited status:', checkError);
        throw new Error('Failed to check visited status');
      }

      if (existing) {
        // Increment visit count
        const { data, error } = await supabase
          .from('visited_places')
          .update({
            visit_count: existing.visit_count + 1,
            visited_at: new Date().toISOString(),
            location_data: location, // Update location data in case it changed
          })
          .eq('id', existing.id)
          .select()
          .single();

        if (error) {
          console.error('Error updating visit count:', error);
          throw new Error('Failed to update visit count');
        }

        return {
          ...data.location_data,
          visitedId: data.id,
          visitedAt: data.visited_at,
          visitCount: data.visit_count,
        };
      } else {
        // Create new visited place record
        const { data, error } = await supabase
          .from('visited_places')
          .insert({
            user_id: userId,
            location_id: location.id,
            location_data: location,
            visited_at: new Date().toISOString(),
            visit_count: 1,
          })
          .select()
          .single();

        if (error) {
          console.error('Error marking as visited:', error);
          throw new Error('Failed to mark as visited');
        }

        return {
          ...data.location_data,
          visitedId: data.id,
          visitedAt: data.visited_at,
          visitCount: data.visit_count,
        };
      }
    } catch (error) {
      console.error('Error in markAsVisited:', error);
      throw error;
    }
  }

  // Get visited places count for user
  async getVisitedCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('visited_places')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (error) {
        console.error('Error getting visited count:', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      console.error('Error in getVisitedCount:', error);
      return 0;
    }
  }

  // Check if a location has been visited
  async isVisited(userId: string, locationId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('visited_places')
        .select('id')
        .eq('user_id', userId)
        .eq('location_id', locationId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found" error
        console.error('Error checking visited status:', error);
        return false;
      }

      return !!data;
    } catch (error) {
      console.error('Error in isVisited:', error);
      return false;
    }
  }

  // Remove a location from visited places
  async removeFromVisited(userId: string, locationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('visited_places')
        .delete()
        .eq('user_id', userId)
        .eq('location_id', locationId);

      if (error) {
        console.error('Error removing from visited:', error);
        throw new Error('Failed to remove from visited places');
      }
    } catch (error) {
      console.error('Error in removeFromVisited:', error);
      throw error;
    }
  }

  // Listen to visited places changes for real-time updates
  subscribeVisitedChanges(userId: string, callback: (visitedPlaces: VisitedPlace[]) => void) {
    const subscription = supabase
      .channel('visited_places_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visited_places',
          filter: `user_id=eq.${userId}`,
        },
        async () => {
          // Refetch visited places when changes occur
          try {
            const visitedPlaces = await this.getVisitedPlaces(userId);
            callback(visitedPlaces);
          } catch (error) {
            console.error('Error refetching visited places after change:', error);
          }
        }
      )
      .subscribe();

    return subscription;
  }
}

export const visitedPlacesService = VisitedPlacesService.getInstance();