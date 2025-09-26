const userModel = require('../models/userModel');
const argon2 = require('argon2');

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.render('login', { error: "Please provide both email and password" });
  }

  try {
    // Find user by email
    const [user] = await userModel.getUserByEmail(email);
    if (!user) {
      return res.render('login', { error: "This email is not registered" });
    }

    // Verify password using argon2
    const isPasswordValid = await argon2.verify(user.password, password); 
    if (!isPasswordValid) {
      return res.render('login', { error: "Incorrect email or password" });
    }

    // Set session variables
    req.session.userId = user.user_id;
    req.session.username = user.username;
    req.session.email = user.email;
    req.session.roles = user.role;

    // Redirect based on role
    if (user.role === "admin") {
      return res.redirect('/employee-home');
    } else if (user.role === "hrm") {
      return res.redirect('/employee-home');
    } else {
      return res.render('login', { error: "Access Denied, you are not an Admin or User" });
    }
  } catch (err) {
    console.error('Error during login:', err);
    return res.render('login', { error: "Server error, please try again later" });
  }
};

exports.addUser = async (req, res) => {
  let personInfo = req.body;
  let Role = req.body.role;

  if (!personInfo.email || !personInfo.username || !personInfo.password || !personInfo.passwordConf) {
    return res.status(400).send({ "Error": "Please fill out all fields" });
  }

  if (personInfo.password !== personInfo.passwordConf) {
    return res.status(400).send({ "Error": "Passwords do not match" });
  }

  try {
    // Check if email exists
    const [existingUser] = await userModel.getUserByEmail(personInfo.email);
    if (existingUser) {
      return res.status(400).send({ "Error": "Email is already used" });
    }

    // Hash password
    const hashedPassword = await argon2.hash(personInfo.password);

    // Create user
    await userModel.createUser({
      email: personInfo.email,
      username: personInfo.username,
      password: hashedPassword,
      role: Role
    });

    return res.status(200).send({ "Success": "You are registered, You can login now." });

  } catch (err) {
    console.error('Error during registration:', err);
    return res.status(500).send({ "Error": "Server error, please try again later" });
  }
};

exports.getUsers = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const users = await userModel.getAllUsers();
      return res.json(users);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

exports.getUser = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const [user] = await userModel.getUserById(req.params.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json(user);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

exports.updateUser = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const result = await userModel.updateUser(req.params.id, req.body);
      return res.json({ affectedRows: result.affectedRows });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};

exports.deleteUser = async (req, res) => {
  const roles = req.session.roles;

  if (roles == 'admin' || roles == 'hrm') {
    try {
      const result = await userModel.deleteUser(req.params.id);
      return res.json({ affectedRows: result.affectedRows });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.render('menu');
};


