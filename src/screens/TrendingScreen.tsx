import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
  TextInput,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useTrendingTokens} from '../hooks/useTokens';
import {Token, RootStackParamList} from '../types';
import {formatUsd, formatPercent, formatNumber} from '../utils/formatters';
import TokenCard from '../components/TokenCard';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function TrendingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<'gainers' | 'volume'>('gainers');
  const [searchQuery, setSearchQuery] = useState('');
  const {tokens, isLoading, isRefreshing, error, refresh} =
    useTrendingTokens(activeTab);

  const filteredTokens = searchQuery
    ? tokens.filter(
        t =>
          t.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : tokens;

  const handleTokenPress = useCallback(
    (token: Token) => {
      navigation.navigate('TokenDetail', {
        address: token.address,
        symbol: token.symbol,
        name: token.name,
      });
    },
    [navigation],
  );

  const renderHeader = () => (
    <View className="px-4 pt-2 pb-3">
      {/* Title with logo */}
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <Image
            source={require('../../assets/images/logo-dark.png')}
            style={{width: 32, height: 32, borderRadius: 8, marginRight: 10}}
            resizeMode="contain"
          />
          <Text className="text-chad-text text-2xl font-bold">Discover</Text>
        </View>
        <View className="flex-row items-center bg-chad-green/20 px-3 py-1 rounded-full">
          <View className="w-2 h-2 bg-chad-green rounded-full mr-1.5" />
          <Text className="text-chad-green text-xs font-semibold">Live</Text>
        </View>
      </View>

      {/* Search bar */}
      <View className="bg-chad-card border border-chad-border rounded-xl px-4 py-3 mb-4 flex-row items-center">
        <Text className="text-chad-text-muted mr-2">🔍</Text>
        <TextInput
          className="text-chad-text text-sm flex-1"
          placeholder="Search tokens..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Tabs */}
      <View className="flex-row bg-chad-card rounded-xl p-1 mb-2">
        <TouchableOpacity
          className={`flex-1 py-2.5 rounded-lg items-center ${
            activeTab === 'gainers' ? 'bg-chad-purple' : ''
          }`}
          onPress={() => setActiveTab('gainers')}
          activeOpacity={0.7}>
          <Text
            className={`text-sm font-semibold ${
              activeTab === 'gainers' ? 'text-white' : 'text-chad-text-muted'
            }`}>
            🚀 Top Gainers
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-2.5 rounded-lg items-center ${
            activeTab === 'volume' ? 'bg-chad-purple' : ''
          }`}
          onPress={() => setActiveTab('volume')}
          activeOpacity={0.7}>
          <Text
            className={`text-sm font-semibold ${
              activeTab === 'volume' ? 'text-white' : 'text-chad-text-muted'
            }`}>
            📊 Most Traded
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading && !isRefreshing) {
    return (
      <SafeAreaView className="flex-1 bg-chad-bg">
        <StatusBar barStyle="light-content" />
        {renderHeader()}
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text className="text-chad-text-secondary mt-3">
            Loading trending tokens...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-chad-bg">
      <StatusBar barStyle="light-content" />
      <FlatList
        data={filteredTokens}
        keyExtractor={item => item.address}
        ListHeaderComponent={renderHeader}
        renderItem={({item, index}) => (
          <TokenCard
            token={item}
            rank={index + 1}
            onPress={() => handleTokenPress(item)}
            showVolume={activeTab === 'volume'}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor="#8B5CF6"
            colors={['#8B5CF6']}
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Text className="text-chad-text-muted text-base">
              {error || 'No tokens found'}
            </Text>
            <TouchableOpacity
              className="mt-4 bg-chad-purple px-6 py-2 rounded-lg"
              onPress={refresh}>
              <Text className="text-white font-semibold">Retry</Text>
            </TouchableOpacity>
          </View>
        }
        contentContainerStyle={{paddingBottom: 20}}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
