import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get daily challenge for a student
router.get('/:studentId', async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    
    // Check if challenge already exists for today
    let challenge = await storage.getDailyChallenge(studentId, date);
    
    if (!challenge) {
      // Generate new challenge based on student performance
      const performance = await storage.getStudentPerformance(studentId);
      
      // Create a personalized challenge
      challenge = await storage.createDailyChallenge({
        studentId,
        date,
        challengeType: 'math_equation_sprint',
        title: 'Daily Math Sprint',
        description: 'Solve these equations to boost your math skills!',
        instructions: 'Complete all equations to earn EduCoins and maintain your streak.',
        content: {
          equations: [
            {
              id: '1',
              equation: '2x + 5 = 13',
              correctAnswer: 4,
              difficulty: 'easy',
              points: 10
            },
            {
              id: '2',
              equation: '3y - 7 = 14',
              correctAnswer: 7,
              difficulty: 'medium',
              points: 15
            },
            {
              id: '3',
              equation: '4z + 8 = 24',
              correctAnswer: 4,
              difficulty: 'easy',
              points: 10
            }
          ]
        },
        status: 'pending',
        rewardCoins: 30,
        estimatedTime: '10 min',
        difficulty: 'medium',
        subject: 'Mathematics',
        gradeLevel: performance.gradeLevel,
        learningObjectives: [
          'Practice solving linear equations',
          'Improve algebraic thinking',
          'Build confidence in math'
        ]
      });
    }
    
    res.json({ success: true, challenge });
  } catch (error) {
    console.error('Error fetching daily challenge:', error);
    res.status(500).json({ error: 'Failed to fetch daily challenge' });
  }
});

// Complete daily challenge
router.post('/complete', async (req, res) => {
  try {
    const { studentId, challengeId, score, answers } = req.body;
    
    // Update challenge status
    await storage.updateDailyChallengeStatus(challengeId, 'completed');
    
    // Create completion record
    const completion = await storage.createChallengeCompletion({
      studentId,
      challengeId,
      score,
      answers,
      completedAt: new Date().toISOString()
    });
    
    // Award EduCoins based on score
    const reward = Math.round((score / 100) * 30); // Max 30 coins
    await storage.awardEduCoins(parseInt(studentId), reward, 'daily_challenge');
    
    // Update streak
    const streak = await storage.getChallengeStreak(studentId);
    const newStreak = streak + 1;
    
    res.json({
      success: true,
      completion,
      reward,
      streak: newStreak
    });
  } catch (error) {
    console.error('Error completing daily challenge:', error);
    res.status(500).json({ error: 'Failed to complete challenge' });
  }
});

// Get challenge streak
router.get('/streak/:studentId', async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const streak = await storage.getChallengeStreak(studentId);
    res.json({ success: true, streak });
  } catch (error) {
    console.error('Error fetching challenge streak:', error);
    res.status(500).json({ error: 'Failed to fetch streak' });
  }
});

// Get challenge history
router.get('/history/:studentId', async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const limit = parseInt(req.query.limit as string) || 10;
    const history = await storage.getChallengeHistory(studentId, limit);
    res.json({ success: true, history });
  } catch (error) {
    console.error('Error fetching challenge history:', error);
    res.status(500).json({ error: 'Failed to fetch challenge history' });
  }
});

export default router;