import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Mail, Phone, Shield } from 'lucide-react-native';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

export default function PrivacyPolicyScreen() {
  const { theme } = useTheme();
  const themeColors = getThemeColors(theme);

  const handleBack = () => {
    router.back();
  };

  const handleEmailContact = () => {
    Linking.openURL('mailto:support.datingplaces@1tr.app');
  };


  const styles = createStyles(themeColors);

  return (
    <SafeAreaView style={styles.container}>
      <SEOHead
        title="Privacy Policy"
        description="Read Dating Places' comprehensive privacy policy. Learn how we protect your personal information, location data, and dating preferences while providing the best dating place recommendations."
        keywords="privacy policy, data protection, user privacy, location privacy, dating app privacy, personal information, data security, GDPR compliance"
        path="/privacy-policy"
      />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft color={themeColors.textSecondary} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconContainer}>
          <Shield color={themeColors.primary} size={48} />
        </View>

        <Text style={styles.title}>Dating Places Privacy Policy</Text>
        <Text style={styles.lastUpdated}>Last Updated: December 22, 2024</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Introduction</Text>
          <Text style={styles.paragraph}>
            Welcome to Dating Places ("we," "our," or "us"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application Dating Places (the "App"). Dating Places is a location-based service that helps couples discover amazing dating places based on their preferences and location.
          </Text>
          <Text style={styles.paragraph}>
            Please read this Privacy Policy carefully. If you do not agree with the terms of this Privacy Policy, please do not access the App.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Information We Collect</Text>
          
          <Text style={styles.subsectionTitle}>2.1 Personal Information</Text>
          <Text style={styles.paragraph}>
            When you create an account, we may collect:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Name and email address</Text>
            <Text style={styles.bulletPoint}>• Profile picture (optional)</Text>
            <Text style={styles.bulletPoint}>• Home address (optional, for "Go Home" feature)</Text>
            <Text style={styles.bulletPoint}>• Account preferences and settings</Text>
          </View>

          <Text style={styles.subsectionTitle}>2.2 Location Information</Text>
          <Text style={styles.paragraph}>
            With your permission, we collect location data to:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Find dating places near your current location</Text>
            <Text style={styles.bulletPoint}>• Provide directions to selected venues</Text>
            <Text style={styles.bulletPoint}>• Calculate distances to potential dating locations</Text>
          </View>

          <Text style={styles.subsectionTitle}>2.3 Usage Information</Text>
          <Text style={styles.paragraph}>
            We automatically collect information about how you use the App:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Search queries and preferences</Text>
            <Text style={styles.bulletPoint}>• Favorite locations and saved spots</Text>
            <Text style={styles.bulletPoint}>• App usage patterns and features accessed</Text>
            <Text style={styles.bulletPoint}>• Device information (device type, operating system)</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. How We Use Your Information</Text>
          <Text style={styles.paragraph}>
            We use the collected information for the following purposes:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Provide and maintain the App's core functionality</Text>
            <Text style={styles.bulletPoint}>• Find and recommend dating locations based on your preferences</Text>
            <Text style={styles.bulletPoint}>• Save your favorite locations for future reference</Text>
            <Text style={styles.bulletPoint}>• Provide navigation and directions to selected venues</Text>
            <Text style={styles.bulletPoint}>• Improve and optimize the App's performance</Text>
            <Text style={styles.bulletPoint}>• Communicate with you about App updates or issues</Text>
            <Text style={styles.bulletPoint}>• Ensure the security and integrity of the App</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Information Sharing and Disclosure</Text>
          <Text style={styles.paragraph}>
            We do not sell, trade, or otherwise transfer your personal information to third parties, except in the following circumstances:
          </Text>
          
          <Text style={styles.subsectionTitle}>4.1 Service Providers</Text>
          <Text style={styles.paragraph}>
            We may share information with trusted third-party service providers who assist us in operating the App:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Google Places API (for location data and venue information)</Text>
            <Text style={styles.bulletPoint}>• Supabase (for secure data storage and authentication)</Text>
            <Text style={styles.bulletPoint}>• Cloud hosting and infrastructure providers</Text>
          </View>

          <Text style={styles.subsectionTitle}>4.2 Legal Requirements</Text>
          <Text style={styles.paragraph}>
            We may disclose your information if required by law or in response to valid legal requests from public authorities.
          </Text>

          <Text style={styles.subsectionTitle}>4.3 Business Transfers</Text>
          <Text style={styles.paragraph}>
            In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Data Security</Text>
          <Text style={styles.paragraph}>
            We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Encryption of data in transit and at rest</Text>
            <Text style={styles.bulletPoint}>• Secure authentication systems</Text>
            <Text style={styles.bulletPoint}>• Regular security assessments and updates</Text>
            <Text style={styles.bulletPoint}>• Limited access to personal information on a need-to-know basis</Text>
          </View>
          <Text style={styles.paragraph}>
            However, no method of transmission over the internet or electronic storage is 100% secure, and we cannot guarantee absolute security.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Your Privacy Rights</Text>
          <Text style={styles.paragraph}>
            Depending on your location, you may have the following rights regarding your personal information:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Access: Request access to your personal information</Text>
            <Text style={styles.bulletPoint}>• Correction: Request correction of inaccurate information</Text>
            <Text style={styles.bulletPoint}>• Deletion: Request deletion of your personal information</Text>
            <Text style={styles.bulletPoint}>• Portability: Request a copy of your data in a portable format</Text>
            <Text style={styles.bulletPoint}>• Opt-out: Withdraw consent for certain data processing activities</Text>
          </View>
          <Text style={styles.paragraph}>
            To exercise these rights, please contact us using the information provided below.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Location Data and Permissions</Text>
          <Text style={styles.paragraph}>
            Dating Places requires location permissions to provide its core functionality. You can control location access through your device settings:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• iOS: Settings > Privacy & Security > Location Services > Dating Places</Text>
            <Text style={styles.bulletPoint}>• Android: Settings > Apps > Dating Places > Permissions > Location</Text>
          </View>
          <Text style={styles.paragraph}>
            Disabling location access will limit the App's ability to find nearby dating places but will not prevent you from using custom location searches.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. User Safety and Meeting Guidelines</Text>
          <Text style={styles.paragraph}>
            Your safety is our top priority. While Dating Places helps you discover amazing date locations, we strongly encourage you to follow these safety guidelines when meeting someone:
          </Text>
          
          <Text style={styles.subsectionTitle}>8.1 Meeting in Public Places</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Always meet in well-lit, populated public places for first dates</Text>
            <Text style={styles.bulletPoint}>• Choose venues with good visibility and multiple exit points</Text>
            <Text style={styles.bulletPoint}>• Avoid isolated locations, especially during initial meetings</Text>
            <Text style={styles.bulletPoint}>• Consider meeting during daytime hours for added safety</Text>
          </View>

          <Text style={styles.subsectionTitle}>8.2 Personal Safety Precautions</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Inform a trusted friend or family member about your plans</Text>
            <Text style={styles.bulletPoint}>• Share your location and expected return time with someone you trust</Text>
            <Text style={styles.bulletPoint}>• Arrange your own transportation to and from the date location</Text>
            <Text style={styles.bulletPoint}>• Keep your phone charged and easily accessible</Text>
            <Text style={styles.bulletPoint}>• Trust your instincts - if something feels wrong, leave immediately</Text>
          </View>

          <Text style={styles.subsectionTitle}>8.3 Online Dating Safety</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Take time to get to know someone before meeting in person</Text>
            <Text style={styles.bulletPoint}>• Video chat before meeting to verify identity</Text>
            <Text style={styles.bulletPoint}>• Never share personal information like home address or financial details</Text>
            <Text style={styles.bulletPoint}>• Be cautious of individuals who avoid phone calls or video chats</Text>
            <Text style={styles.bulletPoint}>• Report suspicious behavior to the appropriate authorities</Text>
          </View>

          <Text style={styles.subsectionTitle}>8.4 Emergency Resources</Text>
          <Text style={styles.paragraph}>
            In case of emergency, always contact local emergency services immediately:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Emergency Services: 911 (US), 999 (UK), 112 (EU)</Text>
            <Text style={styles.bulletPoint}>• National Domestic Violence Hotline: 1-800-799-7233</Text>
            <Text style={styles.bulletPoint}>• Crisis Text Line: Text HOME to 741741</Text>
          </View>

          <Text style={styles.paragraph}>
            Remember: Dating Places is a location discovery tool. We do not facilitate introductions between users or provide dating services. Always use reputable dating platforms with proper safety features and verification systems when meeting new people.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Children's Privacy</Text>
          <Text style={styles.paragraph}>
            Dating Places is intended for users aged 18 and older. We do not knowingly collect personal information from children under 18. If we become aware that we have collected personal information from a child under 18, we will take steps to delete such information promptly.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. International Data Transfers</Text>
          <Text style={styles.paragraph}>
            Your information may be transferred to and processed in countries other than your country of residence. These countries may have different data protection laws. We ensure that such transfers are conducted in accordance with applicable data protection laws and with appropriate safeguards in place.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>11. Data Retention</Text>
          <Text style={styles.paragraph}>
            We retain your personal information for as long as necessary to provide the App's services and fulfill the purposes outlined in this Privacy Policy. When you delete your account, we will delete your personal information within 30 days, except where we are required to retain certain information for legal or regulatory purposes.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>12. Third-Party Services</Text>
          <Text style={styles.paragraph}>
            The App integrates with third-party services to provide enhanced functionality:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Google Places API: For venue information and location data</Text>
            <Text style={styles.bulletPoint}>• Google Maps: For navigation and directions</Text>
            <Text style={styles.bulletPoint}>• Pexels: For venue images and visual content</Text>
          </View>
          <Text style={styles.paragraph}>
            These services have their own privacy policies, and we encourage you to review them.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>13. Changes to This Privacy Policy</Text>
          <Text style={styles.paragraph}>
            We may update this Privacy Policy from time to time to reflect changes in our practices or for other operational, legal, or regulatory reasons. We will notify you of any material changes by posting the new Privacy Policy in the App and updating the "Last Updated" date.
          </Text>
          <Text style={styles.paragraph}>
            Your continued use of the App after any changes indicates your acceptance of the updated Privacy Policy.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>14. Contact Information</Text>
          <Text style={styles.paragraph}>
            If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:
          </Text>
          
          <View style={styles.contactContainer}>
            <TouchableOpacity style={styles.contactItem} onPress={handleEmailContact}>
              <Mail color={themeColors.primary} size={20} />
              <Text style={styles.contactText}>support.datingplaces@1tr.app</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.paragraph}>
            We will respond to your inquiries within 30 days of receipt.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>15. Governing Law</Text>
          <Text style={styles.paragraph}>
            This Privacy Policy is governed by and construed in accordance with the laws of the United States. Any disputes arising from this Privacy Policy will be resolved in the appropriate courts of the United States.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By using Dating Places, you acknowledge that you have read and understood this Privacy Policy and agree to the collection, use, and disclosure of your information as described herein.
          </Text>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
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
  iconContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  lastUpdated: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 12,
  },
  bulletList: {
    marginLeft: 16,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 4,
  },
  contactContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  contactText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '500',
    marginLeft: 12,
  },
  footer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footerText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
    textAlign: 'center',
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 40,
  },
});