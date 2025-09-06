import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Mail, Lock, User, Search, Eye, EyeOff } from 'lucide-react-native';
import { useUser } from '@/contexts/UserContext';
import { DatingPlacesLogo } from '@/components/DateBuddyLogo';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

export default function AuthScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const [isLogin, setIsLogin] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: '',
    wantsAddressEntry: false,
    homeAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
    },
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { login, register, resetPassword, loading: contextLoading } = useUser();

  // Use local loading state for form submission
  const isLoading = isSubmitting || contextLoading;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!showForgotPassword) {
      if (!isLogin && !formData.name.trim()) {
        newErrors.name = 'Name is required';
      }

      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email';
      }

      if (!isLogin) {
        if (!formData.confirmEmail.trim()) {
          newErrors.confirmEmail = 'Please confirm your email';
        } else if (formData.email !== formData.confirmEmail) {
          newErrors.confirmEmail = 'Emails do not match';
        }
      }

      if (!formData.password.trim()) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }

      if (!isLogin) {
        if (!formData.confirmPassword.trim()) {
          newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }

        // Home address validation (only if user wants to enter address)
        if (formData.wantsAddressEntry) {
          if (!formData.homeAddress.street.trim()) {
            newErrors['homeAddress.street'] = 'Street address is required';
          }
          if (!formData.homeAddress.city.trim()) {
            newErrors['homeAddress.city'] = 'City is required';
          }
          if (!formData.homeAddress.state.trim()) {
            newErrors['homeAddress.state'] = 'State is required';
          }
        }
      }
    } else {
      // Forgot password validation
      if (!formData.email.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setSuccessMessage('');

    // Add a timeout to prevent endless loading
    const submitTimeout = setTimeout(() => {
      setIsSubmitting(false);
      setErrors({ general: 'Request timed out. Please check your internet connection and try again.' });
    }, 15000); // 15 second timeout for form submission

    try {
      if (showForgotPassword) {
        const { error } = await resetPassword(formData.email);
        if (error) {
          clearTimeout(submitTimeout);
          setErrors({ general: error.message });
          return;
        }
        
        setSuccessMessage(`Password reset email sent to ${formData.email}. Please check your inbox and follow the instructions to reset your password.`);
        setFormData(prev => ({ ...prev, email: '' }));
        
        setTimeout(() => {
          setSuccessMessage('');
          setShowForgotPassword(false);
        }, 5000);
        
      } else if (isLogin) {
        const { error } = await login(formData.email, formData.password);
        if (error) {
          clearTimeout(submitTimeout);
          setErrors({ general: error.message });
          return;
        }
        
        clearTimeout(submitTimeout);
        // Navigate immediately without delay
        router.replace('/(tabs)/profile');
      } else {
        const homeAddressToSave = formData.wantsAddressEntry ? formData.homeAddress : undefined;
        const { error } = await register(formData.name, formData.email, formData.password, homeAddressToSave);
        if (error) {
          clearTimeout(submitTimeout);
          setErrors({ general: error.message });
          return;
        }
        
        clearTimeout(submitTimeout);
        // Navigate immediately without delay
        router.replace('/(tabs)/profile');
      }
    } catch (error) {
      clearTimeout(submitTimeout);
      console.error('Auth error:', error);
      setErrors({ general: 'An unexpected error occurred. Please try again.' });
    } finally {
      clearTimeout(submitTimeout);
      setIsSubmitting(false);
    }
  };

  const updateField = (field: string, value: string) => {
    if (field.startsWith('homeAddress.')) {
      const addressField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        homeAddress: {
          ...prev.homeAddress,
          [addressField]: value,
        },
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    if (errors.general) {
      setErrors(prev => ({ ...prev, general: '' }));
    }
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleReturnToSearch = () => {
    router.replace('/(tabs)');
  };

  const handlePrivacyPolicyPress = () => {
    router.push('/privacy-policy');
  };

  const handleForgotPasswordPress = () => {
    setShowForgotPassword(true);
    setErrors({});
    setSuccessMessage('');
    setFormData(prev => ({ ...prev, password: '', confirmPassword: '', name: '', confirmEmail: '' }));
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setErrors({});
    setSuccessMessage('');
    setFormData({
      name: '',
      email: formData.email,
      confirmEmail: '',
      password: '',
      confirmPassword: '',
      wantsAddressEntry: false,
      homeAddress: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
      },
    });
  };

  const toggleAddressEntry = () => {
    setFormData(prev => ({ 
      ...prev, 
      wantsAddressEntry: !prev.wantsAddressEntry,
      // Clear address fields when disabling
      homeAddress: !prev.wantsAddressEntry ? prev.homeAddress : {
        street: '',
        city: '',
        state: '',
        zipCode: '',
      }
    }));
    // Clear any address-related errors when toggling
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors['homeAddress.street'];
      delete newErrors['homeAddress.city'];
      delete newErrors['homeAddress.state'];
      delete newErrors['homeAddress.zipCode'];
      return newErrors;
    });
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setErrors({});
    setSuccessMessage('');
    setShowForgotPassword(false);
    setFormData({
      name: '',
      email: formData.email,
      confirmEmail: '',
      password: '',
      confirmPassword: '',
      wantsAddressEntry: false,
      homeAddress: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
      },
    });
  };

  const getSEOTitle = () => {
    if (showForgotPassword) {
      return 'Reset Your Password';
    }
    return isLogin ? 'Sign In to Dating Places' : 'Create Your Dating Places Account';
  };

  const getSEODescription = () => {
    if (showForgotPassword) {
      return 'Reset your Dating Places password to regain access to your saved favorites and date planning features.';
    }
    if (isLogin) {
      return 'Sign in to Dating Places to access your saved favorite dating places, personalized recommendations, and premium features for planning amazing dates.';
    }
    return 'Create your Dating Places account to save favorite dating places, get personalized recommendations, and discover amazing romantic locations for memorable dates.';
  };

  const getSEOKeywords = () => {
    const baseKeywords = ['dating places', 'dating app', 'date planning', 'romantic places', 'couples activities'];
    
    if (showForgotPassword) {
      return [...baseKeywords, 'password reset', 'forgot password', 'account recovery'].join(', ');
    }
    if (isLogin) {
      return [...baseKeywords, 'sign in', 'login', 'user account', 'access favorites'].join(', ');
    }
    return [...baseKeywords, 'sign up', 'create account', 'register', 'join dating places'].join(', ');
  };

  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title={getSEOTitle()}
        description={getSEODescription()}
        keywords={getSEOKeywords()}
        path="/auth"
      />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.contentWrapper}>
            <View style={styles.header}>
              <DatingPlacesLogo size="large" />
              <Text style={styles.subtitle}>
                {showForgotPassword 
                  ? 'Reset your password' 
                  : isLogin 
                    ? 'Welcome back!' 
                    : 'Create your account'
                }
              </Text>
            </View>

            <View style={styles.form}>
              {errors.general && (
                <View style={styles.errorMessage}>
                  <Text style={styles.errorText}>{errors.general}</Text>
                </View>
              )}

              {successMessage && (
                <View style={styles.successMessage}>
                  <Text style={styles.successText}>{successMessage}</Text>
                </View>
              )}

              {!showForgotPassword && !isLogin && (
                <>
                  <View style={styles.inputContainer}>
                    <User color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, errors.name && styles.inputError]}
                      placeholder="Full Name"
                      placeholderTextColor={themeColors.textTertiary}
                      value={formData.name}
                      onChangeText={(value) => updateField('name', value)}
                      autoCapitalize="words"
                      editable={!isLoading}
                      returnKeyType="next"
                    />
                  </View>
                  {errors.name && <Text style={styles.fieldErrorText}>{errors.name}</Text>}
                </>
              )}

              <View style={styles.inputContainer}>
                <Mail color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  placeholder="Email"
                  placeholderTextColor={themeColors.textTertiary}
                  value={formData.email}
                  onChangeText={(value) => updateField('email', value)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  editable={!isLoading}
                  returnKeyType="next"
                />
              </View>
              {errors.email && <Text style={styles.fieldErrorText}>{errors.email}</Text>}

              {!showForgotPassword && !isLogin && (
                <>
                  <View style={styles.inputContainer}>
                    <Mail color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, errors.confirmEmail && styles.inputError]}
                      placeholder="Confirm Email"
                      placeholderTextColor={themeColors.textTertiary}
                      value={formData.confirmEmail}
                      onChangeText={(value) => updateField('confirmEmail', value)}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      editable={!isLoading}
                      returnKeyType="next"
                    />
                  </View>
                  {errors.confirmEmail && <Text style={styles.fieldErrorText}>{errors.confirmEmail}</Text>}
                </>
              )}

              {!showForgotPassword && (
                <>
                  <View style={styles.inputContainer}>
                    <Lock color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, errors.password && styles.inputError]}
                      placeholder="Password"
                      placeholderTextColor={themeColors.textTertiary}
                      value={formData.password}
                      onChangeText={(value) => updateField('password', value)}
                      secureTextEntry={!showPassword}
                      autoComplete="password"
                      editable={!isLoading}
                      returnKeyType={isLogin ? "done" : "next"}
                      onSubmitEditing={isLogin ? handleSubmit : undefined}
                    />
                    <TouchableOpacity
                      style={styles.eyeButton}
                      onPress={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff color={themeColors.textSecondary} size={18} />
                      ) : (
                        <Eye color={themeColors.textSecondary} size={18} />
                      )}
                    </TouchableOpacity>
                  </View>
                  {errors.password && <Text style={styles.fieldErrorText}>{errors.password}</Text>}

                  {!isLogin && (
                    <>
                      <View style={styles.inputContainer}>
                        <Lock color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
                        <TextInput
                          style={[styles.input, errors.confirmPassword && styles.inputError]}
                          placeholder="Confirm Password"
                          placeholderTextColor={themeColors.textTertiary}
                          value={formData.confirmPassword}
                          onChangeText={(value) => updateField('confirmPassword', value)}
                          secureTextEntry={!showConfirmPassword}
                          autoComplete="password"
                          editable={!isLoading}
                          returnKeyType="done"
                          onSubmitEditing={handleSubmit}
                        />
                        <TouchableOpacity
                          style={styles.eyeButton}
                          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                          disabled={isLoading}
                        >
                          {showConfirmPassword ? (
                            <EyeOff color={themeColors.textSecondary} size={18} />
                          ) : (
                            <Eye color={themeColors.textSecondary} size={18} />
                          )}
                        </TouchableOpacity>
                      </View>
                      {errors.confirmPassword && <Text style={styles.fieldErrorText}>{errors.confirmPassword}</Text>}
                    </>
                  )}

                  {!isLogin && (
                    <>
                      <View style={styles.addressQuestionContainer}>
                        <Text style={styles.addressQuestionText}>
                          Would you like to enter your address for GPS directions to your home?
                        </Text>
                        <View style={styles.addressToggleContainer}>
                          <TouchableOpacity
                            style={[
                              styles.addressToggleButton,
                              !formData.wantsAddressEntry && styles.addressToggleButtonActive
                            ]}
                            onPress={() => setFormData(prev => ({ ...prev, wantsAddressEntry: false }))}
                            disabled={isLoading}
                          >
                            <Text style={[
                              styles.addressToggleText,
                              !formData.wantsAddressEntry && styles.addressToggleTextActive
                            ]}>
                              No
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[
                              styles.addressToggleButton,
                              formData.wantsAddressEntry && styles.addressToggleButtonActive
                            ]}
                            onPress={() => setFormData(prev => ({ ...prev, wantsAddressEntry: true }))}
                            disabled={isLoading}
                          >
                            <Text style={[
                              styles.addressToggleText,
                              formData.wantsAddressEntry && styles.addressToggleTextActive
                            ]}>
                              Yes
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>

                      {formData.wantsAddressEntry && (
                        <View style={styles.addressFieldsContainer}>
                          <View style={styles.inputContainer}>
                            <TextInput
                              style={[styles.input, errors['homeAddress.street'] && styles.inputError]}
                              placeholder="Street Address"
                              placeholderTextColor={themeColors.textTertiary}
                              value={formData.homeAddress.street}
                              onChangeText={(value) => updateField('homeAddress.street', value)}
                              autoCapitalize="words"
                              editable={!isLoading}
                              returnKeyType="next"
                            />
                          </View>
                          {errors['homeAddress.street'] && <Text style={styles.fieldErrorText}>{errors['homeAddress.street']}</Text>}

                          <View style={styles.addressRow}>
                            <View style={[styles.inputContainer, styles.cityInput]}>
                              <TextInput
                                style={[styles.input, errors['homeAddress.city'] && styles.inputError]}
                                placeholder="City"
                                placeholderTextColor={themeColors.textTertiary}
                                value={formData.homeAddress.city}
                                onChangeText={(value) => updateField('homeAddress.city', value)}
                                autoCapitalize="words"
                                editable={!isLoading}
                                returnKeyType="next"
                              />
                            </View>
                            {errors['homeAddress.city'] && <Text style={styles.fieldErrorText}>{errors['homeAddress.city']}</Text>}

                            <View style={[styles.inputContainer, styles.stateInput]}>
                              <TextInput
                                style={[styles.input, errors['homeAddress.state'] && styles.inputError]}
                                placeholder="State"
                                placeholderTextColor={themeColors.textTertiary}
                                value={formData.homeAddress.state}
                                onChangeText={(value) => updateField('homeAddress.state', value)}
                                autoCapitalize="characters"
                                maxLength={2}
                                editable={!isLoading}
                                returnKeyType="next"
                              />
                            </View>
                            {errors['homeAddress.state'] && <Text style={styles.fieldErrorText}>{errors['homeAddress.state']}</Text>}

                            <View style={[styles.inputContainer, styles.zipInput]}>
                              <TextInput
                                style={[styles.input, errors['homeAddress.zipCode'] && styles.inputError]}
                                placeholder="ZIP Code"
                                placeholderTextColor={themeColors.textTertiary}
                                value={formData.homeAddress.zipCode}
                                onChangeText={(value) => updateField('homeAddress.zipCode', value)}
                                keyboardType="numeric"
                                maxLength={10}
                                editable={!isLoading}
                                returnKeyType="done"
                                onSubmitEditing={handleSubmit}
                              />
                            </View>
                            {errors['homeAddress.zipCode'] && <Text style={styles.fieldErrorText}>{errors['homeAddress.zipCode']}</Text>}
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </>
              )}

              <TouchableOpacity 
                style={[styles.submitButton, isLoading && styles.submitButtonDisabled]} 
                onPress={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {showForgotPassword 
                      ? 'Send Reset Email' 
                      : isLogin 
                        ? 'Sign In' 
                        : 'Create Account'
                    }
                  </Text>
                )}
              </TouchableOpacity>

              {showForgotPassword ? (
                <TouchableOpacity
                  style={styles.switchButton}
                  onPress={handleBackToLogin}
                  disabled={isLoading}
                >
                  <Text style={styles.switchButtonText}>Back to Sign In</Text>
                </TouchableOpacity>
              ) : (
                <>
                  {isLogin && (
                    <TouchableOpacity
                      style={styles.forgotPasswordButton}
                      onPress={handleForgotPasswordPress}
                      disabled={isLoading}
                    >
                      <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.switchButton}
                    onPress={switchMode}
                    disabled={isLoading}
                  >
                    <Text style={styles.switchButtonText}>
                      {isLogin
                        ? "Don't have an account? Sign up"
                        : "Already have an account? Sign in"
                      }
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              <View style={styles.privacyNotice}>
                <Text style={styles.privacyText}>
                  By {showForgotPassword ? 'using this service' : isLogin ? 'signing in' : 'creating an account'}, you agree to our{' '}
                  <Text style={styles.privacyLink} onPress={() => router.push('/terms-of-use')}>
                    Terms of Use
                  </Text>
                  <Text>{' '}and{' '}</Text>
                  <Text style={styles.privacyLink} onPress={handlePrivacyPolicyPress}>
                    Privacy Policy
                  </Text>
                </Text>
              </View>
            </View>

            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.returnButton}
                onPress={handleReturnToSearch}
                disabled={isLoading}
              >
                <Search color={themeColors.textSecondary} size={16} />
                <Text style={styles.returnButtonText}>Return to Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  contentWrapper: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
  },
  form: {
    flex: 1,
    gap: 16,
    marginBottom: 20,
  },
  errorMessage: {
    backgroundColor: colors.error + '20',
    borderWidth: 1,
    borderColor: colors.error + '40',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  successMessage: {
    backgroundColor: colors.success + '20',
    borderWidth: 1,
    borderColor: colors.success + '40',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  successText: {
    color: colors.success,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  fieldErrorText: {
    color: colors.error,
    fontSize: 13,
    marginTop: -12,
    marginLeft: 14,
    marginBottom: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.border,
    height: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.error,
  },
  eyeButton: {
    padding: 4,
    marginLeft: 8,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  forgotPasswordButton: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  forgotPasswordText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  switchButton: {
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  switchButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  addressQuestionContainer: {
    marginBottom: 16,
  },
  addressQuestionText: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 16,
    textAlign: 'left',
  },
  addressToggleContainer: {
    flexDirection: 'row',
    gap: 12,
    alignSelf: 'flex-start',
  },
  addressToggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    minWidth: 60,
  },
  addressToggleButtonActive: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  addressToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  addressToggleTextActive: {
    color: colors.primary,
  },
  addressFieldsContainer: {
    marginTop: 16,
  },
  addressRow: {
    flexDirection: 'row',
    gap: 8,
  },
  cityInput: {
    flex: 2,
  },
  stateInput: {
    flex: 1,
  },
  zipInput: {
    flex: 1,
  },
  privacyNotice: {
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 8,
  },
  privacyText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  privacyLink: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  returnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  returnButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    marginLeft: 8,
  },
});