import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Platform,
  Linking,
} from 'react-native';
import { Navigation, MapPin, X } from 'lucide-react-native';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { SubscriptionPrompt } from '@/components/SubscriptionPrompt';

interface Props {
  visible: boolean;
  onClose: () => void;
  address: string;
  onDirectionsSelected: (provider: 'google' | 'waze') => void;
  requireSubscription?: boolean;
}

export function DirectionsPopup({ visible, onClose, address, onDirectionsSelected, requireSubscription = false }: Props) {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);

  const handleGoogleMaps = () => {
    onDirectionsSelected('google');
    onClose();
  };

  const handleWaze = () => {
    onDirectionsSelected('waze');
    onClose();
  };

  const styles = createStyles(themeColors);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Choose Navigation</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X color={themeColors.textSecondary} size={28} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Select your preferred navigation app
          </Text>

          <View style={styles.optionsContainer}>
            <TouchableOpacity style={styles.googleButton} onPress={handleGoogleMaps}>
              <Navigation color="#FFFFFF" size={20} />
              <Text style={styles.directionsButtonText}>Google Maps</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.wazeButton} onPress={handleWaze}>
              <MapPin color="#FFFFFF" size={20} />
              <Text style={styles.directionsButtonText}>Waze</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  wazeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00D4FF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  directionsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});