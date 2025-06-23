import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain,
  Target,
  TrendingUp,
  Clock,
  Star,
  BookOpen,
  Zap,
  Award,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  BarChart3,
  Lightbulb,
  Timer,
  CheckCircle2,
  AlertCircle,
  Flame,
  Users,
  Sparkles
} from "lucide-react";

interface LearningStyle {
  visual: number;
  auditory: number;
  kinesthetic: number;
  reading: number;
}

interface Subject {
  id: string;
  name: string;
  currentLevel: number;
  maxLevel: number;
  difficulty: 'easy' | 'medium' | 'hard';
  mastery: number;
  timeSpent: number;
  accuracy: number;
  strengthAreas: string[];
  weaknessAreas: string[];
  preferredContentTypes: string[];
  nextRecommendations: LessonRecommendation[];
}

interface LessonRecommendation {
  id: string;
  title: string;
  subject: string;
  difficulty: number;
  estimatedTime: number;
  contentType: string;
  reasoning: string;
  priority: 'high' | 'medium' | 'low';
  adaptiveFeatures: string[];
  prerequisites: string[];
  skills: string[];
}

interface LearningMetrics {
  averageSessionTime: number;
  preferredTimeOfDay: string;
  attentionSpan: number;
  learningVelocity: number;
  retentionRate: number;
  challengePreference: number;
  collaborationPreference: number;
}

interface AdaptiveDifficulty {
  currentDifficulty: number;
  targetDifficulty: number;
  adjustmentReason: string;
  recentPerformance: number[];
  confidenceLevel: number;
  recommendedActions: string[];
}

