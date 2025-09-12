import express from 'express';
import { storage } from '../storage.js';

const router = express.Router();

// Get personalized AI resources for a student
router.get('/:studentId/resources', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { subject, difficulty, limit = 10 } = req.query;
    
    // Get student's performance and preferences
    const studentPerformance = await storage.getStudentPerformance(studentId.toString());
    const studentClasses = await storage.getClassesByStudent(studentId);
    
    // Get student's subjects from their classes
    const studentSubjects = studentClasses.map((cls: any) => cls.subject).filter(Boolean);
    
    // Generate personalized resources based on student data
    const personalizedResources = generatePersonalizedResources({
      studentId,
      subjects: studentSubjects,
      performance: studentPerformance,
      requestedSubject: subject as string,
      difficulty: difficulty as string,
      limit: parseInt(limit as string)
    });
    
    res.json({ 
      success: true, 
      resources: personalizedResources,
      studentSubjects,
      performance: studentPerformance
    });
  } catch (error) {
    console.error('Error getting personalized resources:', error);
    res.status(500).json({ error: 'Failed to get personalized resources' });
  }
});

// Get AI-generated study recommendations
router.get('/:studentId/study-recommendations', async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const { subject } = req.query;
    
    // Get student's performance data
    const studentPerformance = await storage.getStudentPerformance(studentId.toString());
    const studentClasses = await storage.getClassesByStudent(studentId);
    
    // Generate study recommendations
    const recommendations = generateStudyRecommendations({
      studentId,
      performance: studentPerformance,
      classes: studentClasses,
      subject: subject as string
    });
    
    res.json({ 
      success: true, 
      recommendations
    });
  } catch (error) {
    console.error('Error getting study recommendations:', error);
    res.status(500).json({ error: 'Failed to get study recommendations' });
  }
});

// Helper function to generate personalized resources
function generatePersonalizedResources({
  studentId,
  subjects,
  performance,
  requestedSubject,
  difficulty,
  limit
}: {
  studentId: number;
  subjects: string[];
  performance: any;
  requestedSubject?: string;
  difficulty?: string;
  limit: number;
}) {
  const targetSubject = requestedSubject || subjects[0] || 'General';
  const targetDifficulty = difficulty || performance?.preferences?.difficulty || 'intermediate';
  
  const resourceDatabase = {
    Math: {
      beginner: [
        {
          title: "Basic Math Concepts - Step by Step",
          description: "Learn fundamental math concepts with interactive examples and practice problems.",
          type: "interactive_lesson",
          difficulty: "beginner",
          estimatedTime: "15 min",
          url: "#",
          category: "Foundations"
        },
        {
          title: "Number Line Adventures",
          description: "Explore numbers and operations through fun interactive games.",
          type: "game",
          difficulty: "beginner",
          estimatedTime: "10 min",
          url: "#",
          category: "Games"
        },
        {
          title: "Math Vocabulary Builder",
          description: "Master essential math terms with visual aids and examples.",
          type: "vocabulary",
          difficulty: "beginner",
          estimatedTime: "8 min",
          url: "#",
          category: "Vocabulary"
        }
      ],
      intermediate: [
        {
          title: "Algebra Problem Solving Strategies",
          description: "Learn systematic approaches to solving algebraic equations.",
          type: "tutorial",
          difficulty: "intermediate",
          estimatedTime: "20 min",
          url: "#",
          category: "Problem Solving"
        },
        {
          title: "Geometry Visualization Tools",
          description: "Interactive tools to help visualize geometric concepts.",
          type: "interactive_tool",
          difficulty: "intermediate",
          estimatedTime: "25 min",
          url: "#",
          category: "Visualization"
        },
        {
          title: "Math Word Problems Practice",
          description: "Practice solving real-world math problems with step-by-step solutions.",
          type: "practice",
          difficulty: "intermediate",
          estimatedTime: "18 min",
          url: "#",
          category: "Practice"
        }
      ],
      advanced: [
        {
          title: "Advanced Calculus Concepts",
          description: "Deep dive into calculus with rigorous mathematical proofs.",
          type: "advanced_lesson",
          difficulty: "advanced",
          estimatedTime: "35 min",
          url: "#",
          category: "Advanced Topics"
        },
        {
          title: "Mathematical Proof Techniques",
          description: "Learn formal proof methods and logical reasoning.",
          type: "tutorial",
          difficulty: "advanced",
          estimatedTime: "30 min",
          url: "#",
          category: "Logic"
        }
      ]
    },
    Science: {
      beginner: [
        {
          title: "Science Basics - Matter and Energy",
          description: "Explore fundamental concepts of matter, energy, and their interactions.",
          type: "interactive_lesson",
          difficulty: "beginner",
          estimatedTime: "20 min",
          url: "#",
          category: "Foundations"
        },
        {
          title: "Virtual Science Lab",
          description: "Conduct safe experiments in a virtual laboratory environment.",
          type: "simulation",
          difficulty: "beginner",
          estimatedTime: "25 min",
          url: "#",
          category: "Experiments"
        }
      ],
      intermediate: [
        {
          title: "Chemistry Reaction Simulator",
          description: "Visualize chemical reactions and understand molecular interactions.",
          type: "simulation",
          difficulty: "intermediate",
          estimatedTime: "30 min",
          url: "#",
          category: "Chemistry"
        },
        {
          title: "Physics Problem Solver",
          description: "Interactive tool to solve physics problems with visual explanations.",
          type: "interactive_tool",
          difficulty: "intermediate",
          estimatedTime: "25 min",
          url: "#",
          category: "Physics"
        }
      ],
      advanced: [
        {
          title: "Advanced Biology Research Methods",
          description: "Learn about cutting-edge research techniques in biology.",
          type: "research_guide",
          difficulty: "advanced",
          estimatedTime: "40 min",
          url: "#",
          category: "Research"
        }
      ]
    },
    English: {
      beginner: [
        {
          title: "Grammar Fundamentals",
          description: "Master basic grammar rules with interactive exercises.",
          type: "interactive_lesson",
          difficulty: "beginner",
          estimatedTime: "15 min",
          url: "#",
          category: "Grammar"
        },
        {
          title: "Reading Comprehension Builder",
          description: "Improve reading skills with guided comprehension exercises.",
          type: "reading_practice",
          difficulty: "beginner",
          estimatedTime: "20 min",
          url: "#",
          category: "Reading"
        }
      ],
      intermediate: [
        {
          title: "Essay Writing Workshop",
          description: "Learn structured essay writing with examples and feedback.",
          type: "writing_workshop",
          difficulty: "intermediate",
          estimatedTime: "30 min",
          url: "#",
          category: "Writing"
        },
        {
          title: "Literary Analysis Tools",
          description: "Analyze literature with guided frameworks and examples.",
          type: "analysis_tool",
          difficulty: "intermediate",
          estimatedTime: "25 min",
          url: "#",
          category: "Literature"
        }
      ],
      advanced: [
        {
          title: "Advanced Rhetorical Analysis",
          description: "Deep analysis of rhetorical devices and persuasive techniques.",
          type: "advanced_analysis",
          difficulty: "advanced",
          estimatedTime: "35 min",
          url: "#",
          category: "Rhetoric"
        }
      ]
    }
  };
  
  // Get resources for the target subject and difficulty
  const subjectResources = resourceDatabase[targetSubject as keyof typeof resourceDatabase];
  if (!subjectResources) {
    // Fallback to general resources
    return [
      {
        title: "General Learning Resources",
        description: "Explore a variety of educational content tailored to your learning style.",
        type: "general",
        difficulty: "intermediate",
        estimatedTime: "20 min",
        url: "#",
        category: "General"
      }
    ].slice(0, limit);
  }
  
  const difficultyResources = subjectResources[targetDifficulty as keyof typeof subjectResources] || subjectResources.intermediate;
  
  // Personalize based on performance
  const personalizedResources = difficultyResources.map((resource, index) => ({
    ...resource,
    id: `resource_${studentId}_${targetSubject}_${index}`,
    personalized: true,
    studentId,
    subject: targetSubject,
    // Add performance-based recommendations
    recommendation: getResourceRecommendation(resource, performance, targetDifficulty)
  }));
  
  return personalizedResources.slice(0, limit);
}

// Helper function to generate study recommendations
function generateStudyRecommendations({
  studentId,
  performance,
  classes,
  subject
}: {
  studentId: number;
  performance: any;
  classes: any[];
  subject?: string;
}) {
  const recommendations: any[] = [];
  
  // Analyze performance and generate recommendations
  if (performance?.performance) {
    Object.entries(performance.performance).forEach(([subj, data]: [string, any]) => {
      if (subject && subj !== subject) return;
      
      if (data.progress < 50) {
        recommendations.push({
          type: "focus_area",
          subject: subj,
          message: `Focus on ${subj} - you're at ${data.progress}% progress`,
          priority: "high",
          action: "Review foundational concepts and practice basic problems"
        });
      } else if (data.progress > 80) {
        recommendations.push({
          type: "challenge",
          subject: subj,
          message: `Great progress in ${subj}! Ready for advanced challenges?`,
          priority: "medium",
          action: "Try advanced problems and explore related topics"
        });
      }
    });
  }
  
  // Add class-based recommendations
  classes.forEach((cls: any) => {
    if (subject && cls.subject !== subject) return;
    
    recommendations.push({
      type: "class_focus",
      subject: cls.subject,
      message: `Upcoming assignments in ${cls.subject}`,
      priority: "medium",
      action: "Review class materials and prepare for upcoming work"
    });
  });
  
  return recommendations;
}

// Helper function to get resource recommendations based on performance
function getResourceRecommendation(resource: any, performance: any, difficulty: string) {
  if (!performance?.performance) {
    return "This resource will help you build a strong foundation in this subject.";
  }
  
  const subjectPerformance = performance.performance[resource.category] || performance.performance[Object.keys(performance.performance)[0]];
  
  if (subjectPerformance?.progress < 50) {
    return "This resource is perfect for building your understanding of this topic.";
  } else if (subjectPerformance?.progress > 80) {
    return "This resource will challenge you and help you master advanced concepts.";
  } else {
    return "This resource will help you practice and improve your skills.";
  }
}

export default router;