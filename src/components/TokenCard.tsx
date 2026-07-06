import React from 'react';
import {View, Text, TouchableOpacity, Image} from 'react-native';
import {Token} from '../types';
import {formatUsd, formatPercent, formatNumber} from '../utils/formatters';

interface TokenCardProps {
  token: Token;
  rank: number;
  onPress: () => void;
  showVolume?: boolean;
}

export default function TokenCard({token, rank, onPress, showVolume}: TokenCardProps) {
  const isPositive = token.priceChange24h >= 0;

  return (
    <TouchableOpacity
      className="mx-4 mb-2 bg-chad-card rounded-2xl p-4 border border-chad-border flex-row items-center"
      onPress={onPress}
      activeOpacity={0.7}>
      {/* Rank */}
      <View className="w-7 items-center mr-3">
        <Text className="text-chad-text-muted text-xs font-semibold">
          {rank}
        </Text>
      </View>

      {/* Token icon */}
      <View className="w-10 h-10 bg-chad-border rounded-full items-center justify-center mr-3 overflow-hidden">
        {token.logoURI ? (
          <Image
            source={{uri: token.logoURI}}
            className="w-10 h-10 rounded-full"
            resizeMode="cover"
          />
        ) : (
          <Text className="text-lg">🪙</Text>
        )}
      </View>

      {/* Token info */}
      <View className="flex-1 mr-3">
        <Text className="text-chad-text text-base font-semibold" numberOfLines={1}>
          {token.symbol}
        </Text>
        <Text className="text-chad-text-muted text-xs" numberOfLines={1}>
          {token.name}
        </Text>
      </View>

      {/* Price and change */}
      <View className="items-end">
        <Text className="text-chad-text text-sm font-semibold">
          {formatUsd(token.price)}
        </Text>
        {showVolume ? (
          <Text className="text-chad-text-muted text-xs mt-0.5">
            Vol: {formatNumber(token.volume24h)}
          </Text>
        ) : (
          <View
            className={`mt-1 px-2 py-0.5 rounded-md ${
              isPositive ? 'bg-chad-green/20' : 'bg-chad-red/20'
            }`}>
            <Text
              className={`text-xs font-semibold ${
                isPositive ? 'text-chad-green' : 'text-chad-red'
              }`}>
              {formatPercent(token.priceChange24h)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
