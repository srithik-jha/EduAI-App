import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { type LearningPath } from "@shared/schema";
import TailoredProblemGenerator from "./TailoredProblemGenerator";
import DiverseLessonPaths from "./DiverseLessonPaths";
import EnhancedLessonPlayer from "./EnhancedLessonPlayer";
import { BookOpen, Play, Brain, ExternalLink, Clock, Star } from "lucide-react";
import ArticleDialog from "@/components/ArticleDialog";
import LessonTree from "./LessonTree";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import DailyChallenge from './DailyChallenge';
import { useToast } from "@/hooks/use-toast";

interface LearningPathsProps {
  paths?: LearningPath[];
}

export default function LearningPaths({ paths: propPaths = [] }: LearningPathsProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPath, setSelectedPath] = useState<LearningPath | null>(null);
  const [showArticleDialog, setShowArticleDialog] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  // Fetch learning paths from backend if not provided as props
  const { data: fetchedPaths, isLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "learning-paths"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/student/${user?.id}/learning-paths`);
      return response as unknown as { success: boolean; learningPaths: LearningPath[] };
    },
    enabled: !!user?.id && propPaths.length === 0,
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const paths = propPaths.length > 0 ? propPaths : (fetchedPaths?.learningPaths || []);

  // Fetch personalized AI resources
  const { data: resources, isLoading: resourcesLoading, error: resourcesError } = useQuery({
    queryKey: ["/api/personalized", user?.id, "resources"],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/personalized/${user?.id}/resources`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const data = await response.json();
        if (!data.success) {
          throw new Error(data.message || "Failed to fetch personalized AI resources");
        }
        return data;
      } catch (error) {
        console.error("Personalized AI resources fetch error:", error);
        throw error;
      }
    },
    enabled: !!user?.id,
    refetchInterval: 60000, // Refresh every minute
    retry: 3, // Retry up to 3 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    staleTime: 300000 // Consider data fresh for 5 minutes
  });

  const handleStartNow = async (path: LearningPath) => {
    try {
      // Update progress to start the path
      const response = await fetch(`/api/student/${user?.id}/learning-paths/${path.id}/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          progress: Math.max(path.progress || 0, 1) // Start at 1% if not already started
        })
      });

      if (response.ok) {
        const updatedPath = { ...path, progress: Math.max(path.progress || 0, 1) };
        setSelectedPath(updatedPath);
        
        toast({
          title: "Learning Path Started",
          description: `You've started "${path.title}". Let's begin your learning journey!`,
        });
      } else {
        throw new Error('Failed to start learning path');
      }
    } catch (error) {
      console.error('Error starting learning path:', error);
      toast({
        title: "Error",
        description: "Failed to start learning path. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleContinueLearning = async (path: LearningPath) => {
    if (!path) return;
    
    try {
      // Navigate to the next lesson in the path
      const currentLessonIndex = Math.floor(((path.progress || 0) / 100) * path.totalLessons);
      const nextLessonIndex = currentLessonIndex + 1;
      
      if (nextLessonIndex <= path.totalLessons) {
        // Update progress and navigate to next lesson
        const newProgress = Math.min(100, (nextLessonIndex / path.totalLessons) * 100);
        
        // Update the path progress on the server
        const response = await fetch(`/api/student/${user?.id}/learning-paths/${path.id}/progress`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            progress: newProgress
          })
        });

        if (response.ok) {
          // Update the path progress locally
          const updatedPath = { ...path, progress: newProgress };
          setSelectedPath(updatedPath);
          
          toast({
            title: "Lesson Started",
            description: `Starting lesson ${nextLessonIndex} of ${path.totalLessons}`,
          });
        } else {
          throw new Error('Failed to update progress');
        }
      }
    } catch (error) {
      console.error('Error continuing learning path:', error);
      toast({
        title: "Error",
        description: "Failed to continue learning path. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleArticleClick = (article: any) => {
    setSelectedArticle(article);
    setShowArticleDialog(true);
  };

  if (isLoading) {
    return (
      <Card className="edu-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-edu-blue mr-3"></div>
            <p className="text-slate-500">Loading learning paths...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="my-paths" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="my-paths">My Paths</TabsTrigger>
          <TabsTrigger value="diverse-paths">Diverse Paths</TabsTrigger>
          <TabsTrigger value="ai-resources">AI Resources</TabsTrigger>
          <TabsTrigger value="lesson-tree">Lesson Tree</TabsTrigger>
          <TabsTrigger value="daily-challenge">Daily Challenge</TabsTrigger>
        </TabsList>

        <TabsContent value="my-paths" className="mt-6">
          <div className="grid gap-6">
            {paths.length > 0 ? paths.map((path) => (
              <div 
                key={path.id} 
                className={`${
                  path.subject === "Mathematics" 
                    ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100" 
                    : "bg-gradient-to-r from-green-50 to-emerald-50 border-green-100"
                } rounded-lg p-4 border`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-800">{path.title}</h3>
                  <Badge className={`${
                    path.subject === "Mathematics" 
                      ? "bg-edu-blue text-white" 
                      : "bg-edu-green text-white"
                  }`}>
                    {path.progress}% Complete
                  </Badge>
                </div>
                <p className="text-sm text-slate-600 mb-3">{path.description}</p>
                <Progress 
                  value={path.progress || 0} 
                  className="h-2 mb-3"
                />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">
                    {path.totalLessons - Math.floor(((path.progress || 0) / 100) * path.totalLessons)} lessons remaining
                  </span>
                  <Button 
                    size="sm" 
                    onClick={() => handleStartNow(path)}
                    className="flex items-center gap-1"
                  >
                    <Play className="w-3 h-3" />
                    Start Now
                  </Button>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500">No learning paths available yet!</p>
                <p className="text-sm text-slate-400">Your teacher will assign learning paths soon.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="diverse-paths" className="mt-6">
          <DiverseLessonPaths />
        </TabsContent>

        <TabsContent value="ai-resources" className="mt-6">
          <div className="space-y-4">
            {resourcesLoading ? (
              <div className="text-center py-8">
                <p className="text-slate-500">Loading AI-recommended resources...</p>
              </div>
            ) : resourcesError ? (
              <div className="text-center py-8 text-red-500">
                <p>Failed to load AI resources. Please try again later.</p>
              </div>
            ) : !resources?.resources?.length ? (
              <div className="text-center py-8 text-slate-500">
                <p>No AI resources available at this time.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {resources.resources.slice(0, 6).map((resource: any, index: number) => (
                  <Card key={resource.id || index} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleArticleClick(resource)}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-blue-500" />
                          <h3 className="font-semibold text-slate-800">{resource.title}</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{resource.difficulty}</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {resource.estimatedTime || resource.duration}
                          </Badge>
                          {resource.personalized && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                              Personalized
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        {resource.description}
                      </p>
                      {resource.recommendation && (
                        <div className="mb-3 p-2 bg-blue-50 rounded text-xs text-blue-700">
                          <strong>AI Recommendation:</strong> {resource.recommendation}
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-slate-600">{resource.category}</span>
                          {resource.subject && (
                            <Badge variant="outline" className="text-xs">
                              {resource.subject}
                            </Badge>
                          )}
                        </div>
                        <Button size="sm" variant="outline">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Learn More
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="lesson-tree" className="mt-6">
          <LessonTree 
            subject="General"
            lessons={[]}
            onLessonClick={() => {}}
          />
        </TabsContent>

        <TabsContent value="daily-challenge" className="mt-6">
          <DailyChallenge studentId={user?.id?.toString() || "1"} />
        </TabsContent>
      </Tabs>

      {/* Selected Path Dialog */}
      {selectedPath && (
        <Dialog open={!!selectedPath} onOpenChange={() => setSelectedPath(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                {selectedPath.title}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Path Overview</h3>
                  <p className="text-sm text-slate-600 mb-4">{selectedPath.description}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{selectedPath.progress}%</span>
                    </div>
                    <Progress value={selectedPath.progress || 0} className="h-2" />
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Quick Actions</h3>
                  <div className="space-y-2">
                    <Button 
                      className="w-full justify-start"
                      onClick={() => handleContinueLearning(selectedPath)}
                      disabled={!selectedPath || selectedPath.progress === 100}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {selectedPath?.progress === 100 ? 'Completed' : 'Continue Learning'}
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Brain className="w-4 h-4 mr-2" />
                      Practice Problems
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Star className="w-4 h-4 mr-2" />
                      Take Assessment
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Article Dialog */}
      <ArticleDialog 
        isOpen={showArticleDialog}
        onClose={() => setShowArticleDialog(false)}
        topic={selectedArticle?.title || ""}
      />
    </div>
  );
}
