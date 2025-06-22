import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type LearningPath } from "@shared/schema";
import TailoredProblemGenerator from "./TailoredProblemGenerator";
import { BookOpen, Play, Brain, ExternalLink, Clock, Star, Users } from "lucide-react";
import ArticleDialog from "@/components/ArticleDialog";
import LessonTree from "./LessonTree";
import { useAuth } from "@/contexts/AuthContext";

interface LearningPathsProps {
  paths: LearningPath[];
}

export default function LearningPaths({ paths }: LearningPathsProps) {
  const { user } = useAuth();
  const [activeGenerator, setActiveGenerator] = useState<{topic: string, subject: string} | null>(null);
  const [activeTab, setActiveTab] = useState("enrolled-classes");
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});

  // Get student's enrolled classes
  const { data: studentClasses, isLoading: classesLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "classes"],
    enabled: !!user?.id
  });

  // Get student's actual learning paths (filtered by enrolled classes)
  const { data: studentPaths, isLoading: pathsLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "learning-paths"],
    enabled: !!user?.id
  });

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
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="enrolled-classes">My Classes</TabsTrigger>
              <TabsTrigger value="paths">Learning Paths</TabsTrigger>
              <TabsTrigger value="lesson-tree">Lesson Tree</TabsTrigger>
              <TabsTrigger value="ai-resources">AI Resources</TabsTrigger>
            </TabsList>

            <TabsContent value="enrolled-classes" className="mt-6">
              <div className="space-y-4">
                {classesLoading ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="h-32 bg-slate-200 rounded animate-pulse"></div>
                    <div className="h-32 bg-slate-200 rounded animate-pulse"></div>
                  </div>
                ) : studentClasses && Array.isArray(studentClasses) && studentClasses.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {(studentClasses as any[]).map((classItem: any) => (
                      <Card key={classItem.id} className="edu-card hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold ${
                                classItem.subject === 'Mathematics' ? 'bg-blue-500' :
                                classItem.subject === 'Science' ? 'bg-green-500' :
                                classItem.subject === 'English' ? 'bg-purple-500' :
                                classItem.subject === 'History' ? 'bg-orange-500' : 'bg-slate-500'
                              }`}>
                                {classItem.subject?.charAt(0) || 'C'}
                              </div>
                              <div>
                                <h3 className="font-semibold text-slate-800">{classItem.name}</h3>
                                <p className="text-sm text-slate-600">{classItem.subject}</p>
                              </div>
                            </div>
                            <Badge variant="outline">{classItem.studentCount} students</Badge>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                              <span className="text-slate-600">Teacher:</span>
                              <span className="font-medium">{classItem.teacher}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-slate-600">Pending Assignments:</span>
                              <Badge className={classItem.pendingAssignments > 0 ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}>
                                {classItem.pendingAssignments}
                              </Badge>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => setActiveTab("paths")}
                              className="flex items-center gap-1"
                            >
                              <BookOpen className="w-4 h-4" />
                              Study Path
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleStartNow({
                                id: 0,
                                studentId: user?.id || 0,
                                title: `${classItem.subject} Practice`,
                                subject: classItem.subject,
                                description: `Practice problems for ${classItem.name}`,
                                progress: 0,
                                totalLessons: 10,
                                isActive: true,
                                createdAt: new Date()
                              })}
                              className="flex items-center gap-1"
                            >
                              <Brain className="w-4 h-4" />
                              Practice
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="edu-card">
                    <CardContent className="p-8 text-center">
                      <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-800 mb-2">No Classes Joined Yet</h3>
                      <p className="text-slate-600 mb-4">
                        Join a class to access personalized learning paths and assignments for that subject.
                      </p>
                      <Button onClick={() => {/* Navigate to join class */}} className="flex items-center gap-2 mx-auto">
                        <Users className="w-4 h-4" />
                        Join a Class
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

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
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center animate-pulse">
                          <span className="text-white text-xs font-bold">A</span>
                        </div>
                        <h3 className="font-semibold text-slate-800">Algebra Fundamentals</h3>
                      </div>
                      <Badge className="bg-blue-500 text-white animate-bounce">75% Complete</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">Master linear equations and graphing 📊</p>
                    <div className="relative">
                      <Progress value={75} className="h-3 bg-blue-100" />
                      <div className="absolute -top-1 left-0 w-full flex justify-between text-xs">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" style={{left: '25%', position: 'absolute'}} />
                        <Star className="w-3 h-3 text-yellow-500 fill-current" style={{left: '50%', position: 'absolute'}} />
                        <Star className="w-3 h-3 text-yellow-500 fill-current" style={{left: '75%', position: 'absolute'}} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-blue-600 font-medium">+150 XP earned</span>
                      <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white">Continue</Button>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center animate-pulse">
                          <span className="text-white text-xs font-bold">B</span>
                        </div>
                        <h3 className="font-semibold text-slate-800">Cell Biology</h3>
                      </div>
                      <Badge className="bg-green-500 text-white">40% Complete</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">Explore cellular structures and functions 🔬</p>
                    <div className="relative">
                      <Progress value={40} className="h-3 bg-green-100" />
                      <div className="absolute -top-1 left-0 w-full flex justify-between text-xs">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" style={{left: '20%', position: 'absolute'}} />
                        <Star className="w-3 h-3 text-gray-300" style={{left: '40%', position: 'absolute'}} />
                        <Star className="w-3 h-3 text-gray-300" style={{left: '60%', position: 'absolute'}} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-green-600 font-medium">+60 XP earned</span>
                      <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white">Continue</Button>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center animate-bounce">
                          <span className="text-white text-xs font-bold">G</span>
                        </div>
                        <h3 className="font-semibold text-slate-800">Geometry Mastery</h3>
                      </div>
                      <Badge className="bg-purple-500 text-white">90% Complete</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">Discover shapes, angles, and spatial reasoning 📐</p>
                    <div className="relative">
                      <Progress value={90} className="h-3 bg-purple-100" />
                      <div className="absolute -top-1 left-0 w-full flex justify-between text-xs">
                        <Star className="w-3 h-3 text-yellow-500 fill-current animate-bounce" style={{left: '30%', position: 'absolute'}} />
                        <Star className="w-3 h-3 text-yellow-500 fill-current animate-bounce" style={{left: '60%', position: 'absolute', animationDelay: '0.2s'}} />
                        <Star className="w-3 h-3 text-yellow-500 fill-current animate-bounce" style={{left: '90%', position: 'absolute', animationDelay: '0.4s'}} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-purple-600 font-medium">+270 XP earned</span>
                      <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white">Almost Done!</Button>
                    </div>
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
                  <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-purple-500 animate-pulse" />
                          <h3 className="font-semibold text-slate-800">Real-world Math Applications</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Advanced</Badge>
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
                          <Badge variant="outline" className="text-xs hover:bg-purple-50 transition-colors">Applications</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-purple-50 transition-colors">Problem Solving</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-purple-50 transition-colors">Critical Thinking</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Real-world Math Applications"})}
                          className="hover:bg-purple-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Additional Gamified Resources */}
                  <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-green-500 animate-bounce" />
                          <h3 className="font-semibold text-slate-800">Science Lab Simulations</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Beginner</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            25 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Conduct virtual chemistry and physics experiments safely in our interactive laboratory environment.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-green-50 transition-colors">Chemistry</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-green-50 transition-colors">Physics</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-green-50 transition-colors">Experiments</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Science Lab Simulations"})}
                          className="hover:bg-green-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-blue-500 animate-spin" style={{animationDuration: '3s'}} />
                          <h3 className="font-semibold text-slate-800">Coding Adventures</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Intermediate</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            60 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Learn programming concepts through game-based challenges and interactive coding puzzles.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-blue-50 transition-colors">Python</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-blue-50 transition-colors">JavaScript</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-blue-50 transition-colors">Logic</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Coding Adventures"})}
                          className="hover:bg-blue-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-orange-500" />
                          <h3 className="font-semibold text-slate-800">Language Learning Quest</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Beginner</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            20 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Master new languages through immersive storytelling and interactive conversation practice.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-orange-50 transition-colors">Spanish</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-orange-50 transition-colors">French</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-orange-50 transition-colors">Grammar</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Language Learning Quest"})}
                          className="hover:bg-orange-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-indigo-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-indigo-500 animate-pulse" />
                          <h3 className="font-semibold text-slate-800">History Time Machine</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">All Levels</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            35 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Explore historical events through immersive virtual reality experiences and interactive timelines.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-indigo-50 transition-colors">Ancient</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-indigo-50 transition-colors">Modern</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-indigo-50 transition-colors">Culture</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "History Time Machine"})}
                          className="hover:bg-indigo-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-cyan-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-cyan-500" />
                          <h3 className="font-semibold text-slate-800">Coding Adventures</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-200">Beginner</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            35 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Learn programming fundamentals through fun, interactive challenges and build your first games and apps.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-cyan-50 transition-colors">Python</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-cyan-50 transition-colors">JavaScript</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-cyan-50 transition-colors">Game Dev</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Coding Adventures"})}
                          className="hover:bg-cyan-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-pink-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-pink-500 animate-pulse" />
                          <h3 className="font-semibold text-slate-800">Creative Writing Studio</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-pink-50 text-pink-700 border-pink-200">All Levels</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            40 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Develop storytelling skills through guided writing exercises, character development, and collaborative story creation.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-pink-50 transition-colors">Storytelling</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-pink-50 transition-colors">Poetry</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-pink-50 transition-colors">Essays</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Creative Writing Studio"})}
                          className="hover:bg-pink-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-emerald-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-emerald-500" />
                          <h3 className="font-semibold text-slate-800">Environmental Science Lab</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Intermediate</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            50 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Explore climate change, ecosystems, and sustainability through virtual field trips and interactive experiments.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-emerald-50 transition-colors">Climate</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-emerald-50 transition-colors">Ecosystems</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-emerald-50 transition-colors">Conservation</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Environmental Science Lab"})}
                          className="hover:bg-emerald-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-violet-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-violet-500 animate-bounce" />
                          <h3 className="font-semibold text-slate-800">Music Theory & Composition</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-violet-50 text-violet-700 border-violet-200">Beginner</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            30 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Learn musical concepts through interactive instruments, composition tools, and rhythm games that make theory fun.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-violet-50 transition-colors">Notes & Scales</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-violet-50 transition-colors">Rhythm</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-violet-50 transition-colors">Composition</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Music Theory & Composition"})}
                          className="hover:bg-violet-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-amber-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-amber-500" />
                          <h3 className="font-semibold text-slate-800">Geography Explorer</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">All Levels</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            35 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Discover world cultures, physical geography, and global connections through interactive maps and virtual travel.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-amber-50 transition-colors">World Cultures</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-amber-50 transition-colors">Maps</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-amber-50 transition-colors">Climate</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Geography Explorer"})}
                          className="hover:bg-amber-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-rose-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-rose-500 animate-pulse" />
                          <h3 className="font-semibold text-slate-800">Art & Design Studio</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200">Creative</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            45 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Express creativity through digital art tools, design principles, and collaborative art projects with peers worldwide.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-rose-50 transition-colors">Digital Art</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-rose-50 transition-colors">Design</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-rose-50 transition-colors">Color Theory</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Art & Design Studio"})}
                          className="hover:bg-rose-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-teal-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-teal-500" />
                          <h3 className="font-semibold text-slate-800">Physics Playground</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">Advanced</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            40 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Explore physics concepts through interactive simulations, virtual experiments, and real-world applications.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-teal-50 transition-colors">Mechanics</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-teal-50 transition-colors">Waves</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-teal-50 transition-colors">Energy</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Physics Playground"})}
                          className="hover:bg-teal-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-slate-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-slate-500 animate-bounce" />
                          <h3 className="font-semibold text-slate-800">Philosophy & Critical Thinking</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200">Advanced</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            50 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Develop analytical thinking through philosophical debates, ethical dilemmas, and logical reasoning exercises.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-slate-50 transition-colors">Logic</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-slate-50 transition-colors">Ethics</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-slate-50 transition-colors">Debate</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Philosophy & Critical Thinking"})}
                          className="hover:bg-slate-500 hover:text-white transition-all duration-300"
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Explore
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-orange-500" />
                          <h3 className="font-semibold text-slate-800">Entrepreneurship & Innovation</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Intermediate</Badge>
                          <Badge variant="secondary" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            45 min
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 mb-3">
                        Learn business concepts, innovation strategies, and develop your own startup ideas through practical projects.
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs hover:bg-orange-50 transition-colors">Business</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-orange-50 transition-colors">Innovation</Badge>
                          <Badge variant="outline" className="text-xs hover:bg-orange-50 transition-colors">Leadership</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setArticleDialog({isOpen: true, topic: "Entrepreneurship & Innovation"})}
                          className="hover:bg-orange-500 hover:text-white transition-all duration-300"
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

          <TabsContent value="lesson-tree" className="mt-6">
            <LessonTree 
              subject="Mathematics" 
              lessons={[
                { id: 1, title: "Basic Algebra", type: "lesson", status: "available", xp: 20, difficulty: 1, position: { x: 20, y: 20 } },
                { id: 2, title: "Linear Equations", type: "practice", status: "available", xp: 30, difficulty: 2, position: { x: 50, y: 40 } },
                { id: 3, title: "Quadratic Functions", type: "test", status: "locked", xp: 50, difficulty: 3, position: { x: 80, y: 60 } },
                { id: 4, title: "Master Challenge", type: "crown", status: "locked", xp: 100, difficulty: 4, position: { x: 50, y: 80 } }
              ]}
              onLessonClick={(lesson) => {
                console.log("Starting lesson:", lesson.title);
                if (setActiveGenerator) {
                  setActiveGenerator({
                    topic: lesson.title,
                    subject: "Mathematics"
                  });
                }
              }}
            />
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
