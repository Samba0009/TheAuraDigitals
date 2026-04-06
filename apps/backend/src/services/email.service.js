const nodemailer = require('nodemailer');

// Set up the SMTP Transporter
// By default, if credentials aren't provided, it will log a warning during sending.
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

/**
 * Renders an HTML string based on the requested layout format.
 */
const renderTemplate = (type, data) => {
    switch(type) {
        case 'marketing':
            return `
                <div style="font-family: Arial, sans-serif; max-w-lg mx-auto bg-[#0f172a] p-8 text-white">
                    <h2 style="color: #06b6d4; text-align:center;">AURA DIGITALS SPECIAL OFFER</h2>
                    <div style="background: rgba(30,41,59, 1); padding: 20px; border-radius: 8px; border-top: 4px solid #a855f7;">
                        <p style="font-size: 16px; line-height: 1.5; color: #e2e8f0;">${data.message}</p>
                    </div>
                    <p style="text-align: center; font-size: 11px; margin-top:20px; color: #64748b;">
                        Sent by Aura Digitals Marketing Automation.<br>
                        Click here to unsubscribe.
                    </p>
                </div>
            `;
        
        case 'invoice':
            return `
                <div style="font-family: Arial, sans-serif; padding: 30px; background: #f8fafc; color: #0f172a;">
                    <div style="max-width: 600px; margin: auto; background: white; padding: 40px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); border-radius: 12px; border-top: 4px solid #10b981;">
                        <h1 style="color: #0f172a; margin-top:0;">Your Invoice is Ready</h1>
                        <p>Hi ${data.client_name || 'there'},</p>
                        <p>Thank you for choosing Aura Digitals. A new invoice for the amount of <strong>₹${data.amount}</strong> has been generated on your account.</p>
                        <div style="text-align: center; margin: 40px 0;">
                            <a href="${data.payment_link}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">View & Pay Online</a>
                        </div>
                        <p style="font-size: 12px; color: #64748b;">For details, please reference the attached PDF (if applicable), or reply to this email.</p>
                    </div>
                </div>
            `;
        
        case 'standard':
        default:
            return `
                <div style="font-family: Helvetica, sans-serif; padding: 20px;">
                    <p>${data.message}</p>
                    <br>
                    <hr style="border:0; border-top: 1px solid #e2e8f0;">
                    <p style="color: #64748b; font-size: 12px;"><strong>Aura Digitals Contact Team</strong><br>www.auradigitals.com</p>
                </div>
            `;
    }
};

/**
 * Dispatches an email leveraging the Nodemailer transport system.
 * @param {Object} options 
 * @param {string} options.to - Destination email address
 * @param {string} options.subject - Subject line of the email
 * @param {string} options.template - Options: 'marketing', 'invoice', 'standard'
 * @param {Object} options.data - Dynamic data structure mapping to the template rules (e.g. { message, client_name, amount })
 * @param {Array} options.attachments - Native nodemailer attachment structural array
 */
const sendEmail = async ({ to, subject, template, data, attachments = [] }) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn("[Email Service] Warning: SMTP credentials are not configured in .env. Mocking delivery.");
            console.log(`[Email Service] Mock Deliver -> To: ${to} | Subject: ${subject} | Format: ${template}`);
            return { success: true, mock: true };
        }

        const htmlContent = renderTemplate(template, data);

        const info = await transporter.sendMail({
            from: `"Aura Digitals" <${process.env.SMTP_USER}>`,
            to: to,
            subject: subject,
            html: htmlContent,
            attachments: attachments
        });

        console.log(`[Email Service] Live Mail Sent! Message ID: ${info.messageId}`);
        return { success: true, messageId: info.messageId };

    } catch (error) {
        console.error('[Email Service] Error dispatching email:', error.message);
        throw error;
    }
}

module.exports = {
    sendEmail
};
