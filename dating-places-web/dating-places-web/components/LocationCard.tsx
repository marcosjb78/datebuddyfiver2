import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  Alert,
  ScrollView,
  Dimensions,
  Share,
  InteractionManager,
} from 'react-native';
import {
  Heart,
  MapPin,
  Star,
  Navigation,
  Globe,
  Phone,
  Clock,
  ChevronLeft,
  ChevronRight,
  Plus,
  Share2,
} from 'lucide-react-native';
import * as Location from 'expo-location';
import { DirectionsPopup } from '@/components/DirectionsPopup';
import { Location as LocationType } from '@/types';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useTripPlanner } from '@/contexts/TripPlannerContext';
import { useVisitedPlaces } from '@/contexts/VisitedPlacesContext';
import { useUser } from '@/contexts/UserContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { SubscriptionPrompt } from '@/components/SubscriptionPrompt';
import { router } from 'expo-router';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

interface Props {
  location: LocationType;
}

const { width: screenWidth } = Dimensions.get('window');
const imageWidth = screenWidth - 40; // Account for card padding

export function LocationCard({ location }: Props) {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user } = useUser();
  const { subscriptionStatus } = useSubscription();
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
  const { markAsVisited } = useVisitedPlaces();
  const { addToTrip, removeFromTrip, tripItems } = useTripPlanner();
  const [isGettingDirections, setIsGettingDirections] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showDirectionsPopup, setShowDirectionsPopup] = useState(false);
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);
  const [isAddingToTrip, setIsAddingToTrip] = useState(false);
  const [optimisticFavorite, setOptimisticFavorite] = useState<boolean | null>(
    null
  );
  const scrollViewRef = useRef<ScrollView>(null);

  // Use optimistic state if available, otherwise use actual state
  const isLocationFavorite =
    optimisticFavorite !== null ? optimisticFavorite : isFavorite(location.id);

  // Check if location is already in trip
  const isInTrip = tripItems.some((item) => item.id === location.id);

  const handleFavoritePress = async () => {
    console.log('Favorite button pressed for location:', location.id);
    console.log('User:', user?.id);
    console.log('Current favorite status:', isLocationFavorite);

    if (!user) {
      console.log('No user, redirecting to auth');
      router.push('/auth');
      return;
    }

    if (isTogglingFavorite) {
      console.log('Already toggling favorite, ignoring');
      return;
    }

    // Immediately update the UI optimistically
    const newFavoriteState = !isLocationFavorite;
    setOptimisticFavorite(newFavoriteState);
    setIsTogglingFavorite(true);

    try {
      if (isLocationFavorite) {
        console.log('Removing from favorites');
        await removeFromFavorites(location.id);
        console.log('Successfully removed from favorites');
      } else {
        console.log('Adding to favorites');
        await addToFavorites(location);
        console.log('Successfully added to favorites');
      }

      // Clear optimistic state since the real state should now be updated
      setOptimisticFavorite(null);
    } catch (error) {
      console.error('Error toggling favorite:', error);

      // Revert optimistic state on error
      setOptimisticFavorite(!newFavoriteState);

      // Show error message
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update favorites';

      if (Platform.OS !== 'web') {
        Alert.alert('Error', errorMessage);
      } else {
        // For web, you could show a toast or inline error
        console.error('Favorite error:', errorMessage);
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
          // For web, open Google Maps directly
          Linking.openURL(
            `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`
          );
        } else {
          // For mobile, try to get current location first
          try {
            const { status } =
              await Location.requestForegroundPermissionsAsync();

            if (status === 'granted') {
              const currentLocation = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
              });

              const { latitude, longitude } = currentLocation.coords;

              const directionsUrl = Platform.select({
                ios: `http://maps.apple.com/?saddr=${latitude},${longitude}&daddr=${encodedAddress}`,
                android: `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodedAddress}`,
                default: `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodedAddress}`,
              });

              Linking.openURL(directionsUrl);
            } else {
              // Fallback if location permission denied
              const fallbackUrl = Platform.select({
                ios: `http://maps.apple.com/?daddr=${encodedAddress}`,
                android: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
                default: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
              });

              Linking.openURL(fallbackUrl);
            }
          } catch (error) {
            // Fallback on error
            const fallbackUrl = Platform.select({
              ios: `http://maps.apple.com/?daddr=${encodedAddress}`,
              android: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
              default: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
            });

            Linking.openURL(fallbackUrl);
          }
        }
      } else {
        // Waze URL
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
    // Create Google search URL using the location title for better results
    const searchQuery = encodeURIComponent(`"${location.title}"`);
    const googleUrl = `https://www.google.com/search?q=${searchQuery}`;
    Linking.openURL(googleUrl);
  };

  const handleShare = async () => {
    try {
      // Always use the primary location ID for consistency
      const locationId = location.id;

      // Use current domain for sharing
      const baseUrl = 'https://datingplaces.1tr.app';
      const webUrl = `${baseUrl}/location/${locationId}`;

      const shareMessage = `Check out this amazing dating place: ${location.title}\n\n${location.description}\n\nView details: ${webUrl}\n\nDiscover more romantic places with Dating Places!`;

      if (Platform.OS === 'web') {
        // Check if Web Share API is available and supported
        if (
          navigator.share &&
          navigator.canShare &&
          navigator.canShare({ text: shareMessage })
        ) {
          await navigator.share({
            title: `${location.title} - Dating Places`,
            text: shareMessage,
            url: webUrl,
          });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          // Fallback: copy to clipboard if available
          try {
            await navigator.clipboard.writeText(shareMessage);
            alert('Location details copied to clipboard!');
          } catch (clipboardError) {
            console.error('Clipboard API failed:', clipboardError);
            // Final fallback: create a temporary textarea to copy text
            const textArea = document.createElement('textarea');
            textArea.value = shareMessage;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
              document.execCommand('copy');
              alert('Location details copied to clipboard!');
            } catch (execError) {
              console.error('execCommand failed:', execError);
              // Show the share message in a prompt as last resort
              prompt('Copy this text to share:', shareMessage);
            }
            document.body.removeChild(textArea);
          }
        } else {
          // Show the share message in a prompt as fallback
          prompt('Copy this text to share:', shareMessage);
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

      // Fallback error handling
      const errorMessage = 'Failed to share location. Please try again.';

      if (Platform.OS === 'web') {
        alert(errorMessage);
      } else {
        Alert.alert('Error', errorMessage);
      }
    }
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
    // Check if it's a love/date idea category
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
      return '#EC4899'; // Pink color for date ideas
    } else {
      // Regular categories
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
    // Format category name by replacing underscores with spaces and capitalizing words
    const formatCategoryName = (name: string) => {
      return name
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    };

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

    return categoryMap[category] || formatCategoryName(category);
  };

  // Format address for better display (show city and state prominently)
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

  // Get multiple images for the location (Google Places photos + fallbacks)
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

  // Preload first image for better performance
  useEffect(() => {
    if (images.length > 0) {
      Image.prefetch(images[0]).catch(() => {
        // Ignore prefetch errors
      });
    }
  }, [images]);

  const handleImageError = (imageUrl: string) => {
    console.warn(`Failed to load image: ${imageUrl}`);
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

  // Format distance display
  const getDistanceText = () => {
    if (location.distance === 0) {
      return 'Near Me';
    }
    return `${location.distance} miles away`;
  };

  const styles = createStyles(themeColors);

  return (
    <View style={styles.card}>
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

        {/* Navigation arrows */}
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

        {/* Image indicators */}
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

        {/* Status indicators */}
        <View style={styles.statusContainer}>
          {location.isOpen !== undefined && (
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
          )}
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{location.title}</Text>
          <View style={styles.rating}>
            <Star color="#FCD34D" size={14} fill="#FCD34D" />
            <Text style={styles.ratingText}>{location.rating.toFixed(1)}</Text>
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

        <Text style={styles.description} numberOfLines={2}>
          {location.description}
        </Text>

        <View style={styles.addressContainer}>
          <MapPin color="#8B5CF6" size={14} />
          <View style={styles.addressTextContainer}>
            <Text style={styles.addressStreet} numberOfLines={1}>
              {street}
            </Text>
            {cityState && (
              <Text style={styles.addressCityState} numberOfLines={1}>
                {cityState}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Navigation color="#6B7280" size={14} />
            <Text style={styles.detailText}>{getDistanceText()}</Text>
          </View>
        </View>

        {/* Contact info */}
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
            <Navigation color="#FFFFFF" size={14} />
            <Text style={styles.directionsText}>
              {isGettingDirections ? 'Getting Directions...' : 'Directions'}
            </Text>
          </TouchableOpacity>

          <View style={styles.secondaryButtonContainer}>
            <TouchableOpacity
              style={[
                isInTrip ? styles.removeFromTripButton : styles.addToTripButton,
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
              <Globe color="#10B981" size={14} />
              <Text style={styles.viewText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Share2 color="#4285F4" size={14} />
              <Text style={styles.shareText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Directions Popup */}
      <SubscriptionPrompt
        visible={showSubscriptionPrompt}
        onClose={() => setShowSubscriptionPrompt(false)}
        featureType="tripPlanner"
        currentCount={1}
        limit={1}
      />

      <DirectionsPopup
        visible={showDirectionsPopup}
        onClose={() => setShowDirectionsPopup(false)}
        address={location.address}
        onDirectionsSelected={handleNavigationSelected}
        requireSubscription={false}
      />
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    imageContainer: {
      position: 'relative',
      height: 200,
    },
    imageScrollView: {
      height: 200,
    },
    image: {
      width: imageWidth,
      height: 200,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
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
      flexDirection: 'row',
      gap: 8,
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
    content: {
      padding: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    title: {
      flex: 1,
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginRight: 12,
    },
    rating: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingText: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.textSecondary,
      marginLeft: 4,
    },
    meta: {
      marginBottom: 12,
    },
    categoryBadge: {
      alignSelf: 'flex-start',
      paddingVertical: 4,
      paddingHorizontal: 8,
      borderRadius: 6,
    },
    categoryText: {
      fontSize: 12,
      fontWeight: '600',
    },
    description: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    addressContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12,
      paddingVertical: 10,
      paddingHorizontal: 12,
      backgroundColor: colors.background,
      borderRadius: 8,
      borderLeftWidth: 3,
      borderLeftColor: '#8B5CF6',
    },
    addressTextContainer: {
      flex: 1,
      marginLeft: 8,
    },
    addressStreet: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '600',
      marginBottom: 2,
    },
    addressCityState: {
      fontSize: 12,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    details: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      marginBottom: 16,
    },
    detailItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    detailText: {
      fontSize: 14,
      color: colors.textSecondary,
      marginLeft: 6,
      fontWeight: '500',
    },
    contactContainer: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    contactButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 6,
      backgroundColor: colors.borderLight,
      gap: 4,
    },
    contactText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    buttonContainer: {
      flexDirection: 'column',
      gap: 8,
    },
    directionsButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor: '#8B5CF6',
      minHeight: 44,
    },
    directionsButtonDisabled: {
      opacity: 0.7,
    },
    directionsText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#FFFFFF',
      marginLeft: 6,
      textAlign: 'center',
    },
    secondaryButtonContainer: {
      flexDirection: 'row',
      gap: 3,
    },
    addToTripButton: {
      flex: 1.2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#8B5CF6',
      backgroundColor: colors.surface,
      minHeight: 40,
    },
    addToTripButtonDisabled: {
      opacity: 0.7,
    },
    addToTripText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#8B5CF6',
      marginLeft: 3,
      textAlign: 'center',
      flexShrink: 1,
    },
    removeFromTripButton: {
      flex: 1.2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#F97316',
      backgroundColor: '#F97316',
      minHeight: 40,
    },
    removeFromTripText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#FFFFFF',
      marginLeft: 3,
      textAlign: 'center',
      flexShrink: 1,
    },
    viewButton: {
      flex: 0.8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#10B981',
      backgroundColor: colors.surface,
      minHeight: 40,
    },
    viewText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#10B981',
      marginLeft: 3,
    },
    shareButton: {
      flex: 0.8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 4,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#4285F4',
      backgroundColor: colors.surface,
      minHeight: 40,
    },
    shareText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#4285F4',
      marginLeft: 3,
    },
  });
