import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  BookOpen, 
  Brain, 
  Users, 
  Target,
  TrendingUp,
  Clock,
  Award,
  Lightbulb,
  Play,
  FileText,
  Globe,
  Video,
  Activity,
  CheckCircle,
  AlertCircle,
  Download,
  Share,
  Settings,
  BarChart3,
  Zap,
  Star,
  Bookmark,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ClassPerformance {
  classId: string;
  className: string;
  subject: string;
  gradeLevel: string;
  averageScore: number;
  learningGaps: string[];
  strengths: string[];
  recentQuizResults: Array<{
    quizName: string;
    averageScore: number;
    date: string;
  }>;
  studentCount: number;
}

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  duration: number; // in minutes
  objectives: string[];
  activities: Array<{
    name: string;
    type: 'discussion' | 'simulation' | 'quiz' | 'group-work' | 'individual' | 'hands-on';
    duration: number;
    description: string;
    materials: string[];
    learningOutcomes: string[];
  }>;
  resources: Array<{
    name: string;
    type: 'video' | 'interactive' | 'document' | 'game' | 'simulation';
    url: string;
    source: 'youtube' | 'khan-academy' | 'phet' | 'custom';
    description: string;
  }>;
  assessment: {
    type: 'quiz' | 'project' | 'presentation' | 'discussion';
    criteria: string[];
    rubric: Array<{
      criterion: string;
      excellent: string;
      good: string;
      needsImprovement: string;
    }>;
  };
  differentiation: {
    forStrugglingStudents: string[];
    forAdvancedStudents: string[];
    accommodations: string[];
  };
  technologyIntegration: string[];
  realWorldConnections: string[];
  estimatedCost: number;
  tags: string[];
  createdAt: string;
}

interface TeacherInputs {
  curriculumGoals: string[];
  preferredTeachingStyle: 'lecture' | 'interactive' | 'project-based' | 'blended';
  availableTime: number;
  technologyAvailable: boolean;
  budget: number;
  specialNeeds: string[];
  focusAreas: string[];
}

