const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { check, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const { AppError } = require('@ecommerce/shared');

const router = express.Router();

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

const protect = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (!token) {
    return next(new AppError('Not authorized to access this route', 401));
  }
  
  try {
    const secret = process.env.JWT_SECRET || 'supersecret_fallback';
    const decoded = jwt.verify(token, secret);
    req.user = decoded; // has { id, role }
    next();
  } catch (err) {
    return next(new AppError('Not authorized to access this route', 401));
  }
};

router.post('/register', [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  validateRequest
], register);

router.post('/login', [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists(),
  validateRequest
], login);

router.get('/me', protect, getMe);

module.exports = router;
