// db.js should export a connected Pool instance for MySQL
const db = require('../config/db');

exports.getAllEmployees = async () => {
  const [rows] = await db.query('SELECT * FROM employees');
  return rows;
};

exports.getEmployeeById = async (employee_id) => {
  const [rows] = await db.query('SELECT * FROM employees WHERE employee_id = ?', [employee_id]);
  return rows[0] || null;
};

exports.insertEmployee = async (data) => {
  const {
    first_name, last_name, id_number, gender,
    nationality, marital_status, email, phone_number, 
    address, user_id, hire_date, date_of_birth
  } = data;

  const [result] = await db.query(
    `INSERT INTO employees 
    (first_name, last_name, id_number, gender, nationality, marital_status, email, phone_number, address, user_id, created_at, hire_date, date_of_birth)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?)`,
    [first_name, last_name, id_number, gender, nationality, marital_status, email, phone_number, address, user_id, hire_date, date_of_birth]
  );

  return result; // contains insertId
};


exports.createEmployee = async (data) => {
  const {
    first_name, last_name, id_number, gender,
    nationality, marital_status, email, phone_number, 
    address, user_id, hire_date, date_of_birth
  } = data;

  const result = await db.query(
    `INSERT INTO employees 
    (first_name, last_name, id_number, gender, nationality, marital_status, email, phone_number, address, user_id, created_at, hire_date, date_of_birth)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?)`,
    [first_name, last_name, id_number, gender, nationality, marital_status, email, phone_number, address, user_id, hire_date, date_of_birth]
  );

  // Fetch the newly created employee with all fields including employee_id
  const [newEmployee] = await db.query(
    'SELECT * FROM employees WHERE employee_id = ?', 
    [result.insertId]
  );
  return newEmployee[0];
};

exports.getEmployeeByEmail = async (supervisor_email) => {
  const [rows] = await db.query(
    `SELECT * FROM employees WHERE email = ?`,
    [supervisor_email]
  );
  
  // Return the first matching employee (or null if not found)
  return rows[0] || null;
};

exports.createEducation = async (data) => {
  const { employee_id, institution, qualification, field_of_study, start_date, end_date, education_level } = data;

  const result = await db.query(
    `INSERT INTO education 
    (employee_id, institution, qualification, field_of_study, start_date, end_date, education_level) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [employee_id, institution, qualification, field_of_study, start_date, end_date, education_level]
  );

  // Fetch the newly created education record
  const [newEducation] = await db.query('SELECT * FROM education WHERE education_id = ?', [result.insertId]);
  return newEducation[0];
};

exports.createTraining = async (data) => {
  const { employee_id, course_name, completion_date, hours, provider } = data;

  const result = await db.query(
    `INSERT INTO training 
    (employee_id, course_name, completion_date, hours, provider) 
    VALUES (?, ?, ?, ?, ?)`,
    [employee_id, course_name, completion_date, hours, provider]
  );

  // Fetch the newly created training record
  const [newTraining] = await db.query('SELECT * FROM training WHERE training_id = ?', [result.insertId]);
  return newTraining[0];
};

exports.createJob = async (data) => {
  const { employee_id, position_title, employment_type, start_date, end_date, department, location, supervisor_id, job_level } = data;

  const result = await db.query(
    `INSERT INTO job 
    (employee_id, position_title, employment_type, start_date, end_date, department, location, supervisor_id, job_level) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [employee_id, position_title, employment_type, start_date, end_date, department, location, supervisor_id, job_level]
  );

  // Fetch the newly created job record
  const [newJob] = await db.query('SELECT * FROM job WHERE job_id = ?', [result.insertId]);
  return newJob[0];
};

exports.createCompensation = async (data) => {
  const { employee_id, salary, bonus, effective_date } = data;

  const result = await db.query(
    `INSERT INTO compensation 
    (employee_id, salary, bonus, effective_date) 
    VALUES (?, ?, ?, ?)`,
    [employee_id, salary, bonus, effective_date]
  );

  // Fetch the newly created compensation record
  const [newCompensation] = await db.query('SELECT * FROM compensation WHERE compensation_id = ?', [result.insertId]);
  return newCompensation[0];
};

