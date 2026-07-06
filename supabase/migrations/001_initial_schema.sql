-- Supabase Migration: Initial Schema
-- Run this in the Supabase SQL editor

-- Users table (synced from Privy auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  privy_id TEXT UNIQUE NOT NULL,
  wallet_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Favorite tokens (saved by users)
CREATE TABLE IF NOT EXISTS favorite_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_address TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, token_address)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_privy_id ON users(privy_id);
CREATE INDEX IF NOT EXISTS idx_users_wallet ON users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorite_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_token ON favorite_tokens(token_address);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_tokens ENABLE ROW LEVEL SECURITY;

-- Policies (permissive for now - tighten in production)
CREATE POLICY "Allow all reads on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow all inserts on users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all updates on users" ON users FOR UPDATE USING (true);

CREATE POLICY "Allow all reads on favorites" ON favorite_tokens FOR SELECT USING (true);
CREATE POLICY "Allow all inserts on favorites" ON favorite_tokens FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all deletes on favorites" ON favorite_tokens FOR DELETE USING (true);

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for users table
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
