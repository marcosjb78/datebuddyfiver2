import React, { useRef, useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import { Platform, View, Text, StyleSheet } from 'react-native';
import Constants from 'expo-constants';

interface ReCaptchaProps {
  onVerify: (token: string | null) => void;
  onError?: () => void;
  onExpired?: () => void;
  theme?: 'light' | 'dark';
  size?: 'compact' | 'normal';
}

export interface ReCaptchaRef {
  execute: () => void;
  reset: () => void;
  getResponse: () => string | null;
}

const getReCaptchaSiteKey = (): string => {
  return Constants.expoConfig?.extra?.EXPO_PUBLIC_RECAPTCHA_SITE_KEY || 
         process.env.EXPO_PUBLIC_RECAPTCHA_SITE_KEY || 
         '6Le233IrAAAAAJ5cmXoYpZoPNTn1b9bB2Bm36N1-';
};

// Dynamically import ReCAPTCHA only on web
let ReCAPTCHA: any = null;

const ReCaptchaComponent = forwardRef<ReCaptchaRef, ReCaptchaProps>(
  ({ onVerify, onError, onExpired, theme = 'light', size = 'normal' }, ref) => {
    const recaptchaRef = useRef<any>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isLibraryLoaded, setIsLibraryLoaded] = useState(false);
    const siteKey = getReCaptchaSiteKey();

    // Load the reCAPTCHA library dynamically
    useEffect(() => {
      if (Platform.OS === 'web') {
        const loadReCaptcha = async () => {
          try {
            console.log('Loading react-google-recaptcha library...');
            const module = await import('react-google-recaptcha');
            ReCAPTCHA = module.default;
            setIsLibraryLoaded(true);
            console.log('react-google-recaptcha library loaded successfully');
          } catch (error) {
            console.error('Failed to load react-google-recaptcha:', error);
            setHasError(true);
          }
        };
        
        loadReCaptcha();
      }
    }, []);

    useImperativeHandle(ref, () => ({
      execute: () => {
        if (Platform.OS === 'web' && recaptchaRef.current && ReCAPTCHA) {
          try {
            recaptchaRef.current.execute();
          } catch (error) {
            console.error('Error executing reCAPTCHA:', error);
          }
        }
      },
      reset: () => {
        if (Platform.OS === 'web' && recaptchaRef.current && ReCAPTCHA) {
          try {
            recaptchaRef.current.reset();
          } catch (error) {
            console.error('Error resetting reCAPTCHA:', error);
          }
        }
      },
      getResponse: () => {
        if (Platform.OS === 'web' && recaptchaRef.current && ReCAPTCHA) {
          try {
            return recaptchaRef.current.getValue();
          } catch (error) {
            console.error('Error getting reCAPTCHA response:', error);
            return null;
          }
        }
        return null;
      },
    }));

    const handleLoad = () => {
      console.log('reCAPTCHA widget loaded successfully');
      setIsLoaded(true);
      setHasError(false);
    };

    const handleError = () => {
      console.error('reCAPTCHA widget failed to load');
      setHasError(true);
      setIsLoaded(false);
      if (onError) {
        onError();
      }
    };

    const handleExpired = () => {
      console.log('reCAPTCHA token expired');
      if (onExpired) {
        onExpired();
      }
    };

    const handleVerify = (token: string | null) => {
      console.log('reCAPTCHA verification completed:', !!token);
      if (token) {
        console.log('reCAPTCHA token received (length):', token.length);
      }
      onVerify(token);
    };

    // Only render reCAPTCHA on web platform
    if (Platform.OS !== 'web') {
      console.log('Skipping reCAPTCHA render on non-web platform');
      return null;
    }

    // Don't render if no valid site key
    if (!siteKey) {
      console.error('No reCAPTCHA site key available');
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>reCAPTCHA configuration error: No site key</Text>
        </View>
      );
    }

    // Show loading while library is loading
    if (!isLibraryLoaded) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading security verification...</Text>
        </View>
      );
    }

    // Show error if library failed to load
    if (hasError || !ReCAPTCHA) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            reCAPTCHA failed to load. Please refresh the page and try again.
          </Text>
        </View>
      );
    }

    console.log('Rendering reCAPTCHA widget with site key:', siteKey.substring(0, 10) + '...');

    return (
      <View style={styles.container}>
        {!isLoaded && (
          <View style={styles.widgetLoadingContainer}>
            <Text style={styles.loadingText}>Loading verification widget...</Text>
          </View>
        )}
        <ReCAPTCHA
          ref={recaptchaRef}
          sitekey={siteKey}
          onChange={handleVerify}
          onErrored={handleError}
          onExpired={handleExpired}
          onLoad={handleLoad}
          theme={theme}
          size={size}
        />
      </View>
    );
  }
);

ReCaptchaComponent.displayName = 'ReCaptcha';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    padding: 8,
    minHeight: 78,
    position: 'relative',
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
    minHeight: 78,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 78,
  },
  widgetLoadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    zIndex: 1,
  },
  loadingText: {
    color: '#6B7280',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default ReCaptchaComponent;