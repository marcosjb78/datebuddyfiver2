import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Platform,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Heart, Filter, X, RotateCcw, Star } from 'lucide-react-native';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useUser } from '@/contexts/UserContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { LocationCard } from '@/components/LocationCard';
import { AuthPrompt } from '@/components/AuthPrompt';
import { SEOHead } from '@/components/SEOHead';
import { categories, loveCategories } from '@/data/mockData';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { router } from 'expo-router';

export default function FavoritesScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user } = useUser();
  const { favorites } = useFavorites();
  const { subscriptionStatus } = useSubscription();
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Combine all categories for filtering
  const allCategories = [...categories, ...loveCategories];

  // Filter favorites based on selected categories
  const filteredFavorites = useMemo(() => {
    if (selectedCategories.length === 0) {
      return favorites;
    }
    return favorites.filter(location => 
      selectedCategories.includes(location.category)
    );
  }, [favorites, selectedCategories]);

  // Show all favorites for Pro users, limit to 3 for free users
  const displayedFavorites = useMemo(() => {
    if (subscriptionStatus.isSubscribed) {
      return filteredFavorites; // Pro users see all favorites
    }
    return filteredFavorites.slice(0, 3); // Free users see only 3
  }, [filteredFavorites]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
  };

  const getFilterText = () => {
    if (selectedCategories.length === 0) return 'All categories';
    if (selectedCategories.length === 1) {
      const category = allCategories.find(c => c.id === selectedCategories[0]);
      return category?.name || 'Unknown';
    }
    return `${selectedCategories.length} categories`;
  };

  const handleUpgradePress = () => {
    router.push('/subscription');
  };

  const styles = createStyles(themeColors);

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Save Your Favorite Dating Places"
          description="Create an account to save and organize your favorite dating locations. Keep track of romantic restaurants, fun activities, and amazing date venues."
          keywords="favorite dating places, save dating locations, romantic favorites, date planning, couples activities, favorite restaurants"
          path="/favorites"
        />
        <AuthPrompt
          title="Save Your Favorite Places"
          message="Create an account to save and organize your favorite dating locations"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Your Favorite Dating Places"
        description={`Manage your ${favorites.length} saved favorite dating locations. Access your collection of romantic restaurants, fun activities, and amazing date venues.`}
        keywords="favorite dating places, saved locations, romantic favorites, date planning, couples activities, favorite restaurants, saved date venues"
        path="/favorites"
      />
      
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Heart color={themeColors.text} size={28} />
          <Text style={styles.title}>Favorites</Text>
          <View style={styles.headerActions}>
            {selectedCategories.length > 0 && (
              <TouchableOpacity
                style={styles.clearAllButton}
                onPress={clearFilters}
              >
                <RotateCcw color={themeColors.textSecondary} size={20} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowFilterModal(true)}
            >
              <Filter color={themeColors.primary} size={20} />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.subtitle}>Your saved dating places</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {favorites.length > 0 ? (
          <>
            <View style={styles.statsContainer}>
              <Heart color="#EC4899" size={18} fill="#EC4899" />
              <Text style={styles.statsText}>
                {subscriptionStatus.isSubscribed 
                  ? `${filteredFavorites.length} of ${favorites.length} favorite${favorites.length !== 1 ? 's' : ''}`
                  : `Showing ${Math.min(displayedFavorites.length, 3)} of ${favorites.length} favorite${favorites.length !== 1 ? 's' : ''}`
                }
                {selectedCategories.length > 0 && (
                  <Text style={styles.filterIndicator}> • {getFilterText()}</Text>
                )}
              </Text>
            </View>

            {displayedFavorites.length > 0 ? (
              <>
                {displayedFavorites.map((location) => (
                  <LocationCard
                    key={location.id}
                    location={location}
                  />
                ))}
                
                {/* Show subscription prompt if not subscribed and have more than 3 favorites */}
                {!subscriptionStatus.isSubscribed && favorites.length > 3 && (
                  <View style={styles.subscriptionPromptContainer}>
                    {/* Red Ribbon */}
                    <View style={styles.redRibbon}>
                      <Text style={styles.ribbonText}>SPECIAL OFFER</Text>
                    </View>
                    
                    <Star color="#FFD700" size={32} fill="#FFD700" />
                    <Text style={styles.subscriptionPromptTitle}>
                      {`${favorites.length - 3} more favorites hidden`}
                    </Text>
                    <Text style={styles.subscriptionPromptText}>
                      {`Upgrade to Pro to access all ${favorites.length} of your saved favorites`}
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
              </>
            ) : (
              <View style={styles.noFilterResults}>
                <Filter color={themeColors.textTertiary} size={48} />
                <Text style={styles.noFilterTitle}>No matches found</Text>
                <Text style={styles.noFilterSubtitle}>
                  Try adjusting your category filters
                </Text>
                <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
                  <Text style={styles.clearFiltersText}>Clear Filters</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Heart color={themeColors.textTertiary} size={48} />
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptySubtitle}>
              Start exploring and save your favorite dating places!
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Favorites</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowFilterModal(false)}
            >
              <X color={themeColors.textSecondary} size={24} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Categories</Text>
              <Text style={styles.filterSectionSubtitle}>
                {getFilterText()}
              </Text>

              {/* Date Ideas Categories Section */}
              <View style={styles.categoryGroup}>
                <View style={styles.categoryGroupHeader}>
                  <Heart color="#EC4899" size={16} fill="#EC4899" />
                  <Text style={styles.categoryGroupTitle}>Date ideas</Text>
                </View>
                <View style={styles.categoriesGrid}>
                  {loveCategories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryFilterChip,
                        styles.loveCategoryFilterChip,
                        selectedCategories.includes(category.id) && styles.categoryFilterChipActive,
                      ]}
                      onPress={() => toggleCategory(category.id)}
                    >
                      <Text style={styles.categoryEmoji}>{category.icon}</Text>
                      <Text
                        style={[
                          styles.categoryFilterText,
                          selectedCategories.includes(category.id) && styles.categoryFilterTextActive,
                        ]}
                      >
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Regular Categories Section */}
              <View style={styles.categoryGroup}>
                <Text style={styles.categoryGroupTitle}>General categories</Text>
                <View style={styles.categoriesGrid}>
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryFilterChip,
                        selectedCategories.includes(category.id) && styles.categoryFilterChipActive,
                      ]}
                      onPress={() => toggleCategory(category.id)}
                    >
                      <Text style={styles.categoryEmoji}>{category.icon}</Text>
                      <Text
                        style={[
                          styles.categoryFilterText,
                          selectedCategories.includes(category.id) && styles.categoryFilterTextActive,
                        ]}
                      >
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearFilters}
              >
                <Text style={styles.clearButtonText}>Clear All</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setShowFilterModal(false)}
              >
                <Text style={styles.applyButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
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
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginLeft: 12,
    flex: 1,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearAllButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.borderLight,
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.borderLight,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 16,
  },
  statsText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
    fontWeight: '500',
  },
  filterIndicator: {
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
  },
  noFilterResults: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noFilterTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  noFilterSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  clearFiltersButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  clearFiltersText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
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
    flex: 1,
    paddingHorizontal: 20,
  },
  filterSection: {
    paddingVertical: 24,
  },
  filterSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  filterSectionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  categoryGroup: {
    marginBottom: 32,
  },
  categoryGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryGroupTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 8,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 140,
  },
  categoryFilterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  loveCategoryFilterChip: {
    borderColor: '#EC4899' + '40',
    backgroundColor: '#EC4899' + '0A',
  },
  categoryEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  categoryFilterText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryFilterTextActive: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 24,
    paddingBottom: 40,
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  applyButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});