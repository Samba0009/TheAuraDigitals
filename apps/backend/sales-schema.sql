-- Aura Digitals Sales Schema
-- Run this in your Supabase SQL Editor

-- 1. Create the Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    client_name VARCHAR(255) NOT NULL,
    client_email VARCHAR(255),
    description TEXT,
    amount INTEGER NOT NULL DEFAULT 0,
    currency VARCHAR(10) DEFAULT 'USD',
    status VARCHAR(50) DEFAULT 'Pending', -- Values: 'Paid', 'Pending', 'Overdue'
    payment_link VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Disable Row Level Security to allow incoming requests to create new Invoices from our Backend
ALTER TABLE invoices DISABLE ROW LEVEL SECURITY;

-- 2. Insert dummy data to instantly see the Sales Suite working
INSERT INTO invoices (client_name, amount, currency, status, payment_link) VALUES
('Acme Corp', 2500, 'USD', 'Paid', 'https://rzp.io/i/test1'),
('TechFlow', 8500, 'USD', 'Pending', 'https://rzp.io/i/test2'),
('SkyNet', 14000, 'USD', 'Overdue', 'https://rzp.io/i/test3');
