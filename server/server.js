const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const patientsRoutes = require('./routes/patients');
const uploadsRoutes = require('./routes/uploads');

app.use('/api/patients', patientsRoutes);
app.use('/api/upload', uploadsRoutes);
app.use('/api/scans', uploadsRoutes); // Reusing uploads router for /api/scans GET

// Root route
app.get('/', (req, res) => {
  res.send('NeuroScan API is running');
});

// Basic error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
