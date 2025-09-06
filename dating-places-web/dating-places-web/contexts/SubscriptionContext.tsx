import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { subscriptionService, SubscriptionStatus, SubscriptionPlan } from '@/services/subscription';
import { useUser } from './UserContext';
import { supabase } from '@/lib/supabase';
import { Platform } from 'react-native';
import { STRIPE_PRODUCTS } from '@/src/stripe-config';

interface SubscriptionContextType {
  subscriptionStatus: SubscriptionStatus;
  subscriptionPlans: SubscriptionPlan[];
  loading: boolean;
  error: string | null;
  purchasePlan: (planId: string) => Promise<{ success: boolean; error?: string }>;
  restorePurchases: () => Promise<{ success: boolean; error?: string }>;
  cancelSubscription: () => Promise<{ success: boolean; error?: string }>;
  refreshStatus: () => Promise<void>;
  isFeatureLimited: (featureType: 'results' | 'favorites' | 'findCar' | 'tripPlanner', currentCount: number) => boolean;
  getFeatureLimit: (featureType: 'results' | 'favorites' | 'findCar' | 'tripPlanner') => number;
  shouldLimitResultsPerSearch: () => boolean;
  getMaxResultsPerSearch: () => number;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>({
    isSubscribed: false,
    plan: 'free',
  });
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stripeSubscription, setStripeSubscription] = useState<any>(null);

  // Initialize RevenueCat when user changes
  useEffect(() => {
    const initializeSubscription = async () => {
      if (user) {
        try {
          setLoading(true);
          setError(null);
          
          await subscriptionService.initialize(user.id);
          await refreshStatus();
          
          const plans = await subscriptionService.getSubscriptionPlans();
          setSubscriptionPlans(plans);
        } catch (err) {
          console.error('Error initializing subscription:', err);
          setError('Failed to initialize subscription service');
        } finally {
          setLoading(false);
        }
      } else {
        // Reset subscription state when user logs out
        setSubscriptionStatus({
          isSubscribed: false,
          plan: 'free',
        });
        setStripeSubscription(null);
        setSubscriptionPlans([]);
        setLoading(false);
        setError(null);
      }
    };

    initializeSubscription();

    // Check for Stripe subscription if on web
    if (Platform.OS === 'web' && user) {
      checkStripeSubscription();
    }
  }, [user]);

  // Function to check Stripe subscription status
  const checkStripeSubscription = async () => {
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
        
        // If subscription is active, update subscription status 
        if (data.subscription_status === 'active') {
          // Determine if this is a monthly or yearly subscription based on price_id
          const isYearly = data.price_id === STRIPE_PRODUCTS.pro_yearly.priceId;
          
          setSubscriptionStatus({
            isSubscribed: true,
            plan: 'pro',
            expirationDate: data.current_period_end ? new Date(data.current_period_end * 1000) : undefined,
            willRenew: !data.cancel_at_period_end,
          });
        }
      }
    } catch (err) {
      console.error('Error checking Stripe subscription:', err);
    }
  };

  const refreshStatus = async () => {
    try {
      const status = await subscriptionService.getSubscriptionStatus();
      setSubscriptionStatus(status);
      
      // Also check Stripe subscription if on web
      if (Platform.OS === 'web' && user) {
        await checkStripeSubscription();
      }
    } catch (err) {
      console.error('Error refreshing subscription status:', err);
      setError('Failed to refresh subscription status');
    }
  };

  const purchasePlan = async (planId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setError(null);
      const result = await subscriptionService.purchasePlan(planId);
      
      if (result.success) {
        await refreshStatus();
      }
      
      return result;
    } catch (error) {
      console.error('Error purchasing plan:', error);
      return { success: false, error: 'Purchase failed. Please try again.' };
    }
  };

  const restorePurchases = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setError(null);
      const result = await subscriptionService.restorePurchases();
      
      if (result.success) {
        await refreshStatus();
      }
      
      return result;
    } catch (error) {
      console.error('Error restoring purchases:', error);
      return { success: false, error: 'Failed to restore purchases' };
    }
  };

  const cancelSubscription = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setError(null);
      return await subscriptionService.cancelSubscription();
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return { success: false, error: 'Failed to process cancellation request' };
    }
  };

  const isFeatureLimited = (featureType: 'results' | 'favorites' | 'findCar' | 'tripPlanner', currentCount: number): boolean => {
    // If we have an active Stripe subscription, don't limit features
    if (stripeSubscription && stripeSubscription.subscription_status === 'active') {
      return false;
    }
    
    // Check for RevenueCat subscription status
    if (subscriptionStatus.isSubscribed) {
      return false;
    }
    
    // For free users, check if they've exceeded limits
    const limit = getFeatureLimit(featureType);
    return currentCount >= limit;
  };

  const getFeatureLimit = (featureType: 'results' | 'favorites' | 'findCar' | 'tripPlanner'): number => {
    // If we have an active Stripe subscription, return unlimited
    if (stripeSubscription && stripeSubscription.subscription_status === 'active') {
      return Infinity;
    }
    
    // Check for RevenueCat subscription status
    if (subscriptionStatus.isSubscribed) {
      return Infinity;
    }
    
    // Free users get limited features
    switch (featureType) {
      case 'results':
        return 3; // 3 results per search for free users
      case 'favorites':
        return 3; // 3 favorites for free users
      case 'findCar':
        return 0; // Find My Car is Pro-only
      case 'tripPlanner':
        return 0; // Trip Planner is Pro-only
      default:
        return 3;
    }
  };

  const shouldLimitResultsPerSearch = (): boolean => {
    // If we have an active Stripe subscription, don't limit results
    if (stripeSubscription && stripeSubscription.subscription_status === 'active') {
      return false;
    }
    
    // Check for RevenueCat subscription status
    if (subscriptionStatus.isSubscribed) {
      return false;
    }
    
    return subscriptionService.shouldLimitResultsPerSearch(subscriptionStatus);
  };

  const getMaxResultsPerSearch = (): number => {
    // If we have an active Stripe subscription, return unlimited results
    if (stripeSubscription && stripeSubscription.subscription_status === 'active') {
      return Infinity;
    }
    
    // Check for RevenueCat subscription status
    if (subscriptionStatus.isSubscribed) {
      return Infinity;
    }
    
    return subscriptionService.getMaxResultsPerSearch(subscriptionStatus);
  };

  return (
    <SubscriptionContext.Provider value={{
      subscriptionStatus,
      subscriptionPlans,
      loading,
      error,
      purchasePlan,
      restorePurchases,
      cancelSubscription,
      refreshStatus,
      isFeatureLimited,
      getFeatureLimit,
      shouldLimitResultsPerSearch,
      getMaxResultsPerSearch,
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}