const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const productRoutes = require('./routes/productRoutes');
const { errorHandler } = require('@ecommerce/error-handler');
const logger = require('@ecommerce/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5003;

app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Database
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/product_db')
  .then(() => logger.info('Product DB Connected'))
  .catch(err => logger.error('DB Connection Error:', err));

// Routes
app.use('/api/products', productRoutes);

// Health Check
app.get('/health', (req, res) => res.status(200).json({ status: 'UP', service: 'Product Service' }));

// Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Product Service is running on port ${PORT}`);
});