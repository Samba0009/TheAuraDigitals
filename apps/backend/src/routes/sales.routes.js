const express = require('express');
const router = express.Router();
// const { authenticateToken, requireRole } = require('../middlewares/auth.middleware');
const { createInvoiceLink, generatePDF } = require('../services/pdf.service');
const { sendEmail } = require('../services/email.service');
const supabase = require('../utils/supabase');

// Temporarily bypassed auth for testing
// router.use(authenticateToken);

// [GET] /api/v1/sales/overview - Real-time visualisation data
router.get('/overview', async (req, res) => {
    try {
        const { data: invoices, error } = await supabase.from('invoices').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        
        const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((acc, curr) => acc + curr.amount, 0);
        const outstanding = invoices.filter(i => i.status === 'Pending' || i.status === 'Overdue').reduce((acc, curr) => acc + curr.amount, 0);

        res.json({
            revenue: totalRevenue || 0,
            outstanding: outstanding || 0,
            total_invoices: invoices.length || 0,
            invoices: invoices || []
        });
    } catch (err) {
        console.error('[Sales API Error]', err);
        res.status(500).json({ error: 'Failed to fetch sales overview' });
    }
});

// [POST] /api/v1/sales/invoice/generate
router.post('/invoice/generate', async (req, res) => {
    try {
        const { amount, client_name, client_email, description } = req.body;
        
        let paymentLinkUrl = null;
        try {
            // Attempt to create a live Razorpay link
            const linkData = await createInvoiceLink(amount, 'INR', { name: client_name, email: client_email });
            paymentLinkUrl = linkData.short_url;
        } catch (razorpayErr) {
            console.warn("[Sales API] Razorpay link generation failed (graceful fallback active):", razorpayErr.message);
            // Non-fatal, we just proceed without a link.
        }

        const invoiceRecord = { 
            client_name: client_name || 'Walk-in Client', 
            client_email: client_email,
            description: description,
            amount: amount || 0, 
            currency: 'INR', 
            payment_link: paymentLinkUrl, 
            status: 'Pending' 
        };

        const { data, error } = await supabase.from('invoices').insert([invoiceRecord]).select();
        
        if (error) throw error;
        
        const generatedInvoice = data[0];

        // Background Async: Generate PDF & Email client gracefully!
        (async () => {
             if (client_email) {
                 try {
                     const pdfData = await generatePDF(generatedInvoice);
                     await sendEmail({
                         to: client_email,
                         subject: `Invoice from Aura Digitals: ₹${generatedInvoice.amount}`,
                         template: 'invoice',
                         data: { 
                             client_name: generatedInvoice.client_name, 
                             amount: generatedInvoice.amount, 
                             payment_link: generatedInvoice.payment_link || '#' 
                         },
                         attachments: [
                             {
                                 filename: pdfData.filename,
                                 content: pdfData.buffer,
                                 contentType: 'application/pdf'
                             }
                         ]
                     });
                     console.log(`[Sales API] Auto-dispatched PDF Invoice to ${client_email}`);
                 } catch (bgErr) {
                     console.error(`[Sales API] Background PDF/Email generation failed:`, bgErr.message);
                 }
             }
        })();

        res.status(200).json({
            message: paymentLinkUrl ? 'Invoice Generated & Linked Successfully' : 'Invoice Generated (Offline Mode)',
            invoice: generatedInvoice
        });
    } catch (err) {
        console.error('[Sales API Error]', err);
        res.status(500).json({ error: err.message || 'Failed to generate invoice' });
    }
});

// [GET] /api/v1/sales/invoice/:id/download
router.get('/invoice/:id/download', async (req, res) => {
    try {
        const { data: invoice, error } = await supabase.from('invoices').select('*').eq('id', req.params.id).single();
        if (error || !invoice) throw new Error('Invoice not found');

        const pdf = await generatePDF(invoice);
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=${pdf.filename}`);
        res.send(pdf.buffer);
    } catch (err) {
        console.error('[Sales API Error]', err);
        res.status(500).json({ error: 'Failed to download invoice pdf' });
    }
});

module.exports = router;
