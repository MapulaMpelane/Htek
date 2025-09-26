const db = require('../config/db');

// Get all applications
exports.getAllApplications = async () => {
  const [rows] = await db.query('SELECT * FROM applications');
  return rows;
};

// Get single application by email
exports.getApplicationByEmail = async (email) => {
  const result = await db.query('SELECT * FROM applications WHERE email = ?', [email]);
  return result[0];
};


// Get single application by ID
exports.getApplicationById = async (application_id) => {
  const [rows] = await db.query('SELECT * FROM applications WHERE application_id = ?',[application_id]);
  return rows[0]; // ✅ return the first object, not the array
};


// Create new application
exports.createApplication = async (data) => {
  const {
    firstName,
    lastName,
    birthDate,
    gender,
    email,
    phone,
    address,
    nationality,
    ID_no, 
    CV_COPY,
    coverLetter_COPY,
    ID_COPY, // file path
    academic_transcript_COPY,
    startDate,
    hours,
    status = 'pending' // default status
  } = data;

  const result = await db.query(
    `INSERT INTO applications (
      firstName, lastName, birthDate, gender, email, phone, address, nationality, ID_no, CV_COPY, coverLetter_COPY, ID_COPY, academic_transcript_COPY, startDate, hours, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
        firstName,
        lastName,
        birthDate,
        gender,
        email,
        phone,
        address,
        nationality,
        ID_no, 
        CV_COPY,
        coverLetter_COPY,
        ID_COPY, 
        academic_transcript_COPY,
        startDate,
        hours,
        status
    ]
  );

  const [newApplication] = await db.query('SELECT * FROM applications WHERE application_id = ?', [result.insertId]);
  return newApplication;
};

// Update application
// Update ONLY status
exports.updateApplication = async (application_id, data) => {
  const { status } = data;

  await db.query(
    `UPDATE applications 
     SET status = ? 
     WHERE application_id = ?`,
    [status, application_id]
  );

  const [updatedApplication] = await db.query(
    'SELECT * FROM applications WHERE application_id = ?',
    [application_id]
  );
  return updatedApplication;
};

// Delete application
exports.deleteApplication = async (application_id) => {
  const [applicationToDelete] = await db.query('SELECT * FROM applications WHERE application_id = ?', [application_id]);
  await db.query('DELETE FROM applications WHERE application_id = ?', [application_id]);
  return applicationToDelete;
};
