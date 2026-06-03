const jwt = require('jsonwebtoken');
const axios = require('axios');
const { validationResult } = require('express-validator');
const TokenBlacklist = require('../models/TokenBlacklist');

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const response = await axios.post(
      `${process.env.USER_SERVICE_URL}/api/users/internal/authenticate`,
      { email, password },
      { headers: { 'x-internal-key': process.env.INTERNAL_API_KEY } }
    );

    const user = response.data.user;

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.response && err.response.status === 401) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Authentication service error' });
  }
};

const logout = async (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.decode(token);
    await TokenBlacklist.create({
      token,
      expiresAt: new Date(decoded.exp * 1000),
    });

    res.json({ message: 'Logged out successfully' });
  } catch {
    res.status(500).json({ message: 'Logout failed' });
  }
};

const verifyToken = (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
};

module.exports = { login, logout, verifyToken };
