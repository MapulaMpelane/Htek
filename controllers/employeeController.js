const employeeModel = require('../models/employeeModel');

exports.getEmployees = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const employees = await employeeModel.getAllEmployees();
      return res.json(employees);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

exports.addEmployee = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const result = await employeeModel.createEmployee(req.body);
      req.session.empId = result.employee_id;
      return res.redirect('/education');
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Tied with employee insertion------------------------Start--------------------------------

exports.addTempEmployee = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const emp_Det = req.body;
    req.session.employeeDet = emp_Det;
    return res.redirect('/education');
  }

  return res.render('menu');
};

exports.addTempEducation = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const education_Det = req.body;
    req.session.educationDet = education_Det;
    return res.redirect('/training');
  }

  return res.render('menu');
};

exports.addTempTraining = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const training_Det = req.body;
    req.session.trainingDet = training_Det;
    return res.redirect('/job');
  }

  return res.render('menu');
};

exports.addTempJob = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const job_Det = req.body;
    req.session.jobDet = job_Det;
    return res.redirect('/compensation');
  }

  return res.render('menu');
};

exports.addTempCompensation = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const compensation_Det = req.body;

      // employee
      // const employee = req.session.employeeDet;
      // employee.user_id = req.session.userId;
      // const createdEmployee = await employeeModel.createEmployee(employee);

      // Add employee
      const employee = req.session.employeeDet;
      employee.user_id = req.session.userId;
      
      const result = await employeeModel.insertEmployee(employee); // new method
      const employee_id = result.insertId;

      // education
      const education = req.session.educationDet;
      education.employee_id = employee_id;
      await employeeModel.createEducation(education);

      // training
      const training = req.session.trainingDet;
      training.employee_id = employee_id;
      await employeeModel.createTraining(training);
      
      
      
      // compensation
      const compensation = compensation_Det;
      compensation.employee_id = employee_id;
      await employeeModel.createCompensation(compensation);

      req.session.compensationDet = compensation_Det;

      // job
      const job = req.session.jobDet;
      const superEmployee = await employeeModel.getEmployeeByEmail(job.supervisor_email);

      if (superEmployee) {
        job.employee_id = employee_id;
        job.supervisor_id = superEmployee.employee_id;
        await employeeModel.createJob(job);
      } else {
        return res.render('error_in_inputs', { 
          error: 
          "Supervisor not found. Please enter a valid supervisor email. To do that you may need to go to the manage employees page and select the employee you need to update the details for and update the Job details." 
        });
      }
      
      return res.redirect('/compensation?success=true');
    } catch (err) {
      console.error('Error in employee creation flow:', err);
      return res.redirect('/compensation?success=false');
    }
  }

  return res.render('menu');
};

// Tied with employee insertion------------------------End--------------------------------


