import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import Toast from 'react-native-toast-message';

export default function AuthScreen() {
  const {loginWithGoogle, isGoogleReady} = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleGoogleLogin = async () => {
    if (!isGoogleReady) {
      Toast.show({
        type: 'info',
        text1: 'Loading...',
        text2: 'Google Sign-In is initializing',
      });
      return;
    }
    
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: error.message || 'Please try again',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-chad-bg">
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <View className="flex-1 justify-center items-center px-8">
        {/* Logo and branding */}
        <View className="items-center mb-16">
          <Image
            source={require('../../assets/images/logo-dark.png')}
            className="w-24 h-24 rounded-3xl mb-6"
            resizeMode="contain"
          />
          <Text className="text-chad-text text-4xl font-bold tracking-tight">
            ChadWallet
          </Text>
          <Text className="text-chad-text-secondary text-base mt-3 text-center">
            The #1 Memecoin Trading App on Solana
          </Text>
        </View>

        {/* Login buttons */}
        <View className="w-full space-y-4">
          {/* Google sign in */}
          <TouchableOpacity
            className={`w-full bg-white rounded-2xl py-4 px-6 flex-row items-center justify-center ${
              !isGoogleReady ? 'opacity-70' : ''
            }`}
            onPress={handleGoogleLogin}
            disabled={isLoggingIn}
            activeOpacity={0.8}>
            {isLoggingIn ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Image
                  source={{uri: 'https://www.google.com/favicon.ico'}}
                  className="w-5 h-5 mr-3"
                  resizeMode="contain"
                />
                <Text className="text-black text-base font-semibold">
                  Continue with Google
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Email sign in - disabled for now */}
          <TouchableOpacity
            className="w-full bg-chad-card border border-chad-border rounded-2xl py-4 px-6 flex-row items-center justify-center mt-4 opacity-50"
            disabled={true}
            activeOpacity={0.8}>
            <Text className="text-lg mr-3">✉️</Text>
            <Text className="text-chad-text text-base font-semibold">
              Continue with Email (Coming Soon)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View className="absolute bottom-8 items-center">
          <Text className="text-chad-text-muted text-xs text-center">
            By continuing, you agree to our Terms of Service{'\n'}and Privacy
            Policy
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
