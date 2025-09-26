const employeeModel = require('../models/editEmployeeModel');
const employeeModelReq = require('../models/employeeModel');

// Get all employees (controller)
exports.viewEmployees = async (req, res) => {
  const user_id = req.session.userId;
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const employees = await employeeModel.getAllEmployees(user_id);
      return res.render('ManageEmployees', { employees: employees });
    } catch (err) {
      console.error('Error fetching employees:', err);
      return res.render('ManageEmployees', { employees: [], error: 'Failed to load employees' });
    }
  }

  return res.render('menu');
};

// Get Employees
exports.getEmployeeDetails = async (req, res) => {
  const { employee_id, action } = req.body;
  req.session.employee_id = employee_id;
  user_id = req.session.userId;

  const roles = req.session.roles;

  if(roles == 'admin' || roles == 'hrm') {
    const employee = await employeeModel.getEmployee(employee_id);

    if(action === 'delete') {
      await employeeModel.deleteEmployee(employee_id, user_id);
      return res.redirect('/manage-employee');
    }

    return res.render('edit-employee', { 
      employee: employee,
      success: null,
      error: null
     });
  }

  return res.render('menu');
}

// Get Employees back
exports.getEmployeeDetailsBack = async (req, res) => {
  employee_id = req.session.employee_id;

  const roles = req.session.roles;

  if(roles == 'admin' || roles == 'hrm') {
    const employee = await employeeModel.getEmployee(employee_id);

    return res.render('edit-employee', { 
      employee: employee,
      success: null,
      error: null
     });
  }

  return res.render('menu');
}

// Get Education
exports.getEducationDetails = async (req, res) => {
  
  const employee_id = req.session.employee_id;

  const roles = req.session.roles;

  if(roles == 'admin' || roles == 'hrm') {
    const education = await employeeModel.getEducation(employee_id);
    return res.render('edit-education', { 
      education: education,
      success: null,
      error: null
     });
  }

  return res.render('menu');
}

// Get Compensation
exports.getCompensationDetails = async (req, res) => {
  const employee_id = req.session.employee_id;

  const roles = req.session.roles;

  if(roles == 'admin' || roles == 'hrm') {
    const compensation = await employeeModel.getCompensation(employee_id);
    return res.render('edit-compensation', { 
      compensation: compensation,
      success: null,
      error: null
     });
  }

  return res.render('menu');
}

// Get Job
exports.getJobDetails = async (req, res) => {
  const employee_id = req.session.employee_id;

  const roles = req.session.roles;

  if(roles == 'admin' || roles == 'hrm') {
    const job = await employeeModel.getJob(employee_id);

    // Peace
    if (!job) { 
      return res.render('edit-job', { 
      job: null,
      success: null,
      error: null});
    }
    // Peace
    const supervisor_id = job.supervisor_id;
    const supervisor = await employeeModel.getEmployee(supervisor_id);

    job.supervisor_email = supervisor.email;

    return res.render('edit-job', { 
      job: job,
      success: null,
      error: null
     });
  }

  return res.render('menu');
}

// Get Training
exports.getTrainingDetails = async (req, res) => {
  const employee_id = req.session.employee_id;

  const roles = req.session.roles;

  if(roles == 'admin' || roles == 'hrm') {
    const training = await employeeModel.getTraining(employee_id);
    return res.render('edit-training', { 
      training: training,
      success: null,
      error: null
     });
  }

  return res.render('menu');
}

// Update core employee details
exports.updateEmployeeDetails = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const { action } = req.body;
    const employee_id = req.session.employee_id;
    const user_id = req.session.userId;

    if (action === 'next') {
      return res.redirect('/edit-education');
    } else if (action === 'back') {
      return res.redirect('/manage-employee');
    }

    try {
      await employeeModel.updateEmployee(employee_id, user_id, req.body);
      const updated = await employeeModel.getEmployee(employee_id);
      return res.render('edit-employee', {
        employee: updated,
        success: 'Employee details updated',
        error: null
      });
    } catch (err) {
      console.error(err);
      const fallback = await employeeModel.getEmployee(employee_id);
      return res.render('edit-employee', {
        employee: fallback,
        success: null,
        error: 'Failed to update employee'
      });
    }
  }

  return res.render('menu');
};

