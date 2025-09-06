import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check, Star, Zap, Shield, Car, Route } from 'lucide-react-native';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useTheme, getThemeColors, colors } from '@/contexts/ThemeContext';
import { SEOHead } from '@/components/SEOHead';
import { STRIPE_PRODUCTS } from '@/src/stripe-config';
import { useUser } from '@/contexts/UserContext';
import { supabase } from '@/lib/supabase';
import { AuthPrompt } from '@/components/AuthPrompt';

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? colors.dark.background : colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 16,
    color: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: isDark ? colors.dark.surface : colors.light.surface,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? colors.dark.border : colors.light.border,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: isDark ? colors.dark.text : colors.light.text,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 32,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: isDark ? colors.dark.text : colors.light.text,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 16,
    color: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  currentMembershipContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  currentMembershipLabel: {
    fontSize: 14,
    color: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
    marginBottom: 8,
  },
  currentMembershipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: isDark ? colors.dark.surface : colors.light.surface,
    borderWidth: 1,
    borderColor: isDark ? colors.dark.border : colors.light.border,
  },
  currentMembershipText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    color: isDark ? '#FFFFFF' : '#374151',
  },
  featuresSection: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: isDark ? colors.dark.text : colors.light.text,
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  featureContent: {
    flex: 1,
    marginLeft: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? colors.dark.text : colors.light.text,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
    lineHeight: 20,
  },
  plansSection: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  plansTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: isDark ? colors.dark.text : colors.light.text,
    marginBottom: 24,
    textAlign: 'center',
  },
  planCard: {
    backgroundColor: isDark ? colors.dark.surface : colors.light.surface,
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: isDark ? (isDark ? colors.dark.border : colors.light.border) : '#F97316', // Orange border for light theme, keep original for dark
    position: 'relative',
  },
  popularPlanCard: {
    borderColor: isDark ? colors.dark.primary : colors.light.primary,
    backgroundColor: (isDark ? colors.dark.primary : colors.light.primary) + '0A',
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    left: '50%',
    transform: [{ translateX: -50 }],
    backgroundColor: isDark ? colors.dark.primary : colors.light.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  popularBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  planTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: isDark ? colors.dark.text : colors.light.text,
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 36,
    fontWeight: 'bold',
    color: isDark ? colors.dark.primary : colors.light.primary,
  },
  planPeriod: {
    fontSize: 16,
    color: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
    marginTop: 4,
  },
  planDescription: {
    fontSize: 16,
    color: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  savingsContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  savingsText: {
    fontSize: 14,
    color: isDark ? colors.dark.success : colors.light.success,
    fontWeight: '600',
    backgroundColor: (isDark ? colors.dark.success : colors.light.success) + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  planFeatures: {
    marginBottom: 24,
  },
  planFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  planFeatureText: {
    fontSize: 14,
    color: isDark ? colors.dark.text : colors.light.text,
    marginLeft: 8,
  },
  planButtonContainer: {
    alignItems: 'center',
  },
  planButton: {
    backgroundColor: isDark ? colors.dark.border : colors.light.border,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  popularPlanButton: {
    backgroundColor: isDark ? colors.dark.primary : colors.light.primary,
  },
  planButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? colors.dark.text : colors.light.text,
  },
  popularPlanButtonText: {
    color: '#FFFFFF',
  },
  purchasingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? colors.dark.primary : colors.light.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 200,
    justifyContent: 'center',
  },
  purchasingButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  actionsSection: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
  restoreButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  restoreButtonText: {
    fontSize: 16,
    color: isDark ? colors.dark.primary : colors.light.primary,
    fontWeight: '500',
  },
  disclaimerSection: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  disclaimerText: {
    fontSize: 12,
    color: isDark ? colors.dark.textTertiary : colors.light.textTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
  bottomSpacing: {
    height: 40,
  },
  authPromptContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
});

