const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Department routing logic
const DEPARTMENT_ROUTING = {
    'pothole': 'roads',
    'road': 'roads',
    'streetlight': 'electricity',
    'water': 'water',
    'drainage': 'water',
    'garbage': 'sanitation',
    'park': 'parks',
    'other': 'admin'
};

const PRIORITY_MAPPING = {
    'pothole': 'high',
    'road': 'high',
    'water': 'high',
    'drainage': 'high',
    'streetlight': 'medium',
    'garbage': 'medium',
    'park': 'low',
    'other': 'medium'
};

// Create report validation
const createReportValidation = [
    body('category').notEmpty().withMessage('Category is required'),
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('location').notEmpty().withMessage('Location is required')
];

// Create report
router.post('/create', authMiddleware, createReportValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array()[0].msg
            });
        }

        const { category, title, description, location, phone, photos } = req.body;
        const userId = req.user.userId;

        // Auto-route to department
        const department = DEPARTMENT_ROUTING[category] || 'admin';
        const priority = PRIORITY_MAPPING[category] || 'medium';

        // Generate report ID
        const year = new Date().getFullYear();
        const [countResult] = await db.query(
            'SELECT COUNT(*) as count FROM reports WHERE YEAR(created_at) = ?',
            [year]
        );
        const reportNumber = String(countResult[0].count + 1).padStart(3, '0');
        const reportId = `RPT-${year}-${reportNumber}`;

        // Insert report
        const [result] = await db.query(
            `INSERT INTO reports (
                report_id, user_id, category, title, description, 
                location_lat, location_lng, location_address, 
                phone, photos, department, priority, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
            [
                reportId, userId, category, title, description,
                location.lat, location.lng, location.address || '',
                phone || '', JSON.stringify(photos || []),
                department, priority
            ]
        );

        const insertId = result.insertId;

        // Add to timeline
        await db.query(
            'INSERT INTO report_timeline (report_id, status, note, created_at) VALUES (?, ?, ?, NOW())',
            [insertId, 'pending', 'Report submitted']
        );

        res.status(201).json({
            success: true,
            message: 'Report created successfully',
            report: {
                id: reportId,
                category,
                title,
                description,
                location,
                department,
                priority,
                status: 'pending',
                createdAt: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Create report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create report'
        });
    }
});

// Get all reports
router.get('/', async (req, res) => {
    try {
        const { status, category } = req.query;

        let query = 'SELECT * FROM reports WHERE 1=1';
        const params = [];

        if (status && status !== 'all') {
            query += ' AND status = ?';
            params.push(status);
        }

        if (category && category !== 'all') {
            query += ' AND category = ?';
            params.push(category);
        }

        query += ' ORDER BY created_at DESC';

        const [reports] = await db.query(query, params);

        // Parse JSON fields
        const formattedReports = reports.map(report => ({
            ...report,
            photos: JSON.parse(report.photos || '[]'),
            location: {
                lat: report.location_lat,
                lng: report.location_lng,
                address: report.location_address
            }
        }));

        res.json({
            success: true,
            reports: formattedReports
        });
    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch reports'
        });
    }
});

// Get single report
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [reports] = await db.query(
            'SELECT * FROM reports WHERE report_id = ?',
            [id]
        );

        if (reports.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        const report = reports[0];

        // Get timeline
        const [timeline] = await db.query(
            'SELECT * FROM report_timeline WHERE report_id = ? ORDER BY created_at ASC',
            [report.id]
        );

        res.json({
            success: true,
            report: {
                ...report,
                id: report.report_id,
                photos: JSON.parse(report.photos || '[]'),
                location: {
                    lat: report.location_lat,
                    lng: report.location_lng,
                    address: report.location_address
                },
                timeline: timeline.map(t => ({
                    status: t.status,
                    timestamp: t.created_at,
                    note: t.note
                })),
                resolution: report.resolution_notes ? {
                    notes: report.resolution_notes,
                    afterPhoto: report.resolution_photo
                } : null
            }
        });
    } catch (error) {
        console.error('Get report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch report'
        });
    }
});

// Get my reports
router.get('/my-reports', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { status } = req.query;

        let query = 'SELECT * FROM reports WHERE user_id = ?';
        const params = [userId];

        if (status && status !== 'all') {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        const [reports] = await db.query(query, params);

        const formattedReports = reports.map(report => ({
            ...report,
            id: report.report_id,
            photos: JSON.parse(report.photos || '[]'),
            location: {
                lat: report.location_lat,
                lng: report.location_lng,
                address: report.location_address
            }
        }));

        res.json({
            success: true,
            reports: formattedReports
        });
    } catch (error) {
        console.error('Get my reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch reports'
        });
    }
});

// Track report
router.get('/track/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [reports] = await db.query(
            'SELECT * FROM reports WHERE report_id = ?',
            [id]
        );

        if (reports.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        const report = reports[0];

        // Get timeline
        const [timeline] = await db.query(
            'SELECT * FROM report_timeline WHERE report_id = ? ORDER BY created_at ASC',
            [report.id]
        );

        res.json({
            success: true,
            report: {
                id: report.report_id,
                title: report.title,
                category: report.category,
                status: report.status,
                department: report.department,
                createdAt: report.created_at,
                timeline: timeline.map(t => ({
                    status: t.status,
                    timestamp: t.created_at,
                    note: t.note
                }))
            }
        });
    } catch (error) {
        console.error('Track report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to track report'
        });
    }
});

module.exports = router;
