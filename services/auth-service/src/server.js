const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'UP', service: 'auth-service' }));

app.listen(PORT, () => {
  console.log(`auth-service is running on port ${PORT}`);
});