export default function SubscriptionScreen() {
  const { theme, isDark } = useTheme();
  const themeColors = getThemeColors(theme);
  const styles = createStyles(isDark);
  const { user } = useUser();
  const params = useLocalSearchParams<{ success?: string }>();
  const { 
    subscriptionPlans, 
    subscriptionStatus, 
    purchasePlan, 
    restorePurchases,
    loading 
  } = useSubscription();
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  const getSubscriptionStatusText = () => {
    if (subscriptionStatus.isSubscribed) {
      if (subscriptionStatus.plan === 'yearly') {
        return 'Pro Member (Yearly)';
      } else if (subscriptionStatus.plan === 'monthly') {
        return 'Pro Member (Monthly)';
      }
      return 'Pro Member';
    }
    return 'Free Plan';
  };

  const handleBack = () => {
    router.back();
  };

  const handlePurchase = async (planId: string) => {
    setPurchasing(planId);
    
    if (Platform.OS === 'web') {      
      try {
        if (!user) {
          throw new Error('You must be logged in to purchase a subscription');
        }

        // Get the correct product based on the planId
        const selectedProduct = STRIPE_PRODUCTS[planId];
        
        if (!selectedProduct) {
          throw new Error('Invalid subscription plan selected');
        }
        
        const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/stripe-checkout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          },
          body: JSON.stringify({
            price_id: selectedProduct.priceId,
            success_url: `${window.location.origin}/subscription/success`,
            cancel_url: `${window.location.origin}/subscription`,
            mode: selectedProduct.mode,
          }),
        });

        const data = await response.json();

        if (data.error) {
          throw new Error(data.error);
        }

        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error('No checkout URL returned');
        }
      } catch (error) {
        console.error('Checkout error:', error);
        alert(`Failed to start checkout: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
      setPurchasing(null);
    } else {
    try {
      const result = await purchasePlan(planId);
      
      if (result.success) {
        if (Platform.OS !== 'web') {
          Alert.alert(
            'Success!',
            'Welcome to Dating Places Pro! You now have unlimited access to all features.',
            [{ text: 'OK', onPress: () => router.back() }]
          );
        } else {
          router.back();
        }
      } else {
        if (Platform.OS !== 'web') {
          Alert.alert('Purchase Failed', result.error || 'Something went wrong. Please try again.');
        }
      }
    } catch (error) {
      console.error('Purchase error:', error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to process purchase. Please try again.');
      }
    } finally {
      setPurchasing(null);
    }
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    
    try {
      const result = await restorePurchases();
      
      if (result.success) {
        if (Platform.OS !== 'web') {
          Alert.alert(
            'Restored!',
            'Your subscription has been restored successfully.',
            [{ text: 'OK', onPress: () => router.back() }]
          );
        } else {
          router.back();
        }
      } else {
        if (Platform.OS !== 'web') {
          Alert.alert('No Purchases Found', result.error || 'No active subscriptions found to restore.');
        }
      }
    } catch (error) {
      console.error('Restore error:', error);
      if (Platform.OS !== 'web') {
        Alert.alert('Error', 'Failed to restore purchases. Please try again.');
      }
    } finally {
      setRestoring(false);
    }
  };

  // Check for success parameter
  useEffect(() => {
    if (params.success === 'true') {
      // Show success message
      router.replace('/subscription/success');
    }
  }, [params]);

  // Show auth prompt if user is not logged in
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Login Required - Dating Places Pro"
          description="Please log in to upgrade to Dating Places Pro and unlock unlimited searches, favorites, and premium features."
          keywords="login required, dating places pro, authentication, premium subscription"
          path="/subscription"
        />
        
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <ArrowLeft color={themeColors.textSecondary} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Upgrade to Pro</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.authPromptContainer}>
          <AuthPrompt 
            title="Login Required"
            message="Please log in to upgrade to Dating Places Pro and unlock all premium features."
          />
        </View>
      </SafeAreaView>
    );
  }
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Loading Subscription Plans"
          description="Loading Dating Places Pro subscription plans. Upgrade to unlock unlimited searches, favorites, and premium features for the ultimate dating experience."
          keywords="subscription loading, dating places pro, premium features, unlimited dating"
          path="/subscription"
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
          <Text style={styles.loadingText}>Loading subscription plans...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Login Required - Dating Places Pro"
        description="Please log in to upgrade to Dating Places Pro and unlock unlimited searches, favorites, and premium features."
        keywords="login required, dating places pro, authentication, premium subscription"
        path="/subscription"
      />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft color={themeColors.textSecondary} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upgrade to Pro</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Star color="#FFD700" size={64} fill="#FFD700" />
          <Text style={styles.heroTitle}>
            {subscriptionStatus.isSubscribed ? 'Pro Member Dashboard' : 'Unlock Premium Dating'}
          </Text>
          
          {/* Current Membership Status */}
          <View style={styles.currentMembershipContainer}>
            <Text style={styles.currentMembershipLabel}>Current Plan:</Text>
            <View style={styles.currentMembershipBadge}>
              {subscriptionStatus.isSubscribed ? (
               <Star color={isDark ? "#FFFFFF" : "#FFD700"} size={16} fill={isDark ? "#FFFFFF" : "#FFD700"} />
              ) : (
               <Star color={isDark ? "#FFFFFF" : (isDark ? colors.dark.textSecondary : colors.light.textSecondary)} size={16} />
              )}
              <Text style={[
                styles.currentMembershipText,
               { color: subscriptionStatus.isSubscribed ? (isDark ? "#FFFFFF" : "#FFD700") : (isDark ? "#FFFFFF" : (isDark ? colors.dark.textSecondary : colors.light.textSecondary)) }
              ]}>
                {getSubscriptionStatusText()}
              </Text>
            </View>
          </View>
          
          <Text style={styles.heroSubtitle}>
            Get unlimited access to the best dating places and premium features
          </Text>
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>What's Included:</Text>
          
          <View style={styles.featureItem}>
            <Zap color={themeColors.primary} size={20} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Unlimited Search Results</Text>
              <Text style={styles.featureDescription}>
                Discover endless dating places without any limits
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Star color={themeColors.primary} size={20} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Unlimited Favorites</Text>
              <Text style={styles.featureDescription}>
                Save as many favorite places as you want
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Shield color={themeColors.primary} size={20} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Premium Support</Text>
              <Text style={styles.featureDescription}>
                Get priority customer support when you need help
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Star color={themeColors.primary} size={20} fill={themeColors.primary} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Future Premium Features</Text>
              <Text style={styles.featureDescription}>
                Access to all upcoming premium features
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Car color={themeColors.primary} size={20} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Find My Car</Text>
              <Text style={styles.featureDescription}>
                Save your parking location and get directions back to your car
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Route color={themeColors.primary} size={20} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Trip Planner</Text>
              <Text style={styles.featureDescription}>
                Create multi-location date itineraries with optimized routes
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.plansSection}>
          <Text style={styles.plansTitle}>Choose Your Plan</Text>
          
          {subscriptionPlans.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={[
                styles.planCard,
                plan.isPopular && styles.popularPlanCard,
              ]}
              onPress={() => handlePurchase(plan.id)}
              disabled={purchasing === plan.id}
            >
              {plan.isPopular && (
                <View style={styles.popularBadge}>
                  <Star color="#FFFFFF" size={12} fill="#FFFFFF" />
                  <Text style={styles.popularBadgeText}>Most Popular</Text>
                </View>
              )}
              
              <View style={styles.planHeader}>
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.planPrice}>{plan.price}</Text>
                <Text style={styles.planPeriod}>per {plan.period}</Text>
              </View>
              
              <Text style={styles.planDescription}>{plan.description}</Text>
              
              {plan.savings && (
                <View style={styles.savingsContainer}>
                  <Text style={styles.savingsText}>{plan.savings}</Text>
                </View>
              )}
              
              <View style={styles.planFeatures}>
                <View style={styles.planFeature}>
                  <Check color={themeColors.success} size={16} />
                  <Text style={styles.planFeatureText}>Unlimited search results</Text>
                </View>
                <View style={styles.planFeature}>
                  <Check color={themeColors.success} size={16} />
                  <Text style={styles.planFeatureText}>Unlimited favorites</Text>
                </View>
                <View style={styles.planFeature}>
                  <Check color={themeColors.success} size={16} />
                  <Text style={styles.planFeatureText}>Premium support</Text>
                </View>
              </View>
              
              <View style={styles.planButtonContainer}>
                {purchasing === plan.id ? (
                  <View style={styles.purchasingButton}>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.purchasingButtonText}>Processing...</Text>
                  </View>
                ) : (
                  <View style={[
                    styles.planButton,
                    plan.isPopular && styles.popularPlanButton,
                  ]}>
                    <Text style={[
                      styles.planButtonText,
                      plan.isPopular && styles.popularPlanButtonText,
                    ]}>
                      Subscribe Now
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}

        </View>

        <View style={styles.disclaimerSection}>
          <Text style={styles.disclaimerText}>
            Subscriptions automatically renew unless cancelled at least 24 hours before the end of the current period. 
            You can manage your subscription in your App Store or Google Play account settings. By subscribing, you agree to our{' '}
            <Text 
              style={[styles.disclaimerText, { color: themeColors.primary, textDecorationLine: 'underline' }]}
              onPress={() => router.push('/terms-of-use')}
            >
              Terms of Use
            </Text>
            {' '}and{' '}
            <Text 
              style={[styles.disclaimerText, { color: themeColors.primary, textDecorationLine: 'underline' }]}
              onPress={() => router.push('/privacy-policy')}
            >
              Privacy Policy
            </Text>
            .
          </Text>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}