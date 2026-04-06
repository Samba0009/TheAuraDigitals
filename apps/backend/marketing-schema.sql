-- Marketing & Webhooks Schema
-- Run this in your Supabase SQL Editor

-- 1. Create the Webhooks table to store inbound payloads from Meta/Stripe/etc.
CREATE TABLE IF NOT EXISTS meta_webhooks (
    id SERIAL PRIMARY KEY,
    payload JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Disable Row Level Security so our NodeJS Backend can insert without Auth Headers
ALTER TABLE meta_webhooks DISABLE ROW LEVEL SECURITY;

-- 3. (Optional) Insert a dummy signal so the stream isn't empty!
INSERT INTO meta_webhooks (payload) VALUES
('{"source": "system", "event": "initialization", "message": "Signal Stream Online."}'::jsonb);

-- 4. Create Email Campaigns table to log marketing blasts
CREATE TABLE IF NOT EXISTS email_campaigns (
    id SERIAL PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    target_count INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Dispatched',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
