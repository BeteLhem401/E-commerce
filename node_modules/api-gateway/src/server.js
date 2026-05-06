const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Proxy Configuration Helper
const createProxy = (target) => createProxyMiddleware({
  target,
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/api',
  },
  onError: (err, req, res) => {
    res.status(500).json({ error: 'Gateway Proxy Error', details: err.message });
  }
});

// Routes Mapping
app.use('/api/auth', createProxy(process.env.AUTH_SERVICE_URL || 'http://localhost:5001'));
app.use('/api/users', createProxy(process.env.USER_SERVICE_URL || 'http://localhost:5002'));
app.use('/api/products', createProxy(process.env.PRODUCT_SERVICE_URL || 'http://localhost:5003'));
app.use('/api/categories', createProxy(process.env.CATEGORY_SERVICE_URL || 'http://localhost:5004'));
app.use('/api/inventory', createProxy(process.env.INVENTORY_SERVICE_URL || 'http://localhost:5005'));
app.use('/api/cart', createProxy(process.env.CART_SERVICE_URL || 'http://localhost:5006'));
app.use('/api/orders', createProxy(process.env.ORDER_SERVICE_URL || 'http://localhost:5007'));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'API Gateway' });
});

app.listen(PORT, () => {
  console.log(`🚀 Enterprise API Gateway running on port ${PORT}`);
});