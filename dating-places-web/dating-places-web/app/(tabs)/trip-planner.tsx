import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet, 
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Linking,
  Dimensions, 
  Animated,
  PanResponder,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Route, Plus, Trash2, RefreshCw, Navigation, MapPin, Chrome as Home, X, ArrowRight, GripVertical, Search, ChevronUp, ChevronDown } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useTripPlanner } from '@/contexts/TripPlannerContext';
import { useUser } from '@/contexts/UserContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { router } from 'expo-router';
import { TripItemModal } from '@/components/TripItemModal';
import { SubscriptionPrompt } from '@/components/SubscriptionPrompt';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { TripItem } from '@/contexts/TripPlannerContext';

const { width: screenWidth } = Dimensions.get('window');

export default function TripPlannerScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user } = useUser();
  const { subscriptionStatus, isFeatureLimited } = useSubscription();
  const {
    tripItems,
    startLocation,
    endLocation,
    removeFromTrip,
    updateStartLocation,
    updateEndLocation,
    clearTrip,
    moveItem,
    getTotalTravelTime,
    getTotalDistance,
  } = useTripPlanner();

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState<'start' | 'end' | null>(null);
  const [locationInput, setLocationInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [zipInput, setZipInput] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [selectedTripItem, setSelectedTripItem] = useState<TripItem | null>(null);
  const [showTripItemModal, setShowTripItemModal] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [draggingActive, setDraggingActive] = useState(false);
  const [draggedItemPosition] = useState(new Animated.ValueXY());
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showAddressPrompt, setShowAddressPrompt] = useState(false);

  const getCurrentLocationAddress = async (): Promise<string> => {
    try {
      setIsGettingLocation(true);
      
      if (Platform.OS === 'web') {
        // For web, use browser geolocation API
        if (!navigator.geolocation) {
          throw new Error('Geolocation is not supported by this browser');
        }

        return new Promise<string>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              try {
                const { latitude, longitude } = position.coords;
                
                // Reverse geocode to get address using Expo Location
                const reverseGeocode = await Location.reverseGeocodeAsync({
                  latitude,
                  longitude,
                });

                if (reverseGeocode.length > 0) {
                  const address = reverseGeocode[0];
                  const addressParts = [
                    address.streetNumber,
                    address.street,
                    address.city,
                    address.region
                  ].filter(Boolean);
                  
                  resolve(addressParts.join(', '));
                } else {
                  resolve(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
                }
              } catch (geocodeError) {
                console.error('Error reverse geocoding:', geocodeError);
                resolve(`${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`);
              }
            },
            (error) => {
              console.error('Error getting web location:', error);
              let errorMessage = 'Unable to get your current location. ';
              
              switch (error.code) {
                case error.PERMISSION_DENIED:
                  errorMessage += 'Please allow location access when prompted.';
                  break;
                case error.POSITION_UNAVAILABLE:
                  errorMessage += 'Location information is unavailable.';
                  break;
                case error.TIMEOUT:
                  errorMessage += 'Location request timed out.';
                  break;
                default:
                  errorMessage += 'Please try again.';
                  break;
              }
              
              reject(new Error(errorMessage));
            },
            {
              enableHighAccuracy: false,
              timeout: 15000,
              maximumAge: 60000,
            }
          );
        });
      } else {
        // For mobile platforms
        // Request location permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          throw new Error('Location permission denied');
        }

        // Get current position
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        // Reverse geocode to get address
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        if (reverseGeocode.length > 0) {
          const address = reverseGeocode[0];
          const addressParts = [
            address.streetNumber,
            address.street,
            address.city,
            address.region
          ].filter(Boolean);
          
          return addressParts.join(', ');
        } else {
          return `${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)}`;
        }
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      throw new Error('Unable to get current location. Please try again or enter address manually.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleEditLocation = (type: 'start' | 'end') => {
    setEditingLocation(type);
    const location = type === 'start' ? startLocation : endLocation;
    
    // Parse existing address if it's a full address
    if (location.address.includes(',')) {
      const parts = location.address.split(',');
      setLocationInput(parts[0]?.trim() || '');
      setCityInput(parts[1]?.trim() || '');
      setStateInput(parts[2]?.trim().split(' ')[0] || '');
      setZipInput(parts[2]?.trim().split(' ')[1] || '');
    } else {
      setLocationInput(location.address);
      setCityInput('');
      setStateInput('');
      setZipInput('');
    }
    
    // Reset form state when opening modal
    setShowAddressForm(false);
    setShowLocationModal(true);
  };

  const handleSaveLocation = () => {
    let newAddress = locationInput;
    
    if (cityInput || stateInput || zipInput) {
      const addressParts = [locationInput, cityInput, `${stateInput} ${zipInput}`.trim()];
      newAddress = addressParts.filter(Boolean).join(', ');
    }

    if (editingLocation === 'start') {
      updateStartLocation(newAddress);
    } else if (editingLocation === 'end') {
      updateEndLocation(newAddress);
    }

    setShowLocationModal(false);
    setEditingLocation(null);
    setLocationInput('');
    setCityInput('');
    setStateInput('');
    setZipInput('');
    setShowAddressForm(false);
  };

  const handleCurrentLocation = async () => {
    try {
      const currentAddress = await getCurrentLocationAddress();
      
      // Update the location with the real current address
      if (editingLocation === 'start') {
        updateStartLocation(currentAddress);
      } else if (editingLocation === 'end') {
        updateEndLocation(currentAddress);
      }
      
      // Close the modal
      setShowLocationModal(false);
      setEditingLocation(null);
      setLocationInput('');
      setCityInput('');
      setStateInput('');
      setZipInput('');
      setShowAddressForm(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get current location';
      
      if (Platform.OS !== 'web') {
        Alert.alert('Location Error', errorMessage);
      } else {
        alert(errorMessage);
      }
    }
  };

  const handleCurrentLocationOld = () => {
    // Immediately update the location without showing the form
    if (editingLocation === 'start') {
      updateStartLocation('Current location');
    } else if (editingLocation === 'end') {
      updateEndLocation('Current location');
    }
    
    // Close the modal immediately
    setShowLocationModal(false);
    setEditingLocation(null);
    setLocationInput('');
    setCityInput('');
    setStateInput('');
    setZipInput('');
    setShowAddressForm(false);
  };

  const handleYourHome = () => {
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }

    if (!user.homeAddress || 
        !user.homeAddress.street || 
        !user.homeAddress.city || 
        !user.homeAddress.state) {
      setShowAddressPrompt(true);
      return;
    }

    const homeAddressString = `${user.homeAddress.street}, ${user.homeAddress.city}, ${user.homeAddress.state} ${user.homeAddress.zipCode || ''}`.trim();
    
    // Immediately update the location without showing the form
    if (editingLocation === 'start') {
      updateStartLocation(homeAddressString);
    } else if (editingLocation === 'end') {
      updateEndLocation(homeAddressString);
    }
    
    // Close the modal immediately
    setShowLocationModal(false);
    setEditingLocation(null);
    setLocationInput('');
    setCityInput('');
    setStateInput('');
    setZipInput('');
    setShowAddressForm(false);
  };

  const handleEnterAddress = () => {
    setShowAddressForm(true);
  };

  const handleAuthPromptLogin = () => {
    setShowAuthPrompt(false);
    setShowLocationModal(false);
    setEditingLocation(null);
    router.push('/auth');
  };

  const handleAddressPromptProfile = () => {
    setShowAddressPrompt(false);
    setShowLocationModal(false);
    setEditingLocation(null);
    router.push('/profile/edit');
  };

  const handleGoogleDirections = () => {
    // Check subscription status and user login for premium directions feature
    if (!user || isFeatureLimited('tripPlanner', 1)) {
      setShowSubscriptionPrompt(true);
      return;
    }

    const waypoints = tripItems.map(item => encodeURIComponent(item.address)).join('|');
    const origin = encodeURIComponent(startLocation.address);
    const destination = encodeURIComponent(endLocation.address);
    
    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
    if (waypoints) {
      url += `&waypoints=${waypoints}`;
    }
    
    Linking.openURL(url);
  };

  const handleWazeDirections = () => {
    // Check subscription status and user login for premium directions feature
    if (!user || isFeatureLimited('tripPlanner', 1)) {
      setShowSubscriptionPrompt(true);
      return;
    }

    // Waze doesn't support multiple waypoints in the same way, so we'll just navigate to the first destination
    const firstDestination = tripItems.length > 0 ? tripItems[0].address : endLocation.address;
    const wazeUrl = `https://waze.com/ul?q=${encodeURIComponent(firstDestination)}`;
    
    Linking.openURL(wazeUrl);
  };

  const handleTripItemPress = (item: TripItem) => {
    setSelectedTripItem(item);
    setShowTripItemModal(true);
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      moveItem(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < tripItems.length - 1) {
      moveItem(index, index + 1);
    }
  };

  // Create pan responder for drag and drop functionality
  const createPanResponder = (index: number) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setDraggedItemIndex(index);
        setDraggingActive(true);
        draggedItemPosition.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: draggedItemPosition.x, dy: draggedItemPosition.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, gestureState) => {
        // Reset position
        draggedItemPosition.setValue({ x: 0, y: 0 });
        
        // Determine if we should move the item up or down based on gesture
        if (gestureState.dy < -50 && index > 0) {
          // Move up
          moveItem(index, index - 1);
        } else if (gestureState.dy > 50 && index < tripItems.length - 1) {
          // Move down
          moveItem(index, index + 1);
        }
        
        setDraggedItemIndex(null);
        setDraggingActive(false);
      },
      onPanResponderTerminate: () => {
        // Reset if the gesture is cancelled
        draggedItemPosition.setValue({ x: 0, y: 0 });
        setDraggedItemIndex(null);
        setDraggingActive(false);
      }
    });
  };

  const getCategoryColor = (category: string) => {
    // Check if it's a love/date idea category
    if (category.startsWith('romantic_') || 
        ['rooftop_hangouts', 'waterfront_dining', 'outdoor_dining', 
         'sunset_spots', 'best_picnics', 'best_lookout_points',
         'drive_in_movies', 'lake_riverside_walks', 'romantic_walks',
         'nighttime_date_spots', 'romantic_boat_rides', 'slow_dance_places',
         'jazz_piano_bars'].includes(category)) {
      return '#EC4899'; // Pink color for date ideas
    } else {
      // Regular categories
      const colors: Record<string, string> = {
        fast_food: '#F97316',
        parks: '#10B981',
         entertainment: '#8B5CF6',
         shopping: '#F59E0B',
         museums: '#6366F1',
         beaches: '#06B6D4',
         waterfronts: '#0EA5E9',
         markets: '#84CC16',
         activities: '#EF4444',
       };
       return colors[category] || '#6B7280'; // Default gray color
     }
  };

  // Format category name by replacing underscores with spaces and capitalizing words
  const formatCategoryName = (name: string) => {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getCategoryName = (category: string) => {
    const categoryMap: Record<string, string> = {
      'romantic_restaurants': 'Romantic Restaurants',
      'parks': 'Parks & Nature',
      'picnics': 'Picnics',
      'activities': 'Activities & Fun',
      'beaches': 'Beaches',
      'waterfronts': 'Waterfronts',
      'shopping': 'Shopping',
      'markets': 'Markets',
      'entertainment': 'Entertainment',
      'museums': 'Museums',
      'rooftop_hangouts': 'Rooftop Hangouts',
      'waterfront_dining': 'Waterfront Dining',
      'outdoor_dining': 'Outdoor Dining',
      'sunset_spots': 'Sunset Spots',
      'best_picnics': 'Best Picnics',
      'best_lookout_points': 'Best Lookout Points',
      'drive_in_movies': 'Drive-in Movies',
      'lake_riverside_walks': 'Lake/Riverside Walks',
      'romantic_walks': 'Romantic Walks',
      'nighttime_date_spots': 'Nighttime Date Spots',
      'romantic_boat_rides': 'Romantic Boat Rides',
      'slow_dance_places': 'Slow Dance Places',
      'jazz_piano_bars': 'Jazz/Piano Bars',
    };
    
    return categoryMap[category] || formatCategoryName(category);
  };

  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Trip - Plan Your Perfect Date Route"
        description="Plan your perfect date route with Dating Places' trip feature. Organize multiple dating places, get directions, and create memorable experiences."
        keywords="trip planner, date route, multiple locations, date planning, route optimization, date itinerary"
        path="/trip-planner"
      />
      
      {/* Subscription Prompt Modal */}
      <SubscriptionPrompt
        visible={showSubscriptionPrompt}
        onClose={() => setShowSubscriptionPrompt(false)}
        featureType="tripPlanner"
        currentCount={1}
        limit={1}
      />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Route color={themeColors.text} size={28} />
            <Text style={styles.title}>Trip</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>
          {tripItems.length === 0 
            ? 'Pick the order of your trip locations'
            : 'Change the order of your trip locations'
          }
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Start Location */}
        <TouchableOpacity 
          style={styles.locationItem}
          onPress={() => handleEditLocation('start')}
          activeOpacity={0.7}
        >
          <View style={[styles.locationNumber, { backgroundColor: '#7C3AED' }]}>
            <Text style={styles.locationNumberText}>1</Text>
          </View>
          <View style={styles.locationContent}>
            <TouchableOpacity onPress={() => handleEditLocation('start')}>
              <Text style={styles.locationTitle}>
                {startLocation.address === 'Starting Location' ? 'Choose starting' : startLocation.address}
              </Text>
            </TouchableOpacity>
            <Text style={styles.locationSubtitle}>Starting Location</Text>
          </View>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => handleEditLocation('start')}
          >
            <RefreshCw color={themeColors.textSecondary} size={20} />
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Trip Items */}
        {tripItems.map((item, index) => {
          const panResponder = createPanResponder(index);
          const isBeingDragged = draggedItemIndex === index;
          
          return (
            <Animated.View 
              key={item.tripId} 
              style={[
                styles.locationItem,
                isBeingDragged && styles.draggedItem,
                isBeingDragged && {
                  transform: draggedItemPosition.getTranslateTransform(),
                  zIndex: 100,
                  elevation: 5,
                }
              ]}
              {...panResponder.panHandlers}
            >
              <View style={styles.reorderControls}>
                <TouchableOpacity
                  style={[styles.reorderButton, index === 0 && styles.reorderButtonDisabled]}
                  onPress={() => handleMoveUp(index)}
                  disabled={index === 0}
                >
                  <ChevronUp 
                    color={index === 0 ? themeColors.textTertiary : themeColors.textSecondary} 
                    size={16} 
                  />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.dragHandle}
                >
                  <GripVertical color={themeColors.textSecondary} size={20} />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.reorderButton, 
                    index === tripItems.length - 1 && styles.reorderButtonDisabled
                  ]}
                  onPress={() => handleMoveDown(index)}
                  disabled={index === tripItems.length - 1}
                >
                  <ChevronDown 
                    color={index === tripItems.length - 1 ? themeColors.textTertiary : themeColors.textSecondary} 
                    size={16} 
                  />
                </TouchableOpacity>
              </View>
              
              <View style={[styles.locationNumber, { backgroundColor: getCategoryColor(item.category) }]}>
                <Text style={styles.locationNumberText}>{index + 2}</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.locationContent}
                onPress={() => handleTripItemPress(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.locationTitle}>{item.title}</Text>
                <Text style={[styles.locationCategory, { color: getCategoryColor(item.category) }]}>
                  {getCategoryName(item.category)}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => removeFromTrip(item.tripId)}
              >
                <Trash2 color="#EF4444" size={20} />
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        {/* End Location */}
        <TouchableOpacity 
          style={styles.locationItem}
          onPress={() => handleEditLocation('end')}
          activeOpacity={0.7}
        >
          <View style={[styles.locationNumber, { backgroundColor: themeColors.primary }]}>
            <Text style={styles.locationNumberText}>{tripItems.length + 2}</Text>
          </View>
          <View style={styles.locationContent}>
            <TouchableOpacity onPress={() => handleEditLocation('end')}>
              <Text style={styles.locationTitle}>
                {endLocation.address === 'Ending Location' ? 'Choose ending' : endLocation.address}
              </Text>
            </TouchableOpacity>
            <Text style={styles.locationSubtitle}>Ending Location</Text>
          </View>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => handleEditLocation('end')}
          >
            <RefreshCw color={themeColors.textSecondary} size={20} />
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Trip Summary */}
        {tripItems.length > 0 && (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryTitle}>Trip Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Estimated travel time</Text>
              <Text style={styles.summaryValue}>{getTotalTravelTime()}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Estimated distance</Text>
              <Text style={styles.summaryValue}>{getTotalDistance()}</Text>
            </View>
            <Text style={styles.summaryNote}>
              *Driving time and distance only. Times may vary with traffic and actual routes.
            </Text>
          </View>
        )}

        {tripItems.length > 0 ? (
          /* Direction Buttons */
          <View style={styles.directionsContainer}>
            <TouchableOpacity style={styles.googleButton} onPress={handleGoogleDirections}>
              <Navigation color="#FFFFFF" size={20} />
              <Text style={styles.directionsButtonText}>Google directions</Text>
              <ArrowRight color="#FFFFFF" size={20} />
            </TouchableOpacity>
          </View>
        ) : (
          /* Search Button */
          <TouchableOpacity 
            style={styles.searchButton} 
            onPress={() => router.replace('/(tabs)')}
          >
            <Search color="#FFFFFF" size={20} />
            <Text style={styles.searchButtonText}>Search for a trip</Text>
          </TouchableOpacity>
        )}

        {tripItems.length === 0 && (
          <View style={styles.emptyState}>
            <Route color={themeColors.textTertiary} size={48} />
            <Text style={styles.emptyTitle}>No trip locations yet</Text>
            <Text style={styles.emptySubtitle}>
              Go to search results and tap "Add to trip" to start planning your route
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Trip Item Detail Modal */}
      <TripItemModal
        visible={showTripItemModal}
        onClose={() => setShowTripItemModal(false)}
        item={selectedTripItem}
      />

      {/* Location Edit Modal */}
      <Modal
        visible={showLocationModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowLocationModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose one</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowLocationModal(false)}
            >
              <X color={themeColors.textSecondary} size={24} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.optionsContainer}>
              {editingLocation === 'start' && (
                <TouchableOpacity 
                  style={styles.optionButton} 
                  onPress={handleCurrentLocation}
                  disabled={isGettingLocation}
                >
                  <View style={[styles.optionIcon, { backgroundColor: '#3B82F6' }]}>
                    {isGettingLocation ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <MapPin color="#FFFFFF" size={24} />
                    )}
                  </View>
                  <Text style={styles.optionText}>
                    {isGettingLocation ? 'Getting Location...' : 'Current Location'}
                  </Text>
                </TouchableOpacity>
              )}
              {editingLocation === 'end' && (
                <TouchableOpacity 
                  style={styles.optionButton} 
                  onPress={handleCurrentLocation}
                  disabled={isGettingLocation}
                >
                  <View style={[styles.optionIcon, { backgroundColor: '#3B82F6' }]}>
                    {isGettingLocation ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <MapPin color="#FFFFFF" size={24} />
                    )}
                  </View>
                  <Text style={styles.optionText}>
                    {isGettingLocation ? 'Getting Location...' : 'Current Location'}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.optionButton} onPress={handleYourHome}>
                <View style={[styles.optionIcon, { backgroundColor: '#3B82F6' }]}>
                  <Home color="#FFFFFF" size={24} />
                </View>
                <Text style={styles.optionText}>Your Home</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionButton} onPress={handleEnterAddress}>
                <View style={[styles.optionIcon, { backgroundColor: '#EF4444' }]}>
                  <Text style={styles.newText}>NEW</Text>
                </View>
                <Text style={styles.optionText}>Enter Address</Text>
              </TouchableOpacity>
            </View>

            {/* Only show address form when "Enter Address" is selected */}
            {showAddressForm && (
              <View style={styles.addressForm}>
                <Text style={styles.formTitle}>Enter new address</Text>
                
                <TextInput
                  style={styles.addressInput}
                  placeholder="123 Main St"
                  value={locationInput}
                  onChangeText={setLocationInput}
                  placeholderTextColor={themeColors.textTertiary}
                  autoComplete="off"
                  textContentType="none"
                />

                <View style={[styles.addressRow, { flexDirection: screenWidth < 400 ? 'column' : 'row' }]}>
                  <TextInput
                    style={[styles.addressInput, styles.cityInput]}
                    placeholder="Norwich"
                    value={cityInput}
                    onChangeText={setCityInput}
                    placeholderTextColor={themeColors.textTertiary}
                    autoComplete="off"
                    textContentType="none"
                  />
                  <View style={styles.stateZipRow}>
                    <TextInput
                      style={[styles.addressInput, styles.stateInput]}
                      placeholder="CT"
                      value={stateInput}
                      onChangeText={setStateInput}
                      placeholderTextColor={themeColors.textTertiary}
                      maxLength={2}
                      autoComplete="off"
                      textContentType="none"
                    />
                    <TextInput
                      style={[styles.addressInput, styles.zipInput]}
                      placeholder="06360"
                      value={zipInput}
                      onChangeText={setZipInput}
                      placeholderTextColor={themeColors.textTertiary}
                      keyboardType="numeric"
                      maxLength={5}
                      autoComplete="off"
                      textContentType="none"
                    />
                  </View>
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveLocation}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>

      {/* Authentication Required Modal */}
      <Modal
        visible={showAuthPrompt}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAuthPrompt(false)}
      >
        <View style={styles.overlayModal}>
          <View style={styles.promptContainer}>
            <Text style={styles.promptTitle}>Sign In Required</Text>
            <Text style={styles.promptMessage}>
              Please sign in to use your home address for trip planning.
            </Text>
            <View style={styles.promptButtons}>
              <TouchableOpacity 
                style={styles.promptCancelButton} 
                onPress={() => setShowAuthPrompt(false)}
              >
                <Text style={styles.promptCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.promptActionButton} 
                onPress={handleAuthPromptLogin}
              >
                <Text style={styles.promptActionText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Address Required Modal */}
      <Modal
        visible={showAddressPrompt}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAddressPrompt(false)}
      >
        <View style={styles.overlayModal}>
          <View style={styles.promptContainer}>
            <Text style={styles.promptTitle}>Home Address Not Set</Text>
            <Text style={styles.promptMessage}>
              Please set your home address in your profile to use this feature for trip planning.
            </Text>
            <View style={styles.promptButtons}>
              <TouchableOpacity 
                style={styles.promptCancelButton} 
                onPress={() => setShowAddressPrompt(false)}
              >
                <Text style={styles.promptCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.promptActionButton} 
                onPress={handleAddressPromptProfile}
              >
                <Text style={styles.promptActionText}>Add Address</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    position: 'relative',
  },
  draggedItem: {
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  reorderControls: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    width: 32,
  },
  reorderButton: {
    padding: 4,
    borderRadius: 4,
  },
  reorderButtonDisabled: {
    opacity: 0.3,
  },
  dragHandle: {
    padding: 4,
    marginVertical: 2,
  },
  dropZone: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary + '20',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  locationNumber: {
    width: 32,
    height: 32,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  locationNumberText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  locationContent: {
    flex: 1,
    paddingVertical: 4,
    marginRight: 8,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  locationSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  locationCategory: {
    fontSize: 14,
    fontWeight: '500', 
  },
  editButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 4,
  },
  summaryContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginVertical: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  summaryNote: {
    fontSize: 11,
    color: colors.textTertiary,
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'center',
  },
  directionsContainer: {
    gap: 12,
    marginBottom: 32,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  directionsButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginHorizontal: 12,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600', 
    color: '#FFFFFF',
    marginLeft: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600', 
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  bottomSpacing: {
    height: 40,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold', 
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 40,
  },
  optionButton: {
    alignItems: 'center',
    flex: 1, 
    marginHorizontal: 8,
  },
  optionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  newText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500', 
    color: colors.text,
    textAlign: 'center',
  },
  addressForm: {
    flex: 1,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600', 
    color: colors.text,
    marginBottom: 20,
  },
  addressInput: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  addressRow: {
    marginBottom: 12,
  },
  stateZipRow: {
    flexDirection: 'row', 
    width: '100%',
    marginBottom: 12,
  },
  cityInput: {
    width: '100%',
    marginBottom: 12,
  },
  stateInput: {
    width: '48%',
    marginBottom: 0,
    marginRight: 8,
  },
  zipInput: {
    width: '48%',
    marginBottom: 0,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 24,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600', 
    color: '#FFFFFF',
    marginRight: 8,
  },
  // Prompt Modal Styles
  overlayModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  promptContainer: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  promptTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  promptMessage: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  promptButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  promptCancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  promptCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  promptActionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  promptActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});