// Update latest education
exports.updateEducation = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const { action } = req.body;
    const employee_id = req.session.employee_id;

    if (action === 'next') {
      return res.redirect('/edit-training');
    } else if (action === 'back') {
      return res.redirect('/edit-employee-back');
    }

    try {
      await employeeModel.updateLatestEducation(employee_id, req.body);
      const updated = await employeeModel.getEducation(employee_id);
      return res.render('edit-education', {
        education: updated,
        success: 'Education updated',
        error: null
      });
    } catch (err) {
      console.error(err);
      const fallback = await employeeModel.getEducation(employee_id);
      return res.render('edit-education', {
        education: fallback,
        success: null,
        error: 'Failed to update education'
      });
    }
  }

  return res.render('menu');
};

// Update latest training
exports.updateTraining = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const { action } = req.body;
    const employee_id = req.session.employee_id;

    if (action === 'next') {
      return res.redirect('/edit-job');
    } else if (action === 'back') {
      return res.redirect('/edit-education');
    }

    try {
      await employeeModel.updateLatestTraining(employee_id, req.body);
      const updated = await employeeModel.getTraining(employee_id);
      return res.render('edit-training', {
        training: updated,
        success: 'Training updated',
        error: null
      });
    } catch (err) {
      console.error(err);
      const fallback = await employeeModel.getTraining(employee_id);
      return res.render('edit-training', {
        training: fallback,
        success: null,
        error: 'Failed to update training'
      });
    }
  }

  return res.render('menu');
};

// Update latest job
exports.updateJob = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const { action } = req.body;
    const employee_id = req.session.employee_id;

    if (action === 'next') {
      return res.redirect('/edit-compensation');
    } else if (action === 'back') {
      return res.redirect('/edit-training');
    }

    const supervisor_email = req.body.supervisor_email;
    const supervisor = await employeeModelReq.getEmployeeByEmail(supervisor_email);
    
    if (!supervisor) {
      return res.render('error_in_inputs_updates', { 
        error: 
        "Supervisor not found. Please enter a valid supervisor email. To do that you may need to click the below link and update the Job details." 
      });
    }

    const supervisor_id = supervisor.employee_id;
    const data = req.body;
    data.supervisor_id = supervisor_id;

    try {
      await employeeModel.updateLatestJob(employee_id, data);
      const updated = await employeeModel.getJob(employee_id);
      updated.supervisor_email = supervisor_email;
      return res.render('edit-job', {
        job: updated,
        success: 'Job updated',
        error: null
      });
    } catch (err) {
      console.error(err);
      const fallback = await employeeModel.getJob(employee_id);
      return res.render('edit-job', {
        job: fallback,
        success: null,
        error: 'Failed to update job'
      });
    }
  }

  return res.render('menu');
};

// Update broken job details
exports.updateBrokenJob = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const { action } = req.body;
    const employee_id = req.session.employee_id;

    if (action === 'next') {
      return res.redirect('/edit-compensation');
    } else if (action === 'back') {
      return res.redirect('/edit-training');
    }

    try {
      // await employeeModel.updateLatestJob(employee_id, req.body);

      // job
      const supervisor_email = req.body.supervisor_email;
      const superEmployee = await employeeModelReq.getEmployeeByEmail(supervisor_email);
      const supervisor_id = superEmployee .employee_id;
      const job = req.body;
      job.supervisor_id = supervisor_id;

      if (superEmployee) {
        job.employee_id = employee_id;
        job.supervisor_id = superEmployee.employee_id;
        await employeeModelReq.createJob(job);
      } else {
        return res.render('error_in_inputs_updates', { 
          error: 
          "Supervisor not found. Please enter a valid supervisor email. To do that you may need to click the below link and update the Job details." 
        });
      }

      const updated = await employeeModel.getJob(employee_id);
      updated.supervisor_email = supervisor_email;
      return res.render('edit-job', {
        job: updated,
        success: 'Job updated',
        error: null
      });
    } catch (err) {
      console.error(err);
      const fallback = await employeeModel.getJob(employee_id);
      return res.render('edit-job', {
        job: fallback,
        success: null,
        error: 'Failed to update job'
      });
    }
  }

  return res.render('menu');
};

// Update compensation
exports.updateCompensation = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    const { action } = req.body;
    const employee_id = req.session.employee_id;

    if (action === 'cancel') {
      return res.redirect('/manage-employee');
    } else if (action === 'back') {
      return res.redirect('/edit-job');
    }

    try {
      await employeeModel.updateCompensation(employee_id, req.body);
      const updated = await employeeModel.getCompensation(employee_id);
      return res.render('edit-compensation', {
        compensation: updated,
        success: 'Compensation updated',
        error: null
      });
    } catch (err) {
      console.error(err);
      const fallback = await employeeModel.getCompensation(employee_id);
      return res.render('edit-compensation', {
        compensation: fallback,
        success: null,
        error: 'Failed to update compensation'
      });
    }
  }

  return res.render('menu');
};

