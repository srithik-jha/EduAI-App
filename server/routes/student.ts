import express from 'express';

const router = express.Router();

// Placeholder student routes
router.get('/dashboard', (req, res) => {
  res.json({ 
    success: true, 
    learningPaths: [],
    assignments: []
  });
});

export default router; 