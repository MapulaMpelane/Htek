const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const upload = require('../middlewares/uploadMiddleware');
const db = require('../config/db');

// ---------------------- APPLICATION ROUTES ----------------------
router.post('/', upload, applicationController.addApplication);
router.get('/applications', applicationController.getApplications);
router.get('/', applicationController.getApplications);
router.get('/:id', applicationController.showUpdateForm); // show one application for update
router.put('/:id', applicationController.updateStatus);   // update application status
router.delete('/:id', applicationController.deleteApplication);

// ---------------------- STATUS COUNTS API ----------------------
router.get('/api/application-status-counts', (req, res) => {
  const query = `
    SELECT 
      COUNT(*) as totalCount,
      COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pendingCount,
      COUNT(CASE WHEN status = 'Accepted' THEN 1 END) as acceptedCount,
      COUNT(CASE WHEN status = 'Rejected' THEN 1 END) as rejectedCount
    FROM applications
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    // ✅ Return results
    res.json({
      totalCount: results[0].totalCount,
      pendingCount: results[0].pendingCount,
      acceptedCount: results[0].acceptedCount,
      rejectedCount: results[0].rejectedCount
    });
  });
});

module.exports = router;
