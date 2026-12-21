-- Cosmic Backend User Table Schema
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create a view for user data that includes profile info
CREATE VIEW user_profiles AS
SELECT 
  u.id,
  u.email,
  u.name,
  u.avatar_url,
  u.role,
  u.created_at,
  u.updated_at
FROM users u;