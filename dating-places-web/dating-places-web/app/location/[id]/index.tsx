import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  Platform,
  Share,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Star,
  MapPin,
  Navigation,
  Globe,
  Phone,
  Clock,
  ChevronLeft,
  ChevronRight,
  Share2,
  Heart,
  Plus,
} from 'lucide-react-native';
import { Location } from '@/types';
import { mockLocations } from '@/data/mockData';
import { googlePlacesService } from '@/services/googlePlaces';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useTripPlanner } from '@/contexts/TripPlannerContext';
import { useVisitedPlaces } from '@/contexts/VisitedPlacesContext';
import { useUser } from '@/contexts/UserContext';
import { DirectionsPopup } from '@/components/DirectionsPopup';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');
const imageWidth = screenWidth - 40; // Account for padding

export default function LocationDetailScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const styles = createStyles(themeColors);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useUser();
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
  const { markAsVisited } = useVisitedPlaces();
  const { addToTrip, removeFromTrip, tripItems } = useTripPlanner();
  const [location, setLocation] = useState<Location | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showDirectionsPopup, setShowDirectionsPopup] = useState(false);
  const [isGettingDirections, setIsGettingDirections] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const [isAddingToTrip, setIsAddingToTrip] = useState(false);
  const [optimisticFavorite, setOptimisticFavorite] = useState<boolean | null>(
    null
  );
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  // Load location data
  useEffect(() => {
    if (id) {
      loadLocationData(id as string);
    }
  }, [id]);

  const loadLocationData = async (locationId: string) => {
    setIsLoadingLocation(true);
    setLocationError(null);

    try {
      // First try to find in mock data (for existing favorites and trip items)
      const mockLocation = mockLocations.find((loc) => loc.id === locationId);

      if (mockLocation) {
        setLocation(mockLocation);
        return;
      }

      // If not found in mock data, try to fetch from Google Places API if it looks like a Google Places ID
      if (locationId.startsWith('ChIJ') && locationId.length > 20) {
        try {
          const placeDetails = await googlePlacesService.getPlaceDetails(
            locationId
          );
          if (placeDetails) {
            setLocation(placeDetails);
            return;
          }
        } catch (error) {
          console.error('Error fetching place details:', error);
          // Fall through to show not found message
        }
      }

      // Location not found
      setLocation(null);
      setLocationError(
        'Location not found. This location may no longer be available or the link may be invalid.'
      );
    } catch (error) {
      console.error('Error loading location:', error);
      setLocationError('Failed to load location details');
      setLocation(null);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  if (isLoadingLocation) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Loading Location Details"
          description="Loading dating place details. Discover amazing dating locations and romantic places with Dating Places."
          keywords="loading location, dating places, romantic locations, dating places"
          path={`/location/${id}`}
        />

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft color={themeColors.textSecondary} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Location Details</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={styles.loadingTitle}>Loading location details...</Text>
          <Text style={styles.loadingText}>
            Please wait while we fetch the latest information about this dating
            place.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!location || locationError) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Location Not Found"
          description="The requested dating place could not be found. Discover amazing dating locations and romantic places with Dating Places."
          keywords="location not found, dating places, romantic locations, dating places"
          path={`/location/${id}`}
        />

        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft color={themeColors.textSecondary} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Location Details</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.notFoundContainer}>
          <MapPin color={themeColors.textTertiary} size={64} />
          <Text style={styles.notFoundTitle}>Location Not Found</Text>
          <Text style={styles.notFoundText}>
            {locationError === 'Failed to load location details'
              ? 'We encountered an error while loading this location. Please check your internet connection and try again.'
              : 'The requested dating place could not be found. It may have been removed or the link may be invalid. Please try searching for other amazing dating locations.'}
          </Text>
          <View style={styles.notFoundActions}>
            {locationError === 'Failed to load location details' && (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => loadLocationData(id as string)}
              >
                <Text style={styles.retryButtonText}>Try Again</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.backToSearchButton}
              onPress={() => router.replace('/(tabs)')}
            >
              <Text style={styles.backToSearchText}>Back to Search</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Use optimistic state if available, otherwise use actual state
  const isLocationFavorite =
    optimisticFavorite !== null ? optimisticFavorite : isFavorite(location.id);

  // Check if location is already in trip
  const isInTrip = tripItems.some((item) => item.id === location.id);

  const handleBack = () => {
    router.back();
  };

  const handleShare = async () => {
    try {
      // Always use the primary location ID for consistency
      const locationId = location.id;

      // Use current domain for sharing
      const baseUrl =
        typeof window !== 'undefined'
          ? window.location.origin
          : 'https://datingplaces.1tr.app';
      const webUrl = `${baseUrl}/location/${locationId}`;

      const shareMessage = `Check out this amazing dating place: ${location.title}\n\n${location.description}\n\nView details: ${webUrl}\n\nDiscover more romantic places with Dating Places!`;

      if (Platform.OS === 'web') {
        // Use Web Share API if available, otherwise copy to clipboard
        if (navigator.share) {
          await navigator.share({
            title: `${location.title} - Dating Places`,
            text: shareMessage,
            url: webUrl,
          });
        } else {
          // Fallback: copy to clipboard
          await navigator.clipboard.writeText(shareMessage);
          alert('Location details copied to clipboard!');
        }
      } else {
        // Use native Share API for iOS/Android
        await Share.share({
          message: shareMessage,
          title: `${location.title} - Dating Places`,
          url: webUrl,
        });
      }
    } catch (error) {
      console.error('Error sharing location:', error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to share location. Please try again.');
      }
    }
  };

  const handleFavoritePress = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    if (isTogglingFavorite) return;

    // Immediately update the UI optimistically
    const newFavoriteState = !isLocationFavorite;
    setOptimisticFavorite(newFavoriteState);
    setIsTogglingFavorite(true);

    try {
      if (isLocationFavorite) {
        await removeFromFavorites(location.id);
      } else {
        await addToFavorites(location);
      }

      // Clear optimistic state since the real state should now be updated
      setOptimisticFavorite(null);
    } catch (error) {
      console.error('Error toggling favorite:', error);

      // Revert optimistic state on error
      setOptimisticFavorite(!newFavoriteState);

      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update favorites';

      if (Platform.OS !== 'web') {
        Alert.alert('Error', errorMessage);
      }

      // Clear optimistic state after showing error
      setTimeout(() => {
        setOptimisticFavorite(null);
      }, 100);
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  const handleToggleTrip = () => {
    setIsAddingToTrip(true);

    try {
      if (isInTrip) {
        // Remove from trip
        const tripItem = tripItems.find((item) => item.id === location.id);
        if (tripItem) {
          removeFromTrip(tripItem.tripId);
        }

        if (Platform.OS !== 'web') {
          Alert.alert(
            'Removed from Trip',
            `${location.title} has been removed from your trip.`,
            [{ text: 'OK' }]
          );
        }
      } else {
        // Add to trip
        addToTrip(location);

        if (Platform.OS !== 'web') {
          Alert.alert(
            'Added to Trip!',
            `${location.title} has been added to your trip planner.`,
            [
              { text: 'Continue', style: 'default' },
              {
                text: 'View Trip',
                onPress: () => router.push('/(tabs)/trip-planner'),
              },
            ]
          );
        }
      }
    } catch (error) {
      console.error('Error toggling trip:', error);

      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to update trip. Please try again.');
      }
    } finally {
      setIsAddingToTrip(false);
    }
  };

  const handleDirectionsPress = () => {
    // Mark as visited when user gets directions (indicates they actually went there)
    if (user) {
      markAsVisited(location).catch((error) => {
        console.error('Error marking location as visited:', error);
        // Don't block the directions flow if marking as visited fails
      });
    }

    setShowDirectionsPopup(true);
  };

  const handleNavigationSelected = async (provider: 'google' | 'waze') => {
    try {
      const fullAddress = location.address;
      const encodedAddress = encodeURIComponent(fullAddress);

      setIsGettingDirections(true);

      if (provider === 'google') {
        if (Platform.OS === 'web') {
          Linking.openURL(
            `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`
          );
        } else {
          const directionsUrl = Platform.select({
            ios: `http://maps.apple.com/?daddr=${encodedAddress}`,
            android: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
            default: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
          });

          Linking.openURL(directionsUrl);
        }
      } else {
        const wazeUrl = `https://waze.com/ul?q=${encodedAddress}`;
        Linking.openURL(wazeUrl);
      }
    } catch (error) {
      console.error('Error opening directions:', error);
    } finally {
      setIsGettingDirections(false);
    }
  };

  const handleViewPress = () => {
    // Keep original functionality - Google search
    const searchQuery = encodeURIComponent(`"${location.title}"`);
    const googleUrl = `https://www.google.com/search?q=${searchQuery}`;
    Linking.openURL(googleUrl);
  };

  const handlePhonePress = () => {
    if (location.phoneNumber) {
      const phoneUrl = `tel:${location.phoneNumber}`;
      Linking.openURL(phoneUrl);
    }
  };

  const handleWebsitePress = () => {
    if (location.website) {
      Linking.openURL(location.website);
    }
  };

  const getCategoryColor = (category: string) => {
    if (
      category.startsWith('romantic_') ||
      [
        'rooftop_hangouts',
        'waterfront_dining',
        'outdoor_dining',
        'sunset_spots',
        'best_picnics',
        'best_lookout_points',
        'drive_in_movies',
        'lake_riverside_walks',
        'romantic_walks',
        'nighttime_date_spots',
        'romantic_boat_rides',
        'slow_dance_places',
        'jazz_piano_bars',
      ].includes(category)
    ) {
      return '#EC4899';
    } else {
      switch (category) {
        case 'fast_food':
          return '#F97316';
        case 'parks':
          return '#10B981';
        case 'picnics':
          return '#84CC16';
        case 'activities':
          return '#EC4899';
        case 'beaches':
          return '#06B6D4';
        case 'waterfronts':
          return '#0EA5E9';
        case 'shopping':
          return '#F59E0B';
        case 'markets':
          return '#EAB308';
        case 'entertainment':
          return '#8B5CF6';
        case 'museums':
          return '#6366F1';
        default:
          return '#6B7280';
      }
    }
  };

  const getCategoryName = (category: string) => {
    const categoryMap: Record<string, string> = {
      fast_food: 'Fast Food & Dining',
      romantic_restaurants: 'Romantic Restaurants',
      parks: 'Parks & Nature',
      picnics: 'Picnics',
      activities: 'Activities & Fun',
      beaches: 'Beaches',
      waterfronts: 'Waterfronts',
      shopping: 'Shopping',
      markets: 'Markets',
      entertainment: 'Entertainment',
      museums: 'Museums',
      rooftop_hangouts: 'Rooftop Hangouts',
      waterfront_dining: 'Waterfront Dining',
      outdoor_dining: 'Outdoor Dining',
      sunset_spots: 'Sunset Places',
      best_picnics: 'Best Picnics',
      best_lookout_points: 'Best Lookout Points',
      drive_in_movies: 'Drive-in Movies',
      lake_riverside_walks: 'Lake/Riverside Walks',
      romantic_walks: 'Romantic Walks',
      nighttime_date_spots: 'Nighttime Date Places',
      romantic_boat_rides: 'Romantic Boat Rides',
      slow_dance_places: 'Slow Dance Places',
      jazz_piano_bars: 'Jazz/Piano Bars',
    };

    return (
      categoryMap[category] ||
      category
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
    );
  };

  const getLocationImages = () => {
    const images = [];

    // Prioritize Google Places photos for real images
    if (location.googlePhotos && location.googlePhotos.length > 0) {
      location.googlePhotos.forEach((photo) => {
        if (
          photo.url &&
          photo.url.includes('googleapis.com') &&
          !failedImages.has(photo.url)
        ) {
          images.push(photo.url);
        }
      });
    }

    // Only add main image if no Google Photos are available or if it's not a Pexels fallback
    if (
      !failedImages.has(location.image) &&
      (images.length === 0 || !location.image.includes('pexels.com'))
    ) {
      images.push(location.image);
    }

    // Ensure we have at least one image
    if (images.length === 0) {
      // Only use fallback if no real images are available
      images.push(location.image);
    }

    // Limit to 3 images max to prioritize real photos
    return images.slice(0, 3);
  };

  const images = getLocationImages();

  const handleImageError = (imageUrl: string) => {
    setFailedImages((prev) => new Set([...prev, imageUrl]));
  };

  const handleScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / imageWidth);
    setCurrentImageIndex(index);
  };

  const scrollToImage = (index: number) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: index * imageWidth,
        animated: true,
      });
      setCurrentImageIndex(index);
    }
  };

  const handlePrevImage = () => {
    const prevIndex =
      currentImageIndex > 0 ? currentImageIndex - 1 : images.length - 1;
    scrollToImage(prevIndex);
  };

  const handleNextImage = () => {
    const nextIndex =
      currentImageIndex < images.length - 1 ? currentImageIndex + 1 : 0;
    scrollToImage(nextIndex);
  };

  const formatAddressForDisplay = (address: string) => {
    const parts = address.split(', ');
    if (parts.length >= 3) {
      const street = parts[0];
      const cityState = `${parts[1]}, ${parts[2]}`;
      return { street, cityState };
    }
    return { street: address, cityState: '' };
  };

  const { street, cityState } = formatAddressForDisplay(location.address);

  const getDistanceText = () => {
    if (location.distance === 0) {
      return 'Near Me';
    }
    return `${location.distance} miles away`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title={`${location.title} - Dating Place Details`}
        description={`Discover ${location.title}, an amazing dating place in ${cityState}. ${location.description} Find more romantic places and dating locations with Dating Places.`}
        keywords={`${
          location.title
        }, dating place, romantic location, ${getCategoryName(
          location.category
        ).toLowerCase()}, dating places, places to visit`}
        path={`/location/${location.id}`}
      />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft color={themeColors.textSecondary} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dating Place Details</Text>
        <TouchableOpacity
          style={styles.shareHeaderButton}
          onPress={handleShare}
        >
          <Share2 color={themeColors.primary} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <ScrollView
            ref={scrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            style={styles.imageScrollView}
          >
            {images.map((imageUri, index) => (
              <Image
                key={`${imageUri}-${index}`}
                source={{ uri: imageUri }}
                style={styles.image}
                onError={() => handleImageError(imageUri)}
              />
            ))}
          </ScrollView>

          {images.length > 1 && (
            <>
              <TouchableOpacity
                style={[styles.navArrow, styles.leftArrow]}
                onPress={handlePrevImage}
              >
                <ChevronLeft color="#FFFFFF" size={20} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.navArrow, styles.rightArrow]}
                onPress={handleNextImage}
              >
                <ChevronRight color="#FFFFFF" size={20} />
              </TouchableOpacity>
            </>
          )}

          {images.length > 1 && (
            <View style={styles.imageIndicators}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.indicator,
                    index === currentImageIndex && styles.activeIndicator,
                  ]}
                />
              ))}
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.favoriteButton,
              isTogglingFavorite && styles.favoriteButtonDisabled,
            ]}
            onPress={handleFavoritePress}
            disabled={isTogglingFavorite}
            activeOpacity={0.7}
          >
            <Heart
              color={isLocationFavorite ? '#EC4899' : '#FFFFFF'}
              size={20}
              fill={isLocationFavorite ? '#EC4899' : 'transparent'}
              strokeWidth={2}
            />
          </TouchableOpacity>

          {location.isOpen !== undefined && (
            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusBadge,
                  location.isOpen ? styles.openBadge : styles.closedBadge,
                ]}
              >
                <Clock color="#FFFFFF" size={10} />
                <Text style={styles.statusText}>
                  {location.isOpen ? 'Open' : 'Closed'}
                </Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.details}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{location.title}</Text>
            <View style={styles.rating}>
              <Star color="#FCD34D" size={16} fill="#FCD34D" />
              <Text style={styles.ratingText}>
                {location.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <View style={styles.meta}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(location.category) + '20' },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: getCategoryColor(location.category) },
                ]}
              >
                {getCategoryName(location.category)}
              </Text>
            </View>
          </View>

          <Text style={styles.description}>{location.description}</Text>

          <View style={styles.addressContainer}>
            <MapPin color="#8B5CF6" size={16} />
            <View style={styles.addressTextContainer}>
              <Text style={styles.addressStreet}>{street}</Text>
              {cityState && (
                <Text style={styles.addressCityState}>{cityState}</Text>
              )}
            </View>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Navigation color="#6B7280" size={14} />
              <Text style={styles.detailText}>{getDistanceText()}</Text>
            </View>
          </View>

          {(location.phoneNumber || location.website) && (
            <View style={styles.contactContainer}>
              {location.phoneNumber && (
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={handlePhonePress}
                >
                  <Phone color="#10B981" size={14} />
                  <Text style={styles.contactText}>Call</Text>
                </TouchableOpacity>
              )}
              {location.website && (
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={handleWebsitePress}
                >
                  <Globe color="#3B82F6" size={14} />
                  <Text style={styles.contactText}>Website</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.directionsButton,
                isGettingDirections && styles.directionsButtonDisabled,
              ]}
              onPress={handleDirectionsPress}
              disabled={isGettingDirections}
            >
              <Navigation color="#FFFFFF" size={16} />
              <Text style={styles.directionsText}>
                {isGettingDirections ? 'Getting Directions...' : 'Directions'}
              </Text>
            </TouchableOpacity>

            <View style={styles.secondaryButtonContainer}>
              <TouchableOpacity
                style={[
                  isInTrip
                    ? styles.removeFromTripButton
                    : styles.addToTripButton,
                  isAddingToTrip && styles.addToTripButtonDisabled,
                ]}
                onPress={handleToggleTrip}
                disabled={isAddingToTrip}
              >
                <Plus color={isInTrip ? '#FFFFFF' : '#8B5CF6'} size={14} />
                <Text
                  style={[
                    isInTrip ? styles.removeFromTripText : styles.addToTripText,
                  ]}
                >
                  {isAddingToTrip
                    ? isInTrip
                      ? 'Removing...'
                      : 'Adding...'
                    : isInTrip
                    ? 'Remove from trip'
                    : 'Add to trip'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.viewButton}
                onPress={handleViewPress}
              >
                <Globe color="#4285F4" size={14} />
                <Text style={styles.viewText}>View</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shareButton}
                onPress={handleShare}
              >
                <Share2 color="#10B981" size={14} />
                <Text style={styles.shareText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <DirectionsPopup
        visible={showDirectionsPopup}
        onClose={() => setShowDirectionsPopup(false)}
        address={location.address}
        onDirectionsSelected={handleNavigationSelected}
        requireSubscription={false}
      />
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      padding: 8,
      marginRight: 8,
    },
    headerTitle: {
      flex: 1,
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      textAlign: 'center',
    },
    shareHeaderButton: {
      padding: 8,
      marginLeft: 8,
    },
    headerSpacer: {
      width: 24,
    },
    content: {
      flex: 1,
    },
    imageContainer: {
      position: 'relative',
      height: 300,
      marginHorizontal: 20,
      marginTop: 20,
      borderRadius: 12,
      overflow: 'hidden',
    },
    imageScrollView: {
      height: 300,
    },
    image: {
      width: imageWidth,
      height: 300,
      borderRadius: 12,
    },
    navArrow: {
      position: 'absolute',
      top: '50%',
      marginTop: -20,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
    },
    leftArrow: {
      left: 12,
    },
    rightArrow: {
      right: 12,
    },
    imageIndicators: {
      position: 'absolute',
      bottom: 12,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 6,
    },
    indicator: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: 'rgba(255, 255, 255, 0.5)',
    },
    activeIndicator: {
      backgroundColor: '#FFFFFF',
      width: 20,
    },
    favoriteButton: {
      position: 'absolute',
      top: 12,
      right: 12,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    favoriteButtonDisabled: {
      opacity: 0.6,
    },
    statusContainer: {
      position: 'absolute',
      top: 12,
      left: 12,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      gap: 4,
    },
    openBadge: {
      backgroundColor: '#10B981',
    },
    closedBadge: {
      backgroundColor: '#EF4444',
    },
    statusText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    details: {
      padding: 20,
    },
    titleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    title: {
      flex: 1,
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.text,
      marginRight: 12,
    },
    rating: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingText: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.textSecondary,
      marginLeft: 4,
    },
    meta: {
      marginBottom: 16,
    },
    categoryBadge: {
      alignSelf: 'flex-start',
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 8,
    },
    categoryText: {
      fontSize: 14,
      fontWeight: '600',
    },
    description: {
      fontSize: 16,
      color: colors.textSecondary,
      lineHeight: 24,
      marginBottom: 20,
    },
    addressContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 16,
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderLeftWidth: 4,
      borderLeftColor: '#8B5CF6',
    },
    addressTextContainer: {
      flex: 1,
      marginLeft: 12,
    },
    addressStreet: {
      fontSize: 16,
      color: colors.text,
      fontWeight: '600',
      marginBottom: 4,
    },
    addressCityState: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    detailsRow: {
      marginBottom: 16,
    },
    detailItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    detailText: {
      fontSize: 14,
      color: colors.textSecondary,
      marginLeft: 8,
      fontWeight: '500',
    },
    contactContainer: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
    },
    contactButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 8,
      backgroundColor: colors.borderLight,
      gap: 6,
    },
    contactText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    buttonContainer: {
      flexDirection: 'column',
      gap: 12,
    },
    directionsButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor: '#8B5CF6',
      minHeight: 48,
    },
    directionsButtonDisabled: {
      opacity: 0.7,
    },
    directionsText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
      marginLeft: 8,
      textAlign: 'center',
    },
    secondaryButtonContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    addToTripButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#8B5CF6',
      backgroundColor: colors.surface,
      minHeight: 44,
    },
    addToTripButtonDisabled: {
      opacity: 0.7,
    },
    addToTripText: {
      fontSize: 12,
      fontWeight: 600,
      color: '#8B5CF6',
      marginLeft: 4,
      textAlign: 'center',
    },
    removeFromTripButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#F97316',
      backgroundColor: '#F97316',
      minHeight: 44,
    },
    removeFromTripText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FFFFFF',
      marginLeft: 4,
      textAlign: 'center',
    },
    viewButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#4285F4',
      backgroundColor: colors.surface,
      minHeight: 44,
    },
    viewText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#4285F4',
      marginLeft: 4,
    },
    shareButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#10B981',
      backgroundColor: colors.surface,
      minHeight: 44,
    },
    shareText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#10B981',
      marginLeft: 4,
    },
    notFoundContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
    },
    loadingTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      marginTop: 16,
      marginBottom: 8,
    },
    loadingText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
    },
    notFoundTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginTop: 16,
      marginBottom: 16,
    },
    notFoundText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 32,
    },
    notFoundActions: {
      alignItems: 'center',
      gap: 16,
    },
    retryButton: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 12,
    },
    retryButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    backToSearchButton: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 12,
    },
    backToSearchText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    bottomSpacing: {
      height: 40,
    },
  });
}
