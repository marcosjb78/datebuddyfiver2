import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import { stripeService, StripeSubscription } from '@/services/stripe';
import { useUser } from './UserContext';

interface StripeContextType {
  subscription: StripeSubscription | null;
  loading: boolean;
  error: string | null;
  createCheckoutSession: (priceId: string) => Promise<{ success: boolean; url?: string; error?: string }>;
  cancelSubscription: () => Promise<{ success: boolean; error?: string }>;
  refreshSubscription: () => Promise<void>;
  isAvailable: boolean;
}

const StripeContext = createContext<StripeContextType | undefined>(undefined);

export function StripeProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [subscription, setSubscription] = useState<StripeSubscription | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAvailable = Platform.OS === 'web' && stripeService.isAvailable();

  const refreshSubscription = async () => {
    if (!user || !isAvailable) return;

    setLoading(true);
    setError(null);

    try {
      // You would need to store Stripe customer ID in user profile
      const customerId = user.stripeCustomerId;
      if (customerId) {
        const sub = await stripeService.getSubscriptionStatus(customerId);
        setSubscription(sub);
      }
    } catch (err) {
      console.error('Error refreshing subscription:', err);
      setError('Failed to load subscription status');
    } finally {
      setLoading(false);
    }
  };

  const createCheckoutSession = async (priceId: string): Promise<{ success: boolean; url?: string; error?: string }> => {
    if (!isAvailable) {
      return { success: false, error: 'Stripe is not available on this platform' };
    }

    setLoading(true);
    setError(null);

    try {
      const result = await stripeService.createCheckoutSession(priceId);
      
      if ('error' in result) {
        setError(result.error);
        return { success: false, error: result.error };
      }

      return { success: true, url: result.url };
    } catch (err) {
      const errorMessage = 'Failed to create checkout session';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const cancelSubscription = async (): Promise<{ success: boolean; error?: string }> => {
    if (!subscription || !isAvailable) {
      return { success: false, error: 'No active subscription found' };
    }

    setLoading(true);
    setError(null);

    try {
      const result = await stripeService.cancelSubscription(subscription.id);
      
      if (result.success) {
        await refreshSubscription();
      } else {
        setError(result.error || 'Failed to cancel subscription');
      }

      return result;
    } catch (err) {
      const errorMessage = 'Failed to cancel subscription';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isAvailable) {
      refreshSubscription();
    }
  }, [user, isAvailable]);

  return (
    <StripeContext.Provider value={{
      subscription,
      loading,
      error,
      createCheckoutSession,
      cancelSubscription,
      refreshSubscription,
      isAvailable,
    }}>
      {children}
    </StripeContext.Provider>
  );
}

export function useStripe() {
  const context = useContext(StripeContext);
  if (context === undefined) {
    throw new Error('useStripe must be used within a StripeProvider');
  }
  return context;
}