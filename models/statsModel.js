const db = require('../config/db');

// Get total number of employees for a user
exports.getTotalEmployees = async (user_id) => {
  const [rows] = await db.query(
    'SELECT COUNT(*) AS total_employees FROM employees WHERE user_id = ?',
    [user_id]
  );
  return parseInt(rows[0].total_employees);
};

// Get active employees (not in resign table)
exports.getActiveEmployees = async (user_id) => {
  const [rows] = await db.query(`
    SELECT COUNT(*) AS active_employees
    FROM employees e
    WHERE e.user_id = ?
    AND e.employee_id NOT IN (SELECT r.employee_id FROM resign r)
  `, [user_id]);
  return parseInt(rows[0].active_employees);
};

// Get resigned employees
exports.getResignedEmployees = async (user_id) => {
  const [rows] = await db.query(`
    SELECT COUNT(*) AS resigned_employees
    FROM resign r
    JOIN employees e ON r.employee_id = e.employee_id
    WHERE e.user_id = ?
  `, [user_id]);
  return parseInt(rows[0].resigned_employees);
};

// Most common job
exports.getMostCommonJob = async (user_id) => {
  const [rows] = await db.query(`
    SELECT j.position_title, COUNT(*) AS count
    FROM job j
    JOIN employees e ON j.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY j.position_title
    ORDER BY count DESC
    LIMIT 1
  `, [user_id]);

  if (rows.length === 0) return null;

  return {
    title: rows[0].position_title,
    count: parseInt(rows[0].count)
  };
};

// Most common employment type
exports.getMostCommonEmploymentType = async (user_id) => {
  const [rows] = await db.query(`
    SELECT j.employment_type, COUNT(*) AS count
    FROM job j
    JOIN employees e ON j.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY j.employment_type
    ORDER BY count DESC
    LIMIT 1
  `, [user_id]);

  if (rows.length === 0) return null;

  return {
    employmentType: rows[0].employment_type,
    count: parseInt(rows[0].count),
  };
};

// Employee growth over time
exports.getEmployeeGrowthOverTime = async (user_id) => {
  const [rows] = await db.query(`
    SELECT DATE_FORMAT(j.start_date, '%Y-%m') AS month,
           COUNT(DISTINCT j.employee_id) AS employee_count
    FROM job j
    JOIN employees e ON j.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY month
    ORDER BY month
  `, [user_id]);

  return rows.map(row => ({
    month: row.month,
    employeeCount: parseInt(row.employee_count),
  }));
};

// Resignation trends
exports.getResignationTrends = async (user_id) => {
  const [rows] = await db.query(`
    SELECT DATE_FORMAT(r.exit_date, '%Y-%m') AS month,
           COUNT(*) AS resignations_count
    FROM resign r
    JOIN employees e ON r.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY month
    ORDER BY month
  `, [user_id]);

  return rows.map(row => ({
    month: row.month,
    resignationsCount: parseInt(row.resignations_count),
  }));
};

// Gender ratio over time
exports.getGenderRatioOverTime = async (user_id) => {
  const [rows] = await db.query(`
    SELECT
      DATE_FORMAT(e.created_at, '%Y-%m') AS month,
      e.gender,
      COUNT(DISTINCT e.employee_id) AS count
    FROM employees e
    JOIN job j ON e.employee_id = j.employee_id
    WHERE e.user_id = ?
    GROUP BY month, e.gender
    ORDER BY month, e.gender
  `, [user_id]);

  const grouped = {};
  rows.forEach(row => {
    const month = row.month;
    if (!grouped[month]) grouped[month] = { male: 0, female: 0 };
    grouped[month][row.gender.toLowerCase()] = parseInt(row.count);
  });

  return grouped;
};

// Employees by province
exports.getEmployeesByProvince = async (user_id) => {
  const [rows] = await db.query(`
    SELECT
      CASE
        WHEN e.address LIKE '%gauteng%' THEN 'Gauteng'
        WHEN e.address LIKE '%western cape%' THEN 'Western Cape'
        WHEN e.address LIKE '%eastern cape%' THEN 'Eastern Cape'
        WHEN e.address LIKE '%kwazulu%' OR e.address LIKE '%natal%' THEN 'KwaZulu-Natal'
        WHEN e.address LIKE '%limpopo%' THEN 'Limpopo'
        WHEN e.address LIKE '%mpumalanga%' THEN 'Mpumalanga'
        WHEN e.address LIKE '%north west%' THEN 'North West'
        WHEN e.address LIKE '%free state%' THEN 'Free State'
        WHEN e.address LIKE '%northern cape%' THEN 'Northern Cape'
        ELSE 'Unknown'
      END AS province,
      COUNT(*) AS employee_count
    FROM employees e
    WHERE e.user_id = ?
    GROUP BY province
    ORDER BY employee_count DESC
  `, [user_id]);

  return rows.map(row => ({
    province: row.province,
    count: parseInt(row.employee_count)
  }));
};

