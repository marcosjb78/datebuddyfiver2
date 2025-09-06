import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Platform,
  Image,
} from 'react-native';
import { User, Heart, MapPin, LogOut, CreditCard as Edit3, Camera, Upload, House, Shield, CreditCard, Star, FileText } from 'lucide-react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useUser } from '@/contexts/UserContext';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useVisitedPlaces } from '@/contexts/VisitedPlacesContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { AuthPrompt } from '@/components/AuthPrompt';
import { DatingPlacesLogo } from '@/components/DateBuddyLogo';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { STRIPE_PRODUCTS } from '@/src/stripe-config';
import { stripeService } from '@/services/stripe';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user, logout, updateUser } = useUser();
  const { favorites } = useFavorites();
  const { visitedCount } = useVisitedPlaces();
  const { subscriptionStatus, loading: subscriptionLoading, cancelSubscription } = useSubscription();
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [stripeSubscription, setStripeSubscription] = useState<any>(null);

  // Fetch Stripe subscription data if on web
  useEffect(() => {
    if (Platform.OS === 'web' && user) {
      const fetchStripeSubscription = async () => {
        try {
          const { data, error } = await supabase
            .from('stripe_user_subscriptions')
            .select('*')
            .maybeSingle();

          if (error) {
            console.error('Error fetching Stripe subscription:', error);
            return;
          }

          if (data) {
            setStripeSubscription(data);
          }
        } catch (err) {
          console.error('Error fetching Stripe subscription:', err);
        }
      };

      fetchStripeSubscription();
    }
  }, [user]);

  const handleLogout = () => {
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: logout },
        ]
      );
    } else {
      logout();
    }
  };

  const handleEditProfile = () => {
    router.push('/profile/edit');
  };

  const handleFavoritesPress = () => {
    router.push('/(tabs)/favorites');
  };

  const handleSubscriptionPress = () => {
    router.push('/subscription');
  };

  const handlePrivacyPolicyPress = () => {
    router.push('/privacy-policy');
  };

  const handleImageUpload = async () => {
    try {
      setIsUploadingImage(true);

      // Request permission to access media library
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        // Update user profile with new image
        updateUser({ profilePicture: result.assets[0].uri });
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      setIsUploadingImage(true);

      // Request permission to access camera
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera is required!');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        // Update user profile with new image
        updateUser({ profilePicture: result.assets[0].uri });
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const showImageOptions = () => {
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Profile Picture',
        'Choose how you want to add your profile picture',
        [
          { text: 'Take Photo', onPress: handleTakePhoto },
          { text: 'Choose from Library', onPress: handleImageUpload },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } else {
      handleImageUpload();
    }
  };

  const getAvatarContent = () => {
    if (user?.profilePicture) {
      return (
        <Image 
          source={{ uri: user.profilePicture }} 
          style={styles.avatarImage}
        />
      );
    }

    // Generate avatar from email
    const emailInitial = user?.email?.charAt(0).toUpperCase() || 'U';
    const colors = ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];
    const colorIndex = user?.email ? user.email.charCodeAt(0) % colors.length : 0;
    
    return (
      <View style={[styles.avatarPlaceholder, { backgroundColor: colors[colorIndex] }]}>
        <Text style={styles.avatarText}>{emailInitial}</Text>
      </View>
    );
  };

  const getSubscriptionStatusText = () => {
    if (subscriptionLoading) {
      return 'Loading...';
    }

    // Check for Stripe subscription first (web only)
    if (stripeSubscription && stripeSubscription.subscription_status === 'active') { 
      // Check if it's yearly or monthly based on price_id
      if (stripeSubscription.price_id === STRIPE_PRODUCTS.pro_yearly.priceId) {
        return 'Pro Member (Yearly)';
      }
      return 'Pro Member (Monthly)';
    }
    
    if (subscriptionStatus.isSubscribed) {
      // Check if it's yearly or monthly based on plan
      if (subscriptionStatus.plan === 'pro_yearly') {
        return 'Pro Member (Yearly)';
      }
      return 'Pro Member (Monthly)';
    }
    
    return 'Free Plan';
  };

  const getSubscriptionStatusColor = () => {
    // Check for Stripe subscription first (web only)
    if (stripeSubscription && stripeSubscription.subscription_status === 'active') {
      return '#FFD700'; // Gold for Pro
    }

    if (subscriptionStatus.isSubscribed) {
      return '#FFD700'; // Gold for Pro
    }
    
    return themeColors.textSecondary; // Gray for Free
  };

  const styles = createStyles(themeColors);

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Create Your Dating Profile"
          description="Sign up for Dating Places to save favorites, track your date history, and get personalized recommendations for romantic places and couples activities."
          keywords="dating profile, create account, dating places signup, save favorites, date planning, couples app"
          path="/profile"
        />
        <View style={styles.logoHeader}>
          <DatingPlacesLogo size="medium" />
        </View>
        <AuthPrompt
          title="Create Your Profile"
          message="Sign up to save favorites, track your date history, and get personalized recommendations"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title={`${user.name}'s Profile`}
        description={`Manage your Dating Places profile with ${favorites.length} saved favorites. Edit your profile, manage subscriptions, and access your favorite dating places.`}
        keywords="user profile, dating profile, manage account, subscription, favorites, dating places profile, account settings"
        path="/profile"
      />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.logoHeader}>
          <DatingPlacesLogo size="medium" />
        </View>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.avatarContainer} 
            onPress={showImageOptions}
            disabled={isUploadingImage}
          >
            {getAvatarContent()}
            <View style={styles.cameraOverlay}>
              <Camera color="#FFFFFF" size={16} />
            </View>
            {isUploadingImage && (
              <View style={styles.uploadingOverlay}>
                <Text style={styles.uploadingText}>Uploading...</Text>
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.subscriptionBadge}>
            {subscriptionStatus.isSubscribed ? (
              <Star color="#FFD700" size={16} fill="#FFD700" />
            ) : (
              <User color={themeColors.textSecondary} size={16} />
            )}
            <Text style={[styles.subscriptionText, { color: getSubscriptionStatusColor() }]}>
              {getSubscriptionStatusText()}
            </Text>
          </View>
        </View>
        <View style={styles.statsContainer}>
          <TouchableOpacity style={styles.statItem} onPress={handleFavoritesPress}>
            <Heart color="#EC4899" size={24} fill="#EC4899" />
            <Text style={styles.statNumber}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </TouchableOpacity>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <MapPin color="#10B981" size={24} />
            <Text style={styles.statNumber}>{visitedCount}</Text>
            <Text style={styles.statLabel}>Visited</Text>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription</Text>
          <TouchableOpacity style={styles.subscriptionCard} onPress={handleSubscriptionPress}>
            <View style={styles.subscriptionCardContent}>
              <View style={styles.subscriptionCardLeft}>
                {subscriptionStatus.isSubscribed ? (
                  <Star color="#FFD700" size={24} fill="#FFD700" />
                ) : (
                  <Star color="#FFD700" size={24} />
                )}
                <View style={styles.subscriptionCardText}>
                  <Text style={styles.subscriptionCardTitle}>
                    {subscriptionStatus.isSubscribed ? 'Dating Places Pro' : 'Upgrade to Pro'}
                  </Text>
                  <Text style={styles.subscriptionCardSubtitle}>
                    {subscriptionStatus.isSubscribed 
                      ? 'Unlimited searches and favorites'
                      : 'Unlock unlimited features'
                    }
                  </Text>
                  {subscriptionStatus.isSubscribed && subscriptionStatus.expirationDate && (
                    <Text style={styles.subscriptionCardExpiry}>
                      {subscriptionStatus.willRenew ? 'Renews' : 'Expires'} on{' '}
                      {subscriptionStatus.expirationDate.toLocaleDateString()}
                    </Text>
                  )}
                  {!subscriptionStatus.expirationDate && stripeSubscription && stripeSubscription.subscription_status === 'active' && stripeSubscription.current_period_end && (
                    <Text style={styles.subscriptionCardExpiry}>
                      {stripeSubscription.cancel_at_period_end ? 'Expires' : 'Renews'} on{' '}
                      {new Date(stripeSubscription.current_period_end * 1000).toLocaleDateString()}
                    </Text>
                  )}
                </View>
              </View>
              <CreditCard color={themeColors.textSecondary} size={20} />
            </View>
          </TouchableOpacity>
          
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Home Address</Text>
          <Text style={styles.sectionSubtitle}>
            Used for "Go Home" directions on search page
          </Text>
          <View style={styles.addressContainer}>
            {user.homeAddress ? (
              <View style={styles.addressDisplay}>
                <House color={themeColors.primary} size={20} />
                <View style={styles.addressText}>
                  <Text style={styles.addressLine}>
                    {user.homeAddress.street}
                  </Text>
                  <Text style={styles.addressLine}>
                    {user.homeAddress.city}, {user.homeAddress.state} {user.homeAddress.zipCode}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.noAddressContainer}>
                <House color={themeColors.textSecondary} size={20} />
                <Text style={styles.noAddressText}>
                  No home address set
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity style={styles.editAddressButton} onPress={handleEditProfile}>
            <Edit3 color={themeColors.primary} size={16} />
            <Text style={styles.editAddressText}>
              {user.homeAddress ? 'Edit Address' : 'Add Address'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
            <View style={styles.menuItemLeft}>
              <Edit3 color={themeColors.textSecondary} size={20} />
              <Text style={styles.menuItemText}>Edit Profile</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handlePrivacyPolicyPress}>
            <View style={styles.menuItemLeft}>
              <Shield color={themeColors.textSecondary} size={20} />
              <Text style={styles.menuItemText}>Privacy Policy</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/terms-of-use')}>
            <View style={styles.menuItemLeft}>
              <FileText color={themeColors.textSecondary} size={20} />
              <Text style={styles.menuItemText}>Terms of Use</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuItemLeft}>
              <LogOut color="#EF4444" size={20} />
              <Text style={[styles.menuItemText, { color: '#EF4444' }]}>
                Sign Out
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Dating Places v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  logoHeader: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 16,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    marginTop: 2,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
    position: 'relative',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadingText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  subscriptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subscriptionText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    marginTop: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginHorizontal: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  section: {
    marginTop: 8,
    backgroundColor: colors.surface,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    paddingHorizontal: 20,
    marginTop: -12,
    marginBottom: 16,
  },
  subscriptionCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subscriptionCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subscriptionCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subscriptionCardText: {
    flex: 1,
    marginLeft: 12,
  },
  subscriptionCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  subscriptionCardSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  subscriptionCardExpiry: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 4,
  },
  subscriptionCardPayment: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  addressContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addressDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressText: {
    flex: 1,
    marginLeft: 12,
  },
  addressLine: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 2,
  },
  noAddressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noAddressText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 12,
    lineHeight: 20,
  },
  editAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primary + '0D',
  },
  editAddressText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 8,
  },
  menuItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 14,
    color: colors.textTertiary,
  },
});