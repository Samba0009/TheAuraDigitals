// Payment Service integrating Razorpay
const Razorpay = require('razorpay');
const PDFDocument = require('pdfkit');

let razorpay;
try {
    razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key',
        key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
    });
} catch (e) {
    console.error("Failed to initialize Razorpay:", e.message);
}

const createInvoiceLink = async (amount, currency = 'INR', customerInfo = {}) => {
    try {
        if (process.env.RAZORPAY_KEY_ID === 'test_key_placeholder' || process.env.RAZORPAY_KEY_ID === 'dummy_key') {
            throw new Error("Razorpay credentials are not configured in .env!");
        }

        // Razorpay API requires the amount in the smallest currency sub-unit (paise for INR)
        const amountInPaise = amount * 100;

        const paymentLinkRequest = {
            amount: amountInPaise,
            currency: currency,
            accept_partial: false,
            description: `Aura Digitals Invoice for ${customerInfo.name}`,
            customer: {
                name: customerInfo.name || "Aura Digitals Client",
                email: customerInfo.email || "client@example.com",
            },
            notify: {
                sms: false,
                email: true // Sends a live email to the client instantly
            },
            reminder_enable: true,
            callback_url: process.env.FRONTEND_URL || "http://localhost:5173",
            callback_method: "get"
        };

        const paymentLink = await razorpay.paymentLink.create(paymentLinkRequest);

        return {
            id: paymentLink.id,
            short_url: paymentLink.short_url,
            amount: amount,
            status: 'issued'
        };
    } catch (err) {
        console.error("Razorpay Error:", err);
        throw err;
    }
};

const generatePDF = async (invoiceData) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            let buffers = [];
            
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve({
                    buffer: pdfData,
                    filename: `invoice_${invoiceData.id || new Date().getTime()}.pdf`
                });
            });

            // Add Header
            doc.fontSize(24).font('Helvetica-Bold').text('AURA DIGITALS', { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica').text('Invoice Statement', { align: 'center' });
            doc.moveDown(2);

            // Add Customer Info
            doc.fontSize(12).font('Helvetica-Bold').text('Billed To:');
            doc.font('Helvetica').text(`Client Name: ${invoiceData.client_name || 'N/A'}`);
            if (invoiceData.client_email) {
                doc.text(`Email: ${invoiceData.client_email}`);
            }
            doc.moveDown();

            // Add Invoice Info
            doc.font('Helvetica-Bold').text('Invoice Details:');
            doc.font('Helvetica').text(`Invoice ID: ${invoiceData.id || 'N/A'}`);
            doc.text(`Date: ${new Date(invoiceData.created_at || Date.now()).toLocaleDateString()}`);
            doc.text(`Status: ${invoiceData.status || 'Pending'}`);
            doc.moveDown(2);

            // Add Items Table Header
            const tableTop = 350;
            doc.font('Helvetica-Bold');
            doc.text('Description', 50, tableTop);
            doc.text('Amount', 400, tableTop, { width: 90, align: 'right' });
            
            doc.moveTo(50, tableTop + 15).lineTo(500, tableTop + 15).stroke();
            doc.font('Helvetica');

            // Add Item
            const itemTop = tableTop + 25;
            doc.text(invoiceData.description || 'Digital Agency Services', 50, itemTop);
            doc.text(`${invoiceData.currency || 'INR'} ${invoiceData.amount || 0}`, 400, itemTop, { width: 90, align: 'right' });

            doc.moveDown(4);

            // Footer
            doc.text('Thank you for your business!', { align: 'center' });
            if (invoiceData.payment_link) {
                doc.moveDown();
                doc.fillColor('blue').text(`Pay online here: ${invoiceData.payment_link}`, {
                    align: 'center',
                    link: invoiceData.payment_link,
                    underline: true
                });
                doc.fillColor('black');
            }

            doc.end();
        } catch (err) {
            reject(err);
        }
    });
};

module.exports = { createInvoiceLink, generatePDF };
