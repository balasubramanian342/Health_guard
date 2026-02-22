import express from 'express';
import pool from '../config/database.js';
const router = express.Router();

// GET all members
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM patients WHERE is_active = true ORDER BY patient_id'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching members:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET single member by ID with predictions and financials
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const patientResult = await pool.query(
      'SELECT * FROM patients WHERE patient_id = $1',
      [id]
    );

    if (patientResult.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const predictionsResult = await pool.query(
      `SELECT * FROM predictions 
       WHERE patient_id = $1 AND is_active = true 
       ORDER BY prediction_window`,
      [id]
    );

    const financialsResult = await pool.query(
      `SELECT * FROM financial_projections 
       WHERE patient_id = $1 AND is_active = true 
       ORDER BY prediction_window`,
      [id]
    );

    res.json({
      patient: patientResult.rows[0],
      predictions: predictionsResult.rows,
      financial_projections: financialsResult.rows,
    });

  } catch (err) {
    console.error('Error fetching member:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;