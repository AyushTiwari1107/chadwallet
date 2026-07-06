import {useState, useEffect, useCallback} from 'react';
import {Token, TimeFrame} from '../types';
import {getTrendingTokens, getTokenOverview, getTokenPriceHistory} from '../services/birdeye';
import {TRENDING_REFRESH_INTERVAL} from '../utils/constants';

/**
 * Hook for trending tokens with pull-to-refresh
 */
export function useTrendingTokens(sortBy: 'gainers' | 'volume' = 'gainers') {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTokens = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      // Fetch from Birdeye
      const birdeyeSort = sortBy === 'volume' ? 'volume' : 'price_change';
      const result = await getTrendingTokens(birdeyeSort as any);
      setTokens(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load tokens');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [sortBy]);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTokens();
    }, TRENDING_REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchTokens]);

  const refresh = useCallback(() => {
    fetchTokens(true);
  }, [fetchTokens]);

  return {tokens, isLoading, isRefreshing, error, refresh};
}

/**
 * Hook for token details
 */
export function useTokenDetail(address: string) {
  const [token, setToken] = useState<Token | null>(null);
  const [priceHistory, setPriceHistory] = useState<{timestamp: number; price: number}[]>([]);
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('1d');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const overview = await getTokenOverview(address);
      if (overview) {
        setToken(overview);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load token');
    } finally {
      setIsLoading(false);
    }
  }, [address]);

  const fetchPriceHistory = useCallback(async () => {
    try {
      const history = await getTokenPriceHistory(address, timeFrame);
      setPriceHistory(history);
    } catch (err) {
      console.error('Error fetching price history:', err);
    }
  }, [address, timeFrame]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    fetchPriceHistory();
  }, [fetchPriceHistory]);

  const refresh = useCallback(() => {
    fetchDetail();
    fetchPriceHistory();
  }, [fetchDetail, fetchPriceHistory]);

  return {token, priceHistory, timeFrame, setTimeFrame, isLoading, error, refresh};
}
