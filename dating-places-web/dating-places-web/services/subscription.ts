import Purchases, { 
  PurchasesOffering, 
  PurchasesPackage, 
  CustomerInfo,
  PurchasesEntitlementInfo 
} from 'react-native-purchases';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

export interface SubscriptionPlan {
  id: string;
  title: string;
  description: string;
  price: string;
  period: 'monthly' | 'yearly';
  savings?: string;
  isPopular?: boolean;
}

export interface SubscriptionStatus {
  isSubscribed: boolean;
  plan: 'free' | 'pro';
  expirationDate?: Date;
  willRenew?: boolean;
  isInGracePeriod?: boolean;
}

class SubscriptionService {
  private static instance: SubscriptionService;
  private isInitialized = false;

  public static getInstance(): SubscriptionService {
    if (!SubscriptionService.instance) {
      SubscriptionService.instance = new SubscriptionService();
    }
    return SubscriptionService.instance;
  }

  private constructor() {}

  async initialize(userId?: string): Promise<void> {
    if (this.isInitialized) return;

    // Skip RevenueCat initialization on web platform
    if (Platform.OS === 'web') {
      console.warn('RevenueCat is not supported on web platform. Using mock subscription service.');
      this.isInitialized = true;
      return;
    }

    try {
      const apiKey = this.getRevenueCatApiKey();
      if (!apiKey || apiKey === 'your_revenuecat_api_key_here') {
        console.warn('RevenueCat API key not configured');
        return;
      }

      // Configure RevenueCat
      await Purchases.configure({
        apiKey,
        appUserID: userId,
      });

      // Set debug logs (disable in production)
      if (__DEV__) {
        await Purchases.setLogLevel('debug');
      }

      this.isInitialized = true;
      console.log('RevenueCat initialized successfully');
    } catch (error) {
      console.error('Failed to initialize RevenueCat:', error);
      throw error;
    }
  }

  private getRevenueCatApiKey(): string | undefined {
    // Try to get from Expo Constants first
    const constantsKey = Constants.expoConfig?.extra?.EXPO_PUBLIC_REVENUECAT_API_KEY;
    if (constantsKey && constantsKey !== 'your_revenuecat_api_key_here') {
      return constantsKey;
    }
    
    // Fallback to environment variable
    const envKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY;
    if (envKey && envKey !== 'your_revenuecat_api_key_here') {
      return envKey;
    }
    
    return undefined;
  }

  async getOfferings(): Promise<PurchasesOffering[]> {
    // Return empty array on web platform
    if (Platform.OS === 'web') {
      return [];
    }

    try {
      const offerings = await Purchases.getOfferings();
      return Object.values(offerings.all);
    } catch (error) {
      console.error('Error getting offerings:', error);
      return [];
    }
  }

  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    // Return mock plans on web platform
    if (Platform.OS === 'web') {
      return this.getMockPlans();
    }

