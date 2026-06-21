const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const pool = require('../db');

// Setup multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// POST /api/upload - Upload a medical scan
router.post('/', upload.single('file'), async (req, res) => {
  const { patient_id, scan_type, description } = req.body;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  if (!patient_id || !scan_type) {
    return res.status(400).json({ error: 'Patient ID and Scan Type are required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO scans (patient_id, scan_type, filename, description) VALUES (?, ?, ?, ?)',
      [patient_id, scan_type, file.filename, description]
    );
    res.status(201).json({ 
      id: result.insertId, 
      patient_id, 
      scan_type, 
      filename: file.filename, 
      description 
    });
  } catch (error) {
    console.error('Error saving scan metadata:', error);
    res.status(500).json({ error: 'Failed to upload scan' });
  }
});

// GET /api/scans - Get all scans with patient details
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT s.id, s.patient_id, s.scan_type, s.filename, s.description, s.created_at, p.name as patient_name
      FROM scans s
      JOIN patients p ON s.patient_id = p.id
      ORDER BY s.created_at DESC
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching scans:', error);
    res.status(500).json({ error: 'Failed to fetch scans' });
  }
});

module.exports = router;
