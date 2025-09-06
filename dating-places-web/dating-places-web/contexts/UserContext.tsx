import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { authService, User, AuthError } from '@/services/auth';

interface UserContextType {
  user: User | null;
  loading: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  register: (name: string, email: string, password: string) => Promise<{ error: AuthError | null }>;
  register: (name: string, email: string, password: string, homeAddress?: any) => Promise<{ error: AuthError | null }>;
  updateUser: (userData: Partial<User>) => Promise<{ error: AuthError | null }>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ error: AuthError | null }>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // Handle app state changes for auto-logout (only on mobile platforms)
  useEffect(() => {
    // Skip auto-logout on web platform
    if (Platform.OS === 'web') {
      return;
    }

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background') {
        handleAutoLogout();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, []);

  const handleAutoLogout = async () => {
    if (user) {
      try {
        await authService.signOut();
        setUser(null);
      } catch (error) {
        console.error('Error during auto-logout:', error);
        setUser(null);
      }
    }
  };

  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;

    console.log('Initializing auth in UserContext...');
    const initializeAuth = async () => {
      try {
        // Much shorter timeout for faster loading
        const timeoutPromise = new Promise<User | null>((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error('Auth initialization timeout')), 3000); // Reduced to 3s
        });
        
        const authPromise = authService.getCurrentUser();
        
        let currentUser: User | null = null;
        try {
          currentUser = await Promise.race([authPromise, timeoutPromise]);
          if (timeoutId) clearTimeout(timeoutId);
        } catch (timeoutError) {
          console.warn('Auth initialization timed out after 3 seconds, continuing without user');
          // Don't throw the error, just continue with null user
          currentUser = null;
        }
        
        console.log('Auth initialization complete, user:', currentUser ? 'found' : 'not found');
        if (mounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error('Error initializing auth:', error instanceof Error ? error.message : error);
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setInitializing(false);
        }
      }
    };

    initializeAuth();

    // Listen to auth state changes
    const subscription = authService.onAuthStateChange((user) => {
      console.log('Auth state changed, user:', user ? 'found' : 'not found');
      if (mounted) {
        setUser(user);
        if (initializing) {
          setInitializing(false);
        }
      }
    });

    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      }
      console.log('UserContext cleanup: unsubscribed from auth changes');
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ error: AuthError | null }> => {
    setLoading(true);
    try {
      const { user: loggedInUser, error } = await authService.signIn(email, password);
      
      if (error) {
        return { error };
      }

      // Set user immediately for faster UI response
      setUser(loggedInUser);
      return { error: null };
    } catch (error) {
      console.error('Login error in context:', error);
      return {
        error: {
          message: 'An unexpected error occurred during login.',
        },
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, homeAddress?: any): Promise<{ error: AuthError | null }> => {
    setLoading(true);
    try {
      const { user: newUser, error } = await authService.signUp(name, email, password, homeAddress);
      
      if (error) {
        return { error };
      }

      // Set user immediately for faster UI response
      setUser(newUser);
      return { error: null };
    } catch (error) {
      console.error('Register error in context:', error);
      return {
        error: {
          message: 'An unexpected error occurred during registration.',
        },
      };
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userData: Partial<User>): Promise<{ error: AuthError | null }> => {
    try {
      const { user: updatedUser, error } = await authService.updateProfile(userData);
      
      if (error) {
        return { error };
      }

      // Update user immediately for faster UI response
      setUser(updatedUser);
      return { error: null };
    } catch (error) {
      console.error('Update user error in context:', error);
      return {
        error: {
          message: 'An unexpected error occurred while updating your profile.',
        },
      };
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string): Promise<{ error: AuthError | null }> => {
    try {
      const { error } = await authService.updatePassword(currentPassword, newPassword);
      return { error };
    } catch (error) {
      console.error('Update password error in context:', error);
      return {
        error: {
          message: 'An unexpected error occurred while updating your password.',
        },
      };
    }
  };

  const resetPassword = async (email: string): Promise<{ error: AuthError | null }> => {
    try {
      const { error } = await authService.resetPassword(email);
      return { error };
    } catch (error) {
      console.error('Reset password error in context:', error);
      return {
        error: {
          message: 'An unexpected error occurred while sending the reset email.',
        },
      };
    }
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    try {
      await authService.signOut();
      // Clear user immediately for faster UI response
      setUser(null);
    } catch (error) {
      console.error('Logout error in context:', error);
      // Force logout even if there's an error
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserContext.Provider value={{
      user,
      loading,
      initializing,
      login,
      register,
      updateUser,
      updatePassword,
      resetPassword,
      logout,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}