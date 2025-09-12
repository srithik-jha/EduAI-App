import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get adaptive learning recommendations for a student
router.get('/:studentId/recommendations', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { subject, currentDifficulty } = req.query;
    
    // Get student's performance history
    const performanceHistory = await storage.getStudentPerformance(studentId.toString());
    
    // Analyze performance patterns
    const analysis = analyzeStudentPerformance(performanceHistory, subject as string);
    
    // Generate adaptive recommendations
    const recommendations = generateAdaptiveRecommendations(analysis, currentDifficulty as string);
    
    res.json({ success: true, recommendations, analysis });
  } catch (error) {
    console.error('Error getting adaptive recommendations:', error);
    res.status(500).json({ error: 'Failed to get adaptive recommendations' });
  }
});

// Update student performance and get next difficulty level
router.post('/:studentId/performance', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { subject, activityId, score, timeSpent, difficulty, hintsUsed } = req.body;
    
    // Store performance data
    await storage.createStudentPerformance({
      studentId,
      subject,
      activityId,
      score,
      timeSpent,
      difficulty,
      hintsUsed,
      timestamp: new Date().toISOString()
    });
    
    // Analyze performance and determine next difficulty
    const performanceHistory = await storage.getStudentPerformance(studentId.toString());
    const analysis = analyzeStudentPerformance(performanceHistory, subject);
    const nextDifficulty = determineNextDifficulty(analysis, difficulty, score);
    
    // Generate hints if student is struggling
    const hints = score < 70 ? generateHints(subject, activityId, difficulty) : null;
    
    // Suggest alternative resources if needed
    const alternativeResources = score < 50 ? generateAlternativeResources(subject, difficulty) : null;
    
    res.json({ 
      success: true, 
      nextDifficulty,
      hints,
      alternativeResources,
      analysis
    });
  } catch (error) {
    console.error('Error updating student performance:', error);
    res.status(500).json({ error: 'Failed to update student performance' });
  }
});

// Get personalized hints for a struggling student
router.get('/:studentId/hints', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { subject, activityId, difficulty } = req.query;
    
    const hints = generateHints(subject as string, activityId as string, difficulty as string);
    
    res.json({ success: true, hints });
  } catch (error) {
    console.error('Error getting hints:', error);
    res.status(500).json({ error: 'Failed to get hints' });
  }
});

// Helper functions
function analyzeStudentPerformance(performanceHistory: any[], subject?: string) {
  const relevantHistory = subject 
    ? performanceHistory.filter(p => p.subject === subject)
    : performanceHistory;
  
  if (relevantHistory.length === 0) {
    return {
      averageScore: 0,
      trend: 'stable',
      difficulty: 'beginner',
      strengths: [],
      weaknesses: [],
      learningPace: 'normal'
    };
  }
  
  const recentHistory = relevantHistory.slice(-10); // Last 10 activities
  const averageScore = recentHistory.reduce((sum, p) => sum + p.score, 0) / recentHistory.length;
  
  // Calculate trend
  const firstHalf = recentHistory.slice(0, Math.floor(recentHistory.length / 2));
  const secondHalf = recentHistory.slice(Math.floor(recentHistory.length / 2));
  const firstHalfAvg = firstHalf.reduce((sum, p) => sum + p.score, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, p) => sum + p.score, 0) / secondHalf.length;
  
  let trend = 'stable';
  if (secondHalfAvg > firstHalfAvg + 10) trend = 'improving';
  else if (secondHalfAvg < firstHalfAvg - 10) trend = 'declining';
  
  // Determine current difficulty level
  let difficulty = 'beginner';
  if (averageScore > 80) difficulty = 'advanced';
  else if (averageScore > 60) difficulty = 'intermediate';
  
  // Analyze learning pace
  const avgTimeSpent = recentHistory.reduce((sum, p) => sum + (p.timeSpent || 0), 0) / recentHistory.length;
  let learningPace = 'normal';
  if (avgTimeSpent > 30) learningPace = 'slow';
  else if (avgTimeSpent < 10) learningPace = 'fast';
  
  return {
    averageScore,
    trend,
    difficulty,
    strengths: [],
    weaknesses: [],
    learningPace,
    totalActivities: relevantHistory.length
  };
}

