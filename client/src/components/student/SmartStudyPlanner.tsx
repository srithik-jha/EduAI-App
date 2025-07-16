import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import { 
  Calendar as CalendarIcon,
  Clock,
  Brain,
  Target,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Star,
  BookOpen,
  Timer,
  Users,
  Award,
  Lightbulb,
  BarChart3,
  RefreshCw,
  Play
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface StudySession {
  id: string;
  subject: string;
  topic: string;
  type: 'review' | 'new-content' | 'practice' | 'assessment';
  difficulty: number;
  estimatedTime: number;
  scheduledTime: Date;
  priority: 'high' | 'medium' | 'low';
  prerequisites: string[];
  expectedOutcome: string;
  adaptiveFactors: {
    energyLevel: number;
    focusOptimal: boolean;
    difficulty: number;
  };
}

interface LearningGoal {
  id: string;
  title: string;
  subject: string;
  targetDate: Date;
  progress: number;
  milestones: Milestone[];
  priority: number;
}

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate: Date;
  estimatedHours: number;
}

interface OptimalStudyTime {
  hour: number;
  focusScore: number;
  energyLevel: number;
  retentionRate: number;
}

interface StudyPlanRecommendation {
  type: 'schedule-optimization' | 'content-recommendation' | 'break-suggestion' | 'difficulty-adjustment';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionRequired: boolean;
}

