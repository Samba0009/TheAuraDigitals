const mongoose = require('mongoose');
const { Pool } = require('pg');

// MongoDB (Marketing/Logs)
const connectMongo = async () => {
    try {
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/aura_marketing';
        await mongoose.connect(uri);
        console.log('[DB] MongoDB Connected for Marketing Metrics');
    } catch (err) {
        console.error('[DB] MongoDB Connection Error: ', err.message);
    }
};

// PostgreSQL (CRM/Auth/Sales)
const pgPool = new Pool({
    connectionString: process.env.POSTGRES_URI || 'postgresql://user:password@localhost:5432/aura_crm',
});

pgPool.on('connect', () => {
    // console.log('[DB] PostgreSQL Connected for CRM/Sales');
});

module.exports = { connectMongo, pgPool };
