import { Platform } from 'react-native';

export interface RecaptchaVerificationResult {
  success: boolean;
  error?: string;
}

class RecaptchaService {
  private static instance: RecaptchaService;

  public static getInstance(): RecaptchaService {
    if (!RecaptchaService.instance) {
      RecaptchaService.instance = new RecaptchaService();
    }
    return RecaptchaService.instance;
  }

  private constructor() {}

  async verifyToken(token: string): Promise<RecaptchaVerificationResult> {
    // Skip verification on non-web platforms
    if (Platform.OS !== 'web') {
      console.log('Skipping reCAPTCHA verification on non-web platform');
      return { success: true };
    }

    if (!token) {
      console.error('No reCAPTCHA token provided for verification');
      return { success: false, error: 'No reCAPTCHA token provided' };
    }

    try {
      console.log('Sending reCAPTCHA token for server verification...');
      
      // Use our secure API route instead of direct Google API call
      const response = await fetch('/verify-recaptcha', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const responseText = await response.text();
      console.log('reCAPTCHA API response status:', response.status);
      console.log('reCAPTCHA API response text:', responseText);

      if (!response.ok) {
        const errorText = responseText || `HTTP error! status: ${response.status}`;
        console.error('reCAPTCHA API error:', errorText);
        throw new Error(errorText);
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Failed to parse reCAPTCHA response:', parseError);
        throw new Error('Invalid response from verification server');
      }

      if (data.success) {
        console.log('reCAPTCHA verification successful');
        return { success: true };
      } else {
        console.error('reCAPTCHA verification failed:', data.error);
        return { 
          success: false, 
          error: data.error || 'reCAPTCHA verification failed. Please try again.' 
        };
      }
    } catch (error) {
      console.error('reCAPTCHA verification error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { 
        success: false, 
        error: `Failed to verify reCAPTCHA: ${errorMessage}. Please check your internet connection and try again.`
      };
    }
  }

  isRequired(): boolean {
    // Only require reCAPTCHA on web platform
    return Platform.OS === 'web';
  }
}

export const recaptchaService = RecaptchaService.getInstance();