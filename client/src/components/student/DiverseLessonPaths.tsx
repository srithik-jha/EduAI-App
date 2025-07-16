import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  MessageSquare,
  CheckCircle,
  Lock
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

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
  const { user } = useAuth();
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [activeActivity, setActiveActivity] = useState<LessonActivity | null>(null);
  const [playingActivity, setPlayingActivity] = useState<LessonActivity | null>(null);

  // Fetch live learning paths from backend
  const { data: diverseLearningPaths = [], isLoading, error } = useQuery({
    queryKey: ["learning-paths", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch(`/api/student/${user.id}/learning-paths`);
      if (!response.ok) throw new Error('Failed to fetch learning paths');
      const data = await response.json();
      return data.learningPaths || [];
    },
    enabled: !!user?.id
  });

  const handleActivityComplete = (activityId: string, score?: number) => {
    // Update activity status in backend
    console.log(`Activity ${activityId} completed with score: ${score}`);
    // In a real implementation, this would update the backend
  };

  const handleStartActivity = (activity: LessonActivity) => {
    if (activity.status === 'locked') return;
    setPlayingActivity(activity);
  };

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
      {(diverseLearningPaths.length > 0 ? diverseLearningPaths : diverseLearningPaths).map((path: LearningPath) => (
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
                <span>{path.activities?.reduce((total: number, activity: LessonActivity) => 
                  activity.status === 'completed' || activity.status === 'mastered' ? total + activity.xp : total, 0) ?? 0} XP</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {Array.from(new Set((path.activities ?? []).map((a: LessonActivity) => a.type)))
                .slice(0, 4)
                .map((type) => {
                  const IconComponent = getActivityIcon(type);
                  return (
                    <Badge key={type} variant="outline" className={`bg-${getActivityColor(type)}-50 text-${getActivityColor(type)}-700`}>
                      <IconComponent className="w-3 h-3 mr-1" />
                      {type}
                    </Badge>
                  );
                })}
              {Array.from(new Set((path.activities ?? []).map((a: LessonActivity) => a.type))).length > 4 && (
                <Badge variant="outline" className="text-slate-600">
                  +{Array.from(new Set((path.activities ?? []).map((a: LessonActivity) => a.type))).length - 4} more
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
    const pathsToUse = diverseLearningPaths.length > 0 ? diverseLearningPaths : diverseLearningPaths;
    const path = pathsToUse.find((p: LearningPath) => p.id === selectedPath);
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
                {path.activities?.reduce((total: number, activity: LessonActivity) => 
                  activity.status === 'completed' || activity.status === 'mastered' ? total + activity.xp : total, 0
                ) ?? 0}
              </div>
              <p className="text-sm text-slate-600">XP Earned</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {path.activities?.filter((a: LessonActivity) => a.status === 'available').length ?? 0}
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
            {path.activities?.map((activity: LessonActivity, index: number) => {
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
                            {activity.skills.slice(0, 3).map((skill: string) => (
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
            }) ?? []}
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Loading your learning paths...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">Failed to load learning paths</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  if (diverseLearningPaths.length === 0) {
    return (
      <div className="text-center py-8">
        <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <p className="text-slate-600 mb-4">No learning paths available yet</p>
        <p className="text-sm text-slate-500">Your teacher will assign learning paths soon!</p>
      </div>
    );
  }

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