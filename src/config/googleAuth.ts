/**
 * Google OAuth Configuration for ChadWallet
 * 
 * To set up Google Sign-In, you need to create OAuth 2.0 credentials
 * in the Google Cloud Console.
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Go to https://console.cloud.google.com/apis/credentials
 * 
 * 2. Create a new project (or select existing one)
 * 
 * 3. Configure OAuth consent screen:
 *    - Go to "OAuth consent screen" in the sidebar
 *    - Select "External" user type
 *    - Fill in app name: "ChadWallet"
 *    - Add your email as developer contact
 *    - Add scopes: email, profile, openid
 *    - Save and continue
 * 
 * 4. Create OAuth Client IDs:
 * 
 *    a) For Expo Go (Testing):
 *       - Click "Create Credentials" > "OAuth client ID"
 *       - Application type: "Web application"
 *       - Name: "ChadWallet Expo"
 *       - Authorized redirect URIs: https://auth.expo.io/@YOUR_EXPO_USERNAME/ChadWallet
 *       - Copy the Client ID to EXPO_CLIENT_ID below
 * 
 *    b) For Android:
 *       - Click "Create Credentials" > "OAuth client ID"
 *       - Application type: "Android"
 *       - Name: "ChadWallet Android"
 *       - Package name: xyz.chadwallet.www
 *       - SHA-1 fingerprint: Get it by running:
 *         cd android && ./gradlew signingReport
 *       - Copy the Client ID to ANDROID_CLIENT_ID below
 * 
 *    c) For iOS:
 *       - Click "Create Credentials" > "OAuth client ID"
 *       - Application type: "iOS"
 *       - Name: "ChadWallet iOS"
 *       - Bundle ID: xyz.chadwallet.www
 *       - Copy the Client ID to IOS_CLIENT_ID below
 * 
 *    d) For Web (needed for user info API):
 *       - Use the same Web application client from step (a)
 *       - Copy to WEB_CLIENT_ID below
 * 
 * 5. Enable the Google+ API (for user profile access):
 *    - Go to "APIs & Services" > "Library"
 *    - Search for "Google+ API" or "Google People API"
 *    - Enable it
 * 
 * 6. Replace the placeholder values below with your actual client IDs
 */

export const GOOGLE_OAUTH_CONFIG = {
  // For testing with Expo Go - Web application type
  // Redirect URI: https://auth.expo.io/@YOUR_EXPO_USERNAME/ChadWallet
  EXPO_CLIENT_ID: 'YOUR_EXPO_CLIENT_ID.apps.googleusercontent.com',

  // For production Android builds
  // Package name: xyz.chadwallet.www
  // Get SHA-1: cd android && ./gradlew signingReport
  ANDROID_CLIENT_ID: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',

  // For production iOS builds
  // Bundle ID: xyz.chadwallet.www
  IOS_CLIENT_ID: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',

  // Web client ID (used for getting user info)
  WEB_CLIENT_ID: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
};

// Check if credentials are configured
export function areGoogleCredentialsConfigured(): boolean {
  return (
    !GOOGLE_OAUTH_CONFIG.EXPO_CLIENT_ID.includes('YOUR_') &&
    !GOOGLE_OAUTH_CONFIG.WEB_CLIENT_ID.includes('YOUR_')
  );
}

// Get the appropriate client ID based on platform
export function getGoogleClientIds() {
  return {
    expoClientId: GOOGLE_OAUTH_CONFIG.EXPO_CLIENT_ID,
    androidClientId: GOOGLE_OAUTH_CONFIG.ANDROID_CLIENT_ID,
    iosClientId: GOOGLE_OAUTH_CONFIG.IOS_CLIENT_ID,
    webClientId: GOOGLE_OAUTH_CONFIG.WEB_CLIENT_ID,
  };
}
