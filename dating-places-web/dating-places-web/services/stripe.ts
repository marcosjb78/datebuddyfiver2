import { Platform } from 'react-native';

export interface StripeSubscription {
  id: string;
  status: 'active' | 'canceled' | 'past_due' | 'incomplete';
  current_period_end: number;
  cancel_at_period_end: boolean;
}

class StripeService {
  private static instance: StripeService;
  private stripePublishableKey: string | undefined;

  public static getInstance(): StripeService {
    if (!StripeService.instance) {
      StripeService.instance = new StripeService();
    }
    return StripeService.instance;
  }

  private constructor() {
    // Only initialize on web platform
    if (Platform.OS === 'web') {
      this.stripePublishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    }
  }

  async createCheckoutSession(priceId: string): Promise<{ url: string } | { error: string }> {
    if (Platform.OS !== 'web') {
      return { error: 'Stripe is only available on web platform' };
    }

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          successUrl: `${window.location.origin}/subscription/success`,
          cancelUrl: `${window.location.origin}/subscription`,
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        return { error: data.error };
      }

      return { url: data.url };
    } catch (error) {
      console.error('Error creating checkout session:', error);
      return { error: 'Failed to create checkout session' };
    }
  }

  async getSubscriptionStatus(customerId: string): Promise<StripeSubscription | null> {
    if (Platform.OS !== 'web') {
      return null;
    }

    try {
      const response = await fetch(`/api/subscription-status?customerId=${customerId}`);
      const data = await response.json();
      
      if (data.error) {
        console.error('Error getting subscription status:', data.error);
        return null;
      }

      return data.subscription;
    } catch (error) {
      console.error('Error getting subscription status:', error);
      return null;
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<{ success: boolean; error?: string }> {
    if (Platform.OS !== 'web') {
      return { success: false, error: 'Stripe is only available on web platform' };
    }

    try {
      const response = await fetch('/api/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ subscriptionId }),
      });

      const data = await response.json();
      
      if (data.error) {
        return { success: false, error: data.error };
      }

      return { success: true };
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return { success: false, error: 'Failed to cancel subscription' };
    }
  }

  isAvailable(): boolean {
    return Platform.OS === 'web' && !!this.stripePublishableKey;
  }
}

export const stripeService = StripeService.getInstance();