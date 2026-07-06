import {createClient} from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPABASE_URL = 'https://wrcbbrlyriovnbxkzifk.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndyY2Jicmx5cmlvdm5ieGt6aWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzNTQwOTUsImV4cCI6MjA5NzkzMDA5NX0.tVU93XQmncKFPKRPOxiLjuZ3gAugkj-TIb-Wtn6bsBIb';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// Save user to Supabase after Privy auth
export async function upsertUser(privyId: string, walletAddress?: string) {
  const {data, error} = await supabase
    .from('users')
    .upsert(
      {
        privy_id: privyId,
        wallet_address: walletAddress,
        updated_at: new Date().toISOString(),
      },
      {onConflict: 'privy_id'},
    )
    .select()
    .single();

  if (error) {
    console.error('Error upserting user:', error);
    throw error;
  }
  return data;
}

// Get user's favorite tokens
export async function getFavoriteTokens(userId: string): Promise<string[]> {
  const {data, error} = await supabase
    .from('favorite_tokens')
    .select('token_address')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching favorites:', error);
    return [];
  }
  return data.map(row => row.token_address);
}

// Toggle favorite token
export async function toggleFavoriteToken(
  userId: string,
  tokenAddress: string,
): Promise<boolean> {
  // Check if already favorited
  const {data: existing} = await supabase
    .from('favorite_tokens')
    .select('id')
    .eq('user_id', userId)
    .eq('token_address', tokenAddress)
    .single();

  if (existing) {
    await supabase.from('favorite_tokens').delete().eq('id', existing.id);
    return false;
  } else {
    await supabase
      .from('favorite_tokens')
      .insert({user_id: userId, token_address: tokenAddress});
    return true;
  }
}
