import {useState, useCallback} from 'react';
import {getSwapQuote, getSwapTransaction} from '../services/jupiter';
import {sendTransaction} from '../services/alchemy';
import {SOL_MINT, DEFAULT_SLIPPAGE_BPS} from '../utils/constants';
import {SwapQuote} from '../types';
import {useWallet} from '../context/WalletContext';
import Toast from 'react-native-toast-message';
import {Buffer} from 'buffer';

export function useSwap() {
  const {walletAddress, refreshBalances} = useWallet();
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const [slippageBps, setSlippageBps] = useState(DEFAULT_SLIPPAGE_BPS);

  /**
   * Get a swap quote
   */
  const fetchQuote = useCallback(
    async (
      inputMint: string,
      outputMint: string,
      amount: string,
    ) => {
      if (!amount || amount === '0') {
        setQuote(null);
        return;
      }

      setIsLoadingQuote(true);
      try {
        const result = await getSwapQuote(
          inputMint,
          outputMint,
          amount,
          slippageBps,
        );
        setQuote(result);
      } catch (error) {
        console.error('Quote error:', error);
        setQuote(null);
      } finally {
        setIsLoadingQuote(false);
      }
    },
    [slippageBps],
  );

  /**
   * Execute a swap
   */
  const executeSwap = useCallback(async (): Promise<string | null> => {
    if (!quote || !walletAddress) {
      Toast.show({
        type: 'error',
        text1: 'Cannot execute swap',
        text2: !walletAddress ? 'Connect your wallet first' : 'No quote available',
      });
      return null;
    }

    setIsSwapping(true);
    try {
      // Get the swap transaction
      const swapTx = await getSwapTransaction(quote, walletAddress);
      if (!swapTx) {
        throw new Error('Failed to get swap transaction');
      }

      // Deserialize and sign the transaction
      // In production, this would use the Privy embedded wallet to sign
      const txBuffer = Buffer.from(swapTx.swapTransaction, 'base64');

      // Send the transaction
      const txid = await sendTransaction(txBuffer);

      Toast.show({
        type: 'success',
        text1: 'Swap successful!',
        text2: `Transaction: ${txid.slice(0, 8)}...`,
      });

      // Refresh balances after swap
      await refreshBalances();

      return txid;
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Swap failed',
        text2: error.message || 'Unknown error',
      });
      return null;
    } finally {
      setIsSwapping(false);
    }
  }, [quote, walletAddress, refreshBalances]);

  /**
   * Quick buy with SOL
   */
  const buyWithSol = useCallback(
    async (tokenMint: string, solAmount: number) => {
      const lamports = Math.floor(solAmount * 1_000_000_000).toString();
      await fetchQuote(SOL_MINT, tokenMint, lamports);
    },
    [fetchQuote],
  );

  /**
   * Quick sell to SOL
   */
  const sellToSol = useCallback(
    async (tokenMint: string, tokenAmount: string) => {
      await fetchQuote(tokenMint, SOL_MINT, tokenAmount);
    },
    [fetchQuote],
  );

  return {
    quote,
    isLoadingQuote,
    isSwapping,
    slippageBps,
    setSlippageBps,
    fetchQuote,
    executeSwap,
    buyWithSol,
    sellToSol,
  };
}
