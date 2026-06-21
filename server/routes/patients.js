const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/patients - Get all patients
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM patients ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ error: 'Failed to fetch patients' });
  }
});

// POST /api/patients - Add a new patient
router.post('/', async (req, res) => {
  const { name, age, gender, disease, phone } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Patient name is required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO patients (name, age, gender, disease, phone) VALUES (?, ?, ?, ?, ?)',
      [name, age, gender, disease, phone]
    );
    res.status(201).json({ id: result.insertId, name, age, gender, disease, phone });
  } catch (error) {
    console.error('Error adding patient:', error);
    res.status(500).json({ error: 'Failed to add patient' });
  }
});

// PUT /api/patients/:id - Edit a patient
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, age, gender, disease, phone } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Patient name is required' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE patients SET name = ?, age = ?, gender = ?, disease = ?, phone = ? WHERE id = ?',
      [name, age, gender, disease, phone, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json({ id, name, age, gender, disease, phone });
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({ error: 'Failed to update patient' });
  }
});

// DELETE /api/patients/:id - Delete a patient
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await pool.query('DELETE FROM patients WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ error: 'Failed to delete patient' });
  }
});

module.exports = router;
