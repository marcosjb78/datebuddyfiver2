import React from 'react';
import { Platform } from 'react-native';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords: string;
  path?: string;
  image?: string;
}

export function SEOHead({ title, description, keywords, path = '', image }: SEOHeadProps) {
  // Only render on web platform
  if (Platform.OS !== 'web') {
    return null;
  }

  const fullTitle = `${title} | Dating Places App`;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://datingplaces.1tr.app';
  const fullUrl = `${baseUrl}${path}`;
  const defaultImage = `${baseUrl}/assets/images/icon.png`;
  const ogImage = image || defaultImage;

  React.useEffect(() => {
    // Set document title
    document.title = fullTitle;

    // Create or update meta tags
    const updateMetaTag = (name: string, content: string, property?: boolean) => {
      const attribute = property ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attribute}="${name}"]`);
      
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, name);
        document.head.appendChild(meta);
      }
      
      meta.setAttribute('content', content);
    };

    // Basic SEO meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    updateMetaTag('author', 'Dating Places App');
    updateMetaTag('robots', 'index, follow');
    updateMetaTag('viewport', 'width=device-width, initial-scale=1.0');

    // Open Graph meta tags for social media
    updateMetaTag('og:title', fullTitle, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:type', 'website', true);
    updateMetaTag('og:url', fullUrl, true);
    updateMetaTag('og:image', ogImage, true);
    updateMetaTag('og:image:alt', title, true);
    updateMetaTag('og:site_name', 'Dating Places App', true);
    updateMetaTag('og:locale', 'en_US', true);

    // Twitter Card meta tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', fullTitle);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', ogImage);
    updateMetaTag('twitter:image:alt', title);

    // Additional meta tags
    updateMetaTag('theme-color', '#8B5CF6');
    updateMetaTag('apple-mobile-web-app-capable', 'yes');
    updateMetaTag('apple-mobile-web-app-status-bar-style', 'default');
    updateMetaTag('apple-mobile-web-app-title', 'Dating Places');

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', fullUrl);

    // JSON-LD structured data
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Dating Places App",
      "description": "Find perfect dating places near you with Dating Places. Discover romantic restaurants, fun activities, and amazing locations for memorable dates.",
      "url": baseUrl,
      "applicationCategory": "LifestyleApplication",
      "operatingSystem": "Web, iOS, Android",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "author": {
        "@type": "Organization",
        "name": "Dating Places App"
      }
    };

    let jsonLd = document.querySelector('script[type="application/ld+json"]');
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.setAttribute('type', 'application/ld+json');
      document.head.appendChild(jsonLd);
    }
    jsonLd.textContent = JSON.stringify(structuredData);

  }, [fullTitle, description, keywords, fullUrl, ogImage]);

  return null;
}