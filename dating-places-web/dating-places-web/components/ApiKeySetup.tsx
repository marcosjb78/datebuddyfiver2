import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Linking,
} from 'react-native';
import { X, Key, ExternalLink, CircleAlert as AlertCircle, Info, Settings } from 'lucide-react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  onApiKeySet: (placesApiKey: string, geocodingApiKey?: string) => void;
}

export function ApiKeySetup({ visible, onClose, onApiKeySet }: Props) {
  const [placesApiKey, setPlacesApiKey] = useState('');
  const [geocodingApiKey, setGeocodingApiKey] = useState('');
  const [useSeparateKeys, setUseSeparateKeys] = useState(false);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!placesApiKey.trim()) {
      setError('Please enter a Places API key');
      return;
    }

    if (!placesApiKey.startsWith('AIza')) {
      setError('Invalid Places API key format. Google API keys start with "AIza"');
      return;
    }

    if (placesApiKey.length < 30) {
      setError('Places API key seems too short. Please check your key');
      return;
    }

    if (useSeparateKeys) {
      if (!geocodingApiKey.trim()) {
        setError('Please enter a Geocoding API key or uncheck "Use separate keys"');
        return;
      }

      if (!geocodingApiKey.startsWith('AIza')) {
        setError('Invalid Geocoding API key format. Google API keys start with "AIza"');
        return;
      }

      if (geocodingApiKey.length < 30) {
        setError('Geocoding API key seems too short. Please check your key');
        return;
      }
    }

    onApiKeySet(placesApiKey.trim(), useSeparateKeys ? geocodingApiKey.trim() : undefined);
    setPlacesApiKey('');
    setGeocodingApiKey('');
    setUseSeparateKeys(false);
    setError('');
    onClose();
  };

  const openGoogleConsole = () => {
    Linking.openURL('https://console.cloud.google.com/apis/credentials');
  };

  const openPlacesAPI = () => {
    Linking.openURL('https://console.cloud.google.com/apis/library/places-backend.googleapis.com');
  };

  const openGeocodingAPI = () => {
    Linking.openURL('https://console.cloud.google.com/apis/library/geocoding-backend.googleapis.com');
  };

  const getCurrentDomain = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'your-development-domain';
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Setup Google Places API</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X color="#6B7280" size={28} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.warningBox}>
            <AlertCircle color="#F59E0B" size={20} />
            <Text style={styles.warningText}>
              To search for real places near you, you need Google API keys with both Places API and Geocoding API enabled
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Setup Guide:</Text>
            
            <View style={styles.step}>
              <Text style={styles.stepNumber}>1.</Text>
              <View style={styles.stepContent}>
                <Text style={styles.stepText}>
                  Go to Google Cloud Console and create a project
                </Text>
                <TouchableOpacity style={styles.linkButton} onPress={openGoogleConsole}>
                  <ExternalLink color="#3B82F6" size={16} />
                  <Text style={styles.linkText}>Open Google Console</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.step}>
              <Text style={styles.stepNumber}>2.</Text>
              <View style={styles.stepContent}>
                <Text style={styles.stepText}>
                  Enable the "Places API (New)" for your project
                </Text>
                <TouchableOpacity style={styles.linkButton} onPress={openPlacesAPI}>
                  <ExternalLink color="#3B82F6" size={16} />
                  <Text style={styles.linkText}>Enable Places API</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.step}>
              <Text style={styles.stepNumber}>3.</Text>
              <View style={styles.stepContent}>
                <Text style={styles.stepText}>
                  Enable the "Geocoding API" for your project (REQUIRED for custom locations)
                </Text>
                <TouchableOpacity style={styles.linkButton} onPress={openGeocodingAPI}>
                  <ExternalLink color="#3B82F6" size={16} />
                  <Text style={styles.linkText}>Enable Geocoding API</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.step}>
              <Text style={styles.stepNumber}>4.</Text>
              <View style={styles.stepContent}>
                <Text style={styles.stepText}>
                  Create API key(s) in the "Credentials" section
                </Text>
              </View>
            </View>

            <View style={styles.step}>
              <Text style={styles.stepNumber}>5.</Text>
              <View style={styles.stepContent}>
                <Text style={styles.stepText}>
                  Configure API key restrictions (see details below)
                </Text>
              </View>
            </View>

            <View style={styles.step}>
              <Text style={styles.stepNumber}>6.</Text>
              <View style={styles.stepContent}>
                <Text style={styles.stepText}>
                  Copy your API key(s) and paste below
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.apiBox}>
            <Info color="#3B82F6" size={20} />
            <View style={styles.apiContent}>
              <Text style={styles.apiTitle}>🔧 REQUIRED APIs</Text>
              <Text style={styles.apiText}>
                Your Google Cloud Project must have BOTH APIs enabled:
              </Text>
              <View style={styles.apiList}>
                <Text style={styles.apiItem}>✅ Places API (New) - For searching places</Text>
                <Text style={styles.apiItem}>✅ Geocoding API - For converting addresses/ZIP codes to coordinates</Text>
              </View>
              <Text style={styles.apiNote}>
                Without the Geocoding API, custom location searches (like ZIP codes, addresses, city names) will fail with "Unable to find location" errors.
              </Text>
            </View>
          </View>

          <View style={styles.restrictionsBox}>
            <Settings color="#DC2626" size={20} />
            <View style={styles.restrictionsContent}>
              <Text style={styles.restrictionsTitle}>🔒 CRITICAL: API Key Restrictions Setup</Text>
              <Text style={styles.restrictionsText}>
                IMPORTANT: The Geocoding API doesn't support HTTP referrer restrictions like the Places API does.
              </Text>
              
              <Text style={styles.restrictionsSubtitle}>OPTION 1: Single API Key (Simple but less secure)</Text>
              <View style={styles.restrictionsSteps}>
                <Text style={styles.restrictionsStepText}>
                  1. Create ONE API key with NO application restrictions
                </Text>
                <Text style={styles.restrictionsStepText}>
                  2. Under "API restrictions", enable both:
                </Text>
                <View style={styles.referrerList}>
                  <Text style={styles.referrerItem}>Places API (New)</Text>
                  <Text style={styles.referrerItem}>Geocoding API</Text>
                </View>
                <Text style={styles.restrictionsStepText}>
                  3. Use this single key for both services
                </Text>
              </View>

              <Text style={styles.restrictionsSubtitle}>OPTION 2: Separate API Keys (Recommended for security)</Text>
              <View style={styles.restrictionsSteps}>
                <Text style={styles.restrictionsStepText}>
                  1. Create TWO separate API keys:
                </Text>
                <Text style={styles.restrictionsStepText}>
                  2. Places API Key - WITH referrer restrictions:
                </Text>
                <View style={styles.referrerList}>
                  <Text style={styles.referrerItem}>localhost:*</Text>
                  <Text style={styles.referrerItem}>*.webcontainer-api.io/*</Text>
                  <Text style={styles.referrerItem}>*.local-credentialless.webcontainer-api.io/*</Text>
                  <Text style={styles.referrerItem}>*--8081--*.local-credentialless.webcontainer-api.io/*</Text>
                  <Text style={styles.referrerItem}>datingplaces.1tr.app/*</Text>
                </View>
                <Text style={styles.restrictionsStepText}>
                  3. Geocoding API Key - NO application restrictions
                </Text>
                <Text style={styles.restrictionsStepText}>
                  4. Enable appropriate API restrictions for each key
                </Text>
                <Text style={styles.restrictionsStepText}>
                  5. Save and wait 2-3 minutes for changes to take effect
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>Google Places API Key</Text>
            <View style={styles.inputContainer}>
              <Key color="#6B7280" size={18} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="AIzaSyBvOkBo-857AWSJCLEGGKQBWJPOGKOJKL4..."
                value={placesApiKey}
                onChangeText={(text) => {
                  setPlacesApiKey(text);
                  setError('');
                }}
                autoCapitalize="none"
                autoCorrect={false}
                multiline
              />
            </View>
          </View>

          <View style={styles.checkboxSection}>
            <TouchableOpacity 
              style={styles.checkbox} 
              onPress={() => setUseSeparateKeys(!useSeparateKeys)}
            >
              <View style={[styles.checkboxBox, useSeparateKeys && styles.checkboxBoxChecked]}>
                {useSeparateKeys && <Text style={styles.checkboxCheck}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Use separate Geocoding API key (recommended for security)</Text>
            </TouchableOpacity>
          </View>

          {useSeparateKeys && (
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Google Geocoding API Key (Separate)</Text>
              <View style={styles.inputContainer}>
                <Key color="#6B7280" size={18} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, error && styles.inputError]}
                  placeholder="AIzaSyBvOkBo-857AWSJCLEGGKQBWJPOGKOJKL4..."
                  value={geocodingApiKey}
                  onChangeText={(text) => {
                    setGeocodingApiKey(text);
                    setError('');
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  multiline
                />
              </View>
              <Text style={styles.inputHint}>
                This key should have NO application restrictions and only Geocoding API enabled
              </Text>
            </View>
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.noteSection}>
            <Text style={styles.noteTitle}>Important Notes:</Text>
            <Text style={styles.noteText}>
              • Your API keys are stored locally and never shared{'\n'}
              • BOTH Places API and Geocoding API must be enabled{'\n'}
              • Geocoding API doesn't support HTTP referrer restrictions{'\n'}
              • For maximum security, use separate keys with appropriate restrictions{'\n'}
              • The APIs have usage limits and may incur charges{'\n'}
              • Without API keys, the app will use sample data{'\n'}
              • Changes to API key restrictions take 2-3 minutes to take effect{'\n'}
              • If you get "referrer blocked" errors, check your Places API key restrictions{'\n'}
              • If you get "Unable to find location" errors, ensure Geocoding API is enabled{'\n'}
              • If you get "referer restrictions cannot be used" errors, use separate keys
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Skip for Now</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Save API Key{useSeparateKeys ? 's' : ''}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
    marginBottom: 24,
  },
  warningText: {
    fontSize: 14,
    color: '#92400E',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  step: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B5CF6',
    width: 24,
    marginTop: 2,
  },
  stepContent: {
    flex: 1,
  },
  stepText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 8,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  linkText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
    marginLeft: 6,
  },
  apiBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
    borderWidth: 2,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  apiContent: {
    flex: 1,
    marginLeft: 12,
  },
  apiTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 8,
  },
  apiText: {
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 16,
    marginBottom: 12,
  },
  apiList: {
    marginLeft: 8,
    marginBottom: 12,
    gap: 4,
  },
  apiItem: {
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 16,
    fontWeight: '500',
  },
  apiNote: {
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 16,
    fontStyle: 'italic',
  },
  restrictionsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
    borderWidth: 2,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  restrictionsContent: {
    flex: 1,
    marginLeft: 12,
  },
  restrictionsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 8,
  },
  restrictionsText: {
    fontSize: 12,
    color: '#DC2626',
    lineHeight: 16,
    marginBottom: 12,
  },
  restrictionsSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
    marginTop: 12,
    marginBottom: 8,
  },
  restrictionsSteps: {
    gap: 8,
    marginBottom: 12,
  },
  restrictionsStepText: {
    fontSize: 11,
    color: '#DC2626',
    lineHeight: 16,
    fontWeight: '500',
  },
  referrerList: {
    marginLeft: 16,
    marginVertical: 8,
    gap: 4,
  },
  referrerItem: {
    fontSize: 10,
    color: '#DC2626',
    fontFamily: 'monospace',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  inputSection: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    minHeight: 60,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  inputHint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  checkboxSection: {
    marginBottom: 16,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 4,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxBoxChecked: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  checkboxCheck: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginBottom: 16,
    textAlign: 'center',
  },
  noteSection: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 16,
    marginBottom: 32,
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 32,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});