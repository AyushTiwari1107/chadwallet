import React from 'react';
import {PRIVY_APP_ID} from '@env';

/**
 * Privy configuration wrapper
 * 
 * In production, wrap your app with PrivyProvider:
 * 
 * import { PrivyProvider } from '@privy-io/react-native-auth';
 * 
 * <PrivyProvider appId={PRIVY_APP_ID} config={{
 *   loginMethods: ['google', 'apple'],
 *   embeddedWallets: {
 *     createOnLogin: 'all-users',
 *     networkId: 'solana',
 *   },
 * }}>
 *   <App />
 * </PrivyProvider>
 * 
 * The AuthContext uses AsyncStorage as a placeholder until
 * PRIVY_APP_ID is configured. Once configured, replace the
 * mock login flow in AuthContext with:
 * 
 * const { login, logout, user, ready } = usePrivy();
 * const { wallets } = useSolanaWallets();
 */

export const PRIVY_CONFIG = {
  appId: PRIVY_APP_ID || '',
  loginMethods: ['google', 'apple'] as const,
  embeddedWallets: {
    createOnLogin: 'all-users' as const,
    networkId: 'solana',
  },
};

export function isPrivyConfigured(): boolean {
  return !!PRIVY_APP_ID && PRIVY_APP_ID !== 'your_privy_app_id_here';
}
