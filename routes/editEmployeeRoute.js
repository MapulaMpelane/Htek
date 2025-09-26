const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/editEmployeeController');

// GET: Load employees details
router.get('/manage-employee', employeeController.viewEmployees);

// GET: Load employee details
router.post('/edit-employee', employeeController.getEmployeeDetails);

// GET: Load employee details back
router.get('/edit-employee-back', employeeController.getEmployeeDetailsBack);

// GET: Load education section
router.get('/edit-education', employeeController.getEducationDetails);

// GET: Load compensation section
router.get('/edit-compensation', employeeController.getCompensationDetails);

// GET: Load job section
router.get('/edit-job', employeeController.getJobDetails);

// GET: Load training section
router.get('/edit-training', employeeController.getTrainingDetails);

// UPDATE: Save core employee details
router.post('/update-employee', employeeController.updateEmployeeDetails);

// UPDATE: Save education
router.post('/update-education', employeeController.updateEducation);

// UPDATE: Save training
router.post('/update-training', employeeController.updateTraining);

// UPDATE: Save job
router.post('/update-job', employeeController.updateJob);

// UPDATE: Save solved broken job
router.post('/update-broken-job', employeeController.updateBrokenJob);

// UPDATE: Save compensation
router.post('/update-compensation', employeeController.updateCompensation);


module.exports = router;

