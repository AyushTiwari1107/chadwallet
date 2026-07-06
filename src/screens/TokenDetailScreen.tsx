import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRoute, useNavigation} from '@react-navigation/native';
import {NativeStackRouteProp} from '@react-navigation/native-stack';
import {useTokenDetail} from '../hooks/useTokens';
import {useSwap} from '../hooks/useSwap';
import {useWallet} from '../context/WalletContext';
import {RootStackParamList, TimeFrame} from '../types';
import {formatUsd, formatPercent, formatNumber} from '../utils/formatters';
import PriceChart from '../components/PriceChart';
import SwapPanel from '../components/SwapPanel';

type RouteProp = NativeStackRouteProp<RootStackParamList, 'TokenDetail'>;

const TIME_FRAMES: TimeFrame[] = ['5m', '15m', '1h', '4h', '1d', '1w'];

export default function TokenDetailScreen() {
  const route = useRoute<RouteProp>();
  const navigation = useNavigation();
  const {address, symbol, name} = route.params;
  const {token, priceHistory, timeFrame, setTimeFrame, isLoading, error, refresh} =
    useTokenDetail(address);
  const {walletAddress, solBalance} = useWallet();
  const [showSwap, setShowSwap] = useState(false);
  const [swapMode, setSwapMode] = useState<'buy' | 'sell'>('buy');

  // Set header title
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: `${symbol}`,
    });
  }, [navigation, symbol]);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-chad-bg">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text className="text-chad-text-secondary mt-3">Loading {symbol}...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !token) {
    return (
      <SafeAreaView className="flex-1 bg-chad-bg">
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-chad-text-muted text-lg mb-4">
            {error || 'Token not found'}
          </Text>
          <TouchableOpacity
            className="bg-chad-purple px-6 py-3 rounded-xl"
            onPress={refresh}>
            <Text className="text-white font-semibold">Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isPositive = token.priceChange24h >= 0;

  return (
    <View className="flex-1 bg-chad-bg">
      <StatusBar barStyle="light-content" />
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refresh}
            tintColor="#8B5CF6"
          />
        }
        showsVerticalScrollIndicator={false}>
        {/* Token header */}
        <View className="px-4 pt-4 pb-2">
          <View className="flex-row items-center mb-2">
            <View className="w-10 h-10 bg-chad-card rounded-full items-center justify-center mr-3">
              <Text className="text-lg">🪙</Text>
            </View>
            <View className="flex-1">
              <Text className="text-chad-text text-xl font-bold">{token.name}</Text>
              <Text className="text-chad-text-muted text-sm">{token.symbol}</Text>
            </View>
          </View>

          {/* Price */}
          <View className="mt-2">
            <Text className="text-chad-text text-3xl font-bold">
              {formatUsd(token.price)}
            </Text>
            <Text
              className={`text-base font-semibold mt-1 ${
                isPositive ? 'text-chad-green' : 'text-chad-red'
              }`}>
              {formatPercent(token.priceChange24h)} (24h)
            </Text>
          </View>
        </View>

        {/* Chart */}
        <View className="px-4 mt-4">
          <PriceChart data={priceHistory} isPositive={isPositive} />

          {/* Time frame selector */}
          <View className="flex-row justify-between mt-3 bg-chad-card rounded-xl p-1">
            {TIME_FRAMES.map(tf => (
              <TouchableOpacity
                key={tf}
                className={`px-3 py-2 rounded-lg ${
                  timeFrame === tf ? 'bg-chad-purple' : ''
                }`}
                onPress={() => setTimeFrame(tf)}>
                <Text
                  className={`text-xs font-semibold ${
                    timeFrame === tf ? 'text-white' : 'text-chad-text-muted'
                  }`}>
                  {tf.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Stats */}
        <View className="px-4 mt-6">
          <Text className="text-chad-text text-lg font-bold mb-3">Stats</Text>
          <View className="bg-chad-card rounded-2xl p-4 border border-chad-border">
            <StatRow label="Market Cap" value={formatUsd(token.marketCap || 0)} />
            <StatRow label="24h Volume" value={formatUsd(token.volume24h)} />
            <StatRow label="Liquidity" value={formatUsd(token.liquidity || 0)} />
            <StatRow
              label="24h Change"
              value={formatPercent(token.priceChange24h)}
              valueColor={isPositive ? 'text-chad-green' : 'text-chad-red'}
              isLast
            />
          </View>
        </View>

        {/* Contract address */}
        <View className="px-4 mt-4 mb-6">
          <View className="bg-chad-card rounded-2xl p-4 border border-chad-border">
            <Text className="text-chad-text-muted text-xs mb-1">Contract</Text>
            <Text className="text-chad-text-secondary text-xs font-mono" numberOfLines={1}>
              {address}
            </Text>
          </View>
        </View>

        {/* Swap panel */}
        {showSwap && (
          <SwapPanel
            tokenAddress={address}
            tokenSymbol={symbol}
            tokenPrice={token.price}
            mode={swapMode}
            onClose={() => setShowSwap(false)}
          />
        )}

        <View className="h-24" />
      </ScrollView>

      {/* Buy/Sell buttons - fixed at bottom */}
      <View className="absolute bottom-0 left-0 right-0 bg-chad-bg border-t border-chad-border px-4 py-4 pb-8">
        <View className="flex-row space-x-3">
          <TouchableOpacity
            className="flex-1 bg-chad-green py-4 rounded-2xl items-center"
            onPress={() => {
              setSwapMode('buy');
              setShowSwap(true);
            }}
            activeOpacity={0.8}>
            <Text className="text-white text-base font-bold">Buy</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 bg-chad-red py-4 rounded-2xl items-center ml-3"
            onPress={() => {
              setSwapMode('sell');
              setShowSwap(true);
            }}
            activeOpacity={0.8}>
            <Text className="text-white text-base font-bold">Sell</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function StatRow({
  label,
  value,
  valueColor = 'text-chad-text',
  isLast = false,
}: {
  label: string;
  value: string;
  valueColor?: string;
  isLast?: boolean;
}) {
  return (
    <View
      className={`flex-row justify-between items-center py-3 ${
        !isLast ? 'border-b border-chad-border' : ''
      }`}>
      <Text className="text-chad-text-muted text-sm">{label}</Text>
      <Text className={`${valueColor} text-sm font-semibold`}>{value}</Text>
    </View>
  );
}
