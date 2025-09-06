import React from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Sun, Moon } from 'lucide-react-native';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme, isDark } = useTheme();
  const themeColors = getThemeColors(theme);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: themeColors.surface,
          borderColor: themeColors.border,
        }
      ]}
      onPress={toggleTheme}
      activeOpacity={0.7}
    >
      <Animated.View style={styles.iconContainer}>
        {isDark ? (
          <Moon 
            color={themeColors.primary} 
            size={20} 
            fill={themeColors.primary}
          />
        ) : (
          <Sun 
            color={themeColors.warning} 
            size={20} 
            fill={themeColors.warning}
          />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});