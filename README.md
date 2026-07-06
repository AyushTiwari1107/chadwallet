# ChadWallet - Memecoin Trading App

A React Native mobile app for trading Solana memecoins, powered by Jupiter swaps.

## Tech Stack

- **React Native** (bare workflow)
- **NativeWind** (Tailwind CSS for React Native)
- **Privy** - Authentication (Google & Apple sign-in) + embedded wallet
- **Solana** - Blockchain
- **Jupiter** - Token swaps
- **Birdeye** - Token market data & trending
- **Codex.io** - Additional token data & charts
- **Alchemy** - Solana RPC provider
- **Supabase** - Backend (user data, favorites)

## Prerequisites

- Node.js >= 18
- React Native CLI
- Xcode (iOS) / Android Studio (Android)
- CocoaPods (iOS)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. iOS setup

```bash
cd ios && pod install && cd ..
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

Required keys:
- **PRIVY_APP_ID** - Get from [privy.io](https://privy.io) dashboard
- **SUPABASE_URL** & **SUPABASE_ANON_KEY** - Get from [supabase.com](https://supabase.com) project
- **BIRDEYE_API_KEY** - Get from [birdeye.so](https://docs.birdeye.so)
- **CODEX_API_KEY** - Get from [codex.io](https://docs.codex.io) (sign up with credit card, skip $1 USDC payment)
- **ALCHEMY_API_KEY** - Get from [alchemy.com](https://www.alchemy.com/rpc-api)

### 4. Supabase schema

Run this SQL in your Supabase SQL editor:

```sql
-- Users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  privy_id TEXT UNIQUE NOT NULL,
  wallet_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Favorite tokens
CREATE TABLE favorite_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_address TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, token_address)
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_tokens ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (true);

CREATE POLICY "Allow insert" ON users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can read own favorites" ON favorite_tokens
  FOR SELECT USING (true);

CREATE POLICY "Users can insert favorites" ON favorite_tokens
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can delete own favorites" ON favorite_tokens
  FOR DELETE USING (true);
```

### 5. Run the app

```bash
# Start Metro
npm start

# iOS
npm run ios

# Android
npm run android
```

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── TokenCard.tsx     # Token list item
│   ├── PriceChart.tsx    # Price chart visualization
│   └── SwapPanel.tsx     # Buy/sell swap interface
├── context/           # React context providers
│   ├── AuthContext.tsx   # Authentication state
│   └── WalletContext.tsx # Wallet & balance state
├── hooks/             # Custom hooks
│   ├── useTokens.ts     # Token data fetching
│   └── useSwap.ts       # Swap execution
├── navigation/        # App navigation
│   └── AppNavigator.tsx
├── screens/           # Screen components
│   ├── AuthScreen.tsx       # Sign in
│   ├── TrendingScreen.tsx   # Trending tokens
│   ├── TokenDetailScreen.tsx # Token details + chart
│   ├── PortfolioScreen.tsx  # User portfolio
│   └── SettingsScreen.tsx   # Settings
├── services/          # API integrations
│   ├── alchemy.ts       # Solana RPC
│   ├── birdeye.ts       # Birdeye market data
│   ├── codex.ts         # Codex.io data
│   ├── jupiter.ts       # Jupiter swaps
│   └── supabase.ts      # Supabase backend
├── types/             # TypeScript types
│   └── index.ts
└── utils/             # Utilities
    ├── constants.ts
    └── formatters.ts
```

## Development Flow

1. Start with **devnet** (default in `.env`)
2. Request SOL airdrop from Portfolio screen
3. Test swaps with devnet tokens
4. Once verified, switch `SOLANA_NETWORK=mainnet-beta` in `.env`

## Features

- [x] Auth via Privy (Google + Apple)
- [x] Trending tokens (top gainers + most traded tabs)
- [x] Token search
- [x] Token details with price chart
- [x] Buy/Sell via Jupiter swaps
- [x] Portfolio view with balances
- [x] Pull-to-refresh on all screens
- [x] External wallet connection support
- [x] Devnet airdrop for testing
- [x] Slippage control
- [x] Dark theme matching ChadWallet

## Switching to Mainnet

1. Update `.env`:
   ```
   SOLANA_NETWORK=mainnet-beta
   ALCHEMY_RPC_URL=https://solana-mainnet.g.alchemy.com/v2/YOUR_KEY
   ```
2. Restart the app
3. Real SOL and tokens will be used for trades

## Deployment

- **Android**: `cd android && ./gradlew assembleRelease`
- **iOS**: Archive in Xcode
- **Testing**: Use [Appetize.io](https://appetize.io) for web-based testing
