import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Platform,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { Search, MapPin, Navigation, Loader, X, Key, House, Heart } from 'lucide-react-native';
import * as Location from 'expo-location';
import { SearchFilters } from '@/types';
import { categories, loveCategories } from '@/data/mockData';
import { DistanceSlider } from '@/components/DistanceSlider';
import { DatingPlacesLogo } from '@/components/DateBuddyLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ApiKeySetup } from '@/components/ApiKeySetup';
import { DirectionsPopup } from '@/components/DirectionsPopup';
import { SEOHead } from '@/components/SEOHead';
import { googlePlacesService } from '@/services/googlePlaces';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { useUser } from '@/contexts/UserContext';

type SearchMode = 'love' | 'category' | 'word' | null;

export default function SearchScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user } = useUser();
  const scrollViewRef = useRef<ScrollView>(null);
  const isMountedRef = useRef(true);
  
  const [filters, setFilters] = useState<SearchFilters>({
    distance: 25,
    location: 'current',
    customLocation: '',
    categories: [],
    keyword: '',
  });
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [currentLocationText, setCurrentLocationText] = useState('');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showApiKeySetup, setShowApiKeySetup] = useState(false);
  const [hasValidApiKey, setHasValidApiKey] = useState(false);
  const [searchMode, setSearchMode] = useState<SearchMode>(null);
  const [showDirectionsPopup, setShowDirectionsPopup] = useState(false);
  const [directionsAddress, setDirectionsAddress] = useState('');

  // Check API key status on mount and when component updates
  useEffect(() => {
    const checkApiKey = () => {
      const placesApiKey = googlePlacesService.getApiKey();
      const geocodingApiKey = googlePlacesService.getGeocodingApiKey();
      console.log('Search: Checking API keys:', {
        hasPlacesKey: !!placesApiKey,
        hasGeocodingKey: !!geocodingApiKey,
        placesKeyLength: placesApiKey?.length,
        geocodingKeyLength: geocodingApiKey?.length,
        startsWithAIza: placesApiKey?.startsWith('AIza'),
        isPlaceholder: placesApiKey === 'your_google_places_api_key_here',
        platform: typeof window !== 'undefined' ? 'web' : 'native'
      });
      
      const isValid = !!(placesApiKey && 
                        placesApiKey !== 'your_google_places_api_key_here' && 
                        placesApiKey.length > 20 &&
                        placesApiKey.startsWith('AIza'));
      
      console.log('Search: API key validation result:', isValid);
      setHasValidApiKey(isValid);
    };

    checkApiKey();
    
    // Check again after a short delay in case environment variables load asynchronously
    const timer = setTimeout(checkApiKey, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // Cleanup function to track unmounting
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const updateFilters = (updates: Partial<SearchFilters>) => {
    if (isMountedRef.current) {
      setFilters(prev => ({ ...prev, ...updates }));
    }
  };

  const toggleCategory = (categoryId: string) => {
    const newCategories = filters.categories.includes(categoryId)
      ? filters.categories.filter(id => id !== categoryId)
      : [...filters.categories, categoryId];
    
    updateFilters({ categories: newCategories });
  };

  const clearKeyword = () => {
    updateFilters({ keyword: '' });
  };

  const getCurrentLocation = async () => {
    if (!isMountedRef.current) return;
    
    setLocationError(null);
    
    if (Platform.OS === 'web') {
      // For web, use browser geolocation API with better error handling
      if (!navigator.geolocation) {
        if (isMountedRef.current) {
          setLocationError('Geolocation is not supported by this browser');
        }
        return;
      }

      if (isMountedRef.current) {
        setIsGettingLocation(true);
      }
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            if (!isMountedRef.current) return;
            
            const { latitude, longitude } = position.coords;
            console.log('Got web location:', latitude, longitude);
            
            // Reverse geocode to get address
            try {
              const reverseGeocode = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
              });

              if (reverseGeocode.length > 0) {
                const address = reverseGeocode[0];
                const locationText = `${address.city || address.subregion || 'Unknown'}, ${address.region || address.country || ''}`;
                if (isMountedRef.current) {
                  setCurrentLocationText(locationText);
                  setLocationError(null);
                }
              } else {
                if (isMountedRef.current) {
                  setCurrentLocationText(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
                  setLocationError(null);
                }
              }
            } catch (geocodeError) {
              console.error('Error reverse geocoding:', geocodeError);
              if (isMountedRef.current) {
                setCurrentLocationText('Current Location');
                setLocationError(null);
              }
            }
          } catch (error) {
            console.error('Error processing location:', error);
            if (isMountedRef.current) {
              setCurrentLocationText('Current Location');
              setLocationError(null);
            }
          } finally {
            if (isMountedRef.current) {
              setIsGettingLocation(false);
            }
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          if (isMountedRef.current) {
            setIsGettingLocation(false);
          }
          
          let errorMessage = 'Unable to get your current location. ';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += 'Please allow location access when prompted.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += 'Location information is unavailable.';
              break;
            case error.TIMEOUT:
              errorMessage += 'Location request timed out. Please try again or enter your location manually.';
              break;
            default:
              errorMessage += 'Please try again or enter your location manually.';
              break;
          }
          
          if (isMountedRef.current) {
            setLocationError(errorMessage);
          }
        },
        {
          enableHighAccuracy: false,
          timeout: 120000,
          maximumAge: 600000,
        }
      );
    } else {
      // For mobile platforms
      try {
        if (isMountedRef.current) {
          setIsGettingLocation(true);
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          const errorMessage = 'We need access to your location while using this app to find date spots near you. Please go to Settings and allow location access for this app.';
          
          if (isMountedRef.current) {
            setLocationError(errorMessage);
          }
          
          Alert.alert(
            'Location Permission Required',
            errorMessage,
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Location.requestForegroundPermissionsAsync() }
            ]
          );
          
          if (isMountedRef.current) {
            setIsGettingLocation(false);
          }
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const { latitude, longitude } = location.coords;

        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (reverseGeocode.length > 0) {
          const address = reverseGeocode[0];
          const locationText = `${address.city || address.subregion || 'Unknown'}, ${address.region || address.country || ''}`;
          if (isMountedRef.current) {
            setCurrentLocationText(locationText);
            setLocationError(null);
          }
        } else {
          if (isMountedRef.current) {
            setCurrentLocationText(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
            setLocationError(null);
          }
        }
      } catch (error) {
        console.error('Error getting location:', error);
        const errorMessage = 'Unable to get your current location. Please make sure location services are enabled and try again.';
        
        if (isMountedRef.current) {
          setLocationError(errorMessage);
        }
        
        Alert.alert('Location Error', errorMessage);
      } finally {
        if (isMountedRef.current) {
          setIsGettingLocation(false);
        }
      }
    }
  };

  const handleNearMePress = () => {
    updateFilters({ location: 'current' });
    getCurrentLocation();
  };

  const handleGoHomePress = () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    // Check if user has a home address
    if (!user.homeAddress || 
        !user.homeAddress.street || 
        !user.homeAddress.city || 
        !user.homeAddress.state) {
      
      Alert.alert(
        'Home Address Required',
        'To use the "Go Home" feature, please add your home address in your profile settings. This will allow you to get GPS directions to your home from any dating place.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Address', onPress: () => router.push('/profile/edit') }
        ]
      );
      return;
    }

    // Create full address string
    const fullAddress = `${user.homeAddress.street}, ${user.homeAddress.city}, ${user.homeAddress.state} ${user.homeAddress.zipCode || ''}`.trim();
    
    // Show directions popup to let user choose navigation app
    setShowDirectionsPopup(true);
    setDirectionsAddress(fullAddress);
  };

  const validateSearchInputs = () => {
    if (filters.location === 'current') {
      if (!currentLocationText && !isGettingLocation) {
        setLocationError('Please allow location access or enter a custom location');
        return false;
      }
    } else if (filters.location === 'custom') {
      if (!filters.customLocation.trim()) {
        if (Platform.OS !== 'web') {
          Alert.alert('Location Required', 'Please enter a city, state, zip code, or address to search');
        } else {
          setLocationError('Please enter a city, state, zip code, or address to search');
        }
        return false;
      }
      if (filters.customLocation.trim().length < 2) {
        if (Platform.OS !== 'web') {
          Alert.alert('Invalid Location', 'Please enter a valid location (at least 2 characters)');
        } else {
          setLocationError('Please enter a valid location (at least 2 characters)');
        }
        return false;
      }
    }

    return true;
  };

  const handleSearch = () => {
    setLocationError(null);
    
    if (!validateSearchInputs()) {
      return;
    }

    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    
    let searchLocation = filters.location;
    let searchLocationText = '';
    
    if (filters.location === 'current') {
      searchLocationText = currentLocationText;
    } else {
      searchLocationText = filters.customLocation.trim();
    }
    
    console.log('Starting search with filters:', {
      ...filters,
      searchLocationText
    });
    
    router.push({
      pathname: '/(tabs)/results',
      params: {
        distance: filters.distance.toString(),
        location: searchLocation,
        customLocation: filters.customLocation,
        currentLocationText: searchLocationText,
        categories: filters.categories.join(','),
        keyword: filters.keyword,
      },
    });
  };

  const getSelectedCategoriesText = () => {
    if (filters.categories.length === 0) return 'All categories';
    if (filters.categories.length === 1) {
      // Check both regular categories and love categories
      const allCategories = [...categories, ...loveCategories];
      const category = allCategories.find(c => c.id === filters.categories[0]);
      return category?.name || 'Unknown';
    }
    return `${filters.categories.length} categories selected`;
  };

  const handleApiKeySet = (placesApiKey: string, geocodingApiKey?: string) => {
    console.log('Setting API keys in search screen:', {
      placesKey: placesApiKey.substring(0, 10) + '...',
      geocodingKey: geocodingApiKey ? geocodingApiKey.substring(0, 10) + '...' : 'same as places'
    });
    googlePlacesService.setApiKey(placesApiKey, geocodingApiKey);
    setHasValidApiKey(true);
    setShowApiKeySetup(false);
    
    setTimeout(() => {
      const isValid = !!(placesApiKey && 
                        placesApiKey !== 'your_google_places_api_key_here' && 
                        placesApiKey.length > 20 &&
                        placesApiKey.startsWith('AIza'));
      console.log('API key re-validation:', isValid);
      setHasValidApiKey(isValid);
    }, 100);
  };

  const handleSearchModeSelect = (mode: SearchMode) => {
    // Clear all previous selections when switching modes
    setSearchMode(mode);
    updateFilters({ 
      keyword: '', 
      categories: [] 
    });
  };

  const handleNavigationSelected = async (provider: 'google' | 'waze') => {
    try {
      const encodedAddress = encodeURIComponent(directionsAddress);

      if (provider === 'google') {
        if (Platform.OS === 'web') {
          Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`);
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
    }
  };

  useEffect(() => {
    if (filters.location === 'current' && !currentLocationText && !isGettingLocation) {
      // Defer location request to improve initial load time
      if (Platform.OS === 'web') {
        setTimeout(() => {
          getCurrentLocation();
        }, 0);
      } else {
        getCurrentLocation();
      }
    }
  }, []);

  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Find Perfect Dating Places Near You"
        description="Discover amazing dating locations with Dating Places. Search for romantic restaurants, fun activities, parks, and entertainment venues near you. Plan the perfect date with personalized recommendations."
        keywords="dating places, romantic restaurants, date ideas, couples activities, dating locations, romantic places, date planning, relationship activities, local dating, date venues"
        path="/"
      />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <DatingPlacesLogo size="large" />
          </View>
          <ThemeToggle />
        </View>
        <Text style={styles.subtitle}>Set your preferences and discover amazing places</Text>
        
        {!hasValidApiKey && (
          <TouchableOpacity 
            style={styles.apiKeyButton} 
            onPress={() => setShowApiKeySetup(true)}
          >
            <Key color="#F59E0B" size={16} />
            <Text style={styles.apiKeyButtonText}>Setup API Key for Real Places</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.content} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <Text style={styles.sectionTitle}>Distance</Text>
              <TouchableOpacity style={styles.goHomeButton} onPress={handleGoHomePress}>
                <House color={themeColors.primary} size={20} />
                <Text style={styles.goHomeText}>Go Home</Text>
              </TouchableOpacity>
            </View>
          </View>
          <DistanceSlider
            value={filters.distance}
            onValueChange={(distance) => updateFilters({ distance })}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <View style={styles.locationButtons}>
            <TouchableOpacity
              style={[
                styles.locationButton,
                filters.location === 'current' && styles.locationButtonActive,
              ]}
              onPress={handleNearMePress}
              disabled={isGettingLocation}
            >
              {isGettingLocation ? (
                <Loader
                  color={filters.location === 'current' ? themeColors.primary : themeColors.textSecondary}
                  size={14}
                />
              ) : (
                <Navigation
                  color={filters.location === 'current' ? themeColors.primary : themeColors.textSecondary}
                  size={14}
                />
              )}
              <Text
                style={[
                  styles.locationButtonText,
                  filters.location === 'current' && styles.locationButtonTextActive,
                ]}
              >
                Near Me
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.locationButton,
                filters.location === 'custom' && styles.locationButtonActive,
              ]}
              onPress={() => updateFilters({ location: 'custom' })}
            >
              <MapPin
                color={filters.location === 'custom' ? themeColors.primary : themeColors.textSecondary}
                size={14}
              />
              <Text
                style={[
                  styles.locationButtonText,
                  filters.location === 'custom' && styles.locationButtonTextActive,
                ]}
              >
                Custom Location
              </Text>
            </TouchableOpacity>
          </View>

          {filters.location === 'current' && (
            <View style={styles.locationStatus}>
              {isGettingLocation ? (
                <Text style={styles.locationStatusText}>Getting your location...</Text>
              ) : currentLocationText ? (
                <Text style={styles.locationStatusText}>📍 {currentLocationText}</Text>
              ) : locationError ? (
                <Text style={styles.locationErrorText}>{locationError}</Text>
              ) : null}
            </View>
          )}

          {filters.location === 'custom' && (
            <View style={styles.customLocationContainer}>
              <TextInput
                style={[
                  styles.locationInput,
                  filters.customLocation.length > 0 && styles.locationInputActive
                ]}
                placeholder="Enter city, state, zip code, or address"
                value={filters.customLocation}
                onChangeText={(customLocation) => updateFilters({ customLocation })}
                placeholderTextColor={themeColors.textTertiary}
                autoCapitalize="words"
                autoCorrect={false}
              />
              <Text style={styles.locationInputHint}>
                Examples: "Birmingham, AL", "New York, NY", "90210", "123 Main St, Chicago"
              </Text>
              {locationError && (
                <Text style={styles.locationErrorText}>{locationError}</Text>
              )}
            </View>
          )}
        </View>

        {/* Search Mode Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose one</Text>
          <View style={styles.searchModeContainer}>
            <TouchableOpacity
              style={[
                styles.searchModeButton,
                searchMode === 'love' && styles.searchModeButtonActive,
              ]}
              onPress={() => handleSearchModeSelect('love')}
            >
              <Heart
                color={searchMode === 'love' ? '#EC4899' : themeColors.textSecondary}
                size={32}
                fill={searchMode === 'love' ? '#EC4899' : 'transparent'}
              />
              <Text
                style={[
                  styles.searchModeText,
                  searchMode === 'love' && styles.searchModeTextActive,
                ]}
              >
                Date ideas
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.searchModeButton,
                searchMode === 'category' && styles.searchModeButtonActive,
              ]}
              onPress={() => handleSearchModeSelect('category')}
            >
              <MapPin
                color={searchMode === 'category' ? themeColors.primary : themeColors.textSecondary}
                size={32}
              />
              <Text
                style={[
                  styles.searchModeText,
                  searchMode === 'category' && styles.searchModeTextActive,
                ]}
              >
                Categories
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.searchModeButton,
                searchMode === 'word' && styles.searchModeButtonActive,
              ]}
              onPress={() => handleSearchModeSelect('word')}
            >
              <Search
                color={searchMode === 'word' ? themeColors.primary : themeColors.textSecondary}
                size={32}
              />
              <Text
                style={[
                  styles.searchModeText,
                  searchMode === 'word' && styles.searchModeTextActive,
                ]}
              >
                Word search
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Ideas Section - Only show when love mode is selected */}
        {searchMode === 'love' && (
          <View style={styles.section}>
            <View style={styles.loveSectionHeader}>
              <Heart color="#EC4899" size={20} fill="#EC4899" />
              <Text style={styles.loveSectionTitle}>Date ideas</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Perfect romantic places for couples</Text>
            
            <View style={styles.categories}>
              {loveCategories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryChip,
                    styles.loveCategoryChip,
                    filters.categories.includes(category.id) && styles.loveCategoryChipActive,
                  ]}
                  onPress={() => toggleCategory(category.id)}
                >
                  <Text style={styles.categoryEmoji}>{category.icon}</Text>
                  <Text
                    style={[
                      styles.categoryText,
                      filters.categories.includes(category.id) && styles.categoryTextActive,
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Categories Section - Only show when category mode is selected */}
        {searchMode === 'category' && (
          <View style={styles.section}>
            <View style={styles.categorySectionHeader}>
              <MapPin color={themeColors.primary} size={20} />
              <Text style={styles.categorySectionTitle}>Categories</Text>
            </View>
            <Text style={styles.sectionSubtitle}>{getSelectedCategoriesText()}</Text>
            
            <View style={styles.categories}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryChip,
                    filters.categories.includes(category.id) && styles.categoryChipActive,
                  ]}
                  onPress={() => toggleCategory(category.id)}
                >
                  <Text style={styles.categoryEmoji}>{category.icon}</Text>
                  <Text
                    style={[
                      styles.categoryText,
                      filters.categories.includes(category.id) && styles.categoryTextActive,
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Word Search Section - Only show when word mode is selected */}
        {searchMode === 'word' && (
          <View style={styles.section}>
            <View style={styles.keywordSectionHeader}>
              <Search color="#3B82F6" size={20} />
              <Text style={styles.keywordSectionTitle}>What are you looking for?</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Search for specific places like "ice cream", "pizza", "coffee", etc.
            </Text>
            
            <View style={[
              styles.keywordInputContainer,
              filters.keyword.length > 0 && styles.keywordInputContainerActive
            ]}>
              <Search color={filters.keyword.length > 0 ? themeColors.primary : themeColors.textSecondary} size={18} style={styles.keywordInputIcon} />
              <TextInput
                style={styles.keywordInput}
                placeholder="e.g., ice cream, pizza, coffee shop..."
                value={filters.keyword}
                onChangeText={(keyword) => updateFilters({ keyword })}
                placeholderTextColor={themeColors.textTertiary}
              />
              {filters.keyword.length > 0 && (
                <TouchableOpacity
                  style={styles.clearKeywordButton}
                  onPress={clearKeyword}
                >
                  <X color={themeColors.primary} size={16} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Search Button - Only show when a mode is selected */}
        {searchMode && (
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Search color="#FFFFFF" size={20} />
            <Text style={styles.searchButtonText}>Search Dating Places</Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomSpacing} />
      </ScrollView>

      <ApiKeySetup
        visible={showApiKeySetup}
        onClose={() => setShowApiKeySetup(false)}
        onApiKeySet={handleApiKeySet}
      />

      <DirectionsPopup
        visible={showDirectionsPopup}
        onClose={() => setShowDirectionsPopup(false)}
        address={directionsAddress}
        onDirectionsSelected={handleNavigationSelected}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 8,
    position: 'relative',
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    paddingBottom: 8,
  },
  apiKeyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  apiKeyButtonText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
    marginLeft: 6,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  sectionHeader: {
    marginBottom: 4,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  loveSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  loveSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#EC4899',
    marginLeft: 8,
  },
  categorySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  categorySectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 8,
  },
  keywordSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  keywordSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#3B82F6',
    marginLeft: 8,
  },
  goHomeButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.primary + '0D',
  },
  goHomeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 2,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  searchModeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  searchModeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 100,
    justifyContent: 'center',
  },
  searchModeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '0D',
  },
  searchModeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  searchModeTextActive: {
    color: colors.primary,
  },
  keywordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: colors.border,
    minHeight: 48,
  },
  keywordInputContainerActive: {
    backgroundColor: colors.primary + '0D',
    borderColor: colors.primary,
  },
  keywordInputIcon: {
    marginRight: 12,
  },
  keywordInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: colors.text,
  },
  clearKeywordButton: {
    padding: 4,
    marginLeft: 8,
  },
  locationButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  locationButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 44,
  },
  locationButtonActive: {
    backgroundColor: colors.primary + '0D',
    borderColor: colors.primary,
  },
  locationButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginLeft: 6,
    textAlign: 'center',
    flexShrink: 1,
  },
  locationButtonTextActive: {
    color: colors.primary,
  },
  locationStatus: {
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.success + '1A',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  locationStatusText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  locationErrorText: {
    fontSize: 14,
    color: colors.error,
    fontWeight: '500',
    marginTop: 8,
  },
  customLocationContainer: {
    marginBottom: 16,
  },
  locationInput: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.text,
    marginBottom: 8,
  },
  locationInputActive: {
    backgroundColor: colors.primary + '0D',
    borderColor: colors.primary,
  },
  locationInputHint: {
    fontSize: 12,
    color: colors.textTertiary,
    fontStyle: 'italic',
    paddingHorizontal: 4,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 100,
  },
  categoryChipActive: {
    backgroundColor: colors.primary + '0D',
    borderColor: colors.primary,
  },
  loveCategoryChip: {
    borderColor: '#EC4899' + '40',
    backgroundColor: '#EC4899' + '0A',
  },
  loveCategoryChipActive: {
    backgroundColor: colors.primary + '0D',
    borderColor: colors.primary,
  },
  categoryEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.primary,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    marginTop: 32,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  searchButtonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  bottomSpacing: {
    height: 40,
  },
});