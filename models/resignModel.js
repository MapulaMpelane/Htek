const db = require('../config/db');

// Get employee ID by email
exports.findEmployeeByEmail = async (email) => {
  const [rows] = await db.query('SELECT employee_id FROM employees WHERE email = ?', [email]);
  return rows[0] || null;
};

// Create resignation record
exports.createResignation = async ({ employee_id, reason, exit_date }) => {
  const result = await db.query(
    `
    INSERT INTO resign (employee_id, reason, exit_date, submitted_at)
    VALUES (?, ?, ?, NOW())
    `,
    [employee_id, reason, exit_date]
  );

  // Fetch the newly created resignation record
  const [newResignation] = await db.query(
    'SELECT * FROM resign WHERE resign_id = ?', 
    [result.insertId]
  );
  return newResignation[0];
};

// Get resignation history by email
exports.getResignationHistoryByEmail = async (email) => {
  const [empRows] = await db.query(
    'SELECT employee_id FROM employees WHERE email = ?', 
    [email]
  );

  if (empRows.length === 0) {
    throw new Error('Employee not found');
  }

  const employee_id = empRows[0].employee_id;

  const [historyRows] = await db.query(
    `SELECT * FROM resign WHERE employee_id = ? ORDER BY submitted_at DESC`,
    [employee_id]
  );

  return historyRows;
};

