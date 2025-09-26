const db = require('../config/db');

// 1. Get All Employees by user_id
exports.getAllEmployees = async (user_id) => {
  const [rows] = await db.query(`
    SELECT * FROM employees
    WHERE user_id = ?
    ORDER BY employee_id DESC
  `, [user_id]);

  return rows;
};

// 2. Get Full Employee Profile by employee_id + user_id
exports.getEmployeeProfile = async (employee_id, user_id) => {
  // Get base employee info
  const [employeeRows] = await db.query(`
    SELECT * FROM employees
    WHERE employee_id = ? AND user_id = ?
  `, [employee_id, user_id]);

  if (employeeRows.length === 0) return null;

  // Get all related data
  const [
    [educationRows],
    [jobRows],
    [performanceRows],
    [trainingRows],
    [compensationRows],
    [resignRows]
  ] = await Promise.all([
    db.query('SELECT * FROM education WHERE employee_id = ?', [employee_id]),
    db.query('SELECT * FROM job WHERE employee_id = ?', [employee_id]),
    db.query('SELECT * FROM performance WHERE employee_id = ?', [employee_id]),
    db.query('SELECT * FROM training WHERE employee_id = ?', [employee_id]),
    db.query('SELECT * FROM compensation WHERE employee_id = ?', [employee_id]),
    db.query('SELECT * FROM resign WHERE employee_id = ?', [employee_id])
  ]);

  return {
    ...employeeRows[0],
    education: educationRows,
    jobs: jobRows,
    performance: performanceRows,
    training: trainingRows,
    compensation: compensationRows[0] || null,
    resignation: resignRows[0] || null
  };
};

// Get employee
exports.getEmployee = async (employee_id) => {
  const [rows] = await db.query(`
    SELECT * FROM employees WHERE employee_id = ?
  `, [employee_id]);

  return rows[0];
};

// Get education
exports.getEducation = async (employee_id) => {
  const [rows] = await db.query(`
    SELECT * FROM education WHERE employee_id = ?
  `, [employee_id]);

  return rows[0];
};

// Get training
exports.getTraining = async (employee_id) => {
  const [rows] = await db.query(`
    SELECT * FROM training WHERE employee_id = ?
  `, [employee_id]);

  return rows[0];
};

// Get job
exports.getJob = async (employee_id) => {
  const [rows] = await db.query(`
    SELECT * FROM job WHERE employee_id = ?
  `, [employee_id]);

  return rows[0];
};

// Get compensation
exports.getCompensation = async (employee_id) => {
  const [rows] = await db.query(`
    SELECT * FROM compensation WHERE employee_id = ?
  `, [employee_id]);

  return rows[0];
};

// 3. Update Employee
exports.updateEmployee = async (employee_id, user_id, data) => {
  const {
    first_name, last_name, id_number, gender,
    nationality, marital_status, email, phone_number, address
  } = data;

  await db.query(`
    UPDATE employees SET
      first_name = ?,
      last_name = ?,
      id_number = ?,
      gender = ?,
      nationality = ?,
      marital_status = ?,
      email = ?,
      phone_number = ?,
      address = ?
    WHERE employee_id = ? AND user_id = ?
  `, [
    first_name, last_name, id_number, gender,
    nationality, marital_status, email, phone_number, address,
    employee_id, user_id
  ]);

  // Fetch updated employee
  const [updatedEmployee] = await db.query(`
    SELECT * FROM employees WHERE employee_id = ?
  `, [employee_id]);

  return updatedEmployee[0];
};

// 4. Update Compensation
exports.updateCompensation = async (employee_id, data) => {
  const { salary, bonus, effective_date } = data;

  await db.query(`
    UPDATE compensation SET
      salary = ?,
      bonus = ?,
      effective_date = ?
    WHERE employee_id = ?
  `, [salary, bonus, effective_date, employee_id]);

  // Fetch updated compensation
  const [updatedComp] = await db.query(`
    SELECT * FROM compensation WHERE employee_id = ?
  `, [employee_id]);

  return updatedComp[0];
};

