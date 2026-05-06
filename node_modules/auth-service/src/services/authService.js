const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { AppError } = require('@ecommerce/shared');

class AuthService {
  async register(userData) {
    const { name, email, password, role } = userData;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('User already exists', 400);
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'Customer'
    });
    
    return this.generateTokenResponse(user);
  }

  async login(email, password) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid credentials', 401);
    }

    return this.generateTokenResponse(user);
  }

  generateTokenResponse(user) {
    const secret = process.env.JWT_SECRET || 'supersecret_fallback';
    const token = jwt.sign({ id: user._id, role: user.role }, secret, {
      expiresIn: process.env.JWT_EXPIRE || '30d'
    });
    
    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    };
  }
}

module.exports = new AuthService();
