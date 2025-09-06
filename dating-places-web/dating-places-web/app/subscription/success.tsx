import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CircleCheck as CheckCircle, ArrowLeft, Star } from 'lucide-react-native';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { SEOHead } from '@/components/SEOHead';
import { useSubscription } from '@/contexts/SubscriptionContext'; 
import { STRIPE_PRODUCTS } from '@/src/stripe-config';

export default function SubscriptionSuccessScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const params = useLocalSearchParams();
  const { refreshStatus, subscriptionStatus } = useSubscription();
  const [loading, setLoading] = useState(true);
  const [productType, setProductType] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    const checkSubscription = async () => {
      try {
        await refreshStatus();
        
        // Check if we have a product type in the URL params
        if (params.product === 'yearly') {
          setProductType('yearly');
        }
      } catch (error) {
        console.error('Error refreshing subscription status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, []);

  const handleContinue = () => {
    router.replace('/(tabs)/profile');
  };

  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Subscription Successful"
        description="Thank you for subscribing to Dating Places Pro! Your subscription has been activated successfully."
        keywords="subscription success, payment successful, dating places pro, subscription activated"
        path="/subscription/success"
      />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/(tabs)/profile')}>
          <ArrowLeft color={themeColors.textSecondary} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Subscription</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={themeColors.primary} />
            <Text style={styles.loadingText}>Verifying your subscription...</Text>
          </View>
        ) : (
          <>
            <View style={styles.successIcon}>
              <CheckCircle color="#10B981" size={80} fill="#10B981" />
            </View>
            
            <Text style={styles.title}>Thank You!</Text>
            
            <Text style={styles.message}>
              Your subscription to Dating Places Pro has been successfully activated.
            </Text>
            
            <View style={styles.subscriptionDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status:</Text>
                <View style={styles.statusBadge}>
                  <Star color="#FFD700" size={14} fill="#FFD700" />
                  <Text style={styles.statusText}>
                    {subscriptionStatus.isSubscribed ? 'Active' : 'Processing'}
                  </Text>
                </View>
              </View>
              
              {subscriptionStatus.expirationDate && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Next billing date:</Text>
                  <Text style={styles.detailValue}>
                    {subscriptionStatus.expirationDate.toLocaleDateString()}
                  </Text>
                </View>
              )}
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Plan:</Text>
                <Text style={styles.detailValue}>
                  {productType === 'yearly' ? 'Pro Yearly' : 'Pro Monthly'}
                </Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Price:</Text>
                <Text style={styles.detailValue}>
                  {productType === 'yearly' 
                    ? STRIPE_PRODUCTS.pro_yearly.price 
                    : STRIPE_PRODUCTS.pro_monthly.price}
                </Text>
              </View>
            </View>
            
            <View style={styles.featuresContainer}>
              <Text style={styles.featuresTitle}>You now have access to:</Text>
              <View style={styles.featureItem}>
                <CheckCircle color="#10B981" size={16} />
                <Text style={styles.featureText}>Unlimited search results</Text>
              </View>
              <View style={styles.featureItem}>
                <CheckCircle color="#10B981" size={16} />
                <Text style={styles.featureText}>Unlimited favorites</Text>
              </View>
              <View style={styles.featureItem}>
                <CheckCircle color="#10B981" size={16} />
                <Text style={styles.featureText}>Find My Car feature</Text>
              </View>
              <View style={styles.featureItem}>
                <CheckCircle color="#10B981" size={16} />
                <Text style={styles.featureText}>Trip Planner with multiple stops</Text>
              </View>
            </View>
            
            <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
              <Text style={styles.continueButtonText}>Continue to App</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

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
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
  },
  successIcon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  subscriptionDetails: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF9C3',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '600',
    marginLeft: 4,
  },
  featuresContainer: {
    width: '100%',
    marginBottom: 32,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: 12,
  },
  continueButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});