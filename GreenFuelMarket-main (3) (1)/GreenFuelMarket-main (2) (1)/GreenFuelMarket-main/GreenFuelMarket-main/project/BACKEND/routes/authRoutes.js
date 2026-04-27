import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

const ALLOWED_ROLES = ['buyer', 'seller', 'transport', 'admin'];

// Register Route
router.post('/signup', async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists with this email' });

    // Validate role (default to buyer if not provided or invalid)
    const normalizedRole = (role || 'buyer').toLowerCase();
    let finalRole = ALLOWED_ROLES.includes(normalizedRole) ? normalizedRole : 'buyer';

    // Check if user is trying to create an admin account
    if (finalRole === 'admin') {
      const existingAdmin = await User.findOne({ role: 'admin' });
      if (existingAdmin) {
        return res.status(403).json({ message: 'Admin account already exists. Only one admin allowed.' });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user = new User({ name, email, password: hashedPassword, role: finalRole });

    await user.save();
    console.log(`✅ User registered successfully: ${email} (Role: ${finalRole})`);

    // Generate JWT token for auto-login after signup
    const JWT_SECRET = process.env.JWT_SECRET || "sdbduen474hrn930r3t8tikgor9jgfkdjgsgj";
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      role: user.role,
      token: token,
      name: user.name
    });
  } catch (err) {
    console.error("❌ Signup Error:", err.message);
    console.error("Full error:", err);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  // HARDCODED ADMIN LOGIN
  // HARDCODED ADMIN LOGIN
  // Robust check: Ensure types are strings and trimmed
  const inputEmail = String(email).trim();
  const inputPassword = String(password).trim();

  if (inputEmail === 'kirit1018@gmail.com' && (inputPassword === '123456789' || inputPassword === 'admin')) {
    try {
      let user = await User.findOne({ email });
      const JWT_SECRET = process.env.JWT_SECRET || "sdbduen474hrn930r3t8tikgor9jgfkdjgsgj";

      if (!user) {
        // Create the admin user if it doesn't exist
        const hashedPassword = await bcrypt.hash(password, 10);
        user = new User({
          name: 'Admin Kirit',
          email,
          password: hashedPassword,
          role: 'admin'
        });
        await user.save();
      } else if (user.role !== 'admin') {
        // Force update role to admin if it exists but is not admin
        user.role = 'admin';
        await user.save();
      }

      const token = jwt.sign(
        { userId: user._id, role: 'admin' },
        JWT_SECRET,
        { expiresIn: '1h' }
      );

      return res.json({
        token,
        role: 'admin',
        name: user.name,
        message: 'Admin Login successful (Hardcoded)',
      });
    } catch (err) {
      console.error("Hardcoded Admin Login Error:", err);
      return res.status(500).json({ message: 'Server error during admin login' });
    }
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const JWT_SECRET = process.env.JWT_SECRET || "sdbduen474hrn930r3t8tikgor9jgfkdjgsgj";
    // Include role in JWT payload so frontend can know user type
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      token,
      role: user.role,
      name: user.name,
      message: 'Login successful',
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// Check if admin exists
router.get('/check-admin', async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    res.json({ adminExists: !!adminExists });
  } catch (err) {
    console.error("Check Admin Error:", err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Protected Route Example
router.get('/profile', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  res.json(user);
});

export default router;
