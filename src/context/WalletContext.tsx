import React, {createContext, useContext, useState, useCallback, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getSolBalance, getTokenAccounts, requestAirdrop} from '../services/alchemy';
import {getTokenPrices} from '../services/birdeye';
import {TokenBalance} from '../types';
import {SOL_MINT} from '../utils/constants';
import {useAuth} from './AuthContext';

interface WalletContextType {
  walletAddress: string | null;
  solBalance: number;
  tokenBalances: TokenBalance[];
  totalValueUsd: number;
  isLoadingBalance: boolean;
  connectWallet: (address: string) => Promise<void>;
  disconnectWallet: () => Promise<void>;
  refreshBalances: () => Promise<void>;
  airdrop: () => Promise<boolean>;
}

const WalletContext = createContext<WalletContextType>({
  walletAddress: null,
  solBalance: 0,
  tokenBalances: [],
  totalValueUsd: 0,
  isLoadingBalance: false,
  connectWallet: async () => {},
  disconnectWallet: async () => {},
  refreshBalances: async () => {},
  airdrop: async () => false,
});

export function WalletProvider({children}: {children: React.ReactNode}) {
  const {user} = useAuth();
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [solBalance, setSolBalance] = useState(0);
  const [tokenBalances, setTokenBalances] = useState<TokenBalance[]>([]);
  const [totalValueUsd, setTotalValueUsd] = useState(0);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);

  // Load saved wallet on mount
  useEffect(() => {
    loadSavedWallet();
  }, [user]);

  const loadSavedWallet = async () => {
    try {
      const saved = await AsyncStorage.getItem('wallet_address');
      if (saved) {
        setWalletAddress(saved);
      }
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };

  // Refresh balances when wallet changes
  useEffect(() => {
    if (walletAddress) {
      refreshBalances();
    }
  }, [walletAddress]);

  const connectWallet = useCallback(async (address: string) => {
    setWalletAddress(address);
    await AsyncStorage.setItem('wallet_address', address);
  }, []);

  const disconnectWallet = useCallback(async () => {
    setWalletAddress(null);
    setSolBalance(0);
    setTokenBalances([]);
    setTotalValueUsd(0);
    await AsyncStorage.removeItem('wallet_address');
  }, []);

  const refreshBalances = useCallback(async () => {
    if (!walletAddress) return;

    setIsLoadingBalance(true);
    try {
      // Get SOL balance
      const sol = await getSolBalance(walletAddress);
      setSolBalance(sol);

      // Get token accounts
      const accounts = await getTokenAccounts(walletAddress);

      // Get prices for all tokens
      const mints = accounts.map(a => a.mint);
      const prices = await getTokenPrices([SOL_MINT, ...mints]);

      // Calculate SOL value
      const solPrice = prices[SOL_MINT] || 0;
      const solValue = sol * solPrice;

      // Build token balances
      const balances: TokenBalance[] = [
        {
          token: {
            address: SOL_MINT,
            symbol: 'SOL',
            name: 'Solana',
            decimals: 9,
            price: solPrice,
            priceChange24h: 0,
            volume24h: 0,
            logoURI: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png',
          },
          balance: sol,
          valueUsd: solValue,
        },
      ];

      for (const account of accounts) {
        if (account.balance > 0) {
          const price = prices[account.mint] || 0;
          balances.push({
            token: {
              address: account.mint,
              symbol: 'TOKEN',
              name: account.mint.slice(0, 8),
              decimals: account.decimals,
              price,
              priceChange24h: 0,
              volume24h: 0,
            },
            balance: account.balance,
            valueUsd: account.balance * price,
          });
        }
      }

      // Sort by value descending
      balances.sort((a, b) => b.valueUsd - a.valueUsd);
      setTokenBalances(balances);

      // Calculate total
      const total = balances.reduce((sum, b) => sum + b.valueUsd, 0);
      setTotalValueUsd(total);
    } catch (error) {
      console.error('Error refreshing balances:', error);
    } finally {
      setIsLoadingBalance(false);
    }
  }, [walletAddress]);

  const airdrop = useCallback(async (): Promise<boolean> => {
    if (!walletAddress) return false;
    const success = await requestAirdrop(walletAddress);
    if (success) {
      await refreshBalances();
    }
    return success;
  }, [walletAddress, refreshBalances]);

  return (
    <WalletContext.Provider
      value={{
        walletAddress,
        solBalance,
        tokenBalances,
        totalValueUsd,
        isLoadingBalance,
        connectWallet,
        disconnectWallet,
        refreshBalances,
        airdrop,
      }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