// Gender Distribution
exports.getGenderDistribution = async (user_id) => {
  const [rows] = await db.query(`
    SELECT gender, COUNT(*) AS count
    FROM employees
    WHERE user_id = ?
    GROUP BY gender
  `, [user_id]);

  return rows.map(row => ({
    gender: row.gender || 'Unknown',
    count: parseInt(row.count)
  }));
};

// Age Distribution
exports.getAgeDistribution = async (user_id) => {
  const [rows] = await db.query(`
    SELECT TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS age
    FROM employees
    WHERE user_id = ?
  `, [user_id]);

  const ageGroups = { '20-29': 0, '30-39': 0, '40-49': 0, '50-59': 0, '60+': 0 };

  rows.forEach(row => {
    const age = row.age;
    if (age >= 20 && age <= 29) ageGroups['20-29']++;
    else if (age >= 30 && age <= 39) ageGroups['30-39']++;
    else if (age >= 40 && age <= 49) ageGroups['40-49']++;
    else if (age >= 50 && age <= 59) ageGroups['50-59']++;
    else if (age >= 60) ageGroups['60+']++;
  });

  return ageGroups;
};

// Marital Status Distribution
exports.getMaritalStatusDistribution = async (user_id) => {
  const [rows] = await db.query(`
    SELECT marital_status, COUNT(*) AS count
    FROM employees
    WHERE user_id = ?
    GROUP BY marital_status
  `, [user_id]);

  return rows.map(row => ({
    status: row.marital_status || 'Unknown',
    count: parseInt(row.count)
  }));
};

// Nationality Breakdown
exports.getNationalityDistribution = async (user_id) => {
  const [rows] = await db.query(`
    SELECT nationality, COUNT(*) AS count
    FROM employees
    WHERE user_id = ?
    GROUP BY nationality
  `, [user_id]);

  return rows.map(row => ({
    nationality: row.nationality || 'Unknown',
    count: parseInt(row.count)
  }));
};

// Qualification Level Distribution
exports.getEducationLevelDistribution = async (user_id) => {
  const [rows] = await db.query(`
    SELECT education_level, COUNT(*) AS count
    FROM education ed
    JOIN employees e ON ed.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY education_level
  `, [user_id]);

  return rows.map(row => ({
    level: row.education_level || 'Unknown',
    count: parseInt(row.count)
  }));
};

// Average tenure of employees (in years)
exports.getAverageTenure = async (user_id) => {
  const [rows] = await db.query(`
    SELECT AVG(TIMESTAMPDIFF(YEAR, hire_date, CURDATE())) AS avg_tenure
    FROM employees 
    WHERE user_id = ?
    AND employee_id NOT IN (SELECT employee_id FROM resign)
  `, [user_id]);
  return parseFloat(rows[0].avg_tenure).toFixed(1);
};

// Average performance rating
exports.getAverageRating = async (user_id) => {
  const [rows] = await db.query(`
    SELECT AVG(p.rating) AS avg_rating
    FROM performance p
    JOIN employees e ON p.employee_id = e.employee_id
    WHERE e.user_id = ?
  `, [user_id]);
  return parseFloat(rows[0].avg_rating).toFixed(1);
};

// Employees by department
exports.getEmployeesByDepartment = async (user_id) => {
  const [rows] = await db.query(`
    SELECT j.department, COUNT(*) AS count
    FROM job j
    JOIN employees e ON j.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY j.department
    ORDER BY count DESC
  `, [user_id]);
  
  return rows.map(row => ({
    department: row.department,
    count: parseInt(row.count)
  }));
};

// Training participation by department
exports.getTrainingParticipation = async (user_id) => {
  const [rows] = await db.query(`
    SELECT j.department, COUNT(t.training_id) AS trainings
    FROM training t
    JOIN job j ON t.employee_id = j.employee_id
    JOIN employees e ON t.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY j.department
    ORDER BY trainings DESC
  `, [user_id]);
  
  return rows.map(row => ({
    department: row.department,
    count: parseInt(row.trainings)
  }));
};

// Average salary by department
exports.getAverageSalary = async (user_id) => {
  const [rows] = await db.query(`
    SELECT j.department, AVG(c.salary) AS avg_salary
    FROM compensation c
    JOIN job j ON c.employee_id = j.employee_id
    JOIN employees e ON c.employee_id = e.employee_id
    WHERE e.user_id = ?
    GROUP BY j.department
    ORDER BY avg_salary DESC
  `, [user_id]);
  
  return rows.map(row => ({
    department: row.department,
    avgSalary: parseFloat(row.avg_salary).toFixed(2)
  }));
};