export default function SmartStudyPlanner() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [learningGoals, setLearningGoals] = useState<LearningGoal[]>([]);
  const [optimalTimes, setOptimalTimes] = useState<OptimalStudyTime[]>([]);
  const [recommendations, setRecommendations] = useState<StudyPlanRecommendation[]>([]);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [studyStreak, setStudyStreak] = useState(7);
  const [weeklyHours, setWeeklyHours] = useState(12.5);
  const [efficiencyScore, setEfficiencyScore] = useState(87);
  const { toast } = useToast();

  useEffect(() => {
    initializeStudyData();
    generateOptimalTimes();
    generateRecommendations();
  }, []);

  const initializeStudyData = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const goals: LearningGoal[] = [
      {
        id: 'goal-1',
        title: 'Master Algebra Fundamentals',
        subject: 'Mathematics',
        targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        progress: 65,
        priority: 1,
        milestones: [
          {
            id: 'm1',
            title: 'Linear Equations Mastery',
            completed: true,
            dueDate: new Date(),
            estimatedHours: 3
          },
          {
            id: 'm2',
            title: 'Quadratic Equations',
            completed: false,
            dueDate: tomorrow,
            estimatedHours: 4
          },
          {
            id: 'm3',
            title: 'Word Problems Application',
            completed: false,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            estimatedHours: 5
          }
        ]
      },
      {
        id: 'goal-2',
        title: 'Improve English Writing',
        subject: 'English',
        targetDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        progress: 40,
        priority: 2,
        milestones: [
          {
            id: 'm4',
            title: 'Essay Structure',
            completed: false,
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
            estimatedHours: 3
          },
          {
            id: 'm5',
            title: 'Grammar Improvement',
            completed: false,
            dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
            estimatedHours: 6
          }
        ]
      }
    ];

    const sessions: StudySession[] = [
      {
        id: 'session-1',
        subject: 'Mathematics',
        topic: 'Quadratic Equations',
        type: 'new-content',
        difficulty: 7,
        estimatedTime: 45,
        scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
        priority: 'high',
        prerequisites: ['Linear Equations'],
        expectedOutcome: 'Understand quadratic formula and applications',
        adaptiveFactors: {
          energyLevel: 0.9,
          focusOptimal: true,
          difficulty: 7
        }
      },
      {
        id: 'session-2',
        subject: 'English',
        topic: 'Essay Writing Techniques',
        type: 'practice',
        difficulty: 6,
        estimatedTime: 30,
        scheduledTime: new Date(Date.now() + 4 * 60 * 60 * 1000),
        priority: 'medium',
        prerequisites: ['Basic Grammar'],
        expectedOutcome: 'Write a structured paragraph',
        adaptiveFactors: {
          energyLevel: 0.7,
          focusOptimal: false,
          difficulty: 6
        }
      },
      {
        id: 'session-3',
        subject: 'Science',
        topic: 'Photosynthesis Review',
        type: 'review',
        difficulty: 4,
        estimatedTime: 20,
        scheduledTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
        priority: 'low',
        prerequisites: [],
        expectedOutcome: 'Reinforce understanding of plant processes',
        adaptiveFactors: {
          energyLevel: 0.6,
          focusOptimal: false,
          difficulty: 4
        }
      }
    ];

    setLearningGoals(goals);
    setStudySessions(sessions);
  };

  const generateOptimalTimes = () => {
    const times: OptimalStudyTime[] = [
      { hour: 8, focusScore: 85, energyLevel: 90, retentionRate: 88 },
      { hour: 9, focusScore: 92, energyLevel: 95, retentionRate: 94 },
      { hour: 10, focusScore: 89, energyLevel: 88, retentionRate: 90 },
      { hour: 14, focusScore: 75, energyLevel: 70, retentionRate: 72 },
      { hour: 15, focusScore: 78, energyLevel: 75, retentionRate: 76 },
      { hour: 16, focusScore: 82, energyLevel: 80, retentionRate: 81 },
      { hour: 19, focusScore: 70, energyLevel: 65, retentionRate: 68 },
      { hour: 20, focusScore: 68, energyLevel: 60, retentionRate: 65 }
    ];
    setOptimalTimes(times);
  };

  const generateRecommendations = () => {
    const recs: StudyPlanRecommendation[] = [
      {
        type: 'schedule-optimization',
        title: 'Move Math Session Earlier',
        description: 'Your focus peaks at 9 AM. Consider moving the quadratic equations session to maximize learning efficiency.',
        impact: 'high',
        actionRequired: true
      },
      {
        type: 'break-suggestion',
        title: 'Add 10-Minute Break',
        description: 'After 45 minutes of math, take a short break before the English session for better retention.',
        impact: 'medium',
        actionRequired: false
      },
      {
        type: 'content-recommendation',
        title: 'Review Linear Equations First',
        description: 'Quick 10-minute review of linear equations will improve quadratic equation comprehension.',
        impact: 'medium',
        actionRequired: true
      },
      {
        type: 'difficulty-adjustment',
        title: 'Reduce English Session Difficulty',
        description: 'Your afternoon energy levels suggest starting with easier writing exercises.',
        impact: 'low',
        actionRequired: false
      }
    ];
    setRecommendations(recs);
  };

  const generateSmartPlan = async () => {
    setIsGeneratingPlan(true);
    
    // Simulate AI planning
    setTimeout(() => {
      const optimizedSessions = studySessions.map(session => {
        const optimalTime = optimalTimes.find(time => 
          time.focusScore > 80 && time.energyLevel > 80
        );
        
        if (optimalTime && session.priority === 'high') {
          const newTime = new Date();
          newTime.setHours(optimalTime.hour, 0, 0, 0);
          return { ...session, scheduledTime: newTime };
        }
        return session;
      });
      
      setStudySessions(optimizedSessions);
      setIsGeneratingPlan(false);
    }, 2000);
  };

  const completeSession = (sessionId: string) => {
    setStudySessions(prev => prev.filter(session => session.id !== sessionId));
    
    // Update relevant learning goal progress
    const completedSession = studySessions.find(s => s.id === sessionId);
    if (completedSession) {
      setLearningGoals(prev => 
        prev.map(goal => {
          if (goal.subject === completedSession.subject) {
            return { ...goal, progress: Math.min(100, goal.progress + 5) };
          }
          return goal;
        })
      );
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getSessionStatusColor = (session: StudySession): string => {
    if (session.priority === 'high') return 'bg-red-50 border-red-200';
    if (session.priority === 'medium') return 'bg-yellow-50 border-yellow-200';
    return 'bg-blue-50 border-blue-200';
  };

  const handleApplyRecommendation = (index: number) => {
    setRecommendations(prev => prev.filter((_, i) => i !== index));
    toast({
      title: "Recommendation Applied!",
      description: "Your study plan has been updated based on this recommendation.",
    });
  };

  const renderDashboard = () => (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Zap className="w-6 h-6 text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{studyStreak}</div>
          <p className="text-sm text-slate-600">Day Streak</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Clock className="w-6 h-6 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{weeklyHours}h</div>
          <p className="text-sm text-slate-600">This Week</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <TrendingUp className="w-6 h-6 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{efficiencyScore}%</div>
          <p className="text-sm text-slate-600">Efficiency</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Target className="w-6 h-6 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">
            {learningGoals.filter(g => g.progress >= 100).length}/{learningGoals.length}
          </div>
          <p className="text-sm text-slate-600">Goals</p>
        </CardContent>
      </Card>
    </div>
  );

  const renderTodaysSchedule = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <CalendarIcon className="w-5 h-5 mr-2 text-blue-500" />
            Today's Study Schedule
          </div>
          <Button 
            size="sm" 
            onClick={generateSmartPlan}
            disabled={isGeneratingPlan}
          >
            {isGeneratingPlan ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                AI Optimize
              </>
            )}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {studySessions.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-500">No study sessions scheduled for today</p>
              <Button size="sm" className="mt-2">
                <Play className="w-4 h-4 mr-2" />
                Generate Study Plan
              </Button>
            </div>
          ) : (
            studySessions.map((session) => (
              <div 
                key={session.id} 
                className={`p-4 rounded-lg border ${getSessionStatusColor(session)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-slate-800">{session.topic}</h4>
                      <Badge variant="outline" className="text-xs">
                        {session.subject}
                      </Badge>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          session.priority === 'high' ? 'bg-red-100 text-red-700' :
                          session.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {session.priority}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-slate-600 mb-2">
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        <span>{formatTime(session.scheduledTime)}</span>
                      </div>
                      <div className="flex items-center">
                        <Timer className="w-3 h-3 mr-1" />
                        <span>{session.estimatedTime}min</span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-3 h-3 mr-1" />
                        <span>Level {session.difficulty}/10</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-600 mb-2">{session.expectedOutcome}</p>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center text-xs">
                        <span className="mr-1">Energy:</span>
                        <Progress 
                          value={session.adaptiveFactors.energyLevel * 100} 
                          className="h-1 w-16" 
                        />
                      </div>
                      <div className="flex items-center text-xs">
                        <span className="mr-1">Focus:</span>
                        <div className={`w-2 h-2 rounded-full ${
                          session.adaptiveFactors.focusOptimal ? 'bg-green-500' : 'bg-yellow-500'
                        }`} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-4 space-y-2">
                    <Button size="sm">
                      <Play className="w-3 h-3 mr-1" />
                      Start
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => completeSession(session.id)}
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Done
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );

  const renderLearningGoals = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Award className="w-5 h-5 mr-2 text-purple-500" />
          Learning Goals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {learningGoals.map((goal) => (
            <div key={goal.id} className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-slate-800">{goal.title}</h4>
                  <p className="text-sm text-slate-600">{goal.subject}</p>
                </div>
                <Badge variant="outline">
                  {goal.targetDate.toLocaleDateString()}
                </Badge>
              </div>
              
              <div className="mb-3">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-slate-700">Milestones</h5>
                {goal.milestones.map((milestone) => (
                  <div key={milestone.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      {milestone.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                      ) : (
                        <div className="w-4 h-4 border-2 border-slate-300 rounded mr-2" />
                      )}
                      <span className={milestone.completed ? 'line-through text-slate-500' : ''}>
                        {milestone.title}
                      </span>
                    </div>
                    <span className="text-slate-500">{milestone.estimatedHours}h</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const renderOptimalTimes = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <BarChart3 className="w-5 h-5 mr-2 text-green-500" />
          Your Optimal Study Times
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {optimalTimes.map((time) => (
            <div key={time.hour} className="flex items-center justify-between p-2 rounded">
              <div className="flex items-center space-x-3">
                <span className="font-medium text-slate-800 w-12">
                  {time.hour}:00
                </span>
                <div className="flex space-x-2">
                  <div className="text-xs">
                    <span className="text-slate-600">Focus:</span>
                    <div className="w-16 bg-slate-200 rounded-full h-1 mt-1">
                      <div 
                        className="bg-blue-500 h-1 rounded-full" 
                        style={{width: `${time.focusScore}%`}}
                      />
                    </div>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-600">Energy:</span>
                    <div className="w-16 bg-slate-200 rounded-full h-1 mt-1">
                      <div 
                        className="bg-green-500 h-1 rounded-full" 
                        style={{width: `${time.energyLevel}%`}}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-sm">
                <Badge 
                  variant="outline" 
                  className={`${
                    time.focusScore >= 85 ? 'bg-green-50 text-green-700 border-green-200' :
                    time.focusScore >= 70 ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                    'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {time.focusScore >= 85 ? 'Excellent' :
                   time.focusScore >= 70 ? 'Good' : 'Fair'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const renderRecommendations = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
          Smart Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recommendations.map((rec, index) => (
            <div 
              key={index} 
              className={`p-3 rounded-lg border ${
                rec.impact === 'high' ? 'bg-red-50 border-red-200' :
                rec.impact === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                'bg-blue-50 border-blue-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h5 className="font-medium text-slate-800">{rec.title}</h5>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        rec.impact === 'high' ? 'bg-red-100 text-red-700' :
                        rec.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {rec.impact} impact
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600">{rec.description}</p>
                </div>
                {rec.actionRequired && (
                  <Button size="sm" variant="outline" onClick={() => handleApplyRecommendation(index)}>
                    Apply
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Smart Study Planner</h2>
          <p className="text-slate-600">AI-optimized scheduling for maximum learning efficiency</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className="bg-green-100 text-green-800">
            <Brain className="w-3 h-3 mr-1" />
            AI Optimized
          </Badge>
        </div>
      </div>

      {renderDashboard()}
      
      <div className="grid lg:grid-cols-2 gap-6">
        {renderTodaysSchedule()}
        {renderOptimalTimes()}
      </div>
      
      <div className="grid lg:grid-cols-2 gap-6">
        {renderLearningGoals()}
        {renderRecommendations()}
      </div>
    </div>
  );
}