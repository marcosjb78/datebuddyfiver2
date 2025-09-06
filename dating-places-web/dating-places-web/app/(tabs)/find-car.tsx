import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Car, MapPin, Navigation, RotateCcw, RefreshCw, Target, Zap, TriangleAlert as AlertTriangle } from 'lucide-react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { SubscriptionPrompt } from '@/components/SubscriptionPrompt';
import { SEOHead } from '@/components/SEOHead';

interface SavedLocation {
  latitude: number;
  longitude: number;
  timestamp: string;
  address?: string;
  accuracy?: number;
}

interface LocationAccuracy {
  accuracy: number;
  isHighAccuracy: boolean;
  message: string;
  color: string;
}

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  return distance;
};

export default function FindCarScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user } = useUser();
  const { subscriptionStatus, isFeatureLimited } = useSubscription();
  const [isEnabled, setIsEnabled] = useState(false);
  const [savedLocation, setSavedLocation] = useState<SavedLocation | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location.LocationObject | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isGettingDirections, setIsGettingDirections] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = useState(false);
  const [locationAccuracy, setLocationAccuracy] = useState<LocationAccuracy | null>(null);
  const [isRetryingLocation, setIsRetryingLocation] = useState(false);
  const [locationAttempts, setLocationAttempts] = useState(0);

  useEffect(() => {
    loadSavedLocation();
    
    // Clear saved location when user logs out
    if (!user) {
      setSavedLocation(null);
      setIsEnabled(false);
      setLocationError(null);
    }
  }, []);

  // Clear saved location when user logs out
  useEffect(() => {
    if (!user) {
      setSavedLocation(null);
      setIsEnabled(false);
      setLocationError(null);
    }
  }, [user]);

  const loadSavedLocation = async () => {
    try {
      const saved = await AsyncStorage.getItem('savedCarLocation');
      if (saved) {
        const location = JSON.parse(saved);
        setSavedLocation(location);
        setIsEnabled(true);
      }
    } catch (error) {
      console.error('Error loading saved location:', error);
      setLocationError('Failed to load saved location');
    }
  };

  const getLocationAccuracyInfo = (accuracy: number): LocationAccuracy => {
    if (accuracy <= 5) {
      return {
        accuracy,
        isHighAccuracy: true,
        message: 'Excellent GPS accuracy',
        color: '#10B981' // Green
      };
    } else if (accuracy <= 10) {
      return {
        accuracy,
        isHighAccuracy: true,
        message: 'Very good GPS accuracy',
        color: '#10B981' // Green
      };
    } else if (accuracy <= 20) {
      return {
        accuracy,
        isHighAccuracy: true,
        message: 'Good GPS accuracy',
        color: '#F59E0B' // Yellow
      };
    } else if (accuracy <= 50) {
      return {
        accuracy,
        isHighAccuracy: false,
        message: 'Fair GPS accuracy',
        color: '#F59E0B' // Yellow
      };
    } else {
      return {
        accuracy,
        isHighAccuracy: false,
        message: 'Low GPS accuracy - move to open area',
        color: '#EF4444' // Red
      };
    }
  };

  const getCurrentLocation = async (retryAttempt: number = 0): Promise<Location.LocationObject | null> => {
    if (isLoading && retryAttempt === 0) return null; // Prevent multiple simultaneous requests
    
    try {
      if (retryAttempt === 0) {
        setIsLoading(true);
        setLocationAttempts(0);
        setLocationAccuracy(null);
      } else {
        setIsRetryingLocation(true);
      }
      
      setLocationAttempts(retryAttempt + 1);
      setLocationError(null);
      
      // Check if location services are enabled (skip on web)
      if (Platform.OS !== 'web') {
        const isLocationEnabled = await Location.hasServicesEnabledAsync();
        if (!isLocationEnabled) {
          setLocationError('Location services are disabled. Please enable location services in your device settings.');
          return null;
        }
      }

      // Request permissions (handle differently for web vs mobile)
      if (Platform.OS === 'web') {
        // For web, check if geolocation is available
        if (!navigator.geolocation) {
          setLocationError('Geolocation is not supported by this browser. Please use a modern browser with location support.');
          return null;
        }
        
        // Check if location permission is already granted
        if (navigator.permissions) {
          try {
            const permission = await navigator.permissions.query({ name: 'geolocation' });
            if (permission.state === 'denied') {
              setLocationError('Location access has been denied. Please enable location access in your browser settings and refresh the page.');
              return null;
            }
          } catch (permissionError) {
            console.warn('Could not check geolocation permission:', permissionError);
          }
        }
      } else {
        // For mobile, request permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocationError('Location permission is required to use this feature. Please grant location access in your device settings.');
          return null;
        }
      }

      let location: Location.LocationObject;
      
      if (Platform.OS === 'web') {
        // Use browser geolocation API for web
        location = await new Promise<Location.LocationObject>((resolve, reject) => {
          const options = {
            enableHighAccuracy: true, // Force GPS usage
            timeout: 45000, // Increased timeout for better accuracy
            maximumAge: 1000, // Only accept very fresh location (1 second)
          };
          
          navigator.geolocation.getCurrentPosition(
            (position) => {
              resolve({
                coords: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  altitude: position.coords.altitude,
                  accuracy: position.coords.accuracy,
                  altitudeAccuracy: position.coords.altitudeAccuracy,
                  heading: position.coords.heading,
                  speed: position.coords.speed,
                },
                timestamp: position.timestamp,
              } as Location.LocationObject);
            },
            (error) => {
              let errorMessage = 'Unable to get your current location. ';
              switch (error.code) {
                case error.PERMISSION_DENIED:
                  errorMessage += 'Please allow location access when prompted. You may need to refresh the page and try again.';
                  break;
                case error.POSITION_UNAVAILABLE:
                  errorMessage += 'Location information is unavailable. Try moving to an area with better GPS signal.';
                  break;
                case error.TIMEOUT:
                  errorMessage += 'Location request timed out. Please ensure you have a strong GPS signal and try again.';
                  break;
                default:
                  errorMessage += 'Please ensure location services are enabled in your browser and try again.';
                  break;
              }
              reject(new Error(errorMessage));
            },
            options
          );
        });
      } else {
        // Use Expo Location for mobile
        // Use the highest accuracy settings for maximum precision
        const locationOptions = {
          accuracy: Location.Accuracy.BestForNavigation, // Highest accuracy available
          maximumAge: 2000, // Only accept very fresh location (2 seconds)
          timeout: 45000, // Increased timeout for better accuracy
        };
        
        const locationPromise = Location.getCurrentPositionAsync(locationOptions);

        // Add timeout to prevent hanging
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('Location request timed out. Please ensure you have a strong GPS signal and try again.')), 45000);
        });

        location = await Promise.race([locationPromise, timeoutPromise]);
      }
      
      // Evaluate location accuracy
      const accuracy = location.coords.accuracy || 999;
      const accuracyInfo = getLocationAccuracyInfo(accuracy);
      setLocationAccuracy(accuracyInfo);
      
      console.log('Current location obtained:', {
        coords: location.coords,
        accuracy: accuracy,
        accuracyLevel: accuracyInfo.message
      });
      
      // If accuracy is poor and we haven't retried too many times, try again
      if (!accuracyInfo.isHighAccuracy && retryAttempt < 3) {
        console.log(`Poor accuracy (${accuracy}m), retrying... (attempt ${retryAttempt + 1})`);
        
        // Wait a moment before retrying
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Recursive retry with incremented attempt counter
        return await getCurrentLocation(retryAttempt + 1);
      }
      
      setCurrentLocation(location);
      return location;
    } catch (error) {
      console.error('Error getting current location:', error);
      
      // If this was a retry attempt and we still failed, provide specific guidance
      if (retryAttempt > 0) {
        const errorMessage = Platform.OS === 'web' 
          ? `Unable to get accurate location after ${retryAttempt + 1} attempts. For best results:\n\n• Allow location access in your browser\n• Move to an open area with clear sky view\n• Ensure location services are enabled on your device\n• Wait a moment for GPS to acquire satellites\n• Refresh the page and try again`
          : `Unable to get accurate location after ${retryAttempt + 1} attempts. For best results:\n\n• Move to an open area with clear sky view\n• Ensure location services are enabled\n• Wait a moment for GPS to acquire satellites\n• Try again`;
        setLocationError(errorMessage);
        return null;
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unable to get your current location. Please try again.';
      setLocationError(errorMessage);
      return null;
    } finally {
      if (retryAttempt === 0) {
        setIsLoading(false);
      } else {
        setIsRetryingLocation(false);
      }
    }
  };

  const handleSaveCurrentLocation = async () => {
    // Check if user is logged in first
    if (!user) {
      // Show subscription prompt first, then redirect to auth
      setShowSubscriptionPrompt(true);
      return;
    }

    // Then check subscription status for premium feature
    if (isFeatureLimited('findCar', 1)) {
      setShowSubscriptionPrompt(true);
      return;
    }

    // Always get fresh current location for maximum accuracy
    const freshLocation = await getCurrentLocation();

    if (!freshLocation) {
      // Error message already set by getCurrentLocation
      if (locationError) {
        if (Platform.OS !== 'web') {
          Alert.alert('Location Error', locationError);
        } else {
          // For web, show error in UI (already displayed via locationError state)
          console.error('Location Error:', locationError);
        }
      }
      return;
    }

    try {
      setIsSaving(true);
      setLocationError(null);
      
      // Get the accuracy from the fresh location
      const accuracy = freshLocation.coords.accuracy || 999;
      
      // Get address from coordinates
      let address = '';
      try {
        // Use high accuracy reverse geocoding for better address resolution
        const reverseGeocode = await Location.reverseGeocodeAsync(
          {
            latitude: freshLocation.coords.latitude,
            longitude: freshLocation.coords.longitude,
          },
          Platform.OS === 'web' ? {} : {
            useGoogleMaps: false, // Use native geocoding for better accuracy on mobile
          }
        );
        
        if (reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          // Create more detailed address with street number and name
          const parts = [
            addr.streetNumber,
            addr.street,
            addr.city,
            addr.region
          ].filter(Boolean);
          address = parts.join(', ');
          
          // Add more specific location details if available
          if (addr.name && addr.name !== addr.street) {
            address = `${addr.name}, ${address}`;
          }
        }
      } catch (geocodeError) {
        console.warn('Could not get address:', geocodeError);
        // Fallback to coordinates if address lookup fails
        address = `Lat: ${freshLocation.coords.latitude.toFixed(6)}, Lng: ${freshLocation.coords.longitude.toFixed(6)}`;
      }

      const locationToSave: SavedLocation = {
        latitude: freshLocation.coords.latitude,
        longitude: freshLocation.coords.longitude,
        timestamp: new Date().toISOString(),
        address,
        accuracy,
      };

      await AsyncStorage.setItem('savedCarLocation', JSON.stringify(locationToSave));
      setSavedLocation(locationToSave);
      setIsEnabled(true);

      // Show success message on all platforms
      const accuracyInfo = getLocationAccuracyInfo(accuracy);
      const successMessage = `Your car location has been saved!\n\nAccuracy: ±${accuracy.toFixed(1)}m (${accuracyInfo.message})\nAddress: ${address}`;
      
      if (Platform.OS !== 'web') {
        Alert.alert('Location Saved!', successMessage, [{ text: 'OK' }]);
      } else {
        // For web, you could implement a toast notification or update UI state
        console.log('Location Saved!', successMessage);
        // Clear any previous errors since save was successful
        setLocationError(null);
        setLocationAccuracy(null); // Hide accuracy info after successful save
      }
    } catch (error) {
      console.error('Error saving location:', error);
      const errorMsg = 'Failed to save location. Please try again.';
      setLocationError(errorMsg);
      
      if (Platform.OS !== 'web') {
        Alert.alert('Error', errorMsg);
      } else {
        // Error is already shown via locationError state on web
        console.error('Save Error:', errorMsg);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const findMyCar = async () => {
    // Check if user is logged in first
    if (!user) {
      // Show subscription prompt first, then redirect to auth
      setShowSubscriptionPrompt(true);
      return;
    }

    // Then check subscription status for premium feature
    if (isFeatureLimited('findCar', 1)) {
      setShowSubscriptionPrompt(true);
      return;
    }

    if (!savedLocation) {
      const errorMsg = 'No saved car location found.';
      setLocationError(errorMsg);
      
      if (Platform.OS !== 'web') {
        Alert.alert('Error', errorMsg);
      } else {
        // Error is already shown via locationError state on web
        console.error('Find Car Error:', errorMsg);
      }
      return;
    }

    try {
      setIsGettingDirections(true);
      setLocationError(null);

      // Get current location for directions (simple, no retry logic needed)
      let currentPos: Location.LocationObject | null = null;
      
      if (Platform.OS === 'web') {
        // Use browser geolocation API for web
        if (!navigator.geolocation) {
          throw new Error('Geolocation is not supported by this browser.');
        }
        
        currentPos = await new Promise<Location.LocationObject>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              resolve({
                coords: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  altitude: position.coords.altitude,
                  accuracy: position.coords.accuracy,
                  altitudeAccuracy: position.coords.altitudeAccuracy,
                  heading: position.coords.heading,
                  speed: position.coords.speed,
                },
                timestamp: position.timestamp,
              } as Location.LocationObject);
            },
            (error) => {
              reject(new Error('Unable to get current location for directions. Please ensure location access is enabled.'));
            },
            {
              enableHighAccuracy: false, // Don't need high accuracy for directions
              timeout: 15000,
              maximumAge: 60000, // Accept cached location up to 1 minute old
            }
          );
        });
      } else {
        // For mobile platforms
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          throw new Error('Location permission is required to get directions to your car.');
        }
        
        currentPos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced, // Don't need highest accuracy for directions
          maximumAge: 60000, // Accept cached location up to 1 minute old
          timeout: 15000,
        });
      }
      
      if (!currentPos) {
        throw new Error('Unable to get current location for directions.');
      }

      const { latitude: currentLat, longitude: currentLng } = currentPos.coords;
      const { latitude: carLat, longitude: carLng } = savedLocation;

      // Calculate distance to car for user feedback
      const distance = calculateDistance(currentLat, currentLng, carLat, carLng);
      const distanceText = distance < 0.1 ? 'less than 0.1 miles' : `${distance.toFixed(1)} miles`;
      
      console.log(`Car is ${distanceText} away, opening navigation...`);

      // Create platform-specific directions URL with walking mode and high precision coordinates
      const directionsUrl = Platform.select({
        ios: `http://maps.apple.com/?saddr=${currentLat.toFixed(8)},${currentLng.toFixed(8)}&daddr=${carLat.toFixed(8)},${carLng.toFixed(8)}&dirflg=w`,
        android: `https://www.google.com/maps/dir/?api=1&origin=${currentLat.toFixed(8)},${currentLng.toFixed(8)}&destination=${carLat.toFixed(8)},${carLng.toFixed(8)}&travelmode=walking`,
        default: `https://www.google.com/maps/dir/?api=1&origin=${currentLat.toFixed(8)},${currentLng.toFixed(8)}&destination=${carLat.toFixed(8)},${carLng.toFixed(8)}&travelmode=walking`,
      });

      console.log('Opening directions URL:', directionsUrl);

      // Handle navigation differently for web vs mobile
      try {
        if (Platform.OS === 'web') {
          // For web, open in new tab to avoid leaving the app
          window.open(directionsUrl, '_blank');
        } else {
          const canOpen = await Linking.canOpenURL(directionsUrl);
          console.log('Can open URL:', canOpen, directionsUrl);
          
          if (canOpen) {
            await Linking.openURL(directionsUrl);
            console.log('Successfully opened navigation app');
          } else {
            // Provide specific guidance based on platform
            const appName = Platform.select({
              ios: 'Apple Maps',
              android: 'Google Maps',
              default: 'Google Maps',
            });
            
            throw new Error(`Cannot open ${appName} app. Please ensure ${appName} is installed on your device.`);
          }
        }
        
        // Show success message after opening navigation
        const successMessage = `Navigation opened! Your car is approximately ${distanceText} away.`;
        
        if (Platform.OS !== 'web') {
          Alert.alert('Directions Opened', successMessage, [{ text: 'OK' }]);
        } else {
          console.log('Navigation Success:', successMessage);
        }
        
      } catch (linkingError) {
        console.error('Error opening navigation:', linkingError);
        
        if (Platform.OS === 'web') {
          // For web, try direct navigation as fallback
          try {
            const fallbackUrl = `https://www.google.com/maps/dir/${currentLat.toFixed(8)},${currentLng.toFixed(8)}/${carLat.toFixed(8)},${carLng.toFixed(8)}/data=!3m1!4b1!4m2!4m1!3e2`;
            console.log('Trying fallback URL:', fallbackUrl);
            window.open(fallbackUrl, '_blank');
          } catch (fallbackError) {
            console.error('Fallback also failed:', fallbackError);
            // Final fallback - just open Google Maps with destination
            const simpleUrl = `https://www.google.com/maps/search/${carLat.toFixed(8)},${carLng.toFixed(8)}`;
            console.log('Trying simple URL:', simpleUrl);
            window.open(simpleUrl, '_blank');
          }
        } else {
          // Fallback for mobile platforms
          const fallbackUrl = `https://www.google.com/maps/search/${carLat.toFixed(8)},${carLng.toFixed(8)}`;
          console.log('Trying mobile fallback URL:', fallbackUrl);
          
          try {
            await Linking.openURL(fallbackUrl);
            console.log('Mobile fallback successful');
          } catch (fallbackError) {
            console.error('Mobile fallback failed:', fallbackError);
            throw new Error('Unable to open any navigation app. Please install Google Maps or Apple Maps.');
          }
        }
      }
    } catch (error) {
      console.error('Error getting directions:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unable to get directions to your car. Please try again.';
      setLocationError(errorMsg);
      
      if (Platform.OS !== 'web') {
        Alert.alert('Error', errorMsg);
      } else {
        // Error is already shown via locationError state on web
        console.error('Directions Error:', errorMsg);
      }
    } finally {
      setIsGettingDirections(false);
    }
  };

  const handleRetryLocation = async () => {
    setLocationError(null);
    setLocationAccuracy(null);
    await getCurrentLocation();
  };

  const clearSavedLocation = async () => {
    const clearLocation = async () => {
      try {
        await AsyncStorage.removeItem('savedCarLocation');
        setSavedLocation(null);
        setIsEnabled(false);
        setLocationError(null);
        setLocationAccuracy(null);
      } catch (error) {
        console.error('Error clearing location:', error);
        setLocationError('Failed to clear saved location');
      }
    };

    if (Platform.OS !== 'web') {
      Alert.alert(
        'Clear Saved Location',
        'Are you sure you want to remove your saved car location?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Clear', style: 'destructive', onPress: clearLocation },
        ]
      );
    } else {
      // For web, show a confirmation using window.confirm
      const confirmed = window.confirm('Are you sure you want to remove your saved car location?');
      if (confirmed) {
        clearLocation();
      }
    }
  };

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(8)}, ${lng.toFixed(8)}`; // Even higher precision for accuracy
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatAccuracy = (accuracy: number) => {
    return `±${accuracy.toFixed(1)}m`;
  };

  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Find My Car - Never Lose Your Parking Spot" 
        description="Save your car's parking location and get GPS directions back to it. Perfect for busy parking lots, unfamiliar areas, and romantic dates."
        keywords="find my car, parking location, GPS directions, car finder, parking spot saver, location tracker"
        path="/find-car"
      />
      
      {/* Subscription Prompt Modal */}
      <SubscriptionPrompt
        visible={showSubscriptionPrompt}
        onClose={() => setShowSubscriptionPrompt(false)}
        featureType="findCar"
        currentCount={1}
        limit={1}
      />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.titleContainer}>
            <Car color={themeColors.text} size={28} />
            <Text style={styles.title}>Find My Car</Text>
          </View>
          <View style={styles.toggleContainer}>
            <Text style={styles.toggleLabel}>
              {isEnabled ? 'ON' : 'OFF'}
            </Text>
            <View style={[styles.toggle, isEnabled && styles.toggleActive]}>
              <View style={[styles.toggleThumb, isEnabled && styles.toggleThumbActive]} />
            </View>
          </View>
        </View>
        <Text style={styles.subtitle}>Drop a pin to later find your car</Text>
      </View>

      <View style={styles.content}>
        {/* Error Message */}
        {locationError && (
          <View style={styles.errorContainer}>
            <AlertTriangle color={themeColors.error} size={20} />
            <Text style={styles.errorText}>{locationError}</Text>
            {locationError.includes('accuracy') && (
              <TouchableOpacity style={styles.retryLocationButton} onPress={handleRetryLocation}>
                <RefreshCw color={themeColors.primary} size={16} />
                <Text style={styles.retryLocationText}>Try Again</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Location Accuracy Feedback */}
        {locationAccuracy && !isEnabled && !isGettingDirections && (
          <View style={[styles.accuracyContainer, { borderColor: locationAccuracy.color }]}>
            <View style={styles.accuracyHeader}>
              <Target color={locationAccuracy.color} size={16} />
              <Text style={[styles.accuracyTitle, { color: locationAccuracy.color }]}>
                GPS Accuracy: {formatAccuracy(locationAccuracy.accuracy)}
              </Text>
            </View>
            <Text style={[styles.accuracyMessage, { color: locationAccuracy.color }]}>
              {locationAccuracy.message}
            </Text>
            {!locationAccuracy.isHighAccuracy && (
              <TouchableOpacity style={styles.improveAccuracyButton} onPress={handleRetryLocation}>
                <Zap color={themeColors.primary} size={14} />
                <Text style={styles.improveAccuracyText}>Improve Accuracy</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Retry Indicator */}
        {isRetryingLocation && (
          <View style={styles.retryContainer}>
            <ActivityIndicator color={themeColors.primary} size="small" />
            <Text style={styles.retryText}>
              Improving GPS accuracy... (Attempt {locationAttempts})
            </Text>
          </View>
        )}

        {!isEnabled ? (
          // Save Location State
          <View style={styles.stateContainer}>
            <Text style={styles.instructionText}>
              Save your exact parking location while you're standing next to your car for maximum GPS accuracy.
            </Text>
            
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveCurrentLocation}
              disabled={isSaving || isLoading || isRetryingLocation}
              accessible={true}
              accessibilityLabel="Save your current location as car parking spot"
              accessibilityHint="Saves your current GPS location so you can find your car later"
            >
              {isSaving || isLoading || isRetryingLocation ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {locationAccuracy?.isHighAccuracy === false 
                    ? 'Save location (low accuracy)' 
                    : 'Save your location'
                  }
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.carIllustration}>
              <View style={styles.carContainer}>
                <Car color="#2563EB" size={80} />
                <View style={styles.pinIcon}>
                  <MapPin color="#DC2626" size={24} fill="#DC2626" />
                </View>
              </View>
            </View>

          </View>
        ) : (
          // Find Car State
          <View style={styles.stateContainer}>
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionText}>
                Your location is saved!
              </Text>
              <Text style={styles.instructionText}>
                Use green button to return to your car
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.findButton}
              onPress={findMyCar}
              disabled={isGettingDirections || isLoading || isRetryingLocation}
              accessible={true}
              accessibilityLabel="Find my car"
              accessibilityHint="Opens navigation app with walking directions to your saved car location"
            >
              {isGettingDirections || isLoading || isRetryingLocation ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Navigation color="#FFFFFF" size={20} />
                  <Text style={styles.findButtonText}>Find my car</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Show saved location details */}
            {savedLocation && (
              <View style={styles.savedLocationInfo}>
                <Text style={styles.savedLocationLabel}>Saved Location Details:</Text>
                <Text style={styles.coordinates}>
                  {formatCoordinates(savedLocation.latitude, savedLocation.longitude)}
                </Text>
                {savedLocation.accuracy && (
                  <Text style={[styles.savedAccuracy, { 
                    color: getLocationAccuracyInfo(savedLocation.accuracy).color 
                  }]}>
                    Saved with {formatAccuracy(savedLocation.accuracy)} accuracy
                  </Text>
                )}
                {savedLocation.address && (
                  <Text style={styles.address}>{savedLocation.address}</Text>
                )}
                <Text style={styles.timestamp}>
                  Saved: {formatTimestamp(savedLocation.timestamp)}
                </Text>
              </View>
            )}


          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {savedLocation && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={clearSavedLocation}
              accessible={true}
              accessibilityLabel="Clear saved car location"
              accessibilityHint="Removes your saved parking location"
            >
              <RotateCcw color={themeColors.error} size={20} />
              <Text style={[styles.actionButtonText, { color: themeColors.error }]}>
                Clear Saved Location
              </Text>
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={styles.bottomNote}>
          {isEnabled 
            ? 'Allow location access when prompted'
            : 'Allow location access when prompted'
          }
        </Text>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text, 
    marginLeft: 12, 
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginRight: 8,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: '#16A34A',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 32,
  },
  errorContainer: {
    backgroundColor: colors.error + '20',
    borderColor: colors.error + '40',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },
  retryLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  retryLocationText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 6,
  },
  accuracyContainer: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
   alignItems: 'center',
  },
  accuracyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  accuracyTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
   textAlign: 'center',
  },
  accuracyMessage: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
   textAlign: 'center',
  },
  improveAccuracyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: colors.primary + '20',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  improveAccuracyText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 4,
  },
  retryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 8,
    fontWeight: '500',
  },
  stateContainer: {
    alignItems: 'center',
    flex: 1,
  },
  instructionContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  instructionText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  carIllustration: {
    alignItems: 'center',
    marginBottom: 24,
  },
  carContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 120,
    height: 120,
    backgroundColor: colors.surface,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  pinIcon: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 2,
  },
  checkIcon: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 24,
    minWidth: 200,
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  findButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 24,
    minWidth: 200,
    justifyContent: 'center',
  },
  findButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  locationInfo: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  coordinates: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  address: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  timestamp: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  actionButtons: {
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    marginLeft: 8,
  },
  bottomNote: {
    fontSize: 12,
    color: colors.textTertiary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  savedLocationInfo: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  savedLocationLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
    fontWeight: '500',
  },
  coordinates: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginBottom: 4,
  },
  savedAccuracy: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  address: {
    fontSize: 12,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 16,
  },
  timestamp: {
    fontSize: 11,
    color: colors.textTertiary,
    fontStyle: 'italic',
  },
  clearLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  clearLocationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
});