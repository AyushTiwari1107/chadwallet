import axios from 'axios';
import {Token} from '../types';
import {CODEX_API_URL} from '../utils/constants';

const api = axios.create({
  baseURL: CODEX_API_URL,
  headers: {
    'Content-Type': 'application/json',
    Authorization: process.env.CODEX_API_KEY || '',
  },
});

/**
 * GraphQL query helper
 */
async function query(graphqlQuery: string, variables?: Record<string, any>) {
  try {
    const response = await api.post('', {
      query: graphqlQuery,
      variables,
    });
    return response.data?.data;
  } catch (error) {
    console.error('Codex API error:', error);
    return null;
  }
}

/**
 * Get top tokens from Codex (sorted by volume or price change)
 */
export async function getTopTokens(
  sortBy: 'volume' | 'priceChange' = 'volume',
  limit = 20,
): Promise<Token[]> {
  const gql = `
    query GetTopTokens($limit: Int!, $networkFilter: [Int!]) {
      listTopTokens(
        limit: $limit
        networkFilter: $networkFilter
        resolution: "1D"
      ) {
        address
        name
        symbol
        decimals
        imageUrl
        price
        priceChange
        volume
        marketCap
        liquidity
      }
    }
  `;

  const data = await query(gql, {
    limit,
    networkFilter: [1399811149], // Solana network ID in Codex
  });

  if (!data?.listTopTokens) {
    return [];
  }

  return data.listTopTokens.map((t: any) => ({
    address: t.address,
    symbol: t.symbol || 'UNKNOWN',
    name: t.name || 'Unknown Token',
    decimals: t.decimals || 9,
    logoURI: t.imageUrl,
    price: t.price || 0,
    priceChange24h: t.priceChange || 0,
    volume24h: t.volume || 0,
    marketCap: t.marketCap || 0,
    liquidity: t.liquidity || 0,
  }));
}

/**
 * Get token details from Codex
 */
export async function getTokenDetail(address: string): Promise<Token | null> {
  const gql = `
    query GetToken($address: String!, $networkId: Int!) {
      token(input: { address: $address, networkId: $networkId }) {
        address
        name
        symbol
        decimals
        imageUrl
        info {
          description
          website
          twitter
          telegram
        }
        price
        priceChange
        volume
        marketCap
        liquidity
        holders
        totalSupply
      }
    }
  `;

  const data = await query(gql, {
    address,
    networkId: 1399811149,
  });

  if (!data?.token) {
    return null;
  }

  const t = data.token;
  return {
    address: t.address,
    symbol: t.symbol || 'UNKNOWN',
    name: t.name || 'Unknown Token',
    decimals: t.decimals || 9,
    logoURI: t.imageUrl,
    price: t.price || 0,
    priceChange24h: t.priceChange || 0,
    volume24h: t.volume || 0,
    marketCap: t.marketCap || 0,
    liquidity: t.liquidity || 0,
  };
}

/**
 * Get token bars/candles for chart
 */
export async function getTokenBars(
  address: string,
  resolution: string = '1D',
  from: number,
  to: number,
) {
  const gql = `
    query GetBars($address: String!, $networkId: Int!, $resolution: String!, $from: Int!, $to: Int!) {
      getBars(
        symbol: $address
        resolution: $resolution
        from: $from
        to: $to
        networkId: $networkId
        removeLeadingNullValues: true
      ) {
        t
        o
        h
        l
        c
        v
      }
    }
  `;

  const data = await query(gql, {
    address,
    networkId: 1399811149,
    resolution,
    from,
    to,
  });

  if (!data?.getBars) {
    return [];
  }

  const bars = data.getBars;
  return bars.t.map((timestamp: number, i: number) => ({
    timestamp: timestamp * 1000,
    open: bars.o[i],
    high: bars.h[i],
    low: bars.l[i],
    close: bars.c[i],
    volume: bars.v[i],
  }));
}
