import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get EduCoins balance for a student
router.get('/:studentId', async (req, res) => {
  try {
    const studentId = req.params.studentId;
    let balance = await storage.getEduCoins(studentId);
    
    if (!balance) {
      // Create initial balance if doesn't exist
      balance = await storage.createEduCoins(studentId, 100);
    }
    
    res.json({ success: true, balance });
  } catch (error) {
    console.error('Error fetching EduCoins balance:', error);
    res.status(500).json({ error: 'Failed to fetch EduCoins balance' });
  }
});

// Update EduCoins balance
router.put('/:studentId', async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const { newBalance } = req.body;
    
    const balance = await storage.updateEduCoins(studentId, newBalance);
    
    res.json({ success: true, balance });
  } catch (error) {
    console.error('Error updating EduCoins balance:', error);
    res.status(500).json({ error: 'Failed to update EduCoins balance' });
  }
});

// Award EduCoins
router.post('/:studentId/award', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { amount, source } = req.body;
    
    const currency = await storage.awardEduCoins(studentId, amount, source);
    
    res.json({ success: true, currency });
  } catch (error) {
    console.error('Error awarding EduCoins:', error);
    res.status(500).json({ error: 'Failed to award EduCoins' });
  }
});

export default router;