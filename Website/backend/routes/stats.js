const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get statistics
router.get('/', async (req, res) => {
    try {
        // Get total reports
        const [totalResult] = await db.query(
            'SELECT COUNT(*) as total FROM reports'
        );

        // Get reports by status
        const [statusResult] = await db.query(
            `SELECT 
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) as inProgress,
                SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
            FROM reports`
        );

        // Get reports by category
        const [categoryResult] = await db.query(
            'SELECT category, COUNT(*) as count FROM reports GROUP BY category'
        );

        // Get reports by department
        const [departmentResult] = await db.query(
            'SELECT department, COUNT(*) as count FROM reports GROUP BY department'
        );

        // Get recent activity (last 7 days)
        const [recentActivity] = await db.query(
            `SELECT DATE(created_at) as date, COUNT(*) as count 
            FROM reports 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY DATE(created_at)
            ORDER BY date DESC`
        );

        res.json({
            success: true,
            stats: {
                total: totalResult[0].total,
                pending: statusResult[0].pending || 0,
                inProgress: statusResult[0].inProgress || 0,
                resolved: statusResult[0].resolved || 0,
                rejected: statusResult[0].rejected || 0,
                byCategory: categoryResult.reduce((acc, item) => {
                    acc[item.category] = item.count;
                    return acc;
                }, {}),
                byDepartment: departmentResult.reduce((acc, item) => {
                    acc[item.department] = item.count;
                    return acc;
                }, {}),
                recentActivity: recentActivity
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics'
        });
    }
});

module.exports = router;
