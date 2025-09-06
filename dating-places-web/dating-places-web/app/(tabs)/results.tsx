import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  InteractionManager,
} from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import { MapPin, Filter, ArrowLeft, CircleAlert as AlertCircle, RefreshCw, Key, Star, X, Heart, Route, Search } from 'lucide-react-native';
import * as Location from 'expo-location';
import { categories, loveCategories } from '@/data/mockData';
import { LocationCard } from '@/components/LocationCard';
import { Location as LocationType, SearchFilters, LocationCoordinates } from '@/types';
import { usePlacesSearch } from '@/hooks/usePlacesSearch';
import { ApiKeySetup } from '@/components/ApiKeySetup';
import { SEOHead } from '@/components/SEOHead';
import { googlePlacesService } from '@/services/googlePlaces';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

export default function ResultsScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const params = useLocalSearchParams();
  const scrollViewRef = useRef<ScrollView>(null);
  const { searchPlaces, isLoading, error, results, clearError } = usePlacesSearch();
  const { subscriptionStatus, shouldLimitResultsPerSearch, getMaxResultsPerSearch } = useSubscription();
  const [userLocation, setUserLocation] = useState<LocationCoordinates | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [searchId, setSearchId] = useState<string>('');
  const [hasSearched, setHasSearched] = useState(false);
  const [showApiKeySetup, setShowApiKeySetup] = useState(false);
  const [hasValidApiKey, setHasValidApiKey] = useState(false);
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [filteredResults, setFilteredResults] = useState<LocationType[]>([]);

  // Check API key status on mount and when component updates
  useEffect(() => {
    const checkApiKey = () => {
      const placesApiKey = googlePlacesService.getApiKey();
      const geocodingApiKey = googlePlacesService.getGeocodingApiKey();
      console.log('Results: Checking API keys:', {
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
      
      console.log('Results: API key validation result:', isValid);
      setHasValidApiKey(isValid);
    };

    checkApiKey();
    
    // Check again after a short delay in case environment variables load asynchronously
    const timer = setTimeout(checkApiKey, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // Check if we have valid search parameters
  const hasSearchParams = useMemo(() => {
    return !!(params.distance || params.location || params.categories || params.keyword);
  }, [params.distance, params.location, params.categories, params.keyword]);

  // Derive filters from params using useMemo to prevent unnecessary recalculations
  const activeFilters = useMemo((): SearchFilters & { currentLocationText?: string } => {
    if (hasSearchParams) {
      return {
        distance: parseInt(params.distance as string) || 25,
        location: (params.location as 'current' | 'custom') || 'current',
        customLocation: (params.customLocation as string) || '',
        currentLocationText: (params.currentLocationText as string) || '',
        categories: params.categories ? (params.categories as string).split(',').filter(Boolean) : [],
        keyword: (params.keyword as string) || '',
      };
    }
    return {
      distance: 25,
      location: 'current',
      customLocation: '',
      currentLocationText: '',
      categories: [],
      keyword: '',
    };
  }, [hasSearchParams, params.distance, params.location, params.customLocation, params.currentLocationText, params.categories, params.keyword]);

  // Create a unique search ID based on search parameters
  const currentSearchId = useMemo(() => {
    return JSON.stringify({
      distance: activeFilters.distance,
      location: activeFilters.location,
      customLocation: activeFilters.customLocation,
      categories: activeFilters.categories,
      keyword: activeFilters.keyword,
      timestamp: Date.now() // Add timestamp to ensure uniqueness
    });
  }, [activeFilters]);

  // Apply subscription limits to results - limit per search, not total
  const limitedResults = useMemo(() => {
    // Always check current subscription status for real-time updates
    if (!subscriptionStatus.isSubscribed) {
      const maxResults = getMaxResultsPerSearch();
      return results.slice(0, maxResults);
    }
    return results;
  }, [results, subscriptionStatus.isSubscribed, getMaxResultsPerSearch]);

  // Get user location if needed
  const getUserLocation = useCallback(async () => {
    if (activeFilters.location !== 'current') return;

    console.log('🌍 Getting user location...');
    setIsGettingLocation(true);
    
    try {
      if (Platform.OS === 'web') {
        // For web, use browser geolocation API
        if (!navigator.geolocation) {
          console.error('Geolocation is not supported by this browser');
          // Use default location (Birmingham, AL) as fallback
          setUserLocation({ latitude: 33.5186, longitude: -86.8104 });
          return;
        }

        return new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const { latitude, longitude } = position.coords;
              console.log('✅ Got web location:', latitude, longitude);
              setUserLocation({ latitude, longitude });
              resolve();
            },
            (error) => {
              console.error('❌ Error getting web location:', error);
              // Use default location (Birmingham, AL) as fallback
              setUserLocation({ latitude: 33.5186, longitude: -86.8104 });
              resolve();
            },
            {
              enableHighAccuracy: false,
              timeout: 120000,
              maximumAge: 60000,
            }
          );
        });
      } else {
        // For mobile platforms - request foreground permissions (while app is in use)
        const { status } = await Location.requestForegroundPermissionsAsync();
        
        if (status !== 'granted') {
          console.error('Location permission not granted');
          // Use default location as fallback
          setUserLocation({ latitude: 33.5186, longitude: -86.8104 });
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }
    } catch (error) {
      console.error('❌ Error getting user location:', error);
      // Use default location as fallback
      setUserLocation({ latitude: 33.5186, longitude: -86.8104 });
    } finally {
      setIsGettingLocation(false);
    }
  }, [activeFilters.location]);

  // Perform search when filters or location change
  const performSearch = useCallback(async () => {
    console.log('🔍 performSearch called with search ID:', currentSearchId);

    // Scroll to top when new search results are loaded
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });

    // Always use a location for search - either user location or fallback
    const searchLocation = userLocation || { latitude: 33.5186, longitude: -86.8104 };
    console.log('🌍 Using search location:', searchLocation);

    const searchParams = {
      categories: activeFilters.categories,
      maxDistance: activeFilters.distance,
      userLocation: activeFilters.location === 'current' ? searchLocation : undefined,
      customLocation: activeFilters.location === 'custom' ? activeFilters.customLocation : undefined,
      keyword: activeFilters.keyword,
    };

    console.log('📡 Calling searchPlaces with params:', searchParams);

    try {
      await searchPlaces(searchParams);
      setSearchId(currentSearchId); // Update search ID after successful search
      setHasSearched(true);
    } catch (error) {
      console.error('❌ Search failed:', error);
      setHasSearched(true);
    }
  }, [activeFilters, userLocation, searchPlaces, currentSearchId]);

  // Get user location on mount and when location type changes
  useEffect(() => {
    if (activeFilters.location === 'current' && !userLocation && !isGettingLocation) {
      console.log('🚀 Initial location fetch');
      getUserLocation();
    }
  }, [activeFilters.location, userLocation, isGettingLocation, getUserLocation]);

  // Perform search when we have all necessary data OR when search parameters change
  useEffect(() => {
    if (hasSearchParams && currentSearchId !== searchId && hasValidApiKey) { // Only search if we have valid API key
      console.log('🚀 Search params detected or changed, checking if ready to search...');
      
      // Use InteractionManager to ensure smooth transitions
      InteractionManager.runAfterInteractions(() => {
        // For current location, wait until we have location or finished trying to get it
        if (activeFilters.location === 'current') {
          if (userLocation || !isGettingLocation) {
            console.log('✅ Ready to search with current location');
            performSearch();
          } else {
            console.log('⏳ Waiting for location...');
          }
        } else {
          // For custom location, search immediately
          console.log('✅ Ready to search with custom location');
          performSearch();
        }
      });
    }
  }, [hasSearchParams, activeFilters.location, userLocation, isGettingLocation, performSearch, currentSearchId, searchId, hasValidApiKey]);

  // Filter results when selectedCategories or results change
  useEffect(() => {
    if (selectedCategories.length === 0) {
      setFilteredResults(limitedResults);
    } else {
      const filtered = limitedResults.filter(location => 
        selectedCategories.includes(location.category)
      );
      setFilteredResults(filtered);
    }
  }, [selectedCategories, limitedResults]);

  // Use focus effect to trigger search when navigating back to this screen
  useFocusEffect(
    useCallback(() => {
      console.log('🎯 Results screen focused, checking for new search...');
      if (hasSearchParams && currentSearchId !== searchId && hasValidApiKey) {
        console.log('🔄 New search detected on focus, triggering search...');
        // Reset search ID to force new search
        setSearchId('');
        setHasSearched(false);
      }
    }, [hasSearchParams, currentSearchId, searchId, hasValidApiKey])
  );

  const handleBackToSearch = () => {
    router.back();
  };

  const toggleCategoryFilter = () => {
    setShowCategoryFilter(!showCategoryFilter);
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const clearCategoryFilters = () => {
    setSelectedCategories([]);
  };

  const handleRetrySearch = () => {
    clearError();
    setSearchId(''); // Reset search ID to force new search
    setHasSearched(false);
    performSearch();
  };

  const handleApiKeySet = (placesApiKey: string, geocodingApiKey?: string) => {
    console.log('Setting API keys in results screen:', {
      placesKey: placesApiKey.substring(0, 10) + '...',
      geocodingKey: geocodingApiKey ? geocodingApiKey.substring(0, 10) + '...' : 'same as places'
    });
    // Set the API keys in the service
    googlePlacesService.setApiKey(placesApiKey, geocodingApiKey);
    setHasValidApiKey(true);
    setShowApiKeySetup(false);
    
    // Trigger a new search with the API keys
    setSearchId('');
    setHasSearched(false);
    
    // Re-check API key status after setting
    setTimeout(() => {
      const isValid = !!(placesApiKey && 
                        placesApiKey !== 'your_google_places_api_key_here' && 
                        placesApiKey.length > 20 &&
                        placesApiKey.startsWith('AIza'));
      console.log('API key re-validation:', isValid);
      setHasValidApiKey(isValid);
    }, 100);
  };

  const handleUpgradePress = () => {
    router.push('/subscription');
  };

  const getLocationText = () => {
    if (activeFilters.location === 'custom' && activeFilters.customLocation) {
      return activeFilters.customLocation;
    }
    if (activeFilters.location === 'current') {
      return activeFilters.currentLocationText || 'Near Me';
    }
    return 'Near Me';
  };

  const getDistanceText = () => {
    if (activeFilters.distance === 100) return 'within 100+ miles';
    return `within ${activeFilters.distance} miles`;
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
      switch (category) {
        case 'fast_food': return '#F97316';
        case 'parks': return '#10B981';
        case 'picnics': return '#84CC16';
        case 'activities': return '#EC4899';
        case 'beaches': return '#06B6D4';
        case 'waterfronts': return '#0EA5E9';
        case 'shopping': return '#F59E0B';
        case 'markets': return '#EAB308';
        case 'entertainment': return '#8B5CF6';
        case 'museums': return '#6366F1';
        default: return '#6B7280';
      }
    }
  };

  const getCategoriesText = () => {
    if (activeFilters.categories.length === 0) return 'all categories';
    if (activeFilters.categories.length === 1) {
      const categoryNames: Record<string, string> = {
        food: 'food & dining',
        park: 'parks & nature',
        show: 'shows & entertainment',
        activity: 'activities & fun',
        beaches: 'beaches & waterfront',
        shopping: 'shopping & markets',
      };
      return categoryNames[activeFilters.categories[0]] || activeFilters.categories[0];
    }
    return `${activeFilters.categories.length} categories`;
  };

  const getFilterSummary = () => {
    const parts = [
      getDistanceText(),
      getCategoriesText(),
      getLocationText()
    ];
    
    // Add keyword if present
    if (activeFilters.keyword) {
      parts.unshift(`"${activeFilters.keyword}"`);
    }
    
    return parts.join(' • ');
  };

  const getResultsTitle = () => {
    if (activeFilters.keyword) {
      return `${activeFilters.keyword} places`;
    }
    return 'Dating Places';
  };

  const getSEOTitle = () => {
    if (activeFilters.keyword) {
      return `${activeFilters.keyword} Dating Places Near ${getLocationText()}`;
    }
    return `Dating Places Near ${getLocationText()}`;
  };

  const getSEODescription = () => {
    const location = getLocationText();
    const keyword = activeFilters.keyword;
    const distance = getDistanceText();
    
    if (keyword) {
      return `Find the best ${keyword} places for dates near ${location}. Discover ${keyword} locations ${distance} with ratings, reviews, and directions. Perfect for romantic dates and couples activities.`;
    }
    
    return `Discover amazing dating places near ${location}. Find romantic restaurants, fun activities, and entertainment venues ${distance}. Perfect locations for memorable dates and couples activities.`;
  };

  const getSEOKeywords = () => {
    const location = getLocationText();
    const keyword = activeFilters.keyword;
    
    const baseKeywords = [
      'dating places',
      'romantic places',
      'couples activities',
      'date ideas',
      'dating locations',
      'romantic restaurants',
      'date venues',
      location.toLowerCase()
    ];
    
    if (keyword) {
      baseKeywords.unshift(keyword.toLowerCase(), `${keyword} near me`, `${keyword} ${location}`);
    }
    
    return baseKeywords.join(', ');
  };

  const showLoading = (isLoading || (activeFilters.location === 'current' && !userLocation && isGettingLocation));

  const styles = createStyles(themeColors);

  // Show a message if no search parameters are provided
  if (!hasSearchParams) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Search Results"
          description="Search results for dating places and romantic locations. Use our advanced search to find the perfect date venues near you."
          keywords="search results, dating places, romantic places, date search, location search"
          path="/results"
        />
        
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackToSearch}>
            <ArrowLeft color={themeColors.textSecondary} size={24} />
          </TouchableOpacity>
          <Text style={styles.title}>Search Results</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.noSearchContainer}>
          <View style={styles.noSearchTitleContainer}>
            <MapPin color={themeColors.textTertiary} size={32} />
            <Text style={styles.noSearchTitle}>No Search Performed</Text>
          </View>
          <Text style={styles.noSearchText}>
            Please go back and set your search preferences to find amazing dating places.
          </Text>
          <TouchableOpacity style={styles.backToSearchButton} onPress={handleBackToSearch}>
            <Text style={styles.backToSearchText}>Back to Search</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Show API key setup if no valid key
  if (!hasValidApiKey) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="API Key Setup Required"
          description="Configure your Google Places API key to search for real dating places and romantic locations near you."
          keywords="api key setup, google places api, dating places search, location search setup"
          path="/results"
        />
        
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackToSearch}>
            <ArrowLeft color={themeColors.textSecondary} size={24} />
          </TouchableOpacity>
          <Text style={styles.title}>API Key Required</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.apiKeyRequiredContainer}>
          <View style={styles.apiKeyRequiredTitleContainer}>
            <Key color="#F59E0B" size={32} />
            <Text style={styles.apiKeyRequiredTitle}>Google Places API Key Required</Text>
          </View>
          <Text style={styles.apiKeyRequiredText}>
            To search for real places near you, please configure your Google Places API key.
          </Text>
          <TouchableOpacity 
            style={styles.setupApiKeyButton} 
            onPress={() => setShowApiKeySetup(true)}
          >
            <Key color="#FFFFFF" size={16} />
            <Text style={styles.setupApiKeyText}>Setup API Key</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backToSearchButton} onPress={handleBackToSearch}>
            <Text style={styles.backToSearchText}>Back to Search</Text>
          </TouchableOpacity>
        </View>

        <ApiKeySetup
          visible={showApiKeySetup}
          onClose={() => setShowApiKeySetup(false)}
          onApiKeySet={handleApiKeySet}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title={getSEOTitle()}
        description={getSEODescription()}
        keywords={getSEOKeywords()}
        path="/results"
      />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackToSearch}>
            <ArrowLeft color={themeColors.textSecondary} size={28} />
          </TouchableOpacity>
          <Text style={styles.title}>{getResultsTitle()}</Text>
        </View>
        <Text style={styles.subtitle}>
          {getFilterSummary()}
        </Text>
      </View>

      {showCategoryFilter && (
        <View style={styles.categoryFilterContainer}>
          <View style={styles.categoryFilterHeader}>
            <Text style={styles.categoryFilterTitle}>Filter by category</Text>
            {selectedCategories.length > 0 && (
              <TouchableOpacity 
                style={styles.clearFiltersButton}
                onPress={clearCategoryFilters}
              >
                <Text style={styles.clearFiltersText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryFilterScroll}
            contentContainerStyle={styles.categoryFilterContent}
          >
            {/* Date Ideas Categories */}
            <View style={styles.categoryGroup}>
              <View style={styles.categoryGroupHeader}>
                <Heart color="#EC4899" size={16} fill="#EC4899" />
                <Text style={styles.categoryGroupTitle}>Date ideas</Text>
              </View>
              <View style={styles.categoryChips}>
                {loveCategories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryChip,
                      { backgroundColor: '#EC4899' + '10', borderColor: '#EC4899' + '30' },
                      selectedCategories.includes(category.id) && { 
                        backgroundColor: '#EC4899' + '20', 
                        borderColor: '#EC4899' 
                      },
                    ]}
                    onPress={() => toggleCategory(category.id)}
                  >
                    <Text style={styles.categoryEmoji}>{category.icon}</Text>
                    <Text 
                      style={[
                        styles.categoryText,
                        { color: '#EC4899' },
                        selectedCategories.includes(category.id) && { fontWeight: '700' }
                      ]}
                    >
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {/* Regular Categories */}
            <View style={styles.categoryGroup}>
              <Text style={styles.categoryGroupTitle}>General categories</Text>
              <View style={styles.categoryChips}>
                {categories.map((category) => {
                  const color = getCategoryColor(category.id);
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryChip,
                        { backgroundColor: color + '10', borderColor: color + '30' },
                        selectedCategories.includes(category.id) && { 
                          backgroundColor: color + '20', 
                          borderColor: color 
                        },
                      ]}
                      onPress={() => toggleCategory(category.id)}
                    >
                      <Text style={styles.categoryEmoji}>{category.icon}</Text>
                      <Text 
                        style={[
                          styles.categoryText,
                          { color },
                          selectedCategories.includes(category.id) && { fontWeight: '700' }
                        ]}
                      >
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      <ScrollView 
        ref={scrollViewRef}
        style={styles.results} 
        showsVerticalScrollIndicator={false}
      >
        {showLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={themeColors.primary} />
            <Text style={styles.loadingText}>
              {isGettingLocation 
                ? 'Getting your location...'
                : activeFilters.keyword 
                  ? `Searching for ${activeFilters.keyword} places...`
                  : 'Searching for amazing dating places...'
              }
            </Text>
            <Text style={styles.loadingSubtext}>This may take a few moments</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <AlertCircle color={themeColors.error} size={48} />
            <Text style={styles.errorTitle}>Search Error</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={handleRetrySearch}>
              <RefreshCw color={themeColors.primary} size={16} />
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : hasSearched ? (
          <>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsText}>
                {selectedCategories.length > 0 
                  ? `Showing ${filteredResults.length} of ${results.length} ${results.length === 1 ? 'place' : 'places'}`
                  : (subscriptionStatus.isSubscribed 
                    ? `${results.length} ${results.length === 1 ? 'place' : 'places'} found`
                    : `Showing ${Math.min(results.length, 3)} of ${results.length} ${results.length === 1 ? 'place' : 'places'}`)
                } near {getLocationText()}
                {activeFilters.keyword ? (
                  <Text style={styles.keywordHighlight}> for "{activeFilters.keyword}"</Text>
                ) : null}
              </Text>
            </View>

            {filteredResults.length > 0 ? (
              <>
                {filteredResults.map((location) => (
                  <LocationCard
                    key={`${location.id}-${searchId}`} // Add searchId to key to force re-render
                    location={location}
                  />
                ))}
                
                {/* Show subscription prompt if results are limited */}
                {!subscriptionStatus.isSubscribed && results.length > limitedResults.length && (
                  <View style={styles.subscriptionPromptContainer}>
                    {/* Red Ribbon */}
                    <View style={styles.redRibbon}>
                      <Text style={styles.ribbonText}>SPECIAL OFFER</Text>
                    </View>
                    
                    <Star color="#FFD700" size={32} fill="#FFD700" />
                    <Text style={styles.subscriptionPromptTitle}>
                      {results.length - limitedResults.length} more results available
                    </Text>
                    <Text style={styles.subscriptionPromptText}>
                      Upgrade to Pro to see all {results.length} dating places in your search
                    </Text>
                    <TouchableOpacity 
                      style={styles.upgradeButton}
                      onPress={handleUpgradePress}
                    >
                      <Star color="#FFFFFF" size={16} fill="#FFFFFF" />
                      <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                <View style={styles.bottomSpacing} />
              </>
            ) : (
              <View style={styles.noResults}>
                {selectedCategories.length > 0 ? (
                  <>
                    <View style={styles.noResultsTitleContainer}>
                      <Filter color={themeColors.textTertiary} size={32} />
                      <Text style={styles.noResultsTitle}>No matches found</Text>
                    </View>
                    <Text style={styles.noResultsText}>
                      No results match your selected categories. Try selecting different categories.
                    </Text>
                    <TouchableOpacity style={styles.adjustFiltersButton} onPress={clearCategoryFilters}>
                      <X color={themeColors.primary} size={16} />
                      <Text style={styles.adjustFiltersText}>Clear Filters</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={styles.noResultsTitleContainer}>
                      <MapPin color={themeColors.textTertiary} size={32} />
                      <Text style={styles.noResultsTitle}>
                        {activeFilters.keyword 
                          ? `No ${activeFilters.keyword} places found`
                          : 'No places found'
                        }
                      </Text>
                    </View>
                    <Text style={styles.noResultsText}>
                      {activeFilters.keyword
                        ? `Try searching for a different keyword or adjusting your filters`
                        : 'Try adjusting your filters to find more dating places in your area'
                      }
                    </Text>
                    <TouchableOpacity style={styles.adjustFiltersButton} onPress={handleBackToSearch}>
                      <Filter color={themeColors.primary} size={16} />
                      <Text style={styles.adjustFiltersText}>Adjust Search</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
          </>
        ) : (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Preparing search...</Text>
          </View>
        )}
      </ScrollView>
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
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerSpacer: {
    width: 40,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginLeft: 12,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  categoryFilterContainer: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 16,
  },
  categoryFilterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  categoryFilterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  clearFiltersButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: colors.borderLight,
  },
  clearFiltersText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  categoryFilterScroll: {
    flexGrow: 0,
  },
  categoryFilterContent: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 16,
  },
  categoryGroup: {
    marginRight: 16,
  },
  categoryGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryGroupTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginLeft: 6,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  results: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 8,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 0,
    paddingBottom: 16,
  },
  resultsText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
    fontWeight: '500',
  },
  keywordHighlight: {
    color: colors.primary,
    fontWeight: '600',
  },
  locationContext: {
    color: colors.primary,
    fontWeight: '600',
  },
  subscriptionPromptContainer: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    marginVertical: 16,
    borderWidth: 2,
    borderColor: '#FFD700',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  redRibbon: {
    position: 'absolute',
    top: 12,
    right: -30,
    backgroundColor: '#DC2626',
    paddingVertical: 6,
    paddingHorizontal: 40,
    transform: [{ rotate: '25deg' }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  ribbonText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  subscriptionPromptTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  subscriptionPromptText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  noResultsTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 32,
  },
  noResultsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 12,
  },
  noResultsText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  adjustFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  adjustFiltersText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 40,
  },
  // New styles for no search state
  noSearchContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  noSearchTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  noSearchTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 12,
  },
  noSearchText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  backToSearchButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  backToSearchText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // API Key Required styles
  apiKeyRequiredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  apiKeyRequiredTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  apiKeyRequiredTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 12,
  },
  apiKeyRequiredText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  setupApiKeyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F59E0B',
    marginBottom: 16,
  },
  setupApiKeyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});