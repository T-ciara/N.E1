const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const axios = require('axios');
const nodemailer = require('nodemailer');
const { validationResult } = require('express-validator');
const User = require('../models/User');

const getTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

const sendOTPEmail = async (email, otp) => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: email,
    subject: 'TZW LTD - Verify Your Email',
    html: `
      <h2>Email Verification</h2>
      <p>Your OTP code is:</p>
      <h1 style="letter-spacing:8px; color:#e74c3c;">${otp}</h1>
      <p>This code expires in <strong>10 minutes</strong>.</p>
    `,
  });
};

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { firstName, lastName, email, password, role } = req.body;

  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const otp = generateOTP();

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: passwordHash,
      role: 'user',
      isVerified: false,
      otp,
      otpExpires: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendOTPEmail(email, otp);

    res.status(201).json({
      message: 'Registration successful. Check your email for the OTP to verify your account.',
      userId: user.id,
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Registration failed' });
  }
};

const verifyEmail = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });
    if (user.otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });
    if (user.otpExpires < new Date()) return res.status(400).json({ message: 'OTP has expired' });

    user.isVerified = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch {
    res.status(500).json({ message: 'Verification failed' });
  }
};

const resendOTP = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOTPEmail(email, otp);

    res.json({ message: 'New OTP sent to your email' });
  } catch {
    res.status(500).json({ message: 'Failed to resend OTP' });
  }
};

const getInspectors = async (req, res) => {
  try {
    const inspectors = await User.findAll({
      where: { role: ['inspector', 'admin'], isActive: true },
      attributes: ['id', 'firstName', 'lastName', 'email', 'role'],
    });
    res.json({ inspectors });
  } catch {
    res.status(500).json({ message: 'Failed to fetch inspectors' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password', 'resetToken', 'resetTokenExpires', 'otp', 'otpExpires'] },
    });
    res.json({ users });
  } catch {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'resetToken', 'resetTokenExpires', 'otp', 'otpExpires'] },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

const updateUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.user.role !== 'admin' && req.user.userId !== user.id) {
      return res.status(403).json({ message: 'Cannot update another user\'s profile' });
    }

    const { firstName, lastName, isActive, role } = req.body;
    const updates = {};
    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (req.user.role === 'admin') {
      if (isActive !== undefined) updates.isActive = isActive;
      if (role) updates.role = role;
    }

    await user.update(updates);
    res.json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch {
    res.status(500).json({ message: 'Update failed' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch {
    res.status(500).json({ message: 'Delete failed' });
  }
};

const changePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.user.userId !== user.id) {
      return res.status(403).json({ message: 'Cannot change another user\'s password' });
    }

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(401).json({ message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch {
    res.status(500).json({ message: 'Password change failed' });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExpires = new Date(Date.now() + 3600000);
    await user.save();

    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to: email,
      subject: 'TZW LTD - Password Reset',
      html: `
        <h2>Password Reset</h2>
        <p>Use this token to reset your password:</p>
        <code style="font-size:16px;">${resetToken}</code>
        <p>Expires in 1 hour.</p>
      `,
    });

    res.json({ message: 'If that email exists, a reset link has been sent' });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ message: 'Password reset request failed' });
  }
};

const resetPassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { token, newPassword } = req.body;

  try {
    const user = await User.findOne({ where: { resetToken: token } });
    if (!user || user.resetTokenExpires < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetToken = null;
    user.resetTokenExpires = null;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch {
    res.status(500).json({ message: 'Password reset failed' });
  }
};

const internalAuthenticate = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email, isActive: true } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email not verified. Please verify your email first.' });
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch {
    res.status(500).json({ message: 'Authentication failed' });
  }
};

module.exports = {
  register,
  verifyEmail,
  resendOTP,
  getInspectors,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  changePassword,
  forgotPassword,
  resetPassword,
  internalAuthenticate,
};
