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
import { ArrowLeft, Mail, Phone, FileText } from 'lucide-react-native';
import { SEOHead } from '@/components/SEOHead';
import { useTheme, getThemeColors } from '@/contexts/ThemeContext';

export default function TermsOfUseScreen() {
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
        title="Terms of Use"
        description="Read Dating Places' comprehensive terms of use and service agreement. Understand your rights and responsibilities when using our dating place discovery app."
        keywords="terms of use, terms of service, user agreement, app terms, dating app terms, service agreement, user rights, app store compliance"
        path="/terms-of-use"
      />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <ArrowLeft color={themeColors.textSecondary} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Use</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconContainer}>
          <FileText color={themeColors.primary} size={48} />
        </View>

        <Text style={styles.title}>Dating Places Terms of Use</Text>
        <Text style={styles.lastUpdated}>Last Updated: December 22, 2024</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.paragraph}>
            By downloading, installing, accessing, or using the Dating Places mobile application ("App"), you agree to be bound by these Terms of Use ("Terms"). If you do not agree to these Terms, do not use the App.
          </Text>
          <Text style={styles.paragraph}>
            These Terms constitute a legally binding agreement between you and Dating Places ("we," "us," or "our"). We reserve the right to modify these Terms at any time, and such modifications will be effective immediately upon posting.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Description of Service</Text>
          <Text style={styles.paragraph}>
            Dating Places is a location-based mobile application that helps users discover dating venues, restaurants, activities, and entertainment options. The App provides:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Location-based search for dating venues</Text>
            <Text style={styles.bulletPoint}>• Venue information, ratings, and reviews</Text>
            <Text style={styles.bulletPoint}>• Navigation and directions to selected locations</Text>
            <Text style={styles.bulletPoint}>• Ability to save favorite locations</Text>
            <Text style={styles.bulletPoint}>• Trip planning and route optimization</Text>
            <Text style={styles.bulletPoint}>• User profile and preference management</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. User Eligibility and Account Requirements</Text>
          
          <Text style={styles.subsectionTitle}>3.1 Age Requirements</Text>
          <Text style={styles.paragraph}>
            You must be at least 18 years old to use this App. By using the App, you represent and warrant that you are at least 18 years of age and have the legal capacity to enter into these Terms.
          </Text>

          <Text style={styles.subsectionTitle}>3.2 Account Registration</Text>
          <Text style={styles.paragraph}>
            To access certain features, you may need to create an account. You agree to:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Provide accurate, current, and complete information</Text>
            <Text style={styles.bulletPoint}>• Maintain and update your account information</Text>
            <Text style={styles.bulletPoint}>• Keep your login credentials secure and confidential</Text>
            <Text style={styles.bulletPoint}>• Notify us immediately of any unauthorized use</Text>
            <Text style={styles.bulletPoint}>• Accept responsibility for all activities under your account</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Acceptable Use Policy</Text>
          
          <Text style={styles.subsectionTitle}>4.1 Permitted Uses</Text>
          <Text style={styles.paragraph}>
            You may use the App only for lawful purposes and in accordance with these Terms. You agree to use the App responsibly and respectfully.
          </Text>

          <Text style={styles.subsectionTitle}>4.2 Prohibited Activities</Text>
          <Text style={styles.paragraph}>
            You agree NOT to use the App to:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Violate any applicable laws, regulations, or third-party rights</Text>
            <Text style={styles.bulletPoint}>• Harass, abuse, or harm other users or individuals</Text>
            <Text style={styles.bulletPoint}>• Upload or share inappropriate, offensive, or illegal content</Text>
            <Text style={styles.bulletPoint}>• Attempt to gain unauthorized access to our systems</Text>
            <Text style={styles.bulletPoint}>• Use automated systems to access or use the App</Text>
            <Text style={styles.bulletPoint}>• Reverse engineer, decompile, or disassemble the App</Text>
            <Text style={styles.bulletPoint}>• Use the App for commercial purposes without authorization</Text>
            <Text style={styles.bulletPoint}>• Impersonate others or provide false information</Text>
            <Text style={styles.bulletPoint}>• Interfere with the App's operation or other users' experience</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Content and Intellectual Property</Text>
          
          <Text style={styles.subsectionTitle}>5.1 Our Content</Text>
          <Text style={styles.paragraph}>
            The App and its content, including but not limited to text, graphics, images, logos, software, and design, are owned by us or our licensors and are protected by copyright, trademark, and other intellectual property laws.
          </Text>

          <Text style={styles.subsectionTitle}>5.2 User-Generated Content</Text>
          <Text style={styles.paragraph}>
            You retain ownership of content you submit to the App. By submitting content, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and distribute your content in connection with the App.
          </Text>

          <Text style={styles.subsectionTitle}>5.3 Third-Party Content</Text>
          <Text style={styles.paragraph}>
            The App may include content from third parties, including venue information from Google Places API. We do not endorse or guarantee the accuracy of third-party content.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Privacy and Data Protection</Text>
          <Text style={styles.paragraph}>
            Your privacy is important to us. Our collection, use, and protection of your personal information is governed by our Privacy Policy, which is incorporated into these Terms by reference. By using the App, you consent to our data practices as described in the Privacy Policy.
          </Text>
          <Text style={styles.paragraph}>
            We implement appropriate security measures to protect your personal information, but we cannot guarantee absolute security of data transmitted over the internet.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Location Services and Safety</Text>
          
          <Text style={styles.subsectionTitle}>7.1 Location Data</Text>
          <Text style={styles.paragraph}>
            The App uses location services to provide relevant venue recommendations. You can control location permissions through your device settings. Disabling location services may limit App functionality.
          </Text>

          <Text style={styles.subsectionTitle}>7.2 Safety Disclaimer</Text>
          <Text style={styles.paragraph}>
            Dating Places is a venue discovery tool only. We strongly encourage users to:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Always meet in public, well-lit places</Text>
            <Text style={styles.bulletPoint}>• Inform trusted friends or family of your plans</Text>
            <Text style={styles.bulletPoint}>• Trust your instincts and prioritize personal safety</Text>
            <Text style={styles.bulletPoint}>• Use reputable dating platforms for meeting new people</Text>
            <Text style={styles.bulletPoint}>• Follow local safety guidelines and recommendations</Text>
          </View>
          <Text style={styles.paragraph}>
            We are not responsible for any incidents, injuries, or damages that may occur during your visits to recommended venues or while meeting other individuals.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Subscriptions and Payments</Text>
          
          <Text style={styles.subsectionTitle}>8.1 Subscription Plans</Text>
          <Text style={styles.paragraph}>
            Dating Places offers both free and premium subscription plans. Premium features may include unlimited search results, unlimited favorites, and additional functionality.
          </Text>

          <Text style={styles.subsectionTitle}>8.2 Auto-Renewing Subscription Details</Text>
          <Text style={styles.paragraph}>
            Dating Places Pro offers the following auto-renewing subscription options:
          </Text>
          
          <View style={styles.subscriptionDetailsContainer}>
            <View style={styles.subscriptionPlan}>
              <Text style={styles.subscriptionTitle}>Dating Places Pro Monthly</Text>
              <Text style={styles.subscriptionLength}>Length: 1 month (30 days)</Text>
              <Text style={styles.subscriptionPrice}>Price: $4.99 USD per month</Text>
              <Text style={styles.subscriptionUnit}>Unit Price: $4.99 USD per month</Text>
            </View>
            
            <View style={styles.subscriptionPlan}>
              <Text style={styles.subscriptionTitle}>Dating Places Pro Yearly</Text>
              <Text style={styles.subscriptionLength}>Length: 1 year (365 days)</Text>
              <Text style={styles.subscriptionPrice}>Price: $49.99 USD per year</Text>
              <Text style={styles.subscriptionUnit}>Unit Price: $4.17 USD per month (17% savings)</Text>
            </View>
          </View>
          
          <Text style={styles.paragraph}>
            Both subscription plans provide unlimited access to all premium features including unlimited search results, unlimited favorites, Find My Car feature, Trip Planner, and priority customer support.
          </Text>
          <Text style={styles.subsectionTitle}>8.3 Payment Terms</Text>
          <Text style={styles.paragraph}>
            Subscription fees are charged in advance and are non-refundable except as required by applicable law. Subscriptions automatically renew unless cancelled at least 24 hours before the end of the current period.
          </Text>

          <Text style={styles.subsectionTitle}>8.4 Cancellation</Text>
          <Text style={styles.paragraph}>
            You may cancel your subscription at any time through your App Store or Google Play account settings. Cancellation will take effect at the end of the current billing period.
          </Text>

          <Text style={styles.subsectionTitle}>8.5 Price Changes</Text>
          <Text style={styles.paragraph}>
            We reserve the right to modify subscription prices. Price changes will be communicated in advance and will not affect existing subscriptions until renewal.
          </Text>
          
          <Text style={styles.subsectionTitle}>8.6 Legal Documents</Text>
          <Text style={styles.paragraph}>
            By subscribing to Dating Places Pro, you acknowledge that you have read and agree to:
          </Text>
          <Text style={styles.paragraph}>
            •{' '}
            <Text 
              style={styles.legalLinkText}
              onPress={() => router.push('/privacy-policy')}
            >
              Privacy Policy
            </Text>
          </Text>
          <Text style={styles.paragraph}>
            •{' '}
            <Text 
              style={styles.legalLinkText}
              onPress={() => router.push('/terms-of-use')}
            >
              Terms of Use (EULA)
            </Text>
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Third-Party Services</Text>
          <Text style={styles.paragraph}>
            The App integrates with third-party services including:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Google Places API for venue information</Text>
            <Text style={styles.bulletPoint}>• Google Maps for navigation and directions</Text>
            <Text style={styles.bulletPoint}>• Apple Maps and other navigation services</Text>
            <Text style={styles.bulletPoint}>• Payment processing services</Text>
          </View>
          <Text style={styles.paragraph}>
            Your use of these third-party services is subject to their respective terms of service and privacy policies. We are not responsible for the availability, accuracy, or reliability of third-party services.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. App Store Compliance</Text>
          
          <Text style={styles.subsectionTitle}>10.1 Apple App Store</Text>
          <Text style={styles.paragraph}>
            If you downloaded the App from the Apple App Store, you acknowledge that:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• These Terms are between you and Dating Places, not Apple</Text>
            <Text style={styles.bulletPoint}>• Apple is not responsible for the App or its content</Text>
            <Text style={styles.bulletPoint}>• Apple has no obligation to provide support for the App</Text>
            <Text style={styles.bulletPoint}>• Apple is a third-party beneficiary of these Terms</Text>
            <Text style={styles.bulletPoint}>• You will comply with applicable App Store terms</Text>
          </View>

          <Text style={styles.subsectionTitle}>10.2 Google Play Store</Text>
          <Text style={styles.paragraph}>
            If you downloaded the App from Google Play, you agree to comply with the Google Play Terms of Service and acknowledge that Google is not responsible for the App or its content.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>11. Disclaimers and Limitations</Text>
          
          <Text style={styles.subsectionTitle}>11.1 Service Availability</Text>
          <Text style={styles.paragraph}>
            We strive to maintain App availability but do not guarantee uninterrupted service. The App may be temporarily unavailable due to maintenance, updates, or technical issues.
          </Text>

          <Text style={styles.subsectionTitle}>11.2 Venue Information Accuracy</Text>
          <Text style={styles.paragraph}>
            Venue information is provided by third-party sources and may not always be current or accurate. We recommend verifying venue details, hours, and availability before visiting.
          </Text>

          <Text style={styles.subsectionTitle}>11.3 Limitation of Liability</Text>
          <Text style={styles.paragraph}>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, OR USE, ARISING OUT OF OR RELATING TO YOUR USE OF THE APP.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>12. Indemnification</Text>
          <Text style={styles.paragraph}>
            You agree to indemnify, defend, and hold harmless Dating Places, its officers, directors, employees, and agents from and against any claims, damages, losses, costs, and expenses (including reasonable attorneys' fees) arising out of or relating to:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• Your use of the App</Text>
            <Text style={styles.bulletPoint}>• Your violation of these Terms</Text>
            <Text style={styles.bulletPoint}>• Your violation of any third-party rights</Text>
            <Text style={styles.bulletPoint}>• Any content you submit to the App</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>13. Termination</Text>
          <Text style={styles.paragraph}>
            We may terminate or suspend your access to the App at any time, with or without cause, and with or without notice. Upon termination, your right to use the App will cease immediately.
          </Text>
          <Text style={styles.paragraph}>
            You may stop using the App at any time. If you have a paid subscription, cancellation will take effect at the end of your current billing period.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>14. Geographic Restrictions</Text>
          <Text style={styles.paragraph}>
            The App is intended for use in the United States. We make no representation that the App is appropriate or available for use in other locations. If you access the App from outside the United States, you do so at your own risk and are responsible for compliance with local laws.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>15. Digital Millennium Copyright Act (DMCA)</Text>
          <Text style={styles.paragraph}>
            We respect intellectual property rights. If you believe that content in the App infringes your copyright, please contact us with:
          </Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletPoint}>• A description of the copyrighted work claimed to be infringed</Text>
            <Text style={styles.bulletPoint}>• A description of where the infringing material is located in the App</Text>
            <Text style={styles.bulletPoint}>• Your contact information</Text>
            <Text style={styles.bulletPoint}>• A statement of good faith belief that the use is not authorized</Text>
            <Text style={styles.bulletPoint}>• A statement that the information is accurate and you are authorized to act</Text>
            <Text style={styles.bulletPoint}>• Your physical or electronic signature</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>16. Export Control Laws</Text>
          <Text style={styles.paragraph}>
            The App may be subject to export control laws and regulations. You agree to comply with all applicable export control laws and regulations and will not export, re-export, or transfer the App to any prohibited country, entity, or person.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>17. Accessibility</Text>
          <Text style={styles.paragraph}>
            We are committed to making our App accessible to users with disabilities. If you encounter accessibility barriers while using the App, please contact us so we can work to address them.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>18. Updates and Modifications</Text>
          <Text style={styles.paragraph}>
            We may update the App from time to time to add new features, improve performance, or fix bugs. Some updates may be required for continued use of the App. We may also modify or discontinue features at our discretion.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>19. Dispute Resolution</Text>
          
          <Text style={styles.subsectionTitle}>19.1 Informal Resolution</Text>
          <Text style={styles.paragraph}>
            Before filing any formal dispute, you agree to first contact us to attempt to resolve the issue informally. We will work in good faith to resolve any concerns.
          </Text>

          <Text style={styles.subsectionTitle}>19.2 Binding Arbitration</Text>
          <Text style={styles.paragraph}>
            Any disputes arising out of or relating to these Terms or the App shall be resolved through binding arbitration in accordance with the rules of the American Arbitration Association. The arbitration shall take place in the United States.
          </Text>

          <Text style={styles.subsectionTitle}>19.3 Class Action Waiver</Text>
          <Text style={styles.paragraph}>
            You agree that any arbitration or legal proceeding shall be conducted on an individual basis only and not as part of a class, collective, or representative action.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>20. Governing Law</Text>
          <Text style={styles.paragraph}>
            These Terms shall be governed by and construed in accordance with the laws of the United States and the State of Connecticut, without regard to conflict of law principles.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>21. Severability</Text>
          <Text style={styles.paragraph}>
            If any provision of these Terms is found to be unenforceable or invalid, the remaining provisions will remain in full force and effect. The unenforceable provision will be replaced with an enforceable provision that most closely reflects our intent.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>22. Entire Agreement</Text>
          <Text style={styles.paragraph}>
            These Terms, together with our Privacy Policy, constitute the entire agreement between you and Dating Places regarding the App and supersede all prior agreements and understandings.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>23. Contact Information</Text>
          <Text style={styles.paragraph}>
            If you have any questions about these Terms of Use, please contact us:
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

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By using Dating Places, you acknowledge that you have read, understood, and agree to be bound by these Terms of Use.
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
  subscriptionDetailsContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subscriptionPlan: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  subscriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subscriptionLength: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  subscriptionPrice: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  subscriptionUnit: {
    fontSize: 14,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  legalLinkText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  bottomSpacing: {
    height: 40,
  },
});