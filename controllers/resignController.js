const resignModel = require('../models/resignModel');

// Create Resignation
exports.createResignation = async (req, res) => {
  const roles = req.session.roles;

  if (roles === 'admin' || roles === 'hrm') {
    const { email, reason, exit_date } = req.body;

    if (!email || !reason || !exit_date) {
      return res.status(400).json({ error: 'Email, reason, and exit date are required.' });
    }

    try {
      const employee = await resignModel.findEmployeeByEmail(email);

      if (!employee) {
        return res.status(404).json({ error: 'Employee not found' });
      }

      const resignation = await resignModel.createResignation({
        employee_id: employee.employee_id,
        reason,
        exit_date
      });

      return res.status(201).json({ message: 'Resignation submitted', resignation });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.render('menu');
};

// Get Resignation History
exports.getResignationHistory = async (req, res) => {
  const roles = req.session.roles;

  if (roles === 'admin' || roles === 'hrm') {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    try {
      const history = await resignModel.getResignationHistoryByEmail(email);
      return res.json({ history });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.render('menu');
};

