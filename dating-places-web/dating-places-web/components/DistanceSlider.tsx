import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

interface Props {
  value: number;
  onValueChange: (value: number) => void;
}

export function DistanceSlider({ value, onValueChange }: Props) {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  
  const distanceRanges = [
    { value: 5, label: '5 miles' },
    { value: 10, label: '10 miles' },
    { value: 25, label: '25 miles' },
    { value: 50, label: '50 miles' },
    { value: 100, label: '100+ miles' },
  ];

  const styles = createStyles(themeColors);

  return (
    <View style={styles.container}>
      <View style={styles.currentValue}>
        <MapPin color={themeColors.success} size={16} />
        <Text style={styles.valueText}>
          Within {value === 100 ? '100+' : value} miles
        </Text>
      </View>
      
      <View style={styles.options}>
        {distanceRanges.map((range) => (
          <TouchableOpacity
            key={range.value}
            style={[
              styles.option,
              value === range.value && styles.optionActive,
            ]}
            onPress={() => onValueChange(range.value)}
          >
            <Text style={[
              styles.optionText,
              value === range.value && styles.optionTextActive,
            ]}>
              {range.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    gap: 12,
  },
  currentValue: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: colors.success + '1A',
    borderColor: colors.success,
  },
  valueText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
    marginLeft: 6,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionActive: {
    backgroundColor: colors.success + '1A',
    borderColor: colors.success,
  },
  optionText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  optionTextActive: {
    color: colors.success,
    fontWeight: '600',
  },
});