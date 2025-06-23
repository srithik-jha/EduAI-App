import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ActivityPlayer from "./ActivityPlayer";
import { 
  BookOpen, 
  Play, 
  Brain, 
  PenTool, 
  GamepadIcon,
  Video,
  Headphones,
  Users,
  Target,
  Clock,
  Star,
  Trophy,
  Zap,
  FileText,
  Microscope,
  Calculator,
  Palette,
  Music,
  Globe,
  Camera,
  Code,
  MessageSquare
} from "lucide-react";

interface LessonActivity {
  id: string;
  title: string;
  type: 'lesson' | 'video' | 'practice' | 'quiz' | 'project' | 'game' | 'discussion' | 'lab' | 'reading' | 'presentation';
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: 'locked' | 'available' | 'in-progress' | 'completed' | 'mastered';
  xp: number;
  description: string;
  skills: string[];
  prerequisites?: string[];
}

interface LearningPath {
  id: string;
  subject: string;
  title: string;
  description: string;
  totalActivities: number;
  completedActivities: number;
  estimatedTime: string;
  level: string;
  activities: LessonActivity[];
}

export default function DiverseLessonPaths() {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [activeActivity, setActiveActivity] = useState<LessonActivity | null>(null);
  const [playingActivity, setPlayingActivity] = useState<LessonActivity | null>(null);
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);

  // Initialize learning paths on component mount
  useEffect(() => {
    setLearningPaths(diverseLearningPaths);
  }, []);

  const handleActivityComplete = (activityId: string, score?: number) => {
    setLearningPaths(prevPaths => 
      prevPaths.map(path => ({
        ...path,
        activities: path.activities.map(activity => 
          activity.id === activityId 
            ? { ...activity, status: score && score > 90 ? 'mastered' : 'completed' as const }
            : activity
        ),
        completedActivities: path.activities.filter(a => 
          a.status === 'completed' || a.status === 'mastered' || a.id === activityId
        ).length
      }))
    );
    
    setPlayingActivity(null);
    setActiveActivity(null);
  };

  const handleStartActivity = (activity: LessonActivity) => {
    if (activity.status === 'locked') return;
    setPlayingActivity(activity);
  };

  const diverseLearningPaths: LearningPath[] = [
    {
      id: "math-algebra",
      subject: "Mathematics",
      title: "Algebraic Thinking Journey",
      description: "Master algebraic concepts through varied interactive experiences",
      totalActivities: 12,
      completedActivities: 7,
      estimatedTime: "3 weeks",
      level: "Grade 9-10",
      activities: [
        {
          id: "intro-variables",
          title: "Variables: The Mystery Letters",
          type: "lesson",
          duration: "25 min",
          difficulty: "beginner",
          status: "completed",
          xp: 50,
          description: "Interactive introduction to variables using real-world scenarios",
          skills: ["Variable identification", "Substitution", "Basic algebra"],
          prerequisites: []
        },
        {
          id: "equation-balance",
          title: "Equation Balance Game",
          type: "game",
          duration: "20 min",
          difficulty: "beginner",
          status: "completed",
          xp: 75,
          description: "Balance equations by moving terms in this interactive game",
          skills: ["Equation solving", "Balance concept", "Mathematical reasoning"],
          prerequisites: ["intro-variables"]
        },
        {
          id: "real-world-algebra",
          title: "Algebra in Daily Life",
          type: "video",
          duration: "15 min",
          difficulty: "intermediate",
          status: "completed",
          xp: 40,
          description: "Video exploration of algebra applications in various careers",
          skills: ["Real-world connections", "Problem interpretation"],
          prerequisites: ["intro-variables"]
        },
        {
          id: "linear-equations-lab",
          title: "Linear Equations Investigation",
          type: "lab",
          duration: "45 min",
          difficulty: "intermediate",
          status: "in-progress",
          xp: 100,
          description: "Hands-on lab exploring linear relationships through data collection",
          skills: ["Data analysis", "Graphing", "Pattern recognition"],
          prerequisites: ["equation-balance", "real-world-algebra"]
        },
        {
          id: "peer-problem-solving",
          title: "Collaborative Problem Solving",
          type: "discussion",
          duration: "30 min",
          difficulty: "intermediate",
          status: "available",
          xp: 80,
          description: "Work with classmates to solve complex algebraic challenges",
          skills: ["Collaboration", "Communication", "Problem solving"],
          prerequisites: ["linear-equations-lab"]
        },
        {
          id: "quadratic-exploration",
          title: "Quadratic Functions Discovery",
          type: "project",
          duration: "2 hours",
          difficulty: "advanced",
          status: "available",
          xp: 150,
          description: "Create a presentation exploring parabolic motion in sports",
          skills: ["Research", "Presentation", "Advanced functions"],
          prerequisites: ["peer-problem-solving"]
        },
        {
          id: "algebra-mastery-quiz",
          title: "Algebra Mastery Assessment",
          type: "quiz",
          duration: "35 min",
          difficulty: "advanced",
          status: "locked",
          xp: 120,
          description: "Comprehensive assessment of algebraic thinking skills",
          skills: ["Assessment", "Problem solving", "Critical thinking"],
          prerequisites: ["quadratic-exploration"]
        }
      ]
    },
    {
      id: "science-cells",
      subject: "Biology",
      title: "Cellular World Exploration",
      description: "Discover the microscopic world through interactive investigations",
      totalActivities: 10,
      completedActivities: 4,
      estimatedTime: "2.5 weeks",
      level: "Grade 7-8",
      activities: [
        {
          id: "cell-theory-story",
          title: "The Cell Theory Timeline",
          type: "reading",
          duration: "20 min",
          difficulty: "beginner",
          status: "completed",
          xp: 45,
          description: "Interactive timeline of cell discovery through history",
          skills: ["Scientific history", "Reading comprehension"],
          prerequisites: []
        },
        {
          id: "virtual-microscope",
          title: "Virtual Microscopy Lab",
          type: "lab",
          duration: "40 min",
          difficulty: "beginner",
          status: "completed",
          xp: 90,
          description: "Use virtual microscopes to observe different cell types",
          skills: ["Observation", "Scientific tools", "Data recording"],
          prerequisites: ["cell-theory-story"]
        },
        {
          id: "cell-structure-game",
          title: "Build-A-Cell Challenge",
          type: "game",
          duration: "25 min",
          difficulty: "intermediate",
          status: "completed",
          xp: 85,
          description: "Interactive game building cells with correct organelles",
          skills: ["Cell structure", "Function understanding", "Visual learning"],
          prerequisites: ["virtual-microscope"]
        },
        {
          id: "organelle-functions",
          title: "Organelle Function Investigations",
          type: "practice",
          duration: "30 min",
          difficulty: "intermediate",
          status: "in-progress",
          xp: 70,
          description: "Practice matching organelles to their specific functions",
          skills: ["Organelle identification", "Function analysis"],
          prerequisites: ["cell-structure-game"]
        },
        {
          id: "cell-division-animation",
          title: "Mitosis in Motion",
          type: "video",
          duration: "18 min",
          difficulty: "intermediate",
          status: "available",
          xp: 55,
          description: "Animated exploration of cell division processes",
          skills: ["Process understanding", "Visual analysis"],
          prerequisites: ["organelle-functions"]
        },
        {
          id: "microscope-presentation",
          title: "Cell Photography Project",
          type: "presentation",
          duration: "1.5 hours",
          difficulty: "advanced",
          status: "available",
          xp: 130,
          description: "Create a photo story of cells using real microscope images",
          skills: ["Photography", "Scientific communication", "Technology"],
          prerequisites: ["cell-division-animation"]
        }
      ]
    },
    {
      id: "english-storytelling",
      subject: "English Language Arts",
      title: "Digital Storytelling Mastery",
      description: "Craft compelling narratives using multimedia tools and techniques",
      totalActivities: 8,
      completedActivities: 3,
      estimatedTime: "4 weeks",
      level: "Grade 6-8",
      activities: [
        {
          id: "story-elements",
          title: "Story Structure Foundations",
          type: "lesson",
          duration: "30 min",
          difficulty: "beginner",
          status: "completed",
          xp: 60,
          description: "Learn the essential elements that make stories compelling",
          skills: ["Plot development", "Character creation", "Setting design"],
          prerequisites: []
        },
        {
          id: "character-voices",
          title: "Finding Character Voices",
          type: "practice",
          duration: "25 min",
          difficulty: "beginner",
          status: "completed",
          xp: 50,
          description: "Practice writing dialogue that reveals character personality",
          skills: ["Dialogue writing", "Character voice", "Creative writing"],
          prerequisites: ["story-elements"]
        },
        {
          id: "podcast-storytelling",
          title: "Audio Storytelling Techniques",
          type: "video",
          duration: "22 min",
          difficulty: "intermediate",
          status: "completed",
          xp: 65,
          description: "Explore how sound and voice create immersive narratives",
          skills: ["Audio production", "Voice acting", "Sound design"],
          prerequisites: ["character-voices"]
        },
        {
          id: "collaborative-story",
          title: "Round-Robin Story Building",
          type: "discussion",
          duration: "40 min",
          difficulty: "intermediate",
          status: "available",
          xp: 85,
          description: "Collaborate with peers to build a story chapter by chapter",
          skills: ["Collaboration", "Story continuity", "Creative problem solving"],
          prerequisites: ["podcast-storytelling"]
        },
        {
          id: "multimedia-story",
          title: "Digital Story Creation",
          type: "project",
          duration: "3 hours",
          difficulty: "advanced",
          status: "available",
          xp: 160,
          description: "Create a multimedia story combining text, images, and audio",
          skills: ["Multimedia production", "Digital literacy", "Creative synthesis"],
          prerequisites: ["collaborative-story"]
        },
        {
          id: "story-presentation",
          title: "Author's Reading Performance",
          type: "presentation",
          duration: "20 min",
          difficulty: "advanced",
          status: "locked",
          xp: 90,
          description: "Present your story to the class with dramatic reading",
          skills: ["Public speaking", "Performance", "Confidence building"],
          prerequisites: ["multimedia-story"]
        }
      ]
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'lesson': return BookOpen;
      case 'video': return Video;
      case 'practice': return PenTool;
      case 'quiz': return Brain;
      case 'project': return Target;
      case 'game': return GamepadIcon;
      case 'discussion': return MessageSquare;
      case 'lab': return Microscope;
      case 'reading': return FileText;
      case 'presentation': return Users;
      default: return BookOpen;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'lesson': return 'blue';
      case 'video': return 'red';
      case 'practice': return 'green';
      case 'quiz': return 'purple';
      case 'project': return 'orange';
      case 'game': return 'pink';
      case 'discussion': return 'indigo';
      case 'lab': return 'teal';
      case 'reading': return 'slate';
      case 'presentation': return 'cyan';
      default: return 'gray';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'green';
      case 'intermediate': return 'yellow';
      case 'advanced': return 'red';
      default: return 'gray';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'green';
      case 'mastered': return 'yellow';
      case 'in-progress': return 'blue';
      case 'available': return 'purple';
      case 'locked': return 'gray';
      default: return 'gray';
    }
  };

  const renderPathOverview = () => (
    <div className="grid gap-6">
      {(learningPaths.length > 0 ? learningPaths : diverseLearningPaths).map((path) => (
        <Card key={path.id} className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">{path.title}</CardTitle>
                <p className="text-slate-600 mt-1">{path.subject} • {path.level}</p>
              </div>
              <Badge variant="outline" className="text-sm">
                {path.completedActivities}/{path.totalActivities} Complete
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 mb-4">{path.description}</p>
            
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Progress</span>
                <span>{Math.round((path.completedActivities / path.totalActivities) * 100)}%</span>
              </div>
              <Progress value={(path.completedActivities / path.totalActivities) * 100} className="h-2" />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center text-sm text-slate-600">
                <Clock className="w-4 h-4 mr-2" />
                <span>{path.estimatedTime}</span>
              </div>
              <div className="flex items-center text-sm text-slate-600">
                <Star className="w-4 h-4 mr-2 text-yellow-500" />
                <span>{path.activities.reduce((total, activity) => 
                  activity.status === 'completed' || activity.status === 'mastered' ? total + activity.xp : total, 0
                )} XP</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {Array.from(new Set(path.activities.map(a => a.type))).slice(0, 4).map((type) => {
                const IconComponent = getActivityIcon(type);
                return (
                  <Badge key={type} variant="outline" className={`bg-${getActivityColor(type)}-50 text-${getActivityColor(type)}-700`}>
                    <IconComponent className="w-3 h-3 mr-1" />
                    {type}
                  </Badge>
                );
              })}
              {Array.from(new Set(path.activities.map(a => a.type))).length > 4 && (
                <Badge variant="outline" className="text-slate-600">
                  +{Array.from(new Set(path.activities.map(a => a.type))).length - 4} more
                </Badge>
              )}
            </div>

            <Button 
              onClick={() => setSelectedPath(path.id)}
              className="w-full"
            >
              <Play className="w-4 h-4 mr-2" />
              Continue Learning
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderPathDetails = () => {
    const pathsToUse = learningPaths.length > 0 ? learningPaths : diverseLearningPaths;
    const path = pathsToUse.find(p => p.id === selectedPath);
    if (!path) return null;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{path.title}</h2>
            <p className="text-slate-600">{path.subject} • {path.level}</p>
          </div>
          <Button variant="outline" onClick={() => setSelectedPath(null)}>
            Back to Paths
          </Button>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Math.round((path.completedActivities / path.totalActivities) * 100)}%
              </div>
              <p className="text-sm text-slate-600">Complete</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {path.activities.reduce((total, activity) => 
                  activity.status === 'completed' || activity.status === 'mastered' ? total + activity.xp : total, 0
                )}
              </div>
              <p className="text-sm text-slate-600">XP Earned</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {path.activities.filter(a => a.status === 'available').length}
              </div>
              <p className="text-sm text-slate-600">Available</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">
                {path.estimatedTime}
              </div>
              <p className="text-sm text-slate-600">Total Time</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800">Learning Activities</h3>
          
          <div className="grid gap-4">
            {path.activities.map((activity, index) => {
              const IconComponent = getActivityIcon(activity.type);
              const typeColor = getActivityColor(activity.type);
              const difficultyColor = getDifficultyColor(activity.difficulty);
              const statusColor = getStatusColor(activity.status);
              const isDisabled = activity.status === 'locked';

              return (
                <Card 
                  key={activity.id} 
                  className={`hover:shadow-md transition-shadow ${isDisabled ? 'opacity-50' : 'cursor-pointer'}`}
                  onClick={() => !isDisabled && setActiveActivity(activity)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <div className={`p-2 rounded-lg bg-${typeColor}-100 border border-${typeColor}-200`}>
                          <IconComponent className={`w-5 h-5 text-${typeColor}-600`} />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-slate-800">{activity.title}</h4>
                            <Badge variant="outline" className={`bg-${statusColor}-50 text-${statusColor}-700`}>
                              {activity.status.replace('-', ' ')}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-slate-600 mb-2">{activity.description}</p>
                          
                          <div className="flex items-center space-x-4 text-xs text-slate-500">
                            <div className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              <span>{activity.duration}</span>
                            </div>
                            <Badge variant="outline" className={`bg-${difficultyColor}-50 text-${difficultyColor}-700 text-xs`}>
                              {activity.difficulty}
                            </Badge>
                            <div className="flex items-center">
                              <Zap className="w-3 h-3 mr-1 text-blue-500" />
                              <span>+{activity.xp} XP</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-1 mt-2">
                            {activity.skills.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {activity.skills.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{activity.skills.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-lg font-bold text-slate-700">
                          {index + 1}
                        </div>
                        {activity.status === 'completed' && (
                          <Trophy className="w-5 h-5 text-yellow-500 mx-auto mt-1" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Diverse Learning Paths</h2>
          <p className="text-slate-600">Experience learning through varied interactive activities</p>
        </div>
      </div>

      {selectedPath ? renderPathDetails() : renderPathOverview()}

      {/* Activity Detail Modal would go here */}
      {activeActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-2xl w-full mx-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{activeActivity.title}</CardTitle>
                <Button variant="ghost" onClick={() => setActiveActivity(null)}>
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-slate-700 mb-4">{activeActivity.description}</p>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <span className="text-sm font-medium">Duration:</span>
                  <span className="text-sm text-slate-600 ml-2">{activeActivity.duration}</span>
                </div>
                <div>
                  <span className="text-sm font-medium">XP Reward:</span>
                  <span className="text-sm text-slate-600 ml-2">{activeActivity.xp} points</span>
                </div>
              </div>
              <div className="mb-4">
                <span className="text-sm font-medium">Skills you'll develop:</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {activeActivity.skills.map((skill) => (
                    <Badge key={skill} variant="outline">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
              <Button 
                className="w-full"
                onClick={() => handleStartActivity(activeActivity)}
              >
                <Play className="w-4 h-4 mr-2" />
                Start Activity
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Activity Player */}
      {playingActivity && (
        <ActivityPlayer
          activity={playingActivity}
          onComplete={handleActivityComplete}
          onClose={() => setPlayingActivity(null)}
        />
      )}
    </div>
  );
}