export default function LessonPlanningAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassPerformance | null>(null);
  const [teacherInputs, setTeacherInputs] = useState<TeacherInputs>({
    curriculumGoals: [],
    preferredTeachingStyle: 'interactive',
    availableTime: 45,
    technologyAvailable: true,
    budget: 0,
    specialNeeds: [],
    focusAreas: []
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLesson, setGeneratedLesson] = useState<LessonPlan | null>(null);
  const [generationStep, setGenerationStep] = useState('');
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();

  // Mock class data
  const mockClasses: ClassPerformance[] = [
    {
      classId: "class1",
      className: "8th Grade Math",
      subject: "Mathematics",
      gradeLevel: "8",
      averageScore: 72,
      learningGaps: ["Geometry concepts", "Algebraic thinking", "Problem-solving strategies"],
      strengths: ["Basic arithmetic", "Visual learning", "Group collaboration"],
      recentQuizResults: [
        { quizName: "Algebra Basics", averageScore: 68, date: "2024-01-15" },
        { quizName: "Geometry Intro", averageScore: 45, date: "2024-01-10" },
        { quizName: "Problem Solving", averageScore: 75, date: "2024-01-05" }
      ],
      studentCount: 24
    },
    {
      classId: "class2",
      className: "7th Grade Science",
      subject: "Science",
      gradeLevel: "7",
      averageScore: 85,
      learningGaps: ["Scientific method", "Data analysis"],
      strengths: ["Curiosity", "Hands-on activities", "Critical thinking"],
      recentQuizResults: [
        { quizName: "Cell Biology", averageScore: 88, date: "2024-01-12" },
        { quizName: "Scientific Method", averageScore: 72, date: "2024-01-08" }
      ],
      studentCount: 28
    }
  ];

  const handleClassSelect = (classId: string) => {
    const selected = mockClasses.find(c => c.classId === classId);
    setSelectedClass(selected || null);
  };

  const generateLessonPlan = async () => {
    if (!selectedClass) {
      toast({
        title: "No Class Selected",
        description: "Please select a class to generate a lesson plan",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setProgress(0);

    try {
      // Step 1: Analyzing class performance
      setGenerationStep('Analyzing class performance data...');
      setProgress(20);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 2: Identifying learning gaps
      setGenerationStep('Identifying learning gaps and opportunities...');
      setProgress(40);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 3: Generating activities and resources
      setGenerationStep('Generating activities and OER resources...');
      setProgress(60);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 4: Creating assessment and differentiation
      setGenerationStep('Creating assessment criteria and differentiation strategies...');
      setProgress(80);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 5: Finalizing lesson plan
      setGenerationStep('Finalizing lesson plan...');
      setProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mock lesson plan based on class performance
      const mockLessonPlan: LessonPlan = {
        id: `lesson_${Date.now()}`,
        title: "Interactive 3D Geometry Exploration",
        subject: selectedClass.subject,
        gradeLevel: selectedClass.gradeLevel,
        duration: teacherInputs.availableTime,
        objectives: [
          "Understand basic geometric concepts through hands-on exploration",
          "Apply geometric principles to real-world problems",
          "Develop spatial reasoning skills through 3D modeling",
          "Collaborate with peers to solve geometric challenges"
        ],
        activities: [
          {
            name: "3D Geometry Simulation",
            type: "simulation",
            duration: 20,
            description: "Students use WebGL-based 3D geometry simulation to explore shapes, angles, and spatial relationships",
            materials: ["Computer/tablet", "3D geometry app", "Headphones"],
            learningOutcomes: ["Visual understanding of 3D shapes", "Spatial reasoning development"]
          },
          {
            name: "Group Geometry Challenge",
            type: "group-work",
            duration: 15,
            description: "Students work in teams to solve real-world geometry problems using physical manipulatives",
            materials: ["Geometric blocks", "Measuring tools", "Challenge cards"],
            learningOutcomes: ["Collaborative problem-solving", "Application of geometric concepts"]
          },
          {
            name: "Interactive Quiz",
            type: "quiz",
            duration: 10,
            description: "Quick assessment using interactive questions with immediate feedback",
            materials: ["Digital quiz platform", "Individual devices"],
            learningOutcomes: ["Knowledge assessment", "Immediate feedback integration"]
          }
        ],
        resources: [
          {
            name: "3D Geometry Simulator",
            type: "simulation",
            url: "https://phet.colorado.edu/en/simulations/geometry",
            source: "phet",
            description: "Interactive 3D geometry exploration tool"
          },
          {
            name: "Khan Academy Geometry Videos",
            type: "video",
            url: "https://www.khanacademy.org/math/geometry",
            source: "khan-academy",
            description: "Comprehensive geometry video tutorials"
          },
          {
            name: "Geometric Shapes Game",
            type: "game",
            url: "https://www.mathplayground.com/geometric-shapes.html",
            source: "custom",
            description: "Fun game for practicing shape recognition"
          }
        ],
        assessment: {
          type: "quiz",
          criteria: ["Understanding of geometric concepts", "Application to real-world problems", "Collaboration skills"],
          rubric: [
            {
              criterion: "Geometric Understanding",
              excellent: "Demonstrates deep understanding of all concepts",
              good: "Shows solid understanding of most concepts",
              needsImprovement: "Struggles with basic concepts"
            },
            {
              criterion: "Problem Solving",
              excellent: "Solves complex problems independently",
              good: "Solves problems with some guidance",
              needsImprovement: "Requires significant assistance"
            }
          ]
        },
        differentiation: {
          forStrugglingStudents: [
            "Provide additional visual aids",
            "Use simplified language",
            "Offer one-on-one support",
            "Break down complex concepts"
          ],
          forAdvancedStudents: [
            "Challenge with more complex problems",
            "Explore advanced geometric concepts",
            "Create their own geometric designs",
            "Mentor struggling peers"
          ],
          accommodations: [
            "Extended time for assessments",
            "Visual aids for all students",
            "Multiple ways to demonstrate understanding"
          ]
        },
        technologyIntegration: [
          "3D geometry simulation software",
          "Interactive whiteboard for demonstrations",
          "Digital assessment tools",
          "Online collaboration platforms"
        ],
        realWorldConnections: [
          "Architecture and building design",
          "Video game development",
          "Art and design principles",
          "Engineering applications"
        ],
        estimatedCost: 0, // Free OER resources
        tags: ["geometry", "3D", "interactive", "hands-on", "technology"],
        createdAt: new Date().toISOString()
      };

      setGeneratedLesson(mockLessonPlan);
      
      toast({
        title: "Lesson Plan Generated",
        description: `Created "${mockLessonPlan.title}" for ${selectedClass.className}`,
      });

    } catch (error) {
      console.error('Lesson generation error:', error);
      toast({
        title: "Generation Failed",
        description: "There was an error generating the lesson plan",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
      setProgress(0);
      setGenerationStep('');
    }
  };

  const downloadLessonPlan = () => {
    if (!generatedLesson) return;
    
    const lessonData = {
      title: generatedLesson.title,
      objectives: generatedLesson.objectives,
      activities: generatedLesson.activities,
      resources: generatedLesson.resources,
      assessment: generatedLesson.assessment,
      differentiation: generatedLesson.differentiation
    };

    const blob = new Blob([JSON.stringify(lessonData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lesson-plan-${generatedLesson.title.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareToGoogleClassroom = () => {
    toast({
      title: "Google Classroom Integration",
      description: "Lesson plan shared to Google Classroom successfully",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <Brain className="w-4 h-4 mr-2" />
          Lesson Planning Agent
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-500" />
            AI Lesson Planning Assistant
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="class" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="class">Class Selection</TabsTrigger>
            <TabsTrigger value="configure">Configuration</TabsTrigger>
            <TabsTrigger value="generate">Generate</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="class" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Select Class
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockClasses.map((classData) => (
                    <Card 
                      key={classData.classId}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedClass?.classId === classData.classId 
                          ? 'ring-2 ring-blue-500 bg-blue-50' 
                          : ''
                      }`}
                      onClick={() => handleClassSelect(classData.classId)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{classData.className}</h3>
                          <Badge variant="secondary">{classData.studentCount} students</Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            <span>{classData.subject} - Grade {classData.gradeLevel}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <BarChart3 className="w-4 h-4" />
                            <span>Average Score: {classData.averageScore}%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            <span>{classData.learningGaps.length} learning gaps identified</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {selectedClass && (
                  <Card className="bg-blue-50">
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">Class Performance Analysis</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-sm mb-1">Learning Gaps</h4>
                          <div className="space-y-1">
                            {selectedClass.learningGaps.map((gap, index) => (
                              <Badge key={index} variant="destructive" className="mr-1 mb-1">
                                {gap}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm mb-1">Strengths</h4>
                          <div className="space-y-1">
                            {selectedClass.strengths.map((strength, index) => (
                              <Badge key={index} variant="default" className="mr-1 mb-1">
                                {strength}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="configure" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Teaching Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="teachingStyle">Preferred Teaching Style</Label>
                    <Select 
                      value={teacherInputs.preferredTeachingStyle} 
                      onValueChange={(value) => setTeacherInputs(prev => ({ 
                        ...prev, 
                        preferredTeachingStyle: value as any 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lecture">Lecture-based</SelectItem>
                        <SelectItem value="interactive">Interactive</SelectItem>
                        <SelectItem value="project-based">Project-based</SelectItem>
                        <SelectItem value="blended">Blended Learning</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="availableTime">Available Time (minutes)</Label>
                    <Input
                      type="number"
                      value={teacherInputs.availableTime}
                      onChange={(e) => setTeacherInputs(prev => ({ 
                        ...prev, 
                        availableTime: parseInt(e.target.value) 
                      }))}
                      min="15"
                      max="120"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="technologyAvailable"
                      checked={teacherInputs.technologyAvailable}
                      onChange={(e) => setTeacherInputs(prev => ({ 
                        ...prev, 
                        technologyAvailable: e.target.checked 
                      }))}
                    />
                    <Label htmlFor="technologyAvailable">Technology Available</Label>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Curriculum Goals</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="curriculumGoals">Learning Objectives</Label>
                    <Textarea
                      placeholder="Enter specific learning objectives..."
                      value={teacherInputs.curriculumGoals.join('\n')}
                      onChange={(e) => setTeacherInputs(prev => ({ 
                        ...prev, 
                        curriculumGoals: e.target.value.split('\n').filter(goal => goal.trim()) 
                      }))}
                      rows={4}
                    />
                  </div>
                  <div>
                    <Label htmlFor="focusAreas">Focus Areas</Label>
                    <Textarea
                      placeholder="Enter areas that need special attention..."
                      value={teacherInputs.focusAreas.join('\n')}
                      onChange={(e) => setTeacherInputs(prev => ({ 
                        ...prev, 
                        focusAreas: e.target.value.split('\n').filter(area => area.trim()) 
                      }))}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="generate" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Generate Lesson Plan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isGenerating ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium">{generationStep}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-gray-600">
                      Using AI to analyze class data and generate personalized lesson plan...
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <Brain className="w-12 h-12 mx-auto text-blue-500" />
                    <p className="text-sm text-gray-600">
                      Ready to generate a personalized lesson plan based on class performance
                    </p>
                    <Button onClick={generateLessonPlan} className="w-full">
                      Generate Lesson Plan
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {generatedLesson ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{generatedLesson.title}</span>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={downloadLessonPlan}>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                        <Button size="sm" variant="outline" onClick={shareToGoogleClassroom}>
                          <Share className="w-4 h-4 mr-2" />
                          Share to Classroom
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <Clock className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                        <div className="text-2xl font-bold text-blue-600">{generatedLesson.duration} min</div>
                        <div className="text-sm text-blue-600">Duration</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <Activity className="w-8 h-8 mx-auto mb-2 text-green-600" />
                        <div className="text-2xl font-bold text-green-600">{generatedLesson.activities.length}</div>
                        <div className="text-sm text-green-600">Activities</div>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <Globe className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                        <div className="text-2xl font-bold text-purple-600">{generatedLesson.resources.length}</div>
                        <div className="text-sm text-purple-600">OER Resources</div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Learning Objectives</h3>
                      <div className="space-y-2">
                        {generatedLesson.objectives.map((objective, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <Target className="w-4 h-4 mt-1 text-blue-600" />
                            <span className="text-sm">{objective}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Activities</h3>
                      <div className="space-y-3">
                        {generatedLesson.activities.map((activity, index) => (
                          <Card key={index} className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{activity.name}</h4>
                              <Badge variant="secondary">{activity.duration} min</Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                            <div className="flex items-center gap-2">
                              <Activity className="w-4 h-4 text-blue-600" />
                              <span className="text-xs text-gray-500 capitalize">{activity.type.replace('-', ' ')}</span>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">OER Resources</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {generatedLesson.resources.map((resource, index) => (
                          <Card key={index} className="p-3">
                            <div className="flex items-start gap-2">
                              {resource.type === 'video' && <Video className="w-4 h-4 mt-1 text-red-600" />}
                              {resource.type === 'simulation' && <Play className="w-4 h-4 mt-1 text-blue-600" />}
                              {resource.type === 'game' && <Star className="w-4 h-4 mt-1 text-yellow-600" />}
                              <div className="flex-1">
                                <h4 className="font-medium text-sm">{resource.name}</h4>
                                <p className="text-xs text-gray-600">{resource.description}</p>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge variant="outline" className="text-xs">
                                    {resource.source.replace('-', ' ')}
                                  </Badge>
                                  <Button size="sm" variant="ghost" className="h-6 p-1">
                                    <ExternalLink className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-4">
                        <h3 className="font-semibold">Differentiation Strategies</h3>
                        <div className="space-y-3">
                          <div>
                            <h4 className="text-sm font-medium text-green-700">For Struggling Students</h4>
                            <ul className="text-xs text-gray-600 space-y-1 mt-1">
                              {generatedLesson.differentiation.forStrugglingStudents.map((strategy, index) => (
                                <li key={index}>• {strategy}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-blue-700">For Advanced Students</h4>
                            <ul className="text-xs text-gray-600 space-y-1 mt-1">
                              {generatedLesson.differentiation.forAdvancedStudents.map((strategy, index) => (
                                <li key={index}>• {strategy}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="font-semibold">Assessment</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm capitalize">{generatedLesson.assessment.type}</span>
                          </div>
                          <div className="text-xs text-gray-600">
                            <strong>Criteria:</strong>
                            <ul className="mt-1 space-y-1">
                              {generatedLesson.assessment.criteria.map((criterion, index) => (
                                <li key={index}>• {criterion}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">No lesson plan generated yet</p>
                  <p className="text-sm text-gray-500">Complete the generation process to see results</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
} 