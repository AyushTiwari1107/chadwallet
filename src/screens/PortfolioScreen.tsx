import React, {useCallback, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
  Alert,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useWallet} from '../context/WalletContext';
import {useAuth} from '../context/AuthContext';
import {RootStackParamList, TokenBalance} from '../types';
import {formatUsd, formatBalance, shortenAddress} from '../utils/formatters';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function PortfolioScreen() {
  const navigation = useNavigation<NavigationProp>();
  const {logout, user} = useAuth();
  const {
    walletAddress,
    solBalance,
    tokenBalances,
    totalValueUsd,
    isLoadingBalance,
    refreshBalances,
    connectWallet,
    airdrop,
  } = useWallet();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Logout', style: 'destructive', onPress: logout},
    ]);
  };

  const handleTokenPress = useCallback(
    (item: TokenBalance) => {
      navigation.navigate('TokenDetail', {
        address: item.token.address,
        symbol: item.token.symbol,
        name: item.token.name,
      });
    },
    [navigation],
  );

  const renderHeader = () => (
    <View className="px-4 pt-2 pb-4">
      {/* Header with user info and logout */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          {user?.picture ? (
            <Image
              source={{uri: user.picture}}
              className="w-10 h-10 rounded-full mr-3"
            />
          ) : (
            <View className="w-10 h-10 rounded-full bg-chad-green/20 items-center justify-center mr-3">
              <Text className="text-chad-green text-lg font-bold">
                {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </Text>
            </View>
          )}
          <View>
            <Text className="text-chad-text text-lg font-bold">
              {user?.name || 'Portfolio'}
            </Text>
            {user?.email && (
              <Text className="text-chad-text-muted text-xs">{user.email}</Text>
            )}
          </View>
        </View>
        <TouchableOpacity
          className="bg-chad-card border border-chad-border px-4 py-2 rounded-xl"
          onPress={handleLogout}
          activeOpacity={0.7}>
          <Text className="text-chad-red text-xs font-semibold">Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Portfolio value */}
      <View className="bg-chad-card rounded-3xl p-6 border border-chad-border mb-4">
        <Text className="text-chad-text-muted text-sm mb-1">Portfolio Value</Text>
        <Text className="text-chad-text text-4xl font-bold">
          {formatUsd(totalValueUsd)}
        </Text>
        {walletAddress && (
          <View className="flex-row items-center mt-3">
            <View className="w-2 h-2 bg-chad-green rounded-full mr-2" />
            <Text className="text-chad-text-secondary text-xs">
              {shortenAddress(walletAddress, 6)}
            </Text>
          </View>
        )}
      </View>

      {/* Connect wallet or airdrop */}
      {!walletAddress ? (
        <TouchableOpacity
          className="bg-chad-purple py-4 rounded-2xl items-center mb-4"
          onPress={() => {
            // In production, this would open wallet connection flow
            // For testing, connect with a devnet wallet
            connectWallet('');
          }}
          activeOpacity={0.8}>
          <Text className="text-white text-base font-bold">Connect Wallet</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          className="bg-chad-card border border-chad-purple py-3 rounded-2xl items-center mb-4"
          onPress={airdrop}
          activeOpacity={0.8}>
          <Text className="text-chad-purple text-sm font-semibold">
            🪂 Request Devnet Airdrop (2 SOL)
          </Text>
        </TouchableOpacity>
      )}

      {/* Holdings header */}
      <Text className="text-chad-text text-lg font-bold mt-2">Holdings</Text>
    </View>
  );

  const renderBalanceItem = ({item}: {item: TokenBalance}) => (
    <TouchableOpacity
      className="mx-4 mb-2 bg-chad-card rounded-2xl p-4 border border-chad-border flex-row items-center"
      onPress={() => handleTokenPress(item)}
      activeOpacity={0.7}>
      {/* Token icon */}
      <View className="w-10 h-10 bg-chad-border rounded-full items-center justify-center mr-3">
        <Text className="text-lg">
          {item.token.symbol === 'SOL' ? '◎' : '🪙'}
        </Text>
      </View>

      {/* Token info */}
      <View className="flex-1">
        <Text className="text-chad-text text-base font-semibold">
          {item.token.symbol}
        </Text>
        <Text className="text-chad-text-muted text-xs">
          {formatBalance(item.balance)} tokens
        </Text>
      </View>

      {/* Value */}
      <View className="items-end">
        <Text className="text-chad-text text-base font-semibold">
          {formatUsd(item.valueUsd)}
        </Text>
        <Text className="text-chad-text-muted text-xs">
          {formatUsd(item.token.price)} each
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (!walletAddress) {
    return (
      <SafeAreaView className="flex-1 bg-chad-bg">
        <StatusBar barStyle="light-content" />
        <View className="flex-1 justify-center items-center px-8">
          <Text className="text-5xl mb-4">👛</Text>
          <Text className="text-chad-text text-2xl font-bold text-center mb-2">
            Connect Your Wallet
          </Text>
          <Text className="text-chad-text-secondary text-center mb-8">
            Connect your Solana wallet to view your portfolio and trade memecoins
          </Text>
          <TouchableOpacity
            className="bg-chad-purple py-4 px-8 rounded-2xl"
            onPress={() => {
              // Placeholder - will trigger Privy wallet connection
              connectWallet('');
            }}
            activeOpacity={0.8}>
            <Text className="text-white text-base font-bold">
              Connect Wallet
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-chad-bg">
      <StatusBar barStyle="light-content" />
      <FlatList
        data={tokenBalances}
        keyExtractor={item => item.token.address}
        ListHeaderComponent={renderHeader}
        renderItem={renderBalanceItem}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingBalance}
            onRefresh={refreshBalances}
            tintColor="#8B5CF6"
            colors={['#8B5CF6']}
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-12">
            {isLoadingBalance ? (
              <ActivityIndicator size="large" color="#8B5CF6" />
            ) : (
              <>
                <Text className="text-chad-text-muted text-base mb-2">
                  No tokens found
                </Text>
                <Text className="text-chad-text-muted text-sm text-center px-8">
                  Your wallet is empty. Request a devnet airdrop to get started!
                </Text>
              </>
            )}
          </View>
        }
        contentContainerStyle={{paddingBottom: 80}}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating wallet address button */}
      {walletAddress && (
        <TouchableOpacity
          className="absolute bottom-6 right-6 bg-chad-purple rounded-full px-5 py-3 shadow-lg flex-row items-center"
          onPress={() => {
            Alert.alert(
              'Wallet Address',
              walletAddress,
              [{text: 'Copy', onPress: () => {}}, {text: 'OK'}],
            );
          }}
          activeOpacity={0.8}>
          <Text className="text-white text-sm font-semibold">
            💎 {shortenAddress(walletAddress, 4)}
          </Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}
