import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Location } from '@/types';
import { useUser } from './UserContext';

export interface TripItem extends Location {
  tripId: string;
  order: number;
  addedAt: string;
}

export interface TripLocation {
  id: string;
  address: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  isEditable: boolean;
}

interface TripPlannerContextType {
  tripItems: TripItem[];
  startLocation: TripLocation;
  endLocation: TripLocation;
  addToTrip: (location: Location) => void;
  removeFromTrip: (tripId: string) => void;
  reorderTrip: (fromIndex: number, toIndex: number) => void;
  updateStartLocation: (address: string) => void;
  updateEndLocation: (address: string) => void;
  clearTrip: () => void;
  moveItem: (fromIndex: number, toIndex: number) => void;
  getTotalTravelTime: () => string;
  getTotalDistance: () => string;
}

const TripPlannerContext = createContext<TripPlannerContextType | undefined>(undefined);

export function TripPlannerProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [tripItems, setTripItems] = useState<TripItem[]>([]);
  const [startLocation, setStartLocation] = useState<TripLocation>({
    id: 'start',
    address: 'Starting Location',
    coordinates: { latitude: 41.47, longitude: -72.09 }, // Norwich, CT
    isEditable: true,
  });
  const [endLocation, setEndLocation] = useState<TripLocation>({
    id: 'end',
    address: 'Ending Location',
    coordinates: { latitude: 41.47, longitude: -72.09 }, // Norwich, CT
    isEditable: true,
  });

  // Clear trip data when user logs out
  useEffect(() => {
    if (!user) {
      setTripItems([]);
      setStartLocation({
        id: 'start',
        address: 'Starting Location',
        coordinates: { latitude: 41.47, longitude: -72.09 },
        isEditable: true,
      });
      setEndLocation({
        id: 'end',
        address: 'Ending Location',
        coordinates: { latitude: 41.47, longitude: -72.09 },
        isEditable: true,
      });
    }
  }, [user]);

  // Helper function to calculate distance between two coordinates
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Helper function to estimate travel time based on distance
  const estimateTravelTime = (distanceInMiles: number): number => {
    // Average city driving speed: 25 mph (accounting for traffic, stops, etc.)
    const avgSpeedMph = 25;
    return (distanceInMiles / avgSpeedMph) * 60; // Convert to minutes
  };

  // Get all locations in trip order
  const getAllLocationsInOrder = () => {
    const locations = [];
    
    // Add start location
    locations.push({
      address: startLocation.address,
      coordinates: startLocation.coordinates || { latitude: 41.47, longitude: -72.09 }
    });
    
    // Add trip items in order
    tripItems.forEach(item => {
      locations.push({
        address: item.address,
        coordinates: item.coordinates || { latitude: 41.47, longitude: -72.09 }
      });
    });
    
    // Add end location
    locations.push({
      address: endLocation.address,
      coordinates: endLocation.coordinates || { latitude: 41.47, longitude: -72.09 }
    });
    
    return locations;
  };

  const addToTrip = (location: Location) => {
    const tripId = `trip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newTripItem: TripItem = {
      ...location,
      tripId,
      order: tripItems.length + 1, // Will be inserted between start and end
      addedAt: new Date().toISOString(),
    };

    setTripItems(prev => {
      const updated = [...prev, newTripItem];
      // Reorder all items
      return updated.map((item, index) => ({
        ...item,
        order: index + 1,
      }));
    });
  };

  const removeFromTrip = (tripId: string) => {
    setTripItems(prev => {
      const filtered = prev.filter(item => item.tripId !== tripId);
      // Reorder remaining items
      return filtered.map((item, index) => ({
        ...item,
        order: index + 1,
      }));
    });
  };

  const reorderTrip = (fromIndex: number, toIndex: number) => {
    setTripItems(prev => {
      const items = [...prev];
      const [removed] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, removed);
      
      // Update order numbers
      return items.map((item, index) => ({
        ...item,
        order: index + 1,
      }));
    });
  };

  const moveItem = (fromIndex: number, toIndex: number) => {
    reorderTrip(fromIndex, toIndex);
  };

  const updateStartLocation = (address: string) => {
    setStartLocation(prev => ({
      ...prev,
      address,
    }));
  };

  const updateEndLocation = (address: string) => {
    setEndLocation(prev => ({
      ...prev,
      address,
    }));
  };

  const clearTrip = () => {
    setTripItems([]);
  };

  const getTotalTravelTime = () => {
    if (tripItems.length === 0) {
      return '0 mins';
    }
    
    try {
      const locations = getAllLocationsInOrder();
      let totalTravelMinutes = 0;
      
      // Calculate travel time between consecutive locations
      for (let i = 0; i < locations.length - 1; i++) {
        const from = locations[i].coordinates;
        const to = locations[i + 1].coordinates;
        
        if (from && to) {
          const distance = calculateDistance(from.latitude, from.longitude, to.latitude, to.longitude);
          const travelTime = estimateTravelTime(distance);
          totalTravelMinutes += travelTime;
        }
      }
      
      const totalMinutes = Math.round(totalTravelMinutes);
      
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      
      if (hours > 0) {
        return minutes > 0 ? `${hours} hrs ${minutes} mins` : `${hours} hrs`;
      }
      return `${minutes} mins`;
    } catch (error) {
      console.error('Error calculating travel time:', error);
      // Fallback to simple calculation - just travel time between locations
      const estimatedTravelTime = (tripItems.length + 1) * 15; // 15 min travel between each location
      const totalMinutes = estimatedTravelTime;
      
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      
      if (hours > 0) {
        return minutes > 0 ? `${hours} hrs ${minutes} mins` : `${hours} hrs`;
      }
      return `${minutes} mins`;
    }
  };

  const getTotalDistance = () => {
    if (tripItems.length === 0) {
      return '0 miles';
    }
    
    try {
      const locations = getAllLocationsInOrder();
      let totalDistance = 0;
      
      // Calculate distance between consecutive locations
      for (let i = 0; i < locations.length - 1; i++) {
        const from = locations[i].coordinates;
        const to = locations[i + 1].coordinates;
        
        if (from && to) {
          const distance = calculateDistance(from.latitude, from.longitude, to.latitude, to.longitude);
          totalDistance += distance;
        }
      }
      
      const roundedDistance = Math.round(totalDistance * 10) / 10;
      return `${roundedDistance} miles`;
    } catch (error) {
      console.error('Error calculating distance:', error);
      // Fallback calculation using actual trip item distances if available
      let totalMiles = 0;
      
      // Use actual distances from trip items if available
      tripItems.forEach(item => {
        if (item.distance && item.distance > 0) {
          totalMiles += item.distance;
        } else {
          totalMiles += 2; // Minimal fallback for unknown distances
        }
      });
      
      // Add distance to end location (estimate 3 miles average)
      totalMiles += 3;
      
      const roundedDistance = Math.round(totalMiles * 10) / 10;
      return `${roundedDistance} miles`;
    }
  };

  return (
    <TripPlannerContext.Provider value={{
      tripItems,
      startLocation,
      endLocation,
      addToTrip,
      removeFromTrip,
      reorderTrip,
      updateStartLocation,
      updateEndLocation,
      clearTrip,
      moveItem,
      getTotalTravelTime,
      getTotalDistance,
    }}>
      {children}
    </TripPlannerContext.Provider>
  );
}

export function useTripPlanner() {
  const context = useContext(TripPlannerContext);
  if (context === undefined) {
    throw new Error('useTripPlanner must be used within a TripPlannerProvider');
  }
  return context;
}