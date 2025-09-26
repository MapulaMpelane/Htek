const employeeModel = require('../models/statsModel');

// Total number of employees
exports.getTotalEmployees = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const totalEmployees = await employeeModel.getTotalEmployees(user_id);
      return res.json({ count: totalEmployees }); // Frontend expects "count"
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Total number of active employees
exports.getActiveEmployees = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const activeEmployees = await employeeModel.getActiveEmployees(user_id);
      return res.json({ count: activeEmployees });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Total number of resigned employees
exports.getResignedEmployees = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const resignedEmployees = await employeeModel.getResignedEmployees(user_id);
      return res.json({ count: resignedEmployees });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Most common job title
exports.getMostCommonJob = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const job = await employeeModel.getMostCommonJob(user_id);
      return res.json({ position_title: job.title });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Most common employment type
exports.getMostCommonEmploymentType = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const type = await employeeModel.getMostCommonEmploymentType(user_id);
      return res.json({ employment_type: type.employmentType });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Employee growth over time
exports.getEmployeeGrowthOverTime = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const growthData = await employeeModel.getEmployeeGrowthOverTime(user_id);
      const formatted = growthData.map(row => ({
        month: row.month,
        count: row.employeeCount
      }));
      return res.json(formatted);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Resignation trends
exports.getResignationTrends = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const trends = await employeeModel.getResignationTrends(user_id);
      const formatted = trends.map(row => ({
        month: row.month,
        count: row.resignationsCount
      }));
      return res.json(formatted);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Gender ratio over time
exports.getGenderRatioOverTime = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const data = await employeeModel.getGenderRatioOverTime(user_id);
      return res.json(data);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Employees by province
exports.getEmployeesByProvince = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const user_id = req.session.userId;
      const data = await employeeModel.getEmployeesByProvince(user_id);
      return res.json(data);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

// Path protection helper
const protectPath = (req, res) => {
  const roles = req.session.roles;
  if (roles === 'admin' || roles === 'hrm') {
    return true;
  }
  res.render('menu');
  return false;
};

// New Section of Stats ----------------Start-----------------------

exports.getGenderDistribution = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getGenderDistribution(req.session.userId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAgeDistribution = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getAgeDistribution(req.session.userId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMaritalStatusDistribution = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getMaritalStatusDistribution(req.session.userId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getNationalityDistribution = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getNationalityDistribution(req.session.userId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEducationLevelDistribution = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getEducationLevelDistribution(req.session.userId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// New Section of Stats ----------------End-----------------------

// Added the Controllers on 2025/07/13 (on Sunday evening) ----------Start-----------------------

exports.getAverageTenure = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const tenure = await employeeModel.getAverageTenure(req.session.userId);
    return res.json({ tenure });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getAverageRating = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const rating = await employeeModel.getAverageRating(req.session.userId);
    return res.json({ rating });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getEmployeesByDepartment = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getEmployeesByDepartment(req.session.userId);
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTrainingParticipation = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getTrainingParticipation(req.session.userId);
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getAverageSalary = async (req, res) => {
  if (!protectPath(req, res)) return;

  try {
    const data = await employeeModel.getAverageSalary(req.session.userId);
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Added the Controllers on 2025/07/13 (on Sunday evening) ----------End-----------------------
