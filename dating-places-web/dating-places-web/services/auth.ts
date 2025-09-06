import { supabase } from '@/lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';

export interface HomeAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  profilePicture?: string;
  homeAddress?: HomeAddress;
  stripeCustomerId?: string;
}

export interface AuthError {
  message: string;
  code?: string;
}

class AuthService {
  private static instance: AuthService;
  private userCache: Map<string, User> = new Map();

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private constructor() {}

  // Convert Supabase user to our User type with caching
  private async convertSupabaseUser(supabaseUser: SupabaseUser): Promise<User | null> {
    try {
      if (!supabaseUser || !supabaseUser.id) {
        return null;
      }
      
      // Check cache first for faster response
      const cached = this.userCache.get(supabaseUser.id);
      if (cached) {
        return cached;
      }

      // Add timeout for profile fetch
      const profilePromise = supabase
        .from('users')
        .select('*')
        .eq('id', supabaseUser.id || '')
        .single();
        
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Profile fetch timeout')), 2000); // Reduced timeout
      });

      // Fetch Stripe customer ID
      const stripeCustomerPromise = supabase
        .from('stripe_customers')
        .select('customer_id')
        .eq('user_id', supabaseUser.id)
        .maybeSingle();
      // Get user profile from our users table
      let profileResult;
      let stripeCustomerResult;
      try {
        profileResult = await Promise.race([profilePromise, timeoutPromise]);
        stripeCustomerResult = await Promise.race([stripeCustomerPromise, timeoutPromise]);
      } catch (timeoutError) {
        console.warn('Profile fetch timed out, creating minimal user');
        // Return a minimal user object if profile fetch times out
        const minimalUser: User = {
          id: supabaseUser.id,
          email: supabaseUser.email || '',
          name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User'
        };
        this.userCache.set(supabaseUser.id, minimalUser);
        return minimalUser;
      }
      
      const { data: profile, error } = profileResult;
      const { data: stripeCustomer } = stripeCustomerResult;

      if (error) {
        console.error('Error fetching user profile:', error.message);
        // If the profile doesn't exist, try to create it
        if (error.code === 'PGRST116') { // Not found error
          try {
            const createPromise = supabase
              .from('users')
              .insert({
                id: supabaseUser.id,
                email: supabaseUser.email || '',
                name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User'
              })
              .select()
              .single();
              
            const createTimeoutPromise = new Promise<never>((_, reject) => {
              setTimeout(() => reject(new Error('Profile creation timeout')), 2000); // Reduced timeout
            });
            
            let createResult;
            try {
              createResult = await Promise.race([createPromise, createTimeoutPromise]);
            } catch (createTimeoutError) {
              console.warn('Profile creation timed out, returning minimal user');
              const minimalUser: User = {
                id: supabaseUser.id,
                email: supabaseUser.email || '',
                name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User'
              };
              this.userCache.set(supabaseUser.id, minimalUser);
              return minimalUser;
            }
            
            const { data: newProfile, error: createError } = createResult;
              
            if (createError) {
              console.error('Error creating user profile:', createError.message);
              return null;
            }
            
            return {
              id: newProfile.id,
              email: newProfile.email,
              name: newProfile.name,
              profilePicture: newProfile.profile_picture,
              homeAddress: newProfile.home_address,
              stripeCustomerId: stripeCustomer?.stripe_customer_id
            };
          } catch (createError) {
            console.error('Error creating user profile:', createError);
            return null;
          }
        }
        return null;
      }

      const user: User = {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        profilePicture: profile.profile_picture,
        homeAddress: profile.home_address ? {
          street: profile.home_address.street || '',
          city: profile.home_address.city || '',
          state: profile.home_address.state || '',
          zipCode: profile.home_address.zipCode || '',
        } : undefined,
        stripeCustomerId: stripeCustomer?.customer_id,
      };

