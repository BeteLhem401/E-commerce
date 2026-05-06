const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security & Utility Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'API Gateway' });
});

// Proxy Rules
const authProxyOptions = {
  target: process.env.AUTH_SERVICE_URL || 'http://localhost:4001',
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth': '/api/auth', // rewrite path
  },
};

const productProxyOptions = {
  target: process.env.PRODUCT_SERVICE_URL || 'http://localhost:4002',
  changeOrigin: true,
  pathRewrite: {
    '^/api/products': '/api/products',
  },
};

// Mount Proxies
// Any request to /api/auth will be proxied to the Auth Service
app.use('/api/auth', createProxyMiddleware(authProxyOptions));
// Any request to /api/products will be proxied to the Product Service
app.use('/api/products', createProxyMiddleware(productProxyOptions));

// Fallback for requests that don't match any proxy
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found on API Gateway' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Gateway Error:', err.message);
  res.status(500).json({ error: 'Gateway Internal Error' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway is running on port ${PORT}`);
});
