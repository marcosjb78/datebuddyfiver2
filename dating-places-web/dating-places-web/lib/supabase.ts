import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// Get Supabase URL and anon key from environment variables
const getSupabaseUrl = (): string => {
  // Try to get from Expo Constants first (works in both dev and production)
  const constantsUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_URL;
  if (constantsUrl && constantsUrl !== 'your_supabase_project_url_here') {
    return constantsUrl;
  }
  
  // Fallback to environment variable
  const envUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  if (envUrl && envUrl !== 'your_supabase_project_url_here') {
    return envUrl;
  }
  
  throw new Error('EXPO_PUBLIC_SUPABASE_URL is not set. Please add your Supabase project URL to your environment variables.');
};

const getSupabaseAnonKey = (): string => {
  // Try to get from Expo Constants first (works in both dev and production)
  const constantsKey = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (constantsKey && constantsKey !== 'your_supabase_anon_key_here') {
    return constantsKey;
  }
  
  // Fallback to environment variable
  const envKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (envKey && envKey !== 'your_supabase_anon_key_here') {
    return envKey;
  }
  
  throw new Error('EXPO_PUBLIC_SUPABASE_ANON_KEY is not set. Please add your Supabase anon key to your environment variables.');
};

const supabaseUrl = getSupabaseUrl();
const supabaseAnonKey = getSupabaseAnonKey();

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Enable automatic session refresh
    autoRefreshToken: true,
    // Persist session in local storage for web, secure storage for mobile
    persistSession: true,
    // Detect session from URL for web
    detectSessionInUrl: true,
    // Add timeout settings for better web performance
    flowType: 'pkce',
  },
  // Add global timeout settings
  global: {
    headers: {
      'X-Client-Info': 'expo-app',
    },
    fetch: (url, options = {}) => {
      return fetch(url, {
        ...options,
        signal: AbortSignal.timeout(5000), // Further reduced to 5 second timeout for faster responses
      });
    },
  },
  // Reduce default timeout for web
  realtime: {
    timeout: 3000, // Reduced to 3 seconds for faster real-time updates
  }
});

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          profile_picture: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          profile_picture?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          profile_picture?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          location_id: string;
          location_data: any; // JSON data
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          location_id: string;
          location_data: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          location_id?: string;
          location_data?: any;
          created_at?: string;
        };
      };
    };
  };
}