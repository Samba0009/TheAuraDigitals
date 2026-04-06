require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const supabase = require('./utils/supabase');

// Required routes
const salesRoutes = require('./routes/sales.routes');
const crmRoutes = require('./routes/crm.routes');
const marketingRoutes = require('./routes/marketing.routes');

const app = express();
const PORT = process.env.PORT || 5000;

const path = require('path');

// Security & Middlewares
app.use(helmet({ crossOriginResourcePolicy: false })); // allow cross-origin image/file loading
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Basic Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'Platform API is active and healthy.' });
});

// Mounted Routes (Placeholders)
app.use('/api/v1/sales', salesRoutes);
app.use('/api/v1/crm', crmRoutes);
app.use('/api/v1/marketing', marketingRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error' });
});

// Start Server
function startServer() {
    try {
        // Supabase connects via REST, so no persistent socket connection runs on execution
        app.listen(PORT, () => {
            console.log(`[Aura Platform Backend] Server running on port ${PORT}`);
            console.log(`[Aura Platform Backend] Supabase integrated. Waiting for external database requests...`);
        });
    } catch (error) {
        console.error('[Aura Platform Backend] Failed to start:', error);
        process.exit(1);
    }
}

startServer();
