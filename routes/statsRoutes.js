const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/statsController');

// 1. Total employees
router.get('/total-employees', employeeController.getTotalEmployees);

// 2. Active employees
router.get('/active-employees', employeeController.getActiveEmployees);

// 3. Resigned employees
router.get('/resigned-employees', employeeController.getResignedEmployees);

// 4. Most common job
router.get('/most-common-job', employeeController.getMostCommonJob);

// 5. Most common employment type
router.get('/most-common-employment-type', employeeController.getMostCommonEmploymentType);

// 6. Employee growth over time
router.get('/employee-growth', employeeController.getEmployeeGrowthOverTime);

// 7. Resignation trends over time
router.get('/resignation-trends', employeeController.getResignationTrends);

// 8. Gender ratio over time
router.get('/gender-ratio', employeeController.getGenderRatioOverTime);

// 9. Employees by province
router.get('/employees-by-province', employeeController.getEmployeesByProvince);

// Existing...
router.get('/gender-distribution', employeeController.getGenderDistribution);
router.get('/age-distribution', employeeController.getAgeDistribution);
router.get('/marital-status-distribution', employeeController.getMaritalStatusDistribution);
router.get('/nationality-distribution', employeeController.getNationalityDistribution);
router.get('/education-level-distribution', employeeController.getEducationLevelDistribution);


// Added the Routes on 2025/07/13 (on Sunday evening) ----------Start-----------------------

// Average tenure
router.get('/average-tenure', employeeController.getAverageTenure);

// Average performance rating
router.get('/average-rating', employeeController.getAverageRating);

// Employees by department
router.get('/employees-by-department', employeeController.getEmployeesByDepartment);

// Training participation by department
router.get('/training-participation', employeeController.getTrainingParticipation);

// Average salary by department
router.get('/average-salary', employeeController.getAverageSalary);

// Added the Routes on 2025/07/13 (on Sunday evening) ----------End-----------------------



module.exports = router;
