import React, { useState } from 'react';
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
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, User, Mail, Lock, Save, Camera, Eye, EyeOff, House } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useUser } from '@/contexts/UserContext';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

interface HomeAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export default function EditProfileScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user, updateUser, updatePassword } = useUser();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    profilePicture: user?.profilePicture || '',
    homeAddress: {
      street: user?.homeAddress?.street || '',
      city: user?.homeAddress?.city || '',
      state: user?.homeAddress?.state || '',
      zipCode: user?.homeAddress?.zipCode || '',
    } as HomeAddress,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    // Password validation only if user wants to change password
    if (formData.newPassword || formData.confirmPassword || formData.currentPassword) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = 'Current password is required to change password';
      }
      
      if (!formData.newPassword) {
        newErrors.newPassword = 'New password is required';
      } else if (formData.newPassword.length < 6) {
        newErrors.newPassword = 'New password must be at least 6 characters';
      }

      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});
    
    try {
      // Update profile information
      const { error: profileError } = await updateUser({
        name: formData.name,
        email: formData.email,
        profilePicture: formData.profilePicture,
        homeAddress: formData.homeAddress,
      });

      if (profileError) {
        setErrors({ general: profileError.message });
        return;
      }

      // Update password if provided
      if (formData.currentPassword && formData.newPassword) {
        const { error: passwordError } = await updatePassword(
          formData.currentPassword,
          formData.newPassword
        );

        if (passwordError) {
          setErrors({ general: passwordError.message });
          return;
        }
      }

      if (Platform.OS !== 'web') {
        Alert.alert(
          'Success',
          'Your profile has been updated successfully!',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        router.back();
      }
    } catch (error) {
      console.error('Save profile error:', error);
      setErrors({ general: 'An unexpected error occurred while updating your profile.' });
    } finally {
      setIsLoading(false);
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
  };

  const handleImageUpload = async () => {
    try {
      setIsUploadingImage(true);

      // Request permission to access media library
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateField('profilePicture', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      setIsUploadingImage(true);

      // Request permission to access camera
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera is required!');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateField('profilePicture', result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const showImageOptions = () => {
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Profile Picture',
        'Choose how you want to add your profile picture',
        [
          { text: 'Take Photo', onPress: handleTakePhoto },
          { text: 'Choose from Library', onPress: handleImageUpload },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } else {
      handleImageUpload();
    }
  };

  const getAvatarContent = () => {
    if (formData.profilePicture) {
      return (
        <Image 
          source={{ uri: formData.profilePicture }} 
          style={styles.avatarImage}
        />
      );
    }

    // Generate avatar from email
    const emailInitial = formData.email?.charAt(0).toUpperCase() || 'U';
    const colors = ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];
    const colorIndex = formData.email ? formData.email.charCodeAt(0) % colors.length : 0;
    
    return (
      <View style={[styles.avatarPlaceholder, { backgroundColor: colors[colorIndex] }]}>
        <Text style={styles.avatarText}>{emailInitial}</Text>
      </View>
    );
  };

  const handleBack = () => {
    router.back();
  };

  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Edit Your Profile"
        description="Update your Dating Places profile information, change your password, and manage your home address for the Go Home feature. Keep your dating profile up to date."
        keywords="edit profile, update profile, change password, home address, profile settings, account management, dating profile"
        path="/profile/edit"
      />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <ArrowLeft color={themeColors.textSecondary} size={28} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {errors.general && (
            <View style={styles.errorMessage}>
              <Text style={styles.errorText}>{errors.general}</Text>
            </View>
          )}

          <View style={styles.profilePictureSection}>
            <TouchableOpacity 
              style={styles.avatarContainer} 
              onPress={showImageOptions}
              disabled={isUploadingImage || isLoading}
            >
              {getAvatarContent()}
              <View style={styles.cameraOverlay}>
                <Camera color="#FFFFFF" size={16} />
              </View>
              {isUploadingImage && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.profilePictureText}>Tap to change profile picture</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            
            <View style={styles.inputContainer}>
              <User color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Full Name"
                value={formData.name}
                onChangeText={(value) => updateField('name', value)}
                autoCapitalize="words"
                editable={!isLoading}
                placeholderTextColor={themeColors.textTertiary}
              />
            </View>
            {errors.name && <Text style={styles.fieldErrorText}>{errors.name}</Text>}

            <View style={styles.inputContainer}>
              <Mail color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="Email"
                value={formData.email}
                onChangeText={(value) => updateField('email', value)}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
                placeholderTextColor={themeColors.textTertiary}
              />
            </View>
            {errors.email && <Text style={styles.fieldErrorText}>{errors.email}</Text>}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Home Address</Text>
            <Text style={styles.sectionSubtitle}>
              Used for "Go Home" directions feature
            </Text>

            <View style={styles.inputContainer}>
              <House color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors['homeAddress.street'] && styles.inputError]}
                placeholder="Street Address"
                value={formData.homeAddress.street}
                onChangeText={(value) => updateField('homeAddress.street', value)}
                autoCapitalize="words"
                editable={!isLoading}
                placeholderTextColor={themeColors.textTertiary}
              />
            </View>
            {errors['homeAddress.street'] && <Text style={styles.fieldErrorText}>{errors['homeAddress.street']}</Text>}

            <View style={styles.addressRow}>
              <View style={[styles.inputContainer, styles.cityInput]}>
                <TextInput
                  style={[styles.input, errors['homeAddress.city'] && styles.inputError]}
                  placeholder="City"
                  value={formData.homeAddress.city}
                  onChangeText={(value) => updateField('homeAddress.city', value)}
                  autoCapitalize="words"
                  editable={!isLoading}
                  placeholderTextColor={themeColors.textTertiary}
                />
              </View>
              <View style={[styles.inputContainer, styles.stateInput]}>
                <TextInput
                  style={[styles.input, errors['homeAddress.state'] && styles.inputError]}
                  placeholder="State"
                  value={formData.homeAddress.state}
                  onChangeText={(value) => updateField('homeAddress.state', value)}
                  autoCapitalize="characters"
                  maxLength={2}
                  editable={!isLoading}
                  placeholderTextColor={themeColors.textTertiary}
                />
              </View>
              <View style={[styles.inputContainer, styles.zipInput]}>
                <TextInput
                  style={[styles.input, errors['homeAddress.zipCode'] && styles.inputError]}
                  placeholder="ZIP"
                  value={formData.homeAddress.zipCode}
                  onChangeText={(value) => updateField('homeAddress.zipCode', value)}
                  keyboardType="numeric"
                  maxLength={10}
                  editable={!isLoading}
                  placeholderTextColor={themeColors.textTertiary}
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Change Password</Text>
            <Text style={styles.sectionSubtitle}>
              Leave blank if you don't want to change your password
            </Text>

            <View style={styles.inputContainer}>
              <Lock color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.currentPassword && styles.inputError]}
                placeholder="Current Password"
                value={formData.currentPassword}
                onChangeText={(value) => updateField('currentPassword', value)}
                secureTextEntry={!showCurrentPassword}
                editable={!isLoading}
                placeholderTextColor={themeColors.textTertiary}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                disabled={isLoading}
              >
                {showCurrentPassword ? (
                  <EyeOff color={themeColors.textSecondary} size={18} />
                ) : (
                  <Eye color={themeColors.textSecondary} size={18} />
                )}
              </TouchableOpacity>
            </View>
            {errors.currentPassword && <Text style={styles.fieldErrorText}>{errors.currentPassword}</Text>}

            <View style={styles.inputContainer}>
              <Lock color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.newPassword && styles.inputError]}
                placeholder="New Password"
                value={formData.newPassword}
                onChangeText={(value) => updateField('newPassword', value)}
                secureTextEntry={!showNewPassword}
                editable={!isLoading}
                placeholderTextColor={themeColors.textTertiary}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowNewPassword(!showNewPassword)}
                disabled={isLoading}
              >
                {showNewPassword ? (
                  <EyeOff color={themeColors.textSecondary} size={18} />
                ) : (
                  <Eye color={themeColors.textSecondary} size={18} />
                )}
              </TouchableOpacity>
            </View>
            {errors.newPassword && <Text style={styles.fieldErrorText}>{errors.newPassword}</Text>}

            <View style={styles.inputContainer}>
              <Lock color={themeColors.textSecondary} size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.confirmPassword && styles.inputError]}
                placeholder="Confirm New Password"
                value={formData.confirmPassword}
                onChangeText={(value) => updateField('confirmPassword', value)}
                secureTextEntry={!showConfirmPassword}
                editable={!isLoading}
                placeholderTextColor={themeColors.textTertiary}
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
          </View>

          <TouchableOpacity 
            style={[styles.saveButton, isLoading && styles.saveButtonDisabled]} 
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Save color="#FFFFFF" size={18} />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.bottomSpacing} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  errorMessage: {
    backgroundColor: colors.error + '20',
    borderWidth: 1,
    borderColor: colors.error + '40',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  profilePictureSection: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
    position: 'relative',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.surface,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePictureText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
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
    marginBottom: 16,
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
  fieldErrorText: {
    color: colors.error,
    fontSize: 13,
    marginTop: -12,
    marginLeft: 14,
    marginBottom: 16,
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
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 32,
    minHeight: 48,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 40,
  },
});