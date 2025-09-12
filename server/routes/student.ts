import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get student dashboard data
router.get('/:studentId/dashboard', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    
    // Get student's learning paths
    const learningPaths = await storage.getLearningPathsByStudent(studentId);
    
    // Get student's assignments
    const assignments = await storage.getAssignmentsByStudent(studentId);
    
    // Get student's recent activities
    const activities = await storage.getActivitiesByStudent(studentId, 10);
    
    // Get student's achievements
    const achievements = await storage.getAchievementsByStudent(studentId);
    
    // Get student's AI interactions
    const aiInteractions = await storage.getAiInteractionsByStudent(studentId);
    
    // Get student's wellness check-ins
    const wellnessCheckins = await storage.getWellnessCheckinsByStudent(studentId);
    
    // Get student's classes
    const classes = await storage.getClassesByStudent(studentId);
    
    // Get student's currency/gamification data
    const currency = await storage.getUserCurrency(studentId);
    
    res.json({
      success: true,
      learningPaths,
      assignments,
      activities,
      achievements,
      aiInteractions,
      wellnessCheckins,
      classes,
      currency
    });
  } catch (error) {
    console.error('Error fetching student dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get student's learning paths
router.get('/:studentId/learning-paths', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const learningPaths = await storage.getLearningPathsByStudent(studentId);
    res.json({ success: true, learningPaths });
  } catch (error) {
    console.error('Error fetching learning paths:', error);
    res.status(500).json({ error: 'Failed to fetch learning paths' });
  }
});

// Get student's assignments
router.get('/:studentId/assignments', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const assignments = await storage.getAssignmentsByStudent(studentId);
    res.json({ success: true, assignments });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

// Update learning path progress
router.put('/:studentId/learning-paths/:pathId/progress', async (req, res) => {
  try {
    const { pathId } = req.params;
    const { progress } = req.body;
    
    const updatedPath = await storage.updateLearningPathProgress(parseInt(pathId), progress);
    res.json({ success: true, learningPath: updatedPath });
  } catch (error) {
    console.error('Error updating learning path progress:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// Create AI interaction
router.post('/:studentId/ai-interactions', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { question, response, subject } = req.body;
    
    const interaction = await storage.createAiInteraction({
      studentId,
      question,
      response,
      subject
    });
    
    res.json({ success: true, interaction });
  } catch (error) {
    console.error('Error creating AI interaction:', error);
    res.status(500).json({ error: 'Failed to create AI interaction' });
  }
});

// Create wellness check-in
router.post('/:studentId/wellness-checkins', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { mood, stressLevel, notes } = req.body;
    
    const checkin = await storage.createWellnessCheckin({
      studentId,
      mood,
      stressLevel,
      notes
    });
    
    res.json({ success: true, checkin });
  } catch (error) {
    console.error('Error creating wellness check-in:', error);
    res.status(500).json({ error: 'Failed to create wellness check-in' });
  }
});

// Create activity
router.post('/:studentId/activities', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { type, title, description, score, xpEarned } = req.body;
    
    const activity = await storage.createActivity({
      studentId,
      type,
      title,
      description,
      score,
      xpEarned
    });
    
    res.json({ success: true, activity });
  } catch (error) {
    console.error('Error creating activity:', error);
    res.status(500).json({ error: 'Failed to create activity' });
  }
});

// Get student's classes
router.get('/:studentId/classes', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const classes = await storage.getClassesByStudent(studentId);
    res.json({ success: true, classes });
  } catch (error) {
    console.error('Error fetching student classes:', error);
    res.status(500).json({ error: 'Failed to fetch classes' });
  }
});

// Get student's teachers
router.get('/:studentId/teachers', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const teachers = await storage.getTeachersByStudent(studentId);
    res.json({ success: true, teachers });
  } catch (error) {
    console.error('Error fetching student teachers:', error);
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
});

// Join a class
router.post('/:studentId/classes/:classCode/join', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { classCode } = req.params;
    
    // Find class by code
    const classData = await storage.getClassByCode(classCode);
    if (!classData) {
      return res.status(404).json({ error: 'Class not found' });
    }
    
    // Enroll student in class
    const enrollment = await storage.enrollStudentInClass(classData.id, studentId);
    
    res.json({ success: true, enrollment, class: classData });
  } catch (error) {
    console.error('Error joining class:', error);
    res.status(500).json({ error: 'Failed to join class' });
  }
});

export default router; 