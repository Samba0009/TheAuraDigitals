const { createClient } = require('@supabase/supabase-js');

// These variables must be provided in your .env file
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('[Aura Platform Backend] WARNING: Missing Supabase URL or Anon Key in environment variables.');
}

// Initialize the Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
