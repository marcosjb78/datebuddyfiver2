import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  Platform,
} from 'react-native';
import { X, Star, MapPin, Navigation, Globe, Phone, Clock, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { DirectionsPopup } from '@/components/DirectionsPopup';
import { TripItem } from '@/contexts/TripPlannerContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { SubscriptionPrompt } from '@/components/SubscriptionPrompt';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

interface Props {
  visible: boolean;
  onClose: () => void;
  item: TripItem | null;
}

const { width: screenWidth } = Dimensions.get('window');
const imageWidth = screenWidth - 80; // Account for modal padding

export function TripItemModal({ visible, onClose, item }: Props) {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { subscriptionStatus } = useSubscription();
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [showDirectionsPopup, setShowDirectionsPopup] = React.useState(false);
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = React.useState(false);

  if (!item) return null;

  const handleDirectionsPress = () => {
    setShowDirectionsPopup(true);
  };

  const handleNavigationSelected = async (provider: 'google' | 'waze') => {
    try {
      const encodedAddress = encodeURIComponent(item.address);
      
      if (provider === 'google') {
        const directionsUrl = Platform.select({
          ios: `http://maps.apple.com/?daddr=${encodedAddress}`,
          android: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
          default: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
        });
        Linking.openURL(directionsUrl);
      } else {
        // Waze URL
        const wazeUrl = `https://waze.com/ul?q=${encodedAddress}`;
        Linking.openURL(wazeUrl);
      }
    } catch (error) {
      console.error('Error opening directions:', error);
    }
  };

  const handleWebsitePress = () => {
    if (item.website) {
      Linking.openURL(item.website);
    }
  };

  const handlePhonePress = () => {
    if (item.phoneNumber) {
      const phoneUrl = `tel:${item.phoneNumber}`;
      Linking.openURL(phoneUrl);
    }
  };

  const getCategoryColor = (category: string) => {
    // Check if it's a love/date idea category
    if (category.startsWith('romantic_') || 
        ['rooftop_hangouts', 'waterfront_dining', 'outdoor_dining', 'sunset_spots', 'best_picnics', 'best_lookout_points',
         'drive_in_movies', 'lake_riverside_walks', 'romantic_walks', 'nighttime_date_spots', 'romantic_boat_rides', 
         'slow_dance_places', 'jazz_piano_bars'].includes(category)) {
      return '#EC4899'; // Pink color for date ideas
    } else {
      // Regular categories
      const colors: Record<string, string> = {
        fast_food: '#F97316',
        parks: '#10B981',
        picnics: '#84CC16',
        activities: '#EC4899',
        beaches: '#06B6D4',
        waterfronts: '#0EA5E9',
        shopping: '#F59E0B',
        markets: '#EAB308',
        entertainment: '#8B5CF6',
        museums: '#6366F1',
      };
      return colors[category] || '#6B7280';
    }
  };

  const getCategoryName = (category: string) => {
    // Format category name by replacing underscores with spaces and capitalizing words
    function formatCategoryName(name: string) {
      return name.split('_')
             .map(word => word.charAt(0).toUpperCase() + word.slice(1))
             .join(' ');
    };

    const categoryMap: Record<string, string> = {
      'fast_food': 'Fast Food & Dining',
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
    }
    
    return categoryMap[category] || formatCategoryName(category);
  };

  // Get multiple images for the location
  const getLocationImages = () => {
    const images = [];
    
    // Add Google Places photos first if available
    if (item.googlePhotos && item.googlePhotos.length > 0) {
      item.googlePhotos.forEach(photo => {
        if (photo.url && photo.url.includes('googleapis.com')) {
          images.push(photo.url);
        }
      });
    }
    
    // Always include the main image
    images.push(item.image);
    
    // Limit to 5 images max
    return images.slice(0, 5);
  };

  const images = getLocationImages();

  const handlePrevImage = () => {
    const prevIndex = currentImageIndex > 0 ? currentImageIndex - 1 : images.length - 1;
    setCurrentImageIndex(prevIndex);
  };

  const handleNextImage = () => {
    const nextIndex = currentImageIndex < images.length - 1 ? currentImageIndex + 1 : 0;
    setCurrentImageIndex(nextIndex);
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

  const { street, cityState } = formatAddressForDisplay(item.address);

  const styles = createStyles(themeColors);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X color={themeColors.textSecondary} size={28} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.imageContainer}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(event.nativeEvent.contentOffset.x / imageWidth);
                setCurrentImageIndex(index);
              }}
              style={styles.imageScrollView}
            >
              {images.map((imageUri, index) => (
                <Image 
                  key={`${imageUri}-${index}`}
                  source={{ uri: imageUri }} 
                  style={styles.image}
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
            
            {/* Status indicators */}
            <View style={styles.statusContainer}>
              {item.isOpen !== undefined && (
                <View style={[styles.statusBadge, item.isOpen ? styles.openBadge : styles.closedBadge]}>
                  <Clock color="#FFFFFF" size={10} />
                  <Text style={styles.statusText}>
                    {item.isOpen ? 'Open' : 'Closed'}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.details}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.rating}>
                <Star color="#FCD34D" size={14} fill="#FCD34D" />
                <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
              </View>
            </View>

            <View style={styles.meta}>
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: getCategoryColor(item.category) + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    { color: getCategoryColor(item.category) },
                  ]}
                >
                  {getCategoryName(item.category)}
                </Text>
              </View>
            </View>

            <Text style={styles.description}>{item.description}</Text>

            <View style={styles.addressContainer}>
              <MapPin color="#8B5CF6" size={14} />
              <View style={styles.addressTextContainer}>
                <Text style={styles.addressStreet}>{street}</Text>
                {cityState && (
                  <Text style={styles.addressCityState}>{cityState}</Text>
                )}
              </View>
            </View>

            <View style={styles.details}>
              <View style={styles.detailItem}>
                <Navigation color="#6B7280" size={14} />
                <Text style={styles.detailText}>
                  {item.distance === 0 ? 'Near Me' : `${item.distance} miles away`}
                </Text>
              </View>
            </View>

            {/* Contact info */}
            {(item.phoneNumber || item.website) && (
              <View style={styles.contactContainer}>
                {item.phoneNumber && (
                  <TouchableOpacity style={styles.contactButton} onPress={handlePhonePress}>
                    <Phone color="#10B981" size={14} />
                    <Text style={styles.contactText}>Call</Text>
                  </TouchableOpacity>
                )}
                {item.website && (
                  <TouchableOpacity style={styles.contactButton} onPress={handleWebsitePress}>
                    <Globe color="#3B82F6" size={14} />
                    <Text style={styles.contactText}>Website</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </ScrollView>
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
        address={item.address}
        onDirectionsSelected={handleNavigationSelected}
        requireSubscription={false}
      />
    </Modal>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 250,
    marginHorizontal: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  imageScrollView: {
    height: 250,
  },
  image: {
    width: imageWidth,
    height: 250,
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
    fontSize: 24,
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
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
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
});