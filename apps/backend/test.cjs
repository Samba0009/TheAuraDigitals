require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  try {
    const { data, error } = await supabase.from('invoices').insert([
        { client_name: 'Walk-in Client', amount: 0, payment_link: 'url', status: 'Pending' }
    ]).select();
    if (error) {
      console.log('SUPABASE_ERROR:', error);
    } else {
      console.log('SUCCESS!');
    }
  } catch(e) {
    console.log('CRASH_ERROR:', e.message);
  }
}
test();
