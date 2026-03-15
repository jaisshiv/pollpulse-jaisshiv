const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const isValidEmail = (email) => EMAIL_REGEX.test(email);
const isValidPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 6 &&
  /[A-Za-z]/.test(password) &&
  /\d/.test(password);

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password } = req.body;
    const resolvedName = (name || username || '').trim();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!resolvedName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'name, email, and password are required' });
    }
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'invalid email format' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: 'password must be at least 6 characters and include letters and numbers',
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'email already in use' });
    }

    // Password is hashed by the User model pre-save hook.
    const user = new User({ name: resolvedName, email: normalizedEmail, password });
    await user.save();
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'email already in use' });
    }

    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'invalid email format' });
    }
    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ message: 'password is required' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
