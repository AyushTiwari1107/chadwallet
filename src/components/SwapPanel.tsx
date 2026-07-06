import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useSwap} from '../hooks/useSwap';
import {useWallet} from '../context/WalletContext';
import {SOL_MINT} from '../utils/constants';
import {formatUsd} from '../utils/formatters';
import Toast from 'react-native-toast-message';

interface SwapPanelProps {
  tokenAddress: string;
  tokenSymbol: string;
  tokenPrice: number;
  mode: 'buy' | 'sell';
  onClose: () => void;
}

const QUICK_AMOUNTS = [0.1, 0.5, 1.0, 2.0];

export default function SwapPanel({
  tokenAddress,
  tokenSymbol,
  tokenPrice,
  mode,
  onClose,
}: SwapPanelProps) {
  const {walletAddress, solBalance} = useWallet();
  const {
    quote,
    isLoadingQuote,
    isSwapping,
    slippageBps,
    setSlippageBps,
    fetchQuote,
    executeSwap,
  } = useSwap();
  const [amount, setAmount] = useState('');
  const [showSlippage, setShowSlippage] = useState(false);

  const isBuy = mode === 'buy';
  const inputMint = isBuy ? SOL_MINT : tokenAddress;
  const outputMint = isBuy ? tokenAddress : SOL_MINT;
  const inputSymbol = isBuy ? 'SOL' : tokenSymbol;
  const outputSymbol = isBuy ? tokenSymbol : 'SOL';

  // Debounce quote fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      if (amount && parseFloat(amount) > 0) {
        // Convert to smallest unit
        const decimals = isBuy ? 9 : 9; // SOL has 9 decimals
        const rawAmount = Math.floor(
          parseFloat(amount) * Math.pow(10, decimals),
        ).toString();
        fetchQuote(inputMint, outputMint, rawAmount);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [amount, inputMint, outputMint, fetchQuote, isBuy]);

  const handleSwap = async () => {
    if (!walletAddress) {
      Toast.show({
        type: 'error',
        text1: 'Wallet not connected',
        text2: 'Please connect your wallet first',
      });
      return;
    }

    const txid = await executeSwap();
    if (txid) {
      setAmount('');
      onClose();
    }
  };

  const estimatedOutput = quote
    ? parseFloat(quote.outAmount) / Math.pow(10, 9)
    : 0;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View className="mx-4 mb-4 bg-chad-card rounded-2xl border border-chad-border p-4">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-chad-text text-lg font-bold">
            {isBuy ? 'Buy' : 'Sell'} {tokenSymbol}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-chad-text-muted text-lg">✕</Text>
          </TouchableOpacity>
        </View>

        {/* Input amount */}
        <View className="bg-chad-bg rounded-xl p-4 mb-3">
          <Text className="text-chad-text-muted text-xs mb-2">
            You {isBuy ? 'pay' : 'sell'}
          </Text>
          <View className="flex-row items-center">
            <TextInput
              className="flex-1 text-chad-text text-2xl font-bold"
              placeholder="0.00"
              placeholderTextColor="#6B7280"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              autoFocus
            />
            <Text className="text-chad-text-secondary text-base font-semibold ml-2">
              {inputSymbol}
            </Text>
          </View>
          {isBuy && (
            <Text className="text-chad-text-muted text-xs mt-1">
              Balance: {solBalance.toFixed(4)} SOL
            </Text>
          )}
        </View>

        {/* Quick amounts */}
        {isBuy && (
          <View className="flex-row space-x-2 mb-3">
            {QUICK_AMOUNTS.map(qa => (
              <TouchableOpacity
                key={qa}
                className="flex-1 bg-chad-bg rounded-lg py-2 items-center mr-2"
                onPress={() => setAmount(qa.toString())}>
                <Text className="text-chad-text-secondary text-xs font-semibold">
                  {qa} SOL
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Arrow */}
        <View className="items-center my-2">
          <Text className="text-chad-text-muted text-lg">↓</Text>
        </View>

        {/* Output estimate */}
        <View className="bg-chad-bg rounded-xl p-4 mb-4">
          <Text className="text-chad-text-muted text-xs mb-2">
            You receive (estimated)
          </Text>
          <View className="flex-row items-center">
            {isLoadingQuote ? (
              <ActivityIndicator size="small" color="#8B5CF6" />
            ) : (
              <Text className="flex-1 text-chad-text text-2xl font-bold">
                {estimatedOutput > 0 ? estimatedOutput.toFixed(6) : '0.00'}
              </Text>
            )}
            <Text className="text-chad-text-secondary text-base font-semibold ml-2">
              {outputSymbol}
            </Text>
          </View>
          {quote && (
            <Text className="text-chad-text-muted text-xs mt-1">
              Price impact: {quote.priceImpactPct?.toFixed(4) || '0'}%
            </Text>
          )}
        </View>

        {/* Slippage */}
        <TouchableOpacity
          className="flex-row items-center justify-between mb-4"
          onPress={() => setShowSlippage(!showSlippage)}>
          <Text className="text-chad-text-muted text-xs">Slippage tolerance</Text>
          <Text className="text-chad-text-secondary text-xs font-semibold">
            {(slippageBps / 100).toFixed(1)}%
          </Text>
        </TouchableOpacity>

        {showSlippage && (
          <View className="flex-row space-x-2 mb-4">
            {[50, 100, 200, 500].map(bps => (
              <TouchableOpacity
                key={bps}
                className={`flex-1 py-2 rounded-lg items-center mr-2 ${
                  slippageBps === bps ? 'bg-chad-purple' : 'bg-chad-bg'
                }`}
                onPress={() => setSlippageBps(bps)}>
                <Text
                  className={`text-xs font-semibold ${
                    slippageBps === bps ? 'text-white' : 'text-chad-text-muted'
                  }`}>
                  {(bps / 100).toFixed(1)}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Swap button */}
        <TouchableOpacity
          className={`py-4 rounded-2xl items-center ${
            isBuy ? 'bg-chad-green' : 'bg-chad-red'
          } ${(!amount || isSwapping) && 'opacity-50'}`}
          onPress={handleSwap}
          disabled={!amount || isSwapping || isLoadingQuote}
          activeOpacity={0.8}>
          {isSwapping ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-base font-bold">
              {isBuy ? 'Buy' : 'Sell'} {tokenSymbol}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
