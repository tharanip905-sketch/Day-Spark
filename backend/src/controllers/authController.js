const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { getJwtSecret } = require('../config/jwt');
const { seedSampleTasksForUser } = require('../seed/seedData');

function generateToken(userId, rememberMe = false) {
  const secret = getJwtSecret();
  const expiresIn = rememberMe
    ? process.env.JWT_REMEMBER_EXPIRES_IN || '30d'
    : process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign({ id: userId }, secret, { expiresIn });
}

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
    return false;
  }
  return true;
}

exports.register = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { fullName, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      console.warn('[auth/register] Duplicate email registration blocked', { email: normalizedEmail });
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
    });

    // Populate starter tasks without failing registration if starter seeding encounters a transient issue
    try {
      await seedSampleTasksForUser(user._id);
    } catch (seedErr) {
      console.error('[auth/register] Starter seed failed:', seedErr.message);
    }

    const token = generateToken(user._id, false);
    console.info('[auth/register] User created', { userId: String(user._id) });
    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (err) {
    console.error('[auth/register] Unexpected error:', err.name, err.message);
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { email, password, rememberMe = false } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      console.warn('[auth/login] Authentication failed', {
        email: normalizedEmail,
        reason: !user ? 'user_not_found' : 'password_mismatch',
      });
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id, Boolean(rememberMe));
    console.info('[auth/login] User authenticated', { userId: String(user._id) });
    res.json({
      message: 'Logged in successfully.',
      token,
      rememberMe: Boolean(rememberMe),
      user: user.toSafeJSON(),
    });
  } catch (err) {
    console.error('[auth/login] Unexpected error:', err.name, err.message);
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.json({
        message: 'If an account matches that email, a password reset code has been generated.',
      });
    }

    const rawToken = crypto.randomInt(100000, 999999).toString();
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetToken = hashedToken;
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    res.json({
      message: 'Reset code generated. Use the 6-digit code below to set a new password.',
      // Exposed in local/demo mode so Forgot Password works end-to-end without an SMTP server
      demoResetCode: rawToken,
    });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { email, code, newPassword } = req.body;
    const hashedToken = crypto.createHash('sha256').update(String(code).trim()).digest('hex');

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      resetToken: hashedToken,
      resetTokenExpires: { $gt: new Date() },
    }).select('+resetToken +resetTokenExpires +password');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }

    user.password = newPassword;
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};

exports.updateProfile = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { fullName, roleTitle, bio, themeSettings } = req.body;
    const user = await User.findById(req.user._id);

    if (fullName !== undefined) user.fullName = fullName.trim();
    if (roleTitle !== undefined) user.roleTitle = roleTitle.trim();
    if (bio !== undefined) user.bio = bio.trim();

    if (themeSettings && typeof themeSettings === 'object') {
      const current = user.themeSettings ? user.themeSettings.toObject() : {};
      user.themeSettings = {
        ...current,
        ...(themeSettings.mode !== undefined && { mode: themeSettings.mode }),
        ...(themeSettings.accentGlow !== undefined && {
          accentGlow: Boolean(themeSettings.accentGlow),
        }),
        ...(themeSettings.compactMode !== undefined && {
          compactMode: Boolean(themeSettings.compactMode),
        }),
        ...(themeSettings.animations !== undefined && {
          animations: Boolean(themeSettings.animations),
        }),
      };
    }

    await user.save();
    res.json({
      message: 'Profile and preferences saved.',
      user: user.toSafeJSON(),
    });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    next(err);
  }
};
