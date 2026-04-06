const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middlewares/auth.middleware');
const supabase = require('../utils/supabase');
const { sendEmail } = require('../services/email.service');

// [POST] /api/v1/marketing/webhooks/meta - Async webhook for incoming leads/messages
router.post('/webhooks/meta', async (req, res) => {
    const { payload } = req.body;
    
    try {
        const { error } = await supabase.from('meta_webhooks').insert([
            { payload: payload || req.body }
        ]);

        if (error) {
            console.error('[Webhook] Error saving payload to Supabase:', error.message);
        } else {
            console.log('[Webhook] Successfully saved Meta Payload to Supabase.');
        }
    } catch (err) {
        console.error('[Webhook] Internal Exception:', err.message);
    }
    
    // Always respond 200 to acknowledge receipt for Meta
    res.status(200).send('EVENT_RECEIVED');
});

// [GET] /api/v1/marketing/signals - Feed for recent webhooks
router.get('/signals', async (req, res) => {
    try {
        const { data: signals, error } = await supabase
            .from('meta_webhooks')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(10);
            
        if (error) throw error;
        
        res.status(200).json(signals || []);
    } catch (err) {
        console.error('[Marketing API Error]', err);
        res.status(500).json({ error: 'Failed to fetch signals from Supabase.' });
    }
});

// [GET] /api/v1/marketing/ads/metrics - Centralized ROAS & CPC
router.get('/ads/metrics', (req, res) => {
    res.json({
        google_ads: {
            spend: 1200,
            impressions: 45000,
            cpc: 0.85
        },
        meta_ads: {
            spend: 3400,
            roas: 2.1,
            conversions: 24
        }
    });
});

// [POST] /api/v1/marketing/campaigns/trigger
router.post('/campaigns/trigger', async (req, res) => {
    const { channel, message, subject } = req.body;
    
    try {
        let sentCount = 0;
        
        if (channel === 'email') {
            // 1. Fetch leads
            const { data: leads, error: leadsError } = await supabase
                .from('leads')
                .select('email')
                .neq('stage', 'Lost'); // Blast all active leads
                
            if (leadsError) {
              console.error(leadsError);
            }
            
            const validEmails = (leads || []).filter(l => l.email).map(l => l.email);
            sentCount = validEmails.length;
            
            // 2. Dispatch emails
            for (const email of validEmails) {
                try {
                    await sendEmail({
                        to: email,
                        subject: subject || 'Special Update from Aura Digitals',
                        template: 'marketing',
                        data: { message }
                    });
                } catch (emailErr) {
                    console.error(`Failed to send to ${email}:`, emailErr.message);
                }
            }
            
            // 3. Log to DB
            const { error: insertError } = await supabase.from('email_campaigns').insert([{
                subject: subject || 'Special Update',
                message: message,
                target_count: sentCount,
                status: 'Dispatched'
            }]);
            
            if (insertError) console.error("Could not log campaign to DB:", insertError);
            
        } else {
            console.log(`[Campaigns] MOCK - Sending via ${channel}: "${message}"`);
            sentCount = 100; // Mock number
        }
        
        res.status(200).json({ 
            message: `Campaign blasted to ${sentCount} recipients on ${channel}!`,
            status: 'dispatched',
            channel,
            sentCount
        });
    } catch (err) {
        console.error('[Campaign Error]', err);
        res.status(500).json({ error: 'Failed to deploy campaign.' });
    }
});

// [GET] /api/v1/marketing/campaigns
router.get('/campaigns', async (req, res) => {
    try {
        const { data: campaigns, error } = await supabase
            .from('email_campaigns')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (error) {
            // If table doesn't exist yet, return empty
            return res.status(200).json([]);
        }
        
        res.status(200).json(campaigns || []);
    } catch (err) {
        console.error('[Marketing API Error]', err);
        res.status(500).json({ error: 'Failed to fetch campaigns from Supabase.' });
    }
});

module.exports = router;
