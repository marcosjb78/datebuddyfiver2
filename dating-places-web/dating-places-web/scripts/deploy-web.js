#!/usr/bin/env node

/**
 * Web Deployment Script for Dating Places
 * 
 * This script handles deploying the web version to Netlify
 */

const { execSync } = require('child_process');
const fs = require('fs');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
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
  
  // Check if dist directory exists
  if (!fs.existsSync('dist')) {
    log('❌ dist directory not found', 'red');
    log('Please run the build script first: npm run build:web', 'yellow');
    process.exit(1);
  }
  
  // Check if Netlify CLI is installed
  try {
    execSync('netlify --version', { stdio: 'pipe' });
    log('✅ Netlify CLI is installed', 'green');
  } catch (error) {
    log('❌ Netlify CLI not found', 'red');
    log('Please install Netlify CLI: npm install -g netlify-cli', 'yellow');
    process.exit(1);
  }
}

function deployToNetlify() {
  log('\n🚀 Deploying to Netlify...', 'cyan');
  
  // Check if already linked to a Netlify site
  try {
    execSync('netlify status', { stdio: 'pipe' });
    log('✅ Site is linked to Netlify', 'green');
  } catch (error) {
    log('⚠️ Site not linked to Netlify, linking now...', 'yellow');
    execCommand('netlify link', 'Linking to Netlify site');
  }
  
  // Deploy to production
  execCommand('netlify deploy --prod --dir=dist', 'Deploying to production');
  
  log('\n🎉 Deployment completed successfully!', 'green');
  log('Your app is now live at: https://datingplaces.1tr.app', 'cyan');
}

function main() {
  log('🌐 Dating Places Web Deployment Script', 'bright');
  log('===================================', 'bright');
  
  checkPrerequisites();
  deployToNetlify();
}

if (require.main === module) {
  main();
}

module.exports = { deployToNetlify, checkPrerequisites };