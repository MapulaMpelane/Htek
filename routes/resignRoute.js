const express = require('express');
const router = express.Router();
const resignController = require('../controllers/resignController'); // ✅ Add this line

// Your route
router.post('/resign', resignController.createResignation);

// View resignation history by email
router.get('/resign/history/:email', resignController.getResignationHistory);

module.exports = router;

