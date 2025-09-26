const db = require('../config/db');

// Get single user by email
exports.getUserByEmail = async (email) => {
  const result = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  return result[0]; // return single user (MySQL returns array directly)
};

// Get all users
exports.getAllUsers = async () => {
  const result = await db.query('SELECT * FROM users');
  return result; // MySQL returns array directly
};

// Get single user by ID
exports.getUserById = async (id) => {
  const result = await db.query('SELECT * FROM users WHERE user_id = ?', [id]);
  return result[0]; // MySQL returns array directly
};

// Create new user
exports.createUser = async (data) => {
  const { email, username, password, role } = data;
  const result = await db.query(
    'INSERT INTO users (email, username, password, role) VALUES (?, ?, ?, ?)',
    [email, username, password, role]
  );
  // For MySQL, we need to fetch the newly created user
  const [newUser] = await db.query('SELECT * FROM users WHERE user_id = ?', [result.insertId]);
  return newUser;
};

// Update user
exports.updateUser = async (id, data) => {
  const { email, username, password } = data;
  await db.query(
    'UPDATE users SET email = ?, username = ?, password = ? WHERE user_id = ?',
    [email, username, password, id]
  );
  // Fetch the updated user
  const [updatedUser] = await db.query('SELECT * FROM users WHERE user_id = ?', [id]);
  return updatedUser;
};

// Delete user
exports.deleteUser = async (id) => {
  // First get the user to return later
  const [userToDelete] = await db.query('SELECT * FROM users WHERE user_id = ?', [id]);
  await db.query('DELETE FROM users WHERE user_id = ?', [id]);
  return userToDelete; // Return the deleted user data
};