// 5. Update Resignation
exports.updateResignation = async (employee_id, data) => {
  const { exit_date, reason, eligible_for_rehire } = data;

  await db.query(`
    UPDATE resign SET
      exit_date = ?,
      reason = ?,
      eligible_for_rehire = ?
    WHERE employee_id = ?
  `, [exit_date, reason, eligible_for_rehire, employee_id]);

  // Fetch updated resignation
  const [updatedResign] = await db.query(`
    SELECT * FROM resign WHERE employee_id = ?
  `, [employee_id]);

  return updatedResign[0];
};

// 6. Update Latest Job
exports.updateLatestJob = async (employee_id, data) => {
  const { position_title, start_date, end_date, employment_type, department, location, supervisor_id, job_level } = data;

  await db.query(`
    UPDATE job SET
      position_title = ?,
      start_date = ?,
      end_date = ?,
      employment_type = ?,
      department = ?, 
      location = ?, 
      supervisor_id = ?, 
      job_level = ?
    WHERE job_id = (
      SELECT job_id FROM (
        SELECT job_id FROM job WHERE employee_id = ? ORDER BY job_id DESC LIMIT 1
      ) AS temp
    )
  `, [position_title, start_date, end_date, employment_type, department, location, supervisor_id, job_level, employee_id]);

  // Fetch updated job
  const [updatedJob] = await db.query(`
    SELECT * FROM job WHERE employee_id = ? ORDER BY job_id DESC LIMIT 1
  `, [employee_id]);

  return updatedJob[0];
};

// 7. Update Latest Performance
exports.updateLatestPerformance = async (employee_id, data) => {
  const { review_date, review_period, rating } = data;

  await db.query(`
    UPDATE performance SET
      review_date = ?,
      review_period = ?,
      rating = ?
    WHERE performance_id = (
      SELECT performance_id FROM (
        SELECT performance_id FROM performance WHERE employee_id = ? ORDER BY performance_id DESC LIMIT 1
      ) AS temp
    )
  `, [review_date, review_period, rating, employee_id]);

  // Fetch updated performance
  const [updatedPerf] = await db.query(`
    SELECT * FROM performance WHERE employee_id = ? ORDER BY performance_id DESC LIMIT 1
  `, [employee_id]);

  return updatedPerf[0];
};

// 8. Update Latest Training
exports.updateLatestTraining = async (employee_id, data) => {
  const { course_name, completion_date, hours } = data;

  await db.query(`
    UPDATE training SET
      course_name = ?,
      completion_date = ?,
      hours = ?
    WHERE training_id = (
      SELECT training_id FROM (
        SELECT training_id FROM training WHERE employee_id = ? ORDER BY training_id DESC LIMIT 1
      ) AS temp
    )
  `, [course_name, completion_date, hours, employee_id]);

  // Fetch updated training
  const [updatedTraining] = await db.query(`
    SELECT * FROM training WHERE employee_id = ? ORDER BY training_id DESC LIMIT 1
  `, [employee_id]);

  return updatedTraining[0];
};

// 9. Update Latest Education
exports.updateLatestEducation = async (employee_id, data) => {
  const { institution, qualification, field_of_study, start_date, end_date, grade } = data;

  await db.query(`
    UPDATE education SET
      institution = ?,
      qualification = ?,
      field_of_study = ?,
      start_date = ?,
      end_date = ?,
      grade = ?
    WHERE education_id = (
      SELECT education_id FROM (
        SELECT education_id FROM education WHERE employee_id = ? ORDER BY education_id DESC LIMIT 1
      ) AS temp
    )
  `, [institution, qualification, field_of_study, start_date, end_date, grade, employee_id]);

  // Fetch updated education
  const [updatedEdu] = await db.query(`
    SELECT * FROM education WHERE employee_id = ? ORDER BY education_id DESC LIMIT 1
  `, [employee_id]);

  return updatedEdu[0];
};

// 10. Delete Employee (with cascade)
exports.deleteEmployee = async (employee_id, user_id) => {
  // First verify the employee belongs to the user
  const [employee] = await db.query(`
    SELECT * FROM employees 
    WHERE employee_id = ? AND user_id = ?
  `, [employee_id, user_id]);

  if (employee.length === 0) {
    throw new Error('Employee not found or not authorized');
  }

  // Delete the employee (related records will be deleted automatically by cascade)
  await db.query('DELETE FROM employees WHERE employee_id = ?', [employee_id]);

  return { success: true, message: 'Employee and all related data deleted successfully' };
};

