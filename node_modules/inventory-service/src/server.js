const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'UP', service: 'inventory-service' }));

app.listen(PORT, () => {
  console.log(`inventory-service is running on port ${PORT}`);
});