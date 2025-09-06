import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { UserProvider, useUser } from '@/contexts/UserContext';
import { FavoritesProvider } from '@/contexts/FavoritesContext';
import { VisitedPlacesProvider } from '@/contexts/VisitedPlacesContext';
import { SubscriptionProvider } from '@/contexts/SubscriptionContext';
import { TripPlannerProvider } from '@/contexts/TripPlannerContext';
import {
  ThemeProvider,
  useTheme,
  getThemeColors,
} from '@/contexts/ThemeContext';

function LoadingScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);

  return (
    <View
      style={[
        styles.loadingContainer,
        { backgroundColor: themeColors.background },
      ]}
    >
      <ActivityIndicator size="large" color={themeColors.primary} />
    </View>
  );
}

function RootLayoutContent() {
  const { isDark, theme } = useTheme();
  const { initializing } = useUser();
  const themeColors = getThemeColors(theme);

  // Clear any problematic cookies on web platform
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        // Clear problematic cookies that might be causing cross-site issues
        const cookiesToClear = [
          '__cf_bm',
          'ahoy_visitor',
          'ahoy_visit',
          '_ga',
          '_gid',
          '_gat',
        ];

        const domains = [
          '',
          '.webcontainer-api.io',
          '.local-credentialless.webcontainer-api.io',
          '.netlify.app',
          '.datingplaces.1tr.app',
        ];

        cookiesToClear.forEach((cookieName) => {
          domains.forEach((domain) => {
            const domainPart = domain ? `; domain=${domain}` : '';
            document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/${domainPart}; SameSite=None; Secure`;
            document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/${domainPart}`;
          });
        });

        // Disable service worker if it exists
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker
            .getRegistrations()
            .then(function (registrations) {
              for (let registration of registrations) {
                registration.unregister();
              }
            });
        }
      } catch (error) {
        console.warn(
          'Could not clear cookies or disable service worker:',
          error
        );
      }
    }
  }, []);

  // Show minimal loading screen only during initial authentication check
  if (initializing) {
    return <LoadingScreen />;
  }

  return (
    <SubscriptionProvider>
      <FavoritesProvider>
        <VisitedPlacesProvider>
          <TripPlannerProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="auth/index"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="profile/edit"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="subscription/index"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="privacy-policy"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="terms-of-use"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="auth/reset-password"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="subscription/stripe"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="subscription/success"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="+not-found"
                options={{ title: 'Page Not Found' }}
              />
            </Stack>
            <StatusBar style={isDark ? 'light' : 'dark'} />
          </TripPlannerProvider>
        </VisitedPlacesProvider>
      </FavoritesProvider>
    </SubscriptionProvider>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <ThemeProvider>
      <UserProvider>
        <RootLayoutContent />
      </UserProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
