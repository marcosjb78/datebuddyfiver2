#!/usr/bin/env node

/**
 * Production Build Script for Dating Places
 * 
 * This script handles building the app for all platforms:
 * - iOS (App Store)
 * - Android (Google Play)
 * - Web (Netlify)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function execCommand(command, description) {
  log(`\n${description}...`, 'cyan');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed successfully`, 'green');
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    process.exit(1);
  }
}

function checkPrerequisites() {
  log('🔍 Checking prerequisites...', 'yellow');
  
  // Check if .env.production exists
  if (!fs.existsSync('.env.production')) {
    log('❌ .env.production file not found', 'red');
    log('Please create .env.production with your production environment variables', 'yellow');
    process.exit(1);
  }
  
  // Check if EAS CLI is installed
  try {
    execSync('eas --version', { stdio: 'pipe' });
    log('✅ EAS CLI is installed', 'green');
  } catch (error) {
    log('❌ EAS CLI not found', 'red');
    log('Please install EAS CLI: npm install -g eas-cli', 'yellow');
    process.exit(1);
  }
  
  // Check if logged into EAS
  try {
    execSync('eas whoami', { stdio: 'pipe' });
    log('✅ Logged into EAS', 'green');
  } catch (error) {
    log('❌ Not logged into EAS', 'red');
    log('Please login: eas login', 'yellow');
    process.exit(1);
  }
}

function buildForPlatform(platform, profile = 'production') {
  const platformName = platform.charAt(0).toUpperCase() + platform.slice(1);
  const profileName = profile.charAt(0).toUpperCase() + profile.slice(1);
  
  log(`\n🚀 Building for ${platformName} (${profileName} profile)...`, 'magenta');
  
  if (platform === 'web') {
    execCommand(
      'npx expo export --platform web --clear',
      `Building ${platformName} bundle`
    );
  } else {
    execCommand(
      `eas build --platform ${platform} --profile ${profile} --non-interactive`,
      `Building ${platformName} app`
    );
  }
}

function main() {
  const args = process.argv.slice(2);
  const platform = args[0];
  const profile = args[1] || 'production'; // Default to production if not provided
  
  log('🎯 Dating Places Production Build Script', 'bright');
  log('=====================================', 'bright');
  
  checkPrerequisites();
  
  if (platform) {
    if (['ios', 'android', 'web'].includes(platform)) {
      buildForPlatform(platform, profile); // Pass profile to the function
    } else {
      log('❌ Invalid platform. Use: ios, android, or web', 'red');
      process.exit(1);
    }
  } else {
    // Build for all platforms (default to production for mobile)
    log('\n🏗️ Building for all platforms...', 'bright');
    
    buildForPlatform('web');
    buildForPlatform('ios', 'production');
    buildForPlatform('android', 'production');
    
    log('\n🎉 All builds completed successfully!', 'green');
    log('\nNext steps:', 'yellow');
    log('1. Test the web build locally', 'yellow');
    log('2. Submit iOS build to App Store Connect', 'yellow');
    log('3. Submit Android build to Google Play Console', 'yellow');
  }
}

if (require.main === module) {
  main();
}

module.exports = { buildForPlatform, checkPrerequisites };