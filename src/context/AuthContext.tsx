import React, {createContext, useContext, useState, useEffect, useCallback} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {upsertUser} from '../services/supabase';
import {GOOGLE_OAUTH_CONFIG, areGoogleCredentialsConfigured} from '../config/googleAuth';

// Check if Google credentials are properly configured
const isGoogleConfigured = areGoogleCredentialsConfigured();

// Safely complete auth session for web browser redirect
try {
  const WebBrowser = require('expo-web-browser');
  WebBrowser.maybeCompleteAuthSession();
} catch (e) {
  console.warn('WebBrowser auth session completion failed:', e);
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: ChadUser | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isGoogleReady: boolean;
}

interface ChadUser {
  id: string;
  email?: string;
  name?: string;
  picture?: string;
  walletAddress?: string;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  loginWithGoogle: async () => {},
  logout: async () => {},
  isGoogleReady: false,
});

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<ChadUser | null>(null);

  // Initialize Google OAuth only if configured
  useEffect(() => {
    if (isGoogleConfigured) {
      const initGoogleAuth = async () => {
        try {
          const Google = await import('expo-auth-session/providers/google');
          // Note: useAuthRequest is a hook and can't be called dynamically
          // We'll use makeRedirectUri and AuthSession directly for configured case
          console.log('Google OAuth credentials are configured');
        } catch (error) {
          console.warn('Failed to initialize Google auth:', error);
        }
      };
      initGoogleAuth();
    } else {
      console.log('Google OAuth not configured - using demo mode');
    }
  }, []);

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('chad_user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error checking session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchGoogleUserInfo = async (accessToken: string) => {
    try {
      setIsLoading(true);
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: {Authorization: `Bearer ${accessToken}`},
      });
      const userInfo = await res.json();

      const chadUser: ChadUser = {
        id: `google_${userInfo.id}`,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        walletAddress: undefined,
      };

      await AsyncStorage.setItem('chad_user', JSON.stringify(chadUser));
      setUser(chadUser);
      setIsAuthenticated(true);

      // Upsert user in Supabase
      try {
        await upsertUser(chadUser.id, chadUser.walletAddress);
      } catch (e) {
        console.warn('Supabase upsert failed:', e);
      }
    } catch (error) {
      console.error('Error fetching Google user info:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = useCallback(async () => {
    try {
      if (isGoogleConfigured) {
        // Real Google OAuth - dynamically import and use
        const Google = await import('expo-auth-session/providers/google');
        const {makeRedirectUri} = await import('expo-auth-session');
        const AuthSession = await import('expo-auth-session');

        const redirectUri = makeRedirectUri({
          scheme: 'chadwallet',
        });

        const discovery = {
          authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
          tokenEndpoint: 'https://oauth2.googleapis.com/token',
          revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
        };

        const authRequest = new AuthSession.AuthRequest({
          clientId: GOOGLE_OAUTH_CONFIG.WEB_CLIENT_ID,
          scopes: ['profile', 'email'],
          redirectUri,
        });

        const result = await authRequest.promptAsync(discovery);

        if (result.type === 'success' && result.authentication?.accessToken) {
          await fetchGoogleUserInfo(result.authentication.accessToken);
        }
      } else {
        // Demo mode - create mock user for testing
        console.log('Using demo login mode');
        setIsLoading(true);

        const demoUser: ChadUser = {
          id: `demo_${Date.now()}`,
          email: 'demo@chadwallet.xyz',
          name: 'Demo User',
          picture: undefined,
          walletAddress: undefined,
        };

        await AsyncStorage.setItem('chad_user', JSON.stringify(demoUser));
        setUser(demoUser);
        setIsAuthenticated(true);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem('chad_user');
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        loginWithGoogle,
        logout,
        isGoogleReady: true, // Always ready - uses demo mode if not configured
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