    try {
      const offerings = await Purchases.getOfferings();
      const currentOffering = offerings.current;
      
      if (!currentOffering) {
        // Return mock plans if no offerings configured
        return this.getMockPlans();
      }

      const plans: SubscriptionPlan[] = [];
      
      // Map RevenueCat packages to our subscription plans
      currentOffering.availablePackages.forEach(pkg => {
        const isYearly = pkg.packageType === 'annual';
        const isMonthly = pkg.packageType === 'monthly';
        
        if (isMonthly || isYearly) {
          plans.push({
            id: pkg.identifier,
            title: isYearly ? 'Pro Yearly' : 'Pro Monthly',
            description: isYearly 
              ? 'Unlimited searches and favorites. Best value!' 
              : 'Unlimited searches and favorites',
            price: pkg.product.priceString,
            period: isYearly ? 'yearly' : 'monthly',
            savings: isYearly ? 'Save 17%' : undefined,
            isPopular: isYearly,
          });
        }
      });

      return plans.length > 0 ? plans : this.getMockPlans();
    } catch (error) {
      console.error('Error getting subscription plans:', error);
      return this.getMockPlans();
    }
  }

  private getMockPlans(): SubscriptionPlan[] {
    return [
      {
        id: 'pro_monthly',
        title: 'Pro Monthly',
        description: 'Unlimited searches and favorites',
        price: '$4.99',
        period: 'monthly',
      },
      {
        id: 'pro_yearly',
        title: 'Pro Yearly',
        description: 'Unlimited searches and favorites. Best value!',
        price: '$49.99',
        period: 'yearly',
        savings: 'Save 17%',
        isPopular: true,
      },
    ];
  }

  async purchasePackage(packageToPurchase: PurchasesPackage): Promise<{ success: boolean; error?: string }> {
    // Return error on web platform
    if (Platform.OS === 'web') {
      return { 
        success: false, 
        error: 'Purchases are not supported on web. Please use the mobile app to subscribe.' 
      };
    }

    try {
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      
      if (customerInfo.entitlements.active['pro']) {
        return { success: true };
      } else {
        return { success: false, error: 'Purchase completed but entitlement not active' };
      }
    } catch (error: any) {
      console.error('Purchase error:', error);
      
      if (error.userCancelled) {
        return { success: false, error: 'Purchase cancelled' };
      }
      
      return { 
        success: false, 
        error: error.message || 'Purchase failed. Please try again.' 
      };
    }
  }

  async purchasePlan(planId: string): Promise<{ success: boolean; error?: string }> {
    // Return error on web platform
    if (Platform.OS === 'web') {
      return { 
        success: false, 
        error: 'Purchases are not supported on web. Please use the mobile app to subscribe.' 
      };
    }

    try {
      const offerings = await Purchases.getOfferings();
      const currentOffering = offerings.current;
      
      if (!currentOffering) {
        return { success: false, error: 'No subscription plans available' };
      }

      const packageToPurchase = currentOffering.availablePackages.find(
        pkg => pkg.identifier === planId
      );

      if (!packageToPurchase) {
        return { success: false, error: 'Subscription plan not found' };
      }

      return await this.purchasePackage(packageToPurchase);
    } catch (error: any) {
      console.error('Purchase plan error:', error);
      return { 
        success: false, 
        error: error.message || 'Purchase failed. Please try again.' 
      };
    }
  }

  async getSubscriptionStatus(): Promise<SubscriptionStatus> {
    // Return free status on web platform
    if (Platform.OS === 'web') {
      return {
        isSubscribed: false,
        plan: 'free',
      };
    }

    try {
      const customerInfo = await Purchases.getCustomerInfo();
      const proEntitlement = customerInfo.entitlements.active['pro'];
      
      if (proEntitlement) {
        return {
          isSubscribed: true,
          plan: 'pro',
          expirationDate: proEntitlement.expirationDate ? new Date(proEntitlement.expirationDate) : undefined,
          willRenew: proEntitlement.willRenew,
          isInGracePeriod: proEntitlement.isInGracePeriod,
        };
      } else {
        return {
          isSubscribed: false,
          plan: 'free',
        };
      }
    } catch (error) {
      console.error('Error getting subscription status:', error);
      return {
        isSubscribed: false,
        plan: 'free',
      };
    }
  }

  async restorePurchases(): Promise<{ success: boolean; error?: string }> {
    // Return error on web platform
    if (Platform.OS === 'web') {
      return { 
        success: false, 
        error: 'Purchase restoration is not supported on web. Please use the mobile app.' 
      };
    }

    try {
      const customerInfo = await Purchases.restorePurchases();
      
      if (customerInfo.entitlements.active['pro']) {
        return { success: true };
      } else {
        return { success: false, error: 'No active subscriptions found' };
      }
    } catch (error: any) {
      console.error('Restore purchases error:', error);
      return { 
        success: false, 
        error: error.message || 'Failed to restore purchases' 
      };
    }
  }

  async cancelSubscription(): Promise<{ success: boolean; error?: string }> {
    // Return error on web platform
    if (Platform.OS === 'web') {
      return { 
        success: false, 
        error: 'Subscription management is not supported on web. Please use the mobile app.' 
      };
    }

    try {
      // Note: RevenueCat doesn't handle cancellation directly
      // Users need to cancel through App Store/Play Store
      const customerInfo = await Purchases.getCustomerInfo();
      const proEntitlement = customerInfo.entitlements.active['pro'];
      
      if (proEntitlement) {
        // Provide instructions for cancellation
        const instructions = Platform.select({
          ios: 'To cancel your subscription, go to Settings > Apple ID > Subscriptions on your device.',
          android: 'To cancel your subscription, go to Google Play Store > Subscriptions.',
          default: 'To cancel your subscription, visit your app store account settings.',
        });
        
        return { 
          success: false, 
          error: instructions 
        };
      } else {
        return { success: false, error: 'No active subscription found' };
      }
    } catch (error: any) {
      console.error('Cancel subscription error:', error);
      return { 
        success: false, 
        error: error.message || 'Failed to process cancellation request' 
      };
    }
  }

  // Helper methods for subscription limits - REMOVED ALL LIMITATIONS
  isFeatureLimited(subscriptionStatus: SubscriptionStatus, featureType: 'results' | 'favorites', currentCount: number): boolean {
    // Only limit for free users
    return !subscriptionStatus.isSubscribed;
  }

  getFeatureLimit(subscriptionStatus: SubscriptionStatus, featureType: 'results' | 'favorites'): number {
    if (subscriptionStatus.isSubscribed) {
      return Infinity; // Pro users get unlimited
    }
    
    // Free users get limited features
    switch (featureType) {
      case 'results':
        return 3; // 3 results per search for free users
      case 'favorites':
        return 3; // 3 favorites for free users
      default:
        return 3;
    }
  }

  // Keep results limitation functionality for the results page
  shouldLimitResultsPerSearch(subscriptionStatus: SubscriptionStatus): boolean {
    return !subscriptionStatus.isSubscribed; // Only limit for free users
  }

  getMaxResultsPerSearch(subscriptionStatus: SubscriptionStatus): number {
    if (subscriptionStatus.isSubscribed) {
      return Infinity; // Pro users see all results
    }
    return 3; // Free users see 3 results per search
  }
}

export const subscriptionService = SubscriptionService.getInstance();