function generateAdaptiveRecommendations(analysis: any, currentDifficulty?: string) {
  const recommendations = [];
  
  // Difficulty adjustment
  if (analysis.averageScore > 85 && analysis.trend === 'improving') {
    recommendations.push({
      type: 'difficulty_increase',
      message: 'You\'re doing great! Let\'s try some more challenging activities.',
      newDifficulty: 'advanced'
    });
  } else if (analysis.averageScore < 60 && analysis.trend === 'declining') {
    recommendations.push({
      type: 'difficulty_decrease',
      message: 'Let\'s review some foundational concepts to build your confidence.',
      newDifficulty: 'beginner'
    });
  }
  
  // Learning pace adjustments
  if (analysis.learningPace === 'slow') {
    recommendations.push({
      type: 'pace_adjustment',
      message: 'Take your time with each concept. Quality learning is more important than speed.',
      suggestion: 'break_down_concepts'
    });
  } else if (analysis.learningPace === 'fast') {
    recommendations.push({
      type: 'pace_adjustment',
      message: 'You\'re moving quickly! Make sure to fully understand each concept before moving on.',
      suggestion: 'add_practice_questions'
    });
  }
  
  // Resource recommendations
  if (analysis.averageScore < 70) {
    recommendations.push({
      type: 'additional_resources',
      message: 'Let\'s try some additional resources to help you understand better.',
      resources: ['video_tutorials', 'interactive_exercises', 'step_by_step_guides']
    });
  }
  
  return recommendations;
}

function determineNextDifficulty(analysis: any, currentDifficulty: string, score: number) {
  // If student is consistently scoring high, increase difficulty
  if (score >= 85 && analysis.trend === 'improving') {
    if (currentDifficulty === 'beginner') return 'intermediate';
    if (currentDifficulty === 'intermediate') return 'advanced';
  }
  
  // If student is struggling, decrease difficulty
  if (score < 60 && analysis.trend === 'declining') {
    if (currentDifficulty === 'advanced') return 'intermediate';
    if (currentDifficulty === 'intermediate') return 'beginner';
  }
  
  // Default: keep current difficulty
  return currentDifficulty;
}

function generateHints(subject: string, activityId: string, difficulty: string) {
  const hintDatabase = {
    math: {
      beginner: [
        "Remember to show your work step by step",
        "Check your answer by working backwards",
        "Draw a diagram to visualize the problem"
      ],
      intermediate: [
        "Look for patterns in the numbers",
        "Try breaking the problem into smaller parts",
        "Consider using different methods to solve"
      ],
      advanced: [
        "Think about the underlying mathematical principles",
        "Consider multiple approaches to the solution",
        "Verify your answer using alternative methods"
      ]
    },
    science: {
      beginner: [
        "Read the question carefully and identify what's being asked",
        "Think about what you already know about this topic",
        "Look for key words that give you clues"
      ],
      intermediate: [
        "Consider the scientific method and evidence",
        "Think about cause and effect relationships",
        "Apply your knowledge of scientific principles"
      ],
      advanced: [
        "Analyze the data and look for trends",
        "Consider multiple hypotheses",
        "Think about real-world applications"
      ]
    },
    english: {
      beginner: [
        "Read the passage carefully",
        "Look for context clues",
        "Think about the main idea"
      ],
      intermediate: [
        "Analyze the author's purpose and tone",
        "Consider the structure and organization",
        "Look for literary devices"
      ],
      advanced: [
        "Examine the deeper meaning and themes",
        "Consider historical and cultural context",
        "Analyze the author's craft and style"
      ]
    }
  };
  
  const subjectHints = hintDatabase[subject as keyof typeof hintDatabase];
  if (!subjectHints) return ["Take your time and think through the problem step by step"];
  
  const difficultyHints = subjectHints[difficulty as keyof typeof subjectHints];
  return difficultyHints || ["Think about what you know and apply it to this problem"];
}

function generateAlternativeResources(subject: string, difficulty: string) {
  const resourceDatabase = {
    math: {
      beginner: [
        "Basic math video tutorials",
        "Step-by-step problem solving guides",
        "Interactive number line activities"
      ],
      intermediate: [
        "Algebra concept videos",
        "Practice problem sets with solutions",
        "Math games and puzzles"
      ],
      advanced: [
        "Advanced problem solving strategies",
        "Mathematical proof techniques",
        "Real-world application examples"
      ]
    },
    science: {
      beginner: [
        "Science experiment videos",
        "Interactive simulations",
        "Basic concept explanations"
      ],
      intermediate: [
        "Laboratory technique videos",
        "Scientific method practice",
        "Case study analyses"
      ],
      advanced: [
        "Research paper discussions",
        "Advanced laboratory techniques",
        "Scientific debate topics"
      ]
    },
    english: {
      beginner: [
        "Reading comprehension strategies",
        "Vocabulary building activities",
        "Grammar practice exercises"
      ],
      intermediate: [
        "Literary analysis techniques",
        "Writing process guides",
        "Critical thinking exercises"
      ],
      advanced: [
        "Advanced literary criticism",
        "Research and citation methods",
        "Creative writing techniques"
      ]
    }
  };
  
  const subjectResources = resourceDatabase[subject as keyof typeof resourceDatabase];
  if (!subjectResources) return ["Additional practice materials"];
  
  const difficultyResources = subjectResources[difficulty as keyof typeof subjectResources];
  return difficultyResources || ["Additional learning materials"];
}

export default router;