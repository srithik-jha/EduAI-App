import express from 'express';

const router = express.Router();

// Placeholder teacher routes
router.get('/dashboard', (req, res) => {
  res.json({ 
    success: true, 
    classes: [],
    students: []
  });
});

export default router; 