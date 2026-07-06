// Token types
export interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  marketCap?: number;
  liquidity?: number;
}

export interface TokenBalance {
  token: Token;
  balance: number;
  valueUsd: number;
}

export interface PricePoint {
  timestamp: number;
  price: number;
}

export interface TokenDetail extends Token {
  priceHistory: PricePoint[];
  holders?: number;
  supply?: number;
  description?: string;
  website?: string;
  twitter?: string;
  telegram?: string;
}

// Swap types
export interface SwapQuote {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  priceImpactPct: number;
  routePlan: RoutePlan[];
  slippageBps: number;
}

export interface RoutePlan {
  swapInfo: {
    ammKey: string;
    label: string;
    inputMint: string;
    outputMint: string;
    inAmount: string;
    outAmount: string;
    feeAmount: string;
    feeMint: string;
  };
  percent: number;
}

export interface SwapTransaction {
  swapTransaction: string;
  lastValidBlockHeight: number;
  prioritizationFeeLamports: number;
}

// User types
export interface User {
  id: string;
  privyId: string;
  walletAddress?: string;
  createdAt: string;
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  TokenDetail: {address: string; symbol: string; name: string};
};

export type MainTabParamList = {
  Trending: undefined;
  Portfolio: undefined;
};

// Chart timeframe
export type TimeFrame = '5m' | '15m' | '1h' | '4h' | '1d' | '1w';
