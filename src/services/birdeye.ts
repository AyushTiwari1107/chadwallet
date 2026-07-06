import axios from 'axios';
import {Token, PricePoint, TimeFrame} from '../types';
import {BIRDEYE_API_URL} from '../utils/constants';

const BIRDEYE_KEY = '1422c7dea9af4b4a90ebbfb2c172490a';

// Rate limiting: max 1 request per second with proper queue
const MIN_REQUEST_INTERVAL = 1100; // 1.1 seconds to be safe
let lastRequestTime = 0;
let requestQueue: Promise<any> = Promise.resolve();

// Simple in-memory cache
const cache: Map<string, {data: any; timestamp: number}> = new Map();
const CACHE_TTL = 30000; // 30 seconds cache

async function rateLimitedRequest<T>(
  key: string,
  requestFn: () => Promise<T>,
  cacheTTL = CACHE_TTL,
): Promise<T> {
  // Check cache first (before queuing)
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < cacheTTL) {
    return cached.data as T;
  }

  // Queue the request to ensure serialization
  const result = requestQueue.then(async () => {
    // Double-check cache (might have been populated while waiting)
    const cachedAgain = cache.get(key);
    if (cachedAgain && Date.now() - cachedAgain.timestamp < cacheTTL) {
      return cachedAgain.data as T;
    }

    // Rate limiting - wait if needed
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
      await new Promise(resolve => 
        setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
      );
    }
    lastRequestTime = Date.now();

    // Make request
    const data = await requestFn();
    
    // Cache result
    cache.set(key, {data, timestamp: Date.now()});
    
    return data;
  });

  // Update the queue (don't let errors break the chain)
  requestQueue = result.catch(() => {});
  
  return result;
}

const api = axios.create({
  baseURL: BIRDEYE_API_URL,
  headers: {
    'X-API-KEY': BIRDEYE_KEY,
    'x-chain': 'solana',
  },
  timeout: 10000,
});

/**
 * Get trending tokens (top gainers)
 */
export async function getTrendingTokens(
  sortBy: 'price_change' | 'volume' = 'price_change',
  limit = 20,
): Promise<Token[]> {
  const cacheKey = `trending_${sortBy}_${limit}`;
  
  return rateLimitedRequest(cacheKey, async () => {
    try {
      const sortField = sortBy === 'volume' ? 'volumeUSD' : 'rank';

      const response = await api.get('/defi/token_trending', {
        params: {
          sort_by: sortField,
          sort_type: sortBy === 'volume' ? 'desc' : 'asc',
          interval: '24h',
          offset: 0,
          limit,
        },
      });

      if (!response.data?.data?.tokens) {
        return [];
      }

      return response.data.data.tokens.map((t: any) => ({
        address: t.address,
        symbol: t.symbol || 'UNKNOWN',
        name: t.name || 'Unknown Token',
        decimals: t.decimals || 9,
        logoURI: t.logoURI,
        price: t.price || 0,
        priceChange24h: t.price24hChangePercent || t.volume24hChangePercent || 0,
        volume24h: t.volume24hUSD || 0,
        marketCap: t.marketcap || t.fdv || 0,
        liquidity: t.liquidity || 0,
      }));
    } catch (error) {
      console.error('Error fetching trending tokens:', error);
      return [];
    }
  });
}

/**
 * Get token overview/details
 */
export async function getTokenOverview(address: string): Promise<Token | null> {
  const cacheKey = `overview_${address}`;
  
  return rateLimitedRequest(cacheKey, async () => {
    try {
      const response = await api.get('/defi/token_overview', {
        params: {address},
      });

      const t = response.data?.data;
      if (!t) return null;

      return {
        address: t.address,
        symbol: t.symbol || 'UNKNOWN',
        name: t.name || 'Unknown Token',
        decimals: t.decimals || 9,
        logoURI: t.logoURI || t.icon,
        price: t.price || 0,
        priceChange24h: t.priceChange24hPercent || 0,
        volume24h: t.v24hUSD || 0,
        marketCap: t.mc || 0,
        liquidity: t.liquidity || 0,
      };
    } catch (error) {
      console.error('Error fetching token overview:', error);
      return null;
    }
  });
}

