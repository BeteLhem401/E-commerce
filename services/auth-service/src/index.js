const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const { logger } = require('@ecommerce/shared');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

// Connect DB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/auth_db')
  .then(() => logger.info('Auth DB Connected'))
  .catch(err => logger.error('DB Connection Error:', err));

app.use('/api/auth', authRoutes);

// Custom Error Handler
app.use((err, req, res, next) => {
  logger.error(err.message);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Server Error'
  });
});

app.listen(PORT, () => {
  logger.info(`Auth Service listening on port ${PORT}`);
});
