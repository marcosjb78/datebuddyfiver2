import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { X, Check, Star } from 'lucide-react-native';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';
import { router } from 'expo-router';
import { useUser } from '@/contexts/UserContext';

interface Props {
  visible: boolean;
  onClose: () => void;
  featureType: 'results' | 'favorites' | 'directions' | 'findCar' | 'tripPlanner';
  currentCount: number;
  limit: number;
}

export function SubscriptionPrompt({ visible, onClose, featureType, currentCount, limit }: Props) {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const { user } = useUser();

  const handleUpgrade = () => {
    if (!user) {
      // If no user, go to auth first
      onClose();
      router.push('/auth');
    } else {
      // If user exists, go to subscription
      onClose();
      router.push('/subscription');
    }
  };

  const getFeatureText = () => {
    switch (featureType) {
      case 'results':
        return {
          title: 'See All Dating Places',
          description: `You're seeing ${limit} results per search. Upgrade to Pro to see all ${currentCount} amazing dating locations in your search!`,
          benefits: [
            'See all search results (no limits)',
            'Access to all dating place categories',
            'Advanced filtering options',
            'Priority customer support'
          ]
        };
      case 'favorites':
        return {
          title: 'Save More Favorites',
          description: `You've saved ${limit} favorite places. Upgrade to Pro to save unlimited favorites and never lose track of amazing date ideas!`,
          benefits: [
            'Unlimited favorite places',
            'Organize favorites with custom lists',
            'Sync across all devices',
            'Export favorites to share'
          ]
        };
     case 'directions':
       return {
         title: 'Unlock GPS Navigation',
         description: 'Get turn-by-turn directions to all your favorite dating places with Dating Places Pro!',
         benefits: [
           'Turn-by-turn GPS navigation',
           'Multiple navigation app options',
           'Save trip routes for later',
           'Offline directions access'
         ]
       };
     case 'findCar':
       return {
         title: 'Never Lose Your Car Again',
         description: 'Save your parking location and find your way back with ease using Dating Places Pro!',
         benefits: [
           'Save unlimited parking locations',
           'Automatic location detection',
           'Turn-by-turn directions back to your car',
           'Location history for multiple vehicles'
         ]
       };
     case 'tripPlanner':
       return {
         title: 'Plan Multi-Stop Date Adventures',
         description: 'Create amazing multi-location date itineraries with optimized routes using Dating Places Pro!',
         benefits: [
           'Plan multi-stop date routes',
           'Optimized route planning',
           'Turn-by-turn directions for entire trip',
           'Save and share trip itineraries'
         ]
       };
      default:
        return {
          title: 'Upgrade to Pro',
          description: 'Unlock all premium features',
          benefits: ['Unlimited access', 'Premium features']
        };
    }
  };

  const featureInfo = getFeatureText();
  const styles = createStyles(themeColors);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <X color={themeColors.textSecondary} size={28} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.iconContainer}>
            <Star color="#FFD700" size={64} fill="#FFD700" />
          </View>

          <Text style={styles.title}>{featureInfo.title}</Text>
          <Text style={styles.description}>{featureInfo.description}</Text>

          {featureType === 'results' && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${(limit / currentCount) * 100}%` }]} />
              </View>
              <Text style={styles.progressText}>
                Showing {limit} of {currentCount} results
              </Text>
            </View>
          )}

          {featureType === 'favorites' && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '100%' }]} />
              </View>
              <Text style={styles.progressText}>
                {currentCount} of {limit} used
              </Text>
            </View>
          )}

          <View style={styles.benefitsContainer}>
            <Text style={styles.benefitsTitle}>Pro Benefits:</Text>
            {featureInfo.benefits.map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <Check color={themeColors.success} size={16} />
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          <View style={styles.pricingPreview}>
            <View style={styles.planPreview}>
              <Star color="#FFD700" size={16} fill="#FFD700" />
              <Text style={styles.planText}>Starting at $4.99/month</Text>
            </View>
            <Text style={styles.savingsText}>Save 17% with yearly plan</Text>
          </View>

          <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
            <Star color="#FFFFFF" size={20} fill="#FFFFFF" />
            <Text style={styles.upgradeButtonText}>
              {!user ? 'Sign In & Upgrade' : 'Upgrade to Pro'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterButton} onPress={onClose}>
            <Text style={styles.laterButtonText}>Maybe Later</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  benefitsContainer: {
    marginBottom: 32,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 12,
    flex: 1,
  },
  pricingPreview: {
    alignItems: 'center',
    marginBottom: 32,
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  planPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  planText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 8,
  },
  savingsText: {
    fontSize: 14,
    color: colors.success,
    fontWeight: '500',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  upgradeButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  laterButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  laterButtonText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});