/**
 * Get price history for charts
 */
export async function getTokenPriceHistory(
  address: string,
  timeFrame: TimeFrame = '1d',
): Promise<PricePoint[]> {
  const cacheKey = `history_${address}_${timeFrame}`;
  
  return rateLimitedRequest(cacheKey, async () => {
    try {
      const typeMap: Record<TimeFrame, string> = {
        '5m': '5m',
        '15m': '15m',
        '1h': '1H',
        '4h': '4H',
        '1d': '1D',
        '1w': '1W',
      };

      const timeFromMap: Record<TimeFrame, number> = {
        '5m': Math.floor(Date.now() / 1000) - 3600, // 1 hour of 5m candles
        '15m': Math.floor(Date.now() / 1000) - 14400, // 4 hours of 15m candles
        '1h': Math.floor(Date.now() / 1000) - 86400, // 24 hours
        '4h': Math.floor(Date.now() / 1000) - 604800, // 7 days
        '1d': Math.floor(Date.now() / 1000) - 2592000, // 30 days
        '1w': Math.floor(Date.now() / 1000) - 7776000, // 90 days
      };

      const response = await api.get('/defi/history_price', {
        params: {
          address,
          address_type: 'token',
          type: typeMap[timeFrame],
          time_from: timeFromMap[timeFrame],
          time_to: Math.floor(Date.now() / 1000),
        },
      });

      if (!response.data?.data?.items) {
        return [];
      }

      return response.data.data.items.map((item: any) => ({
        timestamp: item.unixTime * 1000,
        price: item.value,
      }));
    } catch (error) {
      console.error('Error fetching price history:', error);
      return [];
    }
  }, 60000); // Cache price history for 60 seconds
}

/**
 * Search tokens by name or symbol
 */
export async function searchTokens(query: string): Promise<Token[]> {
  const cacheKey = `search_${query.toLowerCase()}`;
  
  return rateLimitedRequest(cacheKey, async () => {
    try {
      const response = await api.get('/defi/v3/search', {
        params: {
          keyword: query,
          chain: 'solana',
          target: 'token',
          sort_by: 'volume_24h_usd',
          sort_type: 'desc',
          limit: 10,
        },
      });

      if (!response.data?.data?.items) {
        return [];
      }

      return response.data.data.items.map((t: any) => ({
        address: t.address,
        symbol: t.symbol || 'UNKNOWN',
        name: t.name || 'Unknown Token',
        decimals: t.decimals || 9,
        logoURI: t.logo || t.icon,
        price: t.price || 0,
        priceChange24h: t.price_change_24h || 0,
        volume24h: t.volume_24h_usd || 0,
        marketCap: t.market_cap || 0,
        liquidity: t.liquidity || 0,
      }));
    } catch (error) {
      console.error('Error searching tokens:', error);
      return [];
    }
  }, 15000); // Cache search for 15 seconds
}

/**
 * Get token prices in batch
 */
export async function getTokenPrices(
  addresses: string[],
): Promise<Record<string, number>> {
  const cacheKey = `prices_${addresses.sort().join('_')}`;
  
  return rateLimitedRequest(cacheKey, async () => {
    try {
      const response = await api.get('/defi/multi_price', {
        params: {
          list_address: addresses.join(','),
        },
      });

      const prices: Record<string, number> = {};
      if (response.data?.data) {
        Object.entries(response.data.data).forEach(([addr, data]: [string, any]) => {
          prices[addr] = data.value || 0;
        });
      }
      return prices;
    } catch (error) {
      console.error('Error fetching token prices:', error);
      return {};
    }
  });
}

/**
 * Clear cache (useful for force refresh)
 */
export function clearBirdeyeCache() {
  cache.clear();
}