      // Cache the user for faster subsequent access
      this.userCache.set(supabaseUser.id, user);
      return user;
    } catch (error) {
      console.error('Error converting Supabase user:', error instanceof Error ? error.message : error);
      return null;
    }
  }

  // Get current user with optimized timeout and caching
  async getCurrentUser(): Promise<User | null> {
    try {
      // Optimized timeout for faster loading
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Authentication check timed out. Please try again.')), 2000); // Reduced to 2s
      });

      const userPromise = supabase.auth.getUser();
      
      let result;
      try {
        result = await Promise.race([userPromise, timeoutPromise]);
      } catch (timeoutError) {
        console.warn('getCurrentUser timed out after 2 seconds, returning null');
        return null;
      }
      
      const { data: { user }, error } = result;
      
      if (error || !user) {
        console.log('getCurrentUser: No user or error:', error?.message);
        return null;
      }

      return await this.convertSupabaseUser(user);
    } catch (error) {
      console.error('Error getting current user:', error instanceof Error ? error.message : error);
      // Don't throw the error, just return null to allow the app to continue
      return null;
    }
  }

  // Sign up with optimized flow
  async signUp(name: string, email: string, password: string, homeAddress?: HomeAddress): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            homeAddress,
          },
        },
      });

      if (error) {
        return {
          user: null,
          error: {
            message: this.getReadableErrorMessage(error.message),
            code: error.message,
          },
        };
      }

      if (!data.user) {
        return {
          user: null,
          error: {
            message: 'Failed to create account. Please try again.',
          },
        };
      }

      // Convert to our User type and cache immediately
      const user = await this.convertSupabaseUser(data.user);

      // If home address was provided, update the user profile
      if (user && homeAddress) {
        try {
          await this.updateProfile({ homeAddress });
        } catch (addressError) {
          console.error('Error saving home address during signup:', addressError);
          // Don't fail signup if address save fails
        }
      }

      return {
        user,
        error: null,
      };
    } catch (error) {
      console.error('Sign up error:', error);
      return {
        user: null,
        error: {
          message: 'An unexpected error occurred. Please try again.',
        },
      };
    }
  }

  // Sign in with optimized flow
  async signIn(email: string, password: string): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return {
          user: null,
          error: {
            message: this.getReadableErrorMessage(error.message),
            code: error.message,
          },
        };
      }

      if (!data.user) {
        return {
          user: null,
          error: {
            message: 'Failed to sign in. Please try again.',
          },
        };
      }

      // Convert to our User type and cache immediately
      const user = await this.convertSupabaseUser(data.user);

      return {
        user,
        error: null,
      };
    } catch (error) {
      console.error('Sign in error:', error);
      return {
        user: null,
        error: {
          message: 'An unexpected error occurred. Please try again.',
        },
      };
    }
  }

  // Sign out with cache clearing
  async signOut(): Promise<{ error: AuthError | null }> {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        return {
          error: {
            message: this.getReadableErrorMessage(error.message),
            code: error.message,
          },
        };
      }

      // Clear cache on logout
      this.userCache.clear();

      return { error: null };
    } catch (error) {
      console.error('Sign out error:', error);
      // Clear cache even on error
      this.userCache.clear();
      return {
        error: {
          message: 'An unexpected error occurred while signing out.',
        },
      };
    }
  }

  // Reset password
  async resetPassword(email: string): Promise<{ error: AuthError | null }> {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:8081';
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/reset-password`,
      });

      if (error) {
        return {
          error: {
            message: this.getReadableErrorMessage(error.message),
            code: error.message,
          },
        };
      }

      return { error: null };
    } catch (error) {
      console.error('Reset password error:', error);
      return {
        error: {
          message: 'An unexpected error occurred. Please try again.',
        },
      };
    }
  }

  // Update user profile with cache invalidation
  async updateProfile(updates: Partial<User>): Promise<{ user: User | null; error: AuthError | null }> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        return {
          user: null,
          error: {
            message: 'You must be signed in to update your profile.',
          },
        };
      }

      // Clear cache before update
      this.userCache.delete(currentUser.id);

      const { data, error } = await supabase
        .from('users')
        .update({
          name: updates.name,
          profile_picture: updates.profilePicture,
          home_address: updates.homeAddress,
        })
        .eq('id', currentUser.id)
        .select()
        .single();

      if (error) {
        return {
          user: null,
          error: {
            message: this.getReadableErrorMessage(error.message),
            code: error.message,
          },
        };
      }

      const updatedUser: User = {
        id: data.id,
        email: data.email,
        name: data.name,
        profilePicture: data.profile_picture,
        homeAddress: data.home_address ? {
          street: data.home_address.street || '',
          city: data.home_address.city || '',
          state: data.home_address.state || '',
          zipCode: data.home_address.zipCode || '',
        } : undefined,
      };

      // Cache the updated user
      this.userCache.set(updatedUser.id, updatedUser);

      return {
        user: updatedUser,
        error: null,
      };
    } catch (error) {
      console.error('Update profile error:', error);
      return {
        user: null,
        error: {
          message: 'An unexpected error occurred while updating your profile.',
        },
      };
    }
  }

  // Update password
  async updatePassword(currentPassword: string, newPassword: string): Promise<{ error: AuthError | null }> {
    try {
      const currentUser = await this.getCurrentUser();
      if (!currentUser) {
        return {
          error: {
            message: 'You must be signed in to change your password.',
          },
        };
      }

      // Verify current password
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: currentUser.email,
        password: currentPassword,
      });

      if (verifyError) {
        return {
          error: {
            message: 'Current password is incorrect.',
          },
        };
      }

      // Update password
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        return {
          error: {
            message: this.getReadableErrorMessage(error.message),
            code: error.message,
          },
        };
      }

      return { error: null };
    } catch (error) {
      console.error('Update password error:', error);
      return {
        error: {
          message: 'An unexpected error occurred while updating your password.',
        },
      };
    }
  }

  // Listen to auth state changes
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        console.log('Auth state change detected:', event);
        try {
          const user = await this.convertSupabaseUser(session.user);
          callback(user);
        } catch (error) {
          console.error('Error converting user in auth state change:', error instanceof Error ? error.message : error);
          callback(null);
        }
      } else {
        console.log('Auth state change: No session or user');
        // Clear cache on logout
        this.userCache.clear();
        callback(null);
      }
    });
  }

  // Helper method to convert error messages to user-friendly text
  private getReadableErrorMessage(errorMessage: string): string {
    const errorMap: Record<string, string> = {
      'Invalid login credentials': 'Invalid email or password. Please check your credentials and try again.',
      'Email not confirmed': 'Please check your email and click the confirmation link before signing in.',
      'User already registered': 'An account with this email already exists. Please sign in instead.',
      'Password should be at least 6 characters': 'Password must be at least 6 characters long.',
      'Unable to validate email address: invalid format': 'Please enter a valid email address.',
      'signup_disabled': 'Account creation is currently disabled. Please contact support.',
      'email_address_invalid': 'Please enter a valid email address.',
      'password_too_short': 'Password must be at least 6 characters long.',
      'weak_password': 'Password is too weak. Please choose a stronger password.',
      'User not found': 'No account found with this email address. Please check your email or create a new account.',
      'For security purposes, you can only request this once every 60 seconds': 'Please wait 60 seconds before requesting another password reset email.',
    };

    // Check for exact matches first
    if (errorMap[errorMessage]) {
      return errorMap[errorMessage];
    }

    // Check for partial matches
    for (const [key, value] of Object.entries(errorMap)) {
      if (errorMessage.toLowerCase().includes(key.toLowerCase())) {
        return value;
      }
    }

    return errorMessage;
  }
}

export const authService = AuthService.getInstance();