import {Connection, PublicKey, LAMPORTS_PER_SOL} from '@solana/web3.js';

const SOLANA_NETWORK = 'devnet';
const ALCHEMY_RPC = 'https://solana-devnet.g.alchemy.com/v2/khhSZvVwYZFs87Q4de1AJ';

function getRpcUrl(): string {
  if (SOLANA_NETWORK === 'mainnet-beta') {
    return ALCHEMY_RPC;
  }
  return ALCHEMY_RPC;
}

export const connection = new Connection(getRpcUrl(), 'confirmed');

/**
 * Get SOL balance for a wallet
 */
export async function getSolBalance(walletAddress: string): Promise<number> {
  try {
    const pubkey = new PublicKey(walletAddress);
    const balance = await connection.getBalance(pubkey);
    return balance / LAMPORTS_PER_SOL;
  } catch (error) {
    console.error('Error getting SOL balance:', error);
    return 0;
  }
}

/**
 * Get all token accounts for a wallet
 */
export async function getTokenAccounts(walletAddress: string) {
  try {
    const pubkey = new PublicKey(walletAddress);
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
      pubkey,
      {programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')},
    );

    return tokenAccounts.value.map(account => {
      const info = account.account.data.parsed.info;
      return {
        mint: info.mint as string,
        balance: info.tokenAmount.uiAmount as number,
        decimals: info.tokenAmount.decimals as number,
      };
    });
  } catch (error) {
    console.error('Error getting token accounts:', error);
    return [];
  }
}

/**
 * Request devnet airdrop (for testing)
 */
export async function requestAirdrop(walletAddress: string): Promise<boolean> {
  try {
    const pubkey = new PublicKey(walletAddress);
    const signature = await connection.requestAirdrop(
      pubkey,
      2 * LAMPORTS_PER_SOL,
    );
    await connection.confirmTransaction(signature, 'confirmed');
    return true;
  } catch (error) {
    console.error('Error requesting airdrop:', error);
    return false;
  }
}

/**
 * Get recent blockhash
 */
export async function getRecentBlockhash() {
  return await connection.getLatestBlockhash('confirmed');
}

/**
 * Send and confirm transaction
 */
export async function sendTransaction(
  serializedTransaction: Buffer,
): Promise<string> {
  const txid = await connection.sendRawTransaction(serializedTransaction, {
    skipPreflight: false,
    preflightCommitment: 'confirmed',
  });
  await connection.confirmTransaction(txid, 'confirmed');
  return txid;
}