export default function PersonalizedLearning() {
  const [learningStyle, setLearningStyle] = useState<LearningStyle>({
    visual: 75,
    auditory: 45,
    kinesthetic: 60,
    reading: 80
  });

  const [subjects, setSubjects] = useState<Subject[]>([
    {
      id: "math",
      name: "Mathematics",
      currentLevel: 7,
      maxLevel: 12,
      difficulty: 'medium',
      mastery: 78,
      timeSpent: 145,
      accuracy: 85,
      strengthAreas: ["Algebra", "Basic Geometry"],
      weaknessAreas: ["Word Problems", "Fractions"],
      preferredContentTypes: ["Interactive Exercises", "Visual Diagrams"],
      nextRecommendations: []
    },
    {
      id: "science",
      name: "Science",
      currentLevel: 5,
      maxLevel: 10,
      difficulty: 'easy',
      mastery: 92,
      timeSpent: 89,
      accuracy: 94,
      strengthAreas: ["Biology", "Chemistry Basics"],
      weaknessAreas: ["Physics Concepts"],
      preferredContentTypes: ["Video Lessons", "Lab Simulations"],
      nextRecommendations: []
    },
    {
      id: "english",
      name: "English",
      currentLevel: 8,
      maxLevel: 12,
      difficulty: 'hard',
      mastery: 65,
      timeSpent: 120,
      accuracy: 72,
      strengthAreas: ["Grammar", "Vocabulary"],
      weaknessAreas: ["Essay Writing", "Reading Comprehension"],
      preferredContentTypes: ["Reading Passages", "Writing Exercises"],
      nextRecommendations: []
    }
  ]);

  const [learningMetrics, setLearningMetrics] = useState<LearningMetrics>({
    averageSessionTime: 25,
    preferredTimeOfDay: "afternoon",
    attentionSpan: 22,
    learningVelocity: 1.3,
    retentionRate: 82,
    challengePreference: 70,
    collaborationPreference: 55
  });

  const [adaptiveDifficulty, setAdaptiveDifficulty] = useState<{[key: string]: AdaptiveDifficulty}>({
    math: {
      currentDifficulty: 6.5,
      targetDifficulty: 7.2,
      adjustmentReason: "Recent improvement in problem-solving speed",
      recentPerformance: [78, 82, 85, 88, 85],
      confidenceLevel: 85,
      recommendedActions: ["Increase problem complexity", "Add time challenges"]
    },
    science: {
      currentDifficulty: 4.8,
      targetDifficulty: 5.5,
      adjustmentReason: "High accuracy suggests readiness for advanced concepts",
      recentPerformance: [92, 94, 96, 93, 95],
      confidenceLevel: 94,
      recommendedActions: ["Introduce advanced topics", "Add research projects"]
    },
    english: {
      currentDifficulty: 7.8,
      targetDifficulty: 7.2,
      adjustmentReason: "Struggling with current complexity level",
      recentPerformance: [72, 68, 70, 74, 72],
      confidenceLevel: 68,
      recommendedActions: ["Reduce text complexity", "Add more practice exercises"]
    }
  });

  const [recommendations, setRecommendations] = useState<LessonRecommendation[]>([]);

  useEffect(() => {
    generatePersonalizedRecommendations();
  }, [subjects, learningStyle, learningMetrics]);

  const generatePersonalizedRecommendations = () => {
    const newRecommendations: LessonRecommendation[] = [];

    subjects.forEach(subject => {
      const adaptive = adaptiveDifficulty[subject.id];
      
      // Generate recommendations based on weakness areas
      subject.weaknessAreas.forEach(weakness => {
        newRecommendations.push({
          id: `${subject.id}-${weakness.toLowerCase().replace(' ', '-')}`,
          title: `Strengthen ${weakness} in ${subject.name}`,
          subject: subject.name,
          difficulty: Math.max(1, adaptive.currentDifficulty - 1),
          estimatedTime: Math.round(learningMetrics.averageSessionTime * 0.8),
          contentType: getOptimalContentType(subject, weakness),
          reasoning: `Focus on ${weakness} - identified as a weak area with ${subject.accuracy}% accuracy`,
          priority: 'high',
          adaptiveFeatures: [
            "Difficulty auto-adjustment",
            "Immediate feedback",
            "Spaced repetition"
          ],
          prerequisites: [],
          skills: [weakness, "Problem solving", "Critical thinking"]
        });
      });

      // Generate advancement recommendations
      if (subject.mastery > 80) {
        newRecommendations.push({
          id: `${subject.id}-advance`,
          title: `Advanced ${subject.name} Concepts`,
          subject: subject.name,
          difficulty: adaptive.targetDifficulty,
          estimatedTime: learningMetrics.averageSessionTime,
          contentType: getOptimalContentType(subject, "advanced"),
          reasoning: `High mastery (${subject.mastery}%) indicates readiness for advanced topics`,
          priority: 'medium',
          adaptiveFeatures: [
            "Progressive complexity",
            "Peer collaboration",
            "Real-world applications"
          ],
          prerequisites: subject.strengthAreas,
          skills: ["Advanced concepts", "Application", "Analysis"]
        });
      }

      // Generate review recommendations
      if (subject.accuracy < 75) {
        newRecommendations.push({
          id: `${subject.id}-review`,
          title: `${subject.name} Foundation Review`,
          subject: subject.name,
          difficulty: Math.max(1, adaptive.currentDifficulty - 2),
          estimatedTime: Math.round(learningMetrics.averageSessionTime * 0.6),
          contentType: "Interactive Review",
          reasoning: `Low accuracy (${subject.accuracy}%) suggests need for foundation review`,
          priority: 'high',
          adaptiveFeatures: [
            "Mastery-based progression",
            "Frequent checkpoints",
            "Personalized hints"
          ],
          prerequisites: [],
          skills: ["Foundation review", "Confidence building"]
        });
      }
    });

    // Sort by priority and difficulty match
    newRecommendations.sort((a, b) => {
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });

    setRecommendations(newRecommendations.slice(0, 8));
  };

  const getOptimalContentType = (subject: Subject, topic: string): string => {
    const styles = learningStyle;
    const maxStyle = Math.max(styles.visual, styles.auditory, styles.kinesthetic, styles.reading);
    
    if (maxStyle === styles.visual) return "Interactive Visualizations";
    if (maxStyle === styles.auditory) return "Audio Lessons";
    if (maxStyle === styles.kinesthetic) return "Hands-on Activities";
    return "Reading Materials";
  };

  const adjustDifficulty = (subjectId: string, direction: 'up' | 'down') => {
    setAdaptiveDifficulty(prev => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId],
        currentDifficulty: direction === 'up' 
          ? Math.min(10, prev[subjectId].currentDifficulty + 0.5)
          : Math.max(1, prev[subjectId].currentDifficulty - 0.5),
        adjustmentReason: direction === 'up' 
          ? "Manual difficulty increase requested"
          : "Manual difficulty decrease requested"
      }
    }));
  };

  const renderLearningProfile = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2 text-purple-500" />
            Learning Style Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {Object.entries(learningStyle).map(([style, percentage]) => (
                <div key={style} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium capitalize">{style}</span>
                    <span className="text-sm text-slate-600">{percentage}%</span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>
              ))}
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-slate-800">Learning Metrics</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Timer className="w-4 h-4 mr-2 text-blue-500" />
                    <span>Avg. Session: {learningMetrics.averageSessionTime}min</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-green-500" />
                    <span>Best Time: {learningMetrics.preferredTimeOfDay}</span>
                  </div>
                  <div className="flex items-center">
                    <Target className="w-4 h-4 mr-2 text-orange-500" />
                    <span>Attention: {learningMetrics.attentionSpan}min</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <TrendingUp className="w-4 h-4 mr-2 text-purple-500" />
                    <span>Learning Speed: {learningMetrics.learningVelocity}x</span>
                  </div>
                  <div className="flex items-center">
                    <Brain className="w-4 h-4 mr-2 text-pink-500" />
                    <span>Retention: {learningMetrics.retentionRate}%</span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2 text-indigo-500" />
                    <span>Collaboration: {learningMetrics.collaborationPreference}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-blue-500" />
            Subject Performance Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subjects.map(subject => (
              <div key={subject.id} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-slate-800">{subject.name}</h4>
                    <p className="text-sm text-slate-600">Level {subject.currentLevel}/{subject.maxLevel}</p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`${
                      subject.difficulty === 'easy' ? 'bg-green-50 text-green-700 border-green-200' :
                      subject.difficulty === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                      'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {subject.difficulty}
                  </Badge>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4 mb-3">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Mastery</span>
                      <span>{subject.mastery}%</span>
                    </div>
                    <Progress value={subject.mastery} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Accuracy</span>
                      <span>{subject.accuracy}%</span>
                    </div>
                    <Progress value={subject.accuracy} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Time Spent</span>
                      <span>{subject.timeSpent}min</span>
                    </div>
                    <Progress value={(subject.timeSpent / 200) * 100} className="h-2" />
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h5 className="font-medium text-green-700 mb-1">Strengths</h5>
                    <div className="flex flex-wrap gap-1">
                      {subject.strengthAreas.map(strength => (
                        <Badge key={strength} className="bg-green-100 text-green-800 text-xs">
                          {strength}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="font-medium text-red-700 mb-1">Focus Areas</h5>
                    <div className="flex flex-wrap gap-1">
                      {subject.weaknessAreas.map(weakness => (
                        <Badge key={weakness} className="bg-red-100 text-red-800 text-xs">
                          {weakness}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAdaptiveDifficulty = () => (
    <div className="space-y-6">
      {subjects.map(subject => {
        const adaptive = adaptiveDifficulty[subject.id];
        return (
          <Card key={subject.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                  {subject.name} Adaptive Difficulty
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => adjustDifficulty(subject.id, 'down')}
                    disabled={adaptive.currentDifficulty <= 1}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  <span className="text-sm font-medium px-2">
                    {adaptive.currentDifficulty.toFixed(1)}/10
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => adjustDifficulty(subject.id, 'up')}
                    disabled={adaptive.currentDifficulty >= 10}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-3">Difficulty Adjustment</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>Current Level</span>
                          <span>{adaptive.currentDifficulty.toFixed(1)}/10</span>
                        </div>
                        <Progress value={adaptive.currentDifficulty * 10} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>Target Level</span>
                          <span>{adaptive.targetDifficulty.toFixed(1)}/10</span>
                        </div>
                        <Progress value={adaptive.targetDifficulty * 10} className="h-2 opacity-60" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>Confidence</span>
                          <span>{adaptive.confidenceLevel}%</span>
                        </div>
                        <Progress value={adaptive.confidenceLevel} className="h-2" />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-3">Recent Performance</h4>
                    <div className="flex items-end space-x-2 h-20">
                      {adaptive.recentPerformance.map((score, index) => (
                        <div key={index} className="flex-1 bg-blue-200 rounded-t" style={{height: `${score}%`}}>
                          <div className="text-xs text-center mt-1">{score}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-slate-800 mb-2">Adjustment Reasoning</h4>
                  <p className="text-sm text-slate-600 mb-3">{adaptive.adjustmentReason}</p>
                  
                  <h4 className="font-semibold text-slate-800 mb-2">Recommended Actions</h4>
                  <div className="space-y-1">
                    {adaptive.recommendedActions.map((action, index) => (
                      <div key={index} className="flex items-center text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        <span>{action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderRecommendations = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
            Personalized Learning Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {recommendations.map((rec) => (
              <div 
                key={rec.id} 
                className={`p-4 rounded-lg border transition-all hover:shadow-md ${
                  rec.priority === 'high' ? 'bg-red-50 border-red-200' :
                  rec.priority === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-slate-800">{rec.title}</h4>
                      <Badge 
                        variant="outline" 
                        className={`${
                          rec.priority === 'high' ? 'bg-red-100 text-red-700 border-red-300' :
                          rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700 border-yellow-300' :
                          'bg-blue-100 text-blue-700 border-blue-300'
                        }`}
                      >
                        {rec.priority} priority
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{rec.reasoning}</p>
                    
                    <div className="flex items-center space-x-4 text-xs text-slate-500 mb-3">
                      <div className="flex items-center">
                        <BookOpen className="w-3 h-3 mr-1" />
                        <span>{rec.subject}</span>
                      </div>
                      <div className="flex items-center">
                        <Timer className="w-3 h-3 mr-1" />
                        <span>{rec.estimatedTime}min</span>
                      </div>
                      <div className="flex items-center">
                        <Target className="w-3 h-3 mr-1" />
                        <span>Difficulty: {rec.difficulty.toFixed(1)}/10</span>
                      </div>
                      <div className="flex items-center">
                        <Sparkles className="w-3 h-3 mr-1" />
                        <span>{rec.contentType}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {rec.skills.map(skill => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    
                    <div>
                      <h5 className="text-xs font-medium text-slate-700 mb-1">Adaptive Features:</h5>
                      <div className="flex flex-wrap gap-1">
                        {rec.adaptiveFeatures.map(feature => (
                          <Badge key={feature} className="bg-purple-100 text-purple-700 text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <Button size="sm" className="ml-4">
                    <ArrowRight className="w-4 h-4 mr-1" />
                    Start
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Personalized Learning Engine</h2>
          <p className="text-slate-600">AI-powered recommendations and adaptive difficulty scaling</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className="bg-green-100 text-green-800">
            <Flame className="w-3 h-3 mr-1" />
            AI Active
          </Badge>
          <Badge className="bg-blue-100 text-blue-800">
            <Brain className="w-3 h-3 mr-1" />
            Learning
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="recommendations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recommendations">Smart Recommendations</TabsTrigger>
          <TabsTrigger value="adaptive">Adaptive Difficulty</TabsTrigger>
          <TabsTrigger value="profile">Learning Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="recommendations">{renderRecommendations()}</TabsContent>
        <TabsContent value="adaptive">{renderAdaptiveDifficulty()}</TabsContent>
        <TabsContent value="profile">{renderLearningProfile()}</TabsContent>
      </Tabs>
    </div>
  );
}