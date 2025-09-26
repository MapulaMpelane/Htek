const userModel = require('../models/userModel');

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.getUserByEmail(email);

    if (!user) {
      return res.status(404).json({ success: false, message: "This Email is not registered!" });
    }

    if (user.password !== password) { // For demo only — use bcrypt in production
      return res.status(401).json({ success: false, message: "Wrong password!" });
    }

    // Login successful — you could use sessions or JWT here
    req.session.userId = user.user_id;
    res.redirect('/employee');

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await userModel.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await userModel.getUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addUser = async (req, res) => {
  try {
    const result = await userModel.createUser(req.body);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const result = await userModel.updateUser(req.params.id, req.body);
    res.json({ affectedRows: result.affectedRows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const result = await userModel.deleteUser(req.params.id);
    res.json({ affectedRows: result.affectedRows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
