import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  size?: 'small' | 'medium' | 'large';
}

export function DatingPlacesLogo({ size = 'medium' }: Props) {
  const sizeStyles = {
    small: {
      container: styles.containerSmall,
      text: styles.textSmall,
    },
    medium: {
      container: styles.containerMedium,
      text: styles.textMedium,
    },
    large: {
      container: styles.containerLarge,
      text: styles.textLarge,
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <View style={[styles.container, currentSize.container]}>
      <View style={styles.textContainer}>
        <Text style={[styles.textDating, currentSize.text]}>Dating</Text>
        <Text style={[styles.textPlaces, currentSize.text]}>Places</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerSmall: {
    // Size-specific container styles
  },
  containerMedium: {
    // Size-specific container styles
  },
  containerLarge: {
    // Size-specific container styles
  },
  textContainer: {
    flexDirection: 'row',
  },
  textDating: {
    fontWeight: 'bold',
    color: '#8B5CF6', // Purple
  },
  textPlaces: {
    fontWeight: 'bold',
    color: '#EC4899', // Pink
  },
  textSmall: {
    fontSize: 16,
  },
  textMedium: {
    fontSize: 20,
  },
  textLarge: {
    fontSize: 28,
  },
});