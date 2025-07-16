import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  FileText, 
  CheckCircle, 
  Clock, 
  Star,
  Trophy,
  Target,
  Calendar,
  Play,
  RotateCcw,
  Eye
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AssignmentViewer from "../student/AssignmentViewer";

interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  status: 'completed' | 'pending' | 'overdue';
  grade?: number;
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  badge?: string;
}

interface Lesson {
  id: string;
  title: string;
  subject: string;
  duration: string;
  status: 'completed' | 'in-progress' | 'not-started';
  progress: number;
  xpReward: number;
  badge?: string;
}

const AssignmentsLessons: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'assignments' | 'lessons'>('assignments');
  const { toast } = useToast();
  
  // State to track which items are being worked on
  const [activeAssignments, setActiveAssignments] = useState<Set<string>>(new Set());
  const [activeLessons, setActiveLessons] = useState<Set<string>>(new Set());
  
  // State for assignment viewer
  const [showAssignmentViewer, setShowAssignmentViewer] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState<any>(null);
  const [viewerMode, setViewerMode] = useState<'review' | 'start' | 'continue'>('start');
  const [existingAnswers, setExistingAnswers] = useState<Record<string, string>>({});

  const assignments: Assignment[] = [
    {
      id: '1',
      title: 'Algebra Fundamentals Quiz',
      subject: 'Mathematics',
      dueDate: '2024-01-15',
      status: 'completed',
      grade: 95,
      difficulty: 'medium',
      xpReward: 50,
      badge: 'Math Master'
    },
    {
      id: '2',
      title: 'Essay: The Great Gatsby Analysis',
      subject: 'English',
      dueDate: '2024-01-18',
      status: 'pending',
      difficulty: 'hard',
      xpReward: 75
    },
    {
      id: '3',
      title: 'Science Lab Report',
      subject: 'Science',
      dueDate: '2024-01-12',
      status: 'overdue',
      difficulty: 'medium',
      xpReward: 40
    },
    {
      id: '4',
      title: 'History Timeline Project',
      subject: 'History',
      dueDate: '2024-01-20',
      status: 'pending',
      difficulty: 'easy',
      xpReward: 30
    }
  ];

  const lessons: Lesson[] = [
    {
      id: '1',
      title: 'Introduction to Fractions',
      subject: 'Mathematics',
      duration: '45 min',
      status: 'completed',
      progress: 100,
      xpReward: 25,
      badge: 'Fraction Expert'
    },
    {
      id: '2',
      title: 'Creative Writing Workshop',
      subject: 'English',
      duration: '60 min',
      status: 'in-progress',
      progress: 65,
      xpReward: 35
    },
    {
      id: '3',
      title: 'Chemistry Basics',
      subject: 'Science',
      duration: '50 min',
      status: 'not-started',
      progress: 0,
      xpReward: 30
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'not-started': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '⭐';
      case 'medium': return '⭐⭐';
      case 'hard': return '⭐⭐⭐';
      default: return '⭐';
    }
  };

  const getFriendlyMessage = (assignment: Assignment) => {
    if (assignment.status === 'completed') {
      return `Great job! You completed this assignment with a grade of ${assignment.grade}%.`;
    } else if (assignment.status === 'overdue') {
      return 'This assignment is overdue. Please complete it as soon as possible.';
    } else {
      return 'This assignment is ready to start. Take your time and do your best!';
    }
  };

  const getLessonMessage = (lesson: Lesson) => {
    if (lesson.status === 'completed') {
      return 'Excellent work! You have successfully completed this lesson.';
    } else if (lesson.status === 'in-progress') {
      return `You're ${lesson.progress}% through this lesson. Keep going!`;
    } else {
      return 'This lesson is ready to begin. Click start to get learning!';
    }
  };

  // Handle assignment button clicks
  const handleAssignmentAction = (assignment: Assignment) => {
    if (assignment.status === 'completed') {
      // Review completed assignment
      const sampleAssignment = {
        title: assignment.title,
        subject: assignment.subject,
        description: 'Review your completed assignment and see your answers.',
        questions: [
          {
            id: '1',
            question: 'What is the capital of France?',
            type: 'multiple-choice' as const,
            options: ['London', 'Berlin', 'Paris', 'Madrid'],
            correctAnswer: '2',
            points: 10,
            explanation: 'Paris is the capital and largest city of France.',
            difficulty: 'easy' as const,
            source: 'Geography textbook'
          },
          {
            id: '2',
            question: 'The Earth revolves around the Sun.',
            type: 'true-false' as const,
            correctAnswer: '0',
            points: 5,
            explanation: 'This is true. The Earth orbits around the Sun in an elliptical path.',
            difficulty: 'easy' as const,
            source: 'Science curriculum'
          },
          {
            id: '3',
            question: 'Explain the process of photosynthesis in your own words.',
            type: 'essay' as const,
            points: 15,
            explanation: 'Photosynthesis is the process by which plants convert light energy into chemical energy.',
            difficulty: 'medium' as const,
            source: 'Biology textbook'
          }
        ],
        totalPoints: 30,
        estimatedTime: '20 min',
        instructions: 'Review your completed assignment.'
      };
      
      setCurrentAssignment(sampleAssignment);
      setViewerMode('review');
      setExistingAnswers({
        '1': '2', // Paris
        '2': '0', // True
        '3': 'Photosynthesis is the process where plants use sunlight to convert carbon dioxide and water into glucose and oxygen.'
      });
      setShowAssignmentViewer(true);
      
      toast({
        title: "📚 Review Mode",
        description: `Opening review for "${assignment.title}" - let's see what you learned!`,
        duration: 3000,
      });
    } else {
      // Start or continue assignment
      const isActive = activeAssignments.has(assignment.id);
      if (isActive) {
        setActiveAssignments(prev => {
          const newSet = new Set(prev);
          newSet.delete(assignment.id);
          return newSet;
        });
        toast({
          title: "⏸️ Assignment Paused",
          description: `Progress saved for "${assignment.title}"`,
          duration: 3000,
        });
      } else {
        setActiveAssignments(prev => new Set(prev).add(assignment.id));
        
        // Create sample assignment for demo
        const sampleAssignment = {
          title: assignment.title,
          subject: assignment.subject,
          description: 'Complete this assignment to earn points and improve your skills.',
          questions: [
            {
              id: '1',
              question: 'What is the capital of France?',
              type: 'multiple-choice' as const,
              options: ['London', 'Berlin', 'Paris', 'Madrid'],
              correctAnswer: '2',
              points: 10,
              explanation: 'Paris is the capital and largest city of France.',
              difficulty: 'easy' as const,
              source: 'Geography textbook'
            },
            {
              id: '2',
              question: 'The Earth revolves around the Sun.',
              type: 'true-false' as const,
              correctAnswer: '0',
              points: 5,
              explanation: 'This is true. The Earth orbits around the Sun in an elliptical path.',
              difficulty: 'easy' as const,
              source: 'Science curriculum'
            },
            {
              id: '3',
              question: 'Explain the process of photosynthesis in your own words.',
              type: 'essay' as const,
              points: 15,
              explanation: 'Photosynthesis is the process by which plants convert light energy into chemical energy.',
              difficulty: 'medium' as const,
              source: 'Biology textbook'
            }
          ],
          totalPoints: 30,
          estimatedTime: '20 min',
          instructions: 'Read each question carefully and provide your best answer.'
        };
        
        setCurrentAssignment(sampleAssignment);
        setViewerMode('start');
        setExistingAnswers({});
        setShowAssignmentViewer(true);
        
        toast({
          title: "🚀 Assignment Started",
          description: `Opening "${assignment.title}" - good luck!`,
          duration: 3000,
        });
      }
    }
  };

  // Handle lesson button clicks
  const handleLessonAction = (lesson: Lesson) => {
    if (lesson.status === 'completed') {
      // Review completed lesson
      toast({
        title: "📖 Lesson Review",
        description: `Opening review for "${lesson.title}" - let's reinforce what you learned!`,
        duration: 3000,
      });
      // Simulate opening review interface
      setTimeout(() => {
        toast({
          title: "✅ Review Complete",
          description: `Excellent! You've mastered ${lesson.title}`,
          duration: 3000,
        });
      }, 2000);
    } else {
      // Start or continue lesson
      const isActive = activeLessons.has(lesson.id);
      if (isActive) {
        setActiveLessons(prev => {
          const newSet = new Set(prev);
          newSet.delete(lesson.id);
          return newSet;
        });
        toast({
          title: "⏸️ Lesson Paused",
          description: `Progress saved for "${lesson.title}"`,
          duration: 3000,
        });
      } else {
        setActiveLessons(prev => new Set(prev).add(lesson.id));
        toast({
          title: "🎯 Lesson Started",
          description: `Opening "${lesson.title}" - let's learn something amazing!`,
          duration: 3000,
        });
      }
    }
  };

  const handleBackToAssignments = () => {
    setShowAssignmentViewer(false);
    setCurrentAssignment(null);
    setViewerMode('start');
    setExistingAnswers({});
  };

  // Show assignment viewer if we have a current assignment
  if (showAssignmentViewer && currentAssignment) {
    return (
      <AssignmentViewer 
        assignment={currentAssignment} 
        onBack={handleBackToAssignments}
        mode={viewerMode}
        existingAnswers={existingAnswers}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">📚 Learning Journey</h2>
        <p className="text-slate-600">Track progress and celebrate achievements together!</p>
      </div>

      {/* Progress Overview */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl mb-2">📊</div>
              <h3 className="font-semibold text-blue-800 mb-1">Overall Progress</h3>
              <div className="text-2xl font-bold text-blue-600">78%</div>
              <Progress value={78} className="mt-2" />
              <p className="text-sm text-blue-600 mt-1">Amazing progress! 🌟</p>
            </div>
            <div>
              <div className="text-3xl mb-2">🏆</div>
              <h3 className="font-semibold text-purple-800 mb-1">Total XP Earned</h3>
              <div className="text-2xl font-bold text-purple-600">1,250</div>
              <p className="text-sm text-purple-600 mt-1">Level 5 Achiever! 🎉</p>
            </div>
            <div>
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-semibold text-green-800 mb-1">Badges Collected</h3>
              <div className="text-2xl font-bold text-green-600">8</div>
              <p className="text-sm text-green-600 mt-1">New badge available! ⭐</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <Button
          variant={activeTab === 'assignments' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('assignments')}
          className="flex items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          Assignments
        </Button>
        <Button
          variant={activeTab === 'lessons' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('lessons')}
          className="flex items-center gap-2"
        >
          <BookOpen className="h-4 w-4" />
          Lessons
        </Button>
      </div>

      {/* Assignments Tab */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Target className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold">🎯 Your Assignments</h3>
          </div>
          
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-lg">{assignment.title}</h4>
                      {assignment.badge && (
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                          🏅 {assignment.badge}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        {assignment.subject}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Due: {assignment.dueDate}
                      </span>
                      <span className="flex items-center gap-1">
                        {getDifficultyIcon(assignment.difficulty)}
                        {assignment.difficulty}
                      </span>
                    </div>

                    <p className="text-sm text-gray-700 mb-3">
                      {getFriendlyMessage(assignment)}
                    </p>

                    {assignment.grade && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm font-medium">Grade:</span>
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          {assignment.grade}% 🎉
                        </Badge>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Badge className={`${getStatusColor(assignment.status)}`}>
                        {assignment.status === 'completed' && <CheckCircle className="h-3 w-3 mr-1" />}
                        {assignment.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                        {assignment.status === 'overdue' && <Clock className="h-3 w-3 mr-1" />}
                        {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                      </Badge>
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        +{assignment.xpReward} XP
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleAssignmentAction(assignment)}
                      className={activeAssignments.has(assignment.id) ? 'bg-blue-50 border-blue-200 text-blue-700' : ''}
                    >
                      {assignment.status === 'completed' ? (
                        <>
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </>
                      ) : activeAssignments.has(assignment.id) ? (
                        <>
                          <RotateCcw className="h-4 w-4 mr-1" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-1" />
                          Start
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Lessons Tab */}
      {activeTab === 'lessons' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold">📖 Interactive Lessons</h3>
          </div>
          
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-lg">{lesson.title}</h4>
                      {lesson.badge && (
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                          🏅 {lesson.badge}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        {lesson.subject}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {lesson.duration}
                      </span>
                    </div>

                    <p className="text-sm text-gray-700 mb-3">
                      {getLessonMessage(lesson)}
                    </p>

                    {lesson.status === 'in-progress' && (
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{lesson.progress}%</span>
                        </div>
                        <Progress value={lesson.progress} className="h-2" />
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Badge className={`${getStatusColor(lesson.status)}`}>
                        {lesson.status === 'completed' && <CheckCircle className="h-3 w-3 mr-1" />}
                        {lesson.status === 'in-progress' && <Clock className="h-3 w-3 mr-1" />}
                        {lesson.status === 'not-started' && <BookOpen className="h-3 w-3 mr-1" />}
                        {lesson.status === 'completed' ? 'Completed' : 
                         lesson.status === 'in-progress' ? 'In Progress' : 'Not Started'}
                      </Badge>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        +{lesson.xpReward} XP
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleLessonAction(lesson)}
                      className={activeLessons.has(lesson.id) ? 'bg-green-50 border-green-200 text-green-700' : ''}
                    >
                      {lesson.status === 'completed' ? (
                        <>
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </>
                      ) : lesson.status === 'in-progress' || activeLessons.has(lesson.id) ? (
                        <>
                          <RotateCcw className="h-4 w-4 mr-1" />
                          {activeLessons.has(lesson.id) ? 'Pause' : 'Continue'}
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-1" />
                          Start
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentsLessons;