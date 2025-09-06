import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

export default function NotFoundScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);
  const styles = createStyles(themeColors);

  return (
    <>
      <SEOHead
        title="Page Not Found"
        description="The page you're looking for could not be found. Return to Dating Places to discover amazing dating places and romantic locations near you."
        keywords="page not found, 404 error, dating places, dating places, romantic locations"
        path="/not-found"
      />
      
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View style={styles.container}>
        <Text style={styles.title}>This screen doesn't exist.</Text>
        <Text style={styles.subtitle}>
          The page you're looking for could not be found.
        </Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Go to home screen!</Text>
        </Link>
      </View>
    </>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  linkText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});