-- Aura Digitals CRM Schema
-- Run this in your Supabase SQL Editor

-- 1. Create the Leads table
CREATE TABLE IF NOT EXISTS leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    value INTEGER DEFAULT 0,
    stage VARCHAR(50) DEFAULT 'New', -- Values: 'New', 'Contacted', 'Proposal Sent', 'Won', 'Lost'
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Insert dummy data to instantly see the CRM working
INSERT INTO leads (name, company, value, stage, email) VALUES
('Samantha Jones', 'Acme Corp', 5000, 'New', 'samantha@acme.com'),
('John Doe', 'TechFlow', 12000, 'Proposal Sent', 'john@techflow.io'),
('Sarah Connor', 'SkyNet', 150000, 'Won', 'sarah@skynet.com');

-- 3. Create the Client Deliverables table
CREATE TABLE IF NOT EXISTS client_deliverables (
    id SERIAL PRIMARY KEY,
    client_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size VARCHAR(50),
    file_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
