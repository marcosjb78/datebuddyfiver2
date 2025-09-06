import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Check, Star, CreditCard, ExternalLink } from 'lucide-react-native';
import { useStripe } from '@/contexts/StripeContext';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { STRIPE_PRODUCTS } from '@/src/stripe-config';

const createStyles = (colors: any) => StyleSheet.create({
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
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  plansSection: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  plansTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 24,
    textAlign: 'center',
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.border,
    position: 'relative',
  },
  popularPlanCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '0A',
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    left: '50%',
    transform: [{ translateX: -50 }],
    backgroundColor: colors.primary,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  planPrice: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.primary,
  },
  planPeriod: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  planDescription: {
    fontSize: 16,
    color: colors.textSecondary,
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
    color: colors.success,
    fontWeight: '600',
    backgroundColor: colors.success + '20',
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
    color: colors.text,
    marginLeft: 8,
  },
  planButtonContainer: {
    alignItems: 'center',
  },
  planButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 200,
    justifyContent: 'center',
  },
  popularPlanButton: {
    backgroundColor: colors.primary,
  },
  planButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  processingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 200,
    justifyContent: 'center',
  },
  processingButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  securitySection: {
    paddingHorizontal: 32,
    paddingVertical: 24,
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 32,
  },
  securityTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  securityText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  unavailableContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  unavailableTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: 16,
    marginBottom: 16,
  },
  unavailableText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  backToMainButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  backToMainText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 40,
  },
});

export default function StripeSubscriptionScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { createCheckoutSession, loading, isAvailable } = useStripe();
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);

  const handleBack = () => {
    router.back();
  };

  const handleSubscribe = async (planType: 'monthly' | 'yearly') => {
    if (!isAvailable) {
      alert('Stripe subscriptions are only available on web. Please use the mobile app for in-app purchases.');
      return;
    }

    try {
      setProcessingPlan(planType);
      const priceId = planType === 'monthly' 
        ? STRIPE_PRODUCTS.pro_monthly.priceId  // $4.99 monthly
        : STRIPE_PRODUCTS.pro_yearly.priceId; // $49.99 yearly
        
      const result = await createCheckoutSession(priceId);

      if (result.success && result.url) {
        // Redirect to Stripe Checkout
        window.location.href = result.url;
      } else {
        alert(result.error || 'Failed to start checkout process');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      alert('Failed to start subscription process');
    } finally {
      setProcessingPlan(null);
    }
  };

  const styles = createStyles(themeColors);

  if (!isAvailable) {
    return (
      <SafeAreaView style={styles.container}>
        <SEOHead
          title="Subscribe with Stripe"
          description="Subscribe to Dating Places Pro on the web with Stripe. Unlock unlimited features for the ultimate dating experience."
          keywords="stripe subscription, web subscription, dating places pro, online payment"
          path="/subscription/stripe"
        />
        
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <ArrowLeft color={themeColors.textSecondary} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Web Subscriptions</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.unavailableContainer}>
          <CreditCard color={themeColors.textTertiary} size={64} />
          <Text style={styles.unavailableTitle}>Not Available</Text>
          <Text style={styles.unavailableText}>
            Stripe subscriptions are only available on the web platform. 
            Please use the main subscription page for mobile in-app purchases.
          </Text>
          <TouchableOpacity style={styles.backToMainButton} onPress={() => router.push('/subscription')}>
            <Text style={styles.backToMainText}>Go to Main Subscriptions</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Subscribe with Stripe"
        description="Subscribe to Dating Places Pro on the web with Stripe. Unlock unlimited features for the ultimate dating experience."
        keywords="stripe subscription, web subscription, dating places pro, online payment"
        path="/subscription/stripe"
      />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft color={themeColors.textSecondary} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscribe with Stripe</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <CreditCard color={themeColors.primary} size={64} />
          <Text style={styles.heroTitle}>Secure Web Payments</Text>
          <Text style={styles.heroSubtitle}>
            Subscribe to Dating Places Pro using Stripe's secure payment system
          </Text>
        </View>

        <View style={styles.plansSection}>
          <Text style={styles.plansTitle}>Choose Your Plan</Text>
          
          {/* Monthly Plan */}
          <TouchableOpacity
            style={styles.planCard}
            onPress={() => handleSubscribe('monthly')}
            disabled={loading || processingPlan === 'monthly'}
          >
            <View style={styles.planHeader}>
              <Text style={styles.planTitle}>Dating Places Pro Monthly</Text>
              <Text style={styles.planPrice}>$4.99</Text>
              <Text style={styles.planPeriod}>per month</Text>
            </View>
            
            <Text style={styles.planDescription}>
              Full access to Dating Places Pro with all premium features.
            </Text>
            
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
              {processingPlan === 'monthly' ? (
                <View style={styles.processingButton}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.processingButtonText}>Processing...</Text>
                </View>
              ) : (
                <View style={styles.planButton}>
                  <ExternalLink color="#FFFFFF" size={16} />
                  <Text style={styles.planButtonText}>Subscribe Monthly</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>

          {/* Yearly Plan */}
          <TouchableOpacity
            style={[styles.planCard, styles.popularPlanCard]}
            onPress={() => handleSubscribe('yearly')}
            disabled={loading || processingPlan === 'yearly'}
          >
            <View style={styles.popularBadge}>
              <Star color="#FFFFFF" size={12} fill="#FFFFFF" />
              <Text style={styles.popularBadgeText}>Most Popular</Text>
            </View>
            
            <View style={styles.planHeader}>
              <Text style={styles.planTitle}>Dating Places Pro Yearly</Text>
              <Text style={styles.planPrice}>$49.99</Text>
              <Text style={styles.planPeriod}>per year</Text>
            </View>
            
            <Text style={styles.planDescription}>
              Best value for Dating Places Pro with full access to all features. Save 17% compared to monthly!
            </Text>
            
            <View style={styles.savingsContainer}>
              <Text style={styles.savingsText}>Save 17%</Text>
            </View>
            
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
              {processingPlan === 'yearly' ? (
                <View style={styles.processingButton}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.processingButtonText}>Processing...</Text>
                </View>
              ) : (
                <View style={[styles.planButton, styles.popularPlanButton]}>
                  <ExternalLink color="#FFFFFF" size={16} />
                  <Text style={styles.planButtonText}>Subscribe Yearly</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.securitySection}>
          <Text style={styles.securityTitle}>Secure Payments</Text>
          <Text style={styles.securityText}>
            Powered by Stripe, the world's most trusted payment platform. 
            Your payment information is encrypted and secure. By subscribing, you agree to our{' '}
            <Text 
              style={[styles.securityText, { color: themeColors.primary, textDecorationLine: 'underline' }]}
              onPress={() => router.push('/terms-of-use')}
            >
              Terms of Use
            </Text>
            {' '}and{' '}
            <Text 
              style={[styles.securityText, { color: themeColors.primary, textDecorationLine: 'underline' }]}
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