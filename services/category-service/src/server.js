const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5004;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'UP', service: 'category-service' }));

app.listen(PORT, () => {
  console.log(`category-service is running on port ${PORT}`);
});