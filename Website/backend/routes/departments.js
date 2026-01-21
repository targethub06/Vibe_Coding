const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { officeAuthMiddleware } = require('../middleware/auth');

// Get department reports
router.get('/reports', officeAuthMiddleware, async (req, res) => {
    try {
        const department = req.officer.department;
        const { status, category, priority } = req.query;

        let query = 'SELECT * FROM reports WHERE department = ?';
        const params = [department];

        if (status && status !== 'all') {
            query += ' AND status = ?';
            params.push(status);
        }

        if (category && category !== 'all') {
            query += ' AND category = ?';
            params.push(category);
        }

        if (priority && priority !== 'all') {
            query += ' AND priority = ?';
            params.push(priority);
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
        console.error('Get department reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch reports'
        });
    }
});

// Update report status
router.post('/update-status', officeAuthMiddleware, async (req, res) => {
    try {
        const { reportId, status, notes } = req.body;

        if (!reportId || !status) {
            return res.status(400).json({
                success: false,
                message: 'Report ID and status are required'
            });
        }

        // Get report
        const [reports] = await db.query(
            'SELECT * FROM reports WHERE report_id = ?',
            [reportId]
        );

        if (reports.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        const report = reports[0];

        // Verify department access
        if (report.department !== req.officer.department && req.officer.department !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Update status
        await db.query(
            'UPDATE reports SET status = ?, updated_at = NOW() WHERE id = ?',
            [status, report.id]
        );

        // Add to timeline
        await db.query(
            'INSERT INTO report_timeline (report_id, status, note, created_at) VALUES (?, ?, ?, NOW())',
            [report.id, status, notes || `Status updated to ${status}`]
        );

        res.json({
            success: true,
            message: 'Status updated successfully',
            report: {
                id: reportId,
                status
            }
        });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update status'
        });
    }
});

// Resolve report
router.post('/resolve', officeAuthMiddleware, async (req, res) => {
    try {
        const { reportId, notes, afterPhoto } = req.body;

        if (!reportId || !notes || !afterPhoto) {
            return res.status(400).json({
                success: false,
                message: 'Report ID, notes, and after photo are required'
            });
        }

        // Get report
        const [reports] = await db.query(
            'SELECT * FROM reports WHERE report_id = ?',
            [reportId]
        );

        if (reports.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Report not found'
            });
        }

        const report = reports[0];

        // Verify department access
        if (report.department !== req.officer.department && req.officer.department !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Update report
        await db.query(
            `UPDATE reports SET 
                status = 'resolved', 
                resolution_notes = ?, 
                resolution_photo = ?,
                resolved_at = NOW(),
                updated_at = NOW()
            WHERE id = ?`,
            [notes, afterPhoto, report.id]
        );

        // Add to timeline
        await db.query(
            'INSERT INTO report_timeline (report_id, status, note, created_at) VALUES (?, ?, ?, NOW())',
            [report.id, 'resolved', notes]
        );

        res.json({
            success: true,
            message: 'Report marked as resolved',
            report: {
                id: reportId,
                status: 'resolved',
                resolution: {
                    notes,
                    afterPhoto
                }
            }
        });
    } catch (error) {
        console.error('Resolve report error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to resolve report'
        });
    }
});

module.exports = router;
