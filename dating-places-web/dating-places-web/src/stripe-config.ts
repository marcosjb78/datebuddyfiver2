export interface StripeProduct {
  id: string;
  priceId: string;
  description: string;
  mode: 'payment' | 'subscription';
  price?: string;
}

export const STRIPE_PRODUCTS: Record<string, StripeProduct> = {
  pro_monthly: {
    id: 'prod_SZTYR0uSzupEYd',
    priceId: 'price_1ReKawP9monfIKggXxQ2vX3E',
    description: 'Dating Places transforms the challenge of finding the perfect dating place into an enjoyable discovery experience. Save your favorite place with one click. Enjoy your date.',
    mode: 'subscription',
    price: '$4.99'
  },
  pro_yearly: {
    id: 'prod_SemTzubjJ2wcqm',
    priceId: 'price_1RjSv1P9monfIKggCBJ0SOS4',
    description: 'Dating Places transforms the challenge of finding the perfect dating place into an enjoyable discovery experience. Save your favorite place with one click. Enjoy your date.',
    mode: 'subscription',
    price: '$49.99'
  }
};