import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type LearningPath } from "@shared/schema";
import TailoredProblemGenerator from "./TailoredProblemGenerator";
import { BookOpen, Play, Brain, ExternalLink, Clock, Star } from "lucide-react";
import ArticleDialog from "@/components/ArticleDialog";

interface LearningPathsProps {
  paths: LearningPath[];
}

export default function LearningPaths({ paths }: LearningPathsProps) {
  const [activeGenerator, setActiveGenerator] = useState<{topic: string, subject: string} | null>(null);
  const [activeTab, setActiveTab] = useState("paths");
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});

  const { data: aiResources, isLoading: resourcesLoading } = useQuery({
    queryKey: ["/api/learning/resources/Mathematics"],
    enabled: activeTab === "ai-resources"
  });

  const handleStartNow = (path: LearningPath) => {
    setActiveGenerator({
      topic: path.title,
      subject: path.subject
    });
  };

  return (
    <>
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            Learning Paths & Resources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="paths">Active Paths</TabsTrigger>
              <TabsTrigger value="ai-resources">AI Recommended Resources</TabsTrigger>
            </TabsList>

            <TabsContent value="paths" className="mt-6">
            <div className="space-y-4">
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
                <>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-slate-800">Algebra Fundamentals</h3>
                      <Badge className="bg-edu-blue text-white">75% Complete</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">Master linear equations and graphing</p>
                    <Progress value={75} className="h-2" />
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-slate-800">Cell Biology</h3>
                      <Badge className="bg-edu-green text-white">40% Complete</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">Explore cellular structures and functions</p>
                    <Progress value={40} className="h-2" />
                  </div>
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="ai-resources" className="mt-6">
            <div className="space-y-4">
              {resourcesLoading ? (
                <div className="text-center py-8">
                  <p className="text-slate-500">Loading AI-recommended resources...</p>
                </div>
              ) : aiResources && Array.isArray(aiResources) ? (
                aiResources.map((resource: any, index: number) => (
                  <Card key={index} className="border-l-4 border-l-purple-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-purple-500" />
                          <h3 className="font-semibold text-slate-800">{resource.title}</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{resource.difficulty}</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {resource.estimatedTime}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">{resource.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {resource.keyTopics?.slice(0, 3).map((topic: string, topicIndex: number) => (
                            <Badge key={topicIndex} variant="outline" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: resource.title})}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="grid gap-4">
                  <Card className="border-l-4 border-l-purple-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-purple-500" />
                          <h3 className="font-semibold text-slate-800">Interactive Math Visualizations</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">Intermediate</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            30 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Explore mathematical concepts through interactive 3D visualizations and dynamic graphs that help understand complex algebraic relationships.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs">Algebra</Badge>
                          <Badge variant="outline" className="text-xs">Graphing</Badge>
                          <Badge variant="outline" className="text-xs">Functions</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Interactive Math Visualizations"})}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-l-4 border-l-purple-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-purple-500" />
                          <h3 className="font-semibold text-slate-800">Real-world Math Applications</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">Advanced</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            45 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Discover how mathematical concepts apply to engineering, finance, and technology through practical examples and case studies.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs">Applications</Badge>
                          <Badge variant="outline" className="text-xs">Problem Solving</Badge>
                          <Badge variant="outline" className="text-xs">Critical Thinking</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Real-world Math Applications"})}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>

    {activeGenerator && (
      <TailoredProblemGenerator
        isOpen={true}
        onClose={() => setActiveGenerator(null)}
        topic={activeGenerator.topic}
        subject={activeGenerator.subject}
      />
    )}

    <ArticleDialog
      isOpen={articleDialog.isOpen}
      onClose={() => setArticleDialog({isOpen: false, topic: ""})}
      topic={articleDialog.topic}
      audience="student"
    />
    </>
  );
}
