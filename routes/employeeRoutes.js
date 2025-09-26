const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

router.get('/', employeeController.getEmployees);
router.post('/', employeeController.addEmployee);


// Paths to temporary data
router.post('/addTempEmployee', employeeController.addTempEmployee);
router.post('/addTempEducation', employeeController.addTempEducation);
router.post('/addTempTraining', employeeController.addTempTraining);
router.post('/addTempJob', employeeController.addTempJob);
router.post('/addTempCompensation', employeeController.addTempCompensation);

// From pop up Menu
// router.post('/rateEmployeePerformance', employeeController.rateEmployeePerformance);
// router.post('/addResign', employeeController.addResign);



module.exports = router;
