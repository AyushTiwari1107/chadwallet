import axios from 'axios';
import {JUPITER_API_URL} from '../utils/constants';
import {SwapQuote, SwapTransaction} from '../types';

const api = axios.create({
  baseURL: JUPITER_API_URL,
});

/**
 * Get a swap quote from Jupiter
 */
export async function getSwapQuote(
  inputMint: string,
  outputMint: string,
  amount: string,
  slippageBps: number = 100,
): Promise<SwapQuote | null> {
  try {
    const response = await api.get('/quote', {
      params: {
        inputMint,
        outputMint,
        amount,
        slippageBps,
        onlyDirectRoutes: false,
        asLegacyTransaction: false,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error getting swap quote:', error);
    return null;
  }
}

/**
 * Get swap transaction from Jupiter
 */
export async function getSwapTransaction(
  quoteResponse: SwapQuote,
  userPublicKey: string,
  wrapAndUnwrapSol: boolean = true,
): Promise<SwapTransaction | null> {
  try {
    const response = await api.post('/swap', {
      quoteResponse,
      userPublicKey,
      wrapAndUnwrapSol,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: 'auto',
    });

    return response.data;
  } catch (error) {
    console.error('Error getting swap transaction:', error);
    return null;
  }
}

/**
 * Get token price from Jupiter
 */
export async function getJupiterPrice(
  inputMint: string,
  outputMint?: string,
): Promise<number> {
  try {
    const response = await axios.get('https://price.jup.ag/v6/price', {
      params: {
        ids: inputMint,
        vsToken: outputMint,
      },
    });

    return response.data?.data?.[inputMint]?.price || 0;
  } catch (error) {
    console.error('Error getting Jupiter price:', error);
    return 0;
  }
}

/**
 * Get all Jupiter-supported tokens
 */
export async function getJupiterTokens(): Promise<any[]> {
  try {
    const response = await axios.get('https://token.jup.ag/all');
    return response.data || [];
  } catch (error) {
    console.error('Error getting Jupiter tokens:', error);
    return [];
  }
}
