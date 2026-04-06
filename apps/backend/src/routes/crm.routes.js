const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
// const { authenticateToken } = require('../middlewares/auth.middleware');
const supabase = require('../utils/supabase'); // Supabase client connection

// Configure Multer for local uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = multer({ storage });


// [GET] /api/v1/crm/leads - Get pipeline stages
router.get('/leads', async (req, res) => {
    try {
        const { data: leads, error } = await supabase
            .from('leads')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (error) throw error;

        res.status(200).json({
            pipeline: ['New', 'Contacted', 'Proposal Sent', 'Won', 'Lost'],
            leads: leads || []
        });
    } catch (err) {
        console.error('[CRM API Error]', err);
        res.status(500).json({ error: 'Failed to fetch leads from Supabase. Make sure your .env has valid keys and the table exists!' });
    }
});

// [POST] /api/v1/crm/leads - Create new lead
router.post('/leads', async (req, res) => {
    try {
        const { name, company, value, email, stage } = req.body;
        const { data, error } = await supabase.from('leads').insert([
            { name, company, value, email, stage: stage || 'New' }
        ]).select();
        
        if (error) throw error;

        res.status(201).json({ message: 'Lead added to Pipeline', lead: data[0] });
    } catch (err) {
        console.error('[CRM API Error]', err);
        res.status(500).json({ error: 'Failed to create lead in Supabase.' });
    }
});

// [PUT] /api/v1/crm/leads/:id - Update lead stage
router.put('/leads/:id', async (req, res) => {
    try {
        const { stage } = req.body;
        const { id } = req.params;
        
        const { data, error } = await supabase
            .from('leads')
            .update({ stage })
            .eq('id', id)
            .select();
            
        if (error) throw error;
        
        res.status(200).json({ message: 'Lead updated', lead: data[0] });
    } catch (err) {
        console.error('[CRM API Error]', err);
        res.status(500).json({ error: 'Failed to update lead stage in Supabase.' });
    }
});

// [POST] /api/v1/crm/deliverables/upload - Upload a file for a client
router.post('/deliverables/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        const { clientId } = req.body;
        const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
        
        // Save metadata to Supabase
        const { data, error } = await supabase.from('client_deliverables').insert([
            { 
                client_id: clientId || 'alpha-corp', 
                file_name: req.file.originalname, 
                file_size: (req.file.size / (1024 * 1024)).toFixed(2) + ' MB',
                file_url: fileUrl 
            }
        ]).select();
        
        if (error) {
            // Ignore error if table doesn't exist yet, we will just return mock success
            console.error('[CRM API Error]', error);
            return res.status(201).json({ message: 'File uploaded locally (DB sync failed)', url: fileUrl });
        }

        res.status(201).json({ message: 'File uploaded and saved to DB', deliverable: data[0] });
    } catch (err) {
        console.error('[CRM API Error]', err);
        res.status(500).json({ error: 'Failed to upload deliverable.' });
    }
});

// [GET] /api/v1/crm/client-portal/:clientId
router.get('/client-portal/:clientId', async (req, res) => {
    const clientId = req.params.clientId;
    
    // Attempt to fetch real deliverables from Supabase
    let deliverables = [];
    try {
        const { data, error } = await supabase
            .from('client_deliverables')
            .select('*')
            .eq('client_id', clientId)
            .order('created_at', { ascending: false });
            
        if (!error && data) {
            deliverables = data.map(d => ({
                id: d.id,
                name: d.file_name,
                size: d.file_size,
                date: new Date(d.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                icon: "📄",
                url: d.file_url
            }));
        }
    } catch (err) {
        console.error('Failed to fetch real deliverables, falling back to mock.', err);
    }

    // Default mock deliverables if none exist yet
    if (deliverables.length === 0) {
        deliverables = [
            { name: "Brand_Guidelines_v2.pdf", size: "4.2 MB", date: "Oct 12", icon: "🎨" },
            { name: "Wireframes_Draft.fig", size: "12.1 MB", date: "Oct 18", icon: "📐" },
            { name: "Competitor_Analysis.docx", size: "1.1 MB", date: "Oct 05", icon: "📊" }
        ];
    }

    res.json({
        client_id: clientId,
        client_name: "Alpha Corp Inc.",
        project_progress: 65,
        current_phase: "Frontend Integration",
        target_completion: "Nov 30, 2026",
        account_manager: "Sarah Jenkins",
        milestones: [
            { title: "Project Discovery & Kickoff", date: "Oct 01", completed: true },
            { title: "Design Systems & Mockups", date: "Oct 15", completed: true },
            { title: "Frontend Integration", date: "Nov 05", completed: false },
            { title: "Final Review & Launch", date: "Nov 25", completed: false }
        ],
        deliverables: deliverables,
        recent_invoices: [
            { id: "INV-2026-089", date: "Nov 01, 2026", amount: "$4,500", status: "Pending" },
            { id: "INV-2026-042", date: "Oct 01, 2026", amount: "$4,500", status: "Paid" }
        ]
    });
});

module.exports = router;
