import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  BookOpen, 
  Play, 
  Download, 
  Share2, 
  Star,
  Target,
  Clock,
  Users,
  TrendingUp,
  Lightbulb,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  duration: string;
  objectives: string[];
  materials: string[];
  activities: Array<{
    title: string;
    description: string;
    duration: string;
    type: string;
  }>;
  assessment: string;
  resources: string[];
  difficulty: string;
  tags: string[];
  createdAt: string;
}

export default function AILessonGenerator() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [lessonForm, setLessonForm] = useState({
    subject: "",
    topic: "",
    gradeLevel: "",
    duration: "",
    learningStyle: "",
    difficulty: "",
    objectives: "",
    specialNeeds: ""
  });
  const [generatedLesson, setGeneratedLesson] = useState<LessonPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch existing lesson plans
  const { data: existingLessons, isLoading: lessonsLoading } = useQuery({
    queryKey: ["/api/lessons", user?.id],
    enabled: !!user?.id
  });

  const generateLessonMutation = useMutation({
    mutationFn: async (lessonData: any) => {
      setIsGenerating(true);
      try {
        const response = await apiRequest("POST", "/api/ai/generate-lesson", {
          ...lessonData,
          userId: user?.id,
          userRole: "student"
        });
        
        const data = await response.json();
        
        if (!data.success) {
          throw new Error(data.error || "Failed to generate lesson");
        }
        
        return data.lesson;
      } catch (error) {
        console.error("Lesson generation error:", error);
        throw error;
      } finally {
        setIsGenerating(false);
      }
    },
    onSuccess: (lesson) => {
      setGeneratedLesson(lesson);
      toast({
        title: "Lesson Generated! 🎉",
        description: "Your personalized lesson plan is ready to use.",
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate lesson plan. Please try again.",
        variant: "destructive",
      });
    }
  });

  const saveLessonMutation = useMutation({
    mutationFn: (lesson: LessonPlan) => 
      apiRequest("POST", "/api/lessons", { lesson, userId: user?.id }),
    onSuccess: () => {
      toast({
        title: "Lesson Saved",
        description: "Your lesson plan has been saved to your library.",
      });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Failed to save lesson plan. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleGenerateLesson = () => {
    if (!lessonForm.subject || !lessonForm.topic || !lessonForm.gradeLevel) {
      toast({
        title: "Missing Information",
        description: "Please fill in the required fields (Subject, Topic, Grade Level).",
        variant: "destructive",
      });
      return;
    }

    generateLessonMutation.mutate(lessonForm);
  };

  const handleSaveLesson = () => {
    if (generatedLesson) {
      saveLessonMutation.mutate(generatedLesson);
    }
  };

  const subjects = [
    "Mathematics", "Science", "English", "History", "Geography", 
    "Art", "Music", "Physical Education", "Computer Science", "Literature"
  ];

  const gradeLevels = [
    "Kindergarten", "1st Grade", "2nd Grade", "3rd Grade", "4th Grade",
    "5th Grade", "6th Grade", "7th Grade", "8th Grade", "9th Grade",
    "10th Grade", "11th Grade", "12th Grade"
  ];

  const learningStyles = [
    "Visual", "Auditory", "Kinesthetic", "Reading/Writing", "Mixed"
  ];

  const difficulties = ["Beginner", "Intermediate", "Advanced"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Brain className="w-6 h-6 text-blue-500" />
            AI Lesson Generator
          </h2>
          <p className="text-slate-600">Create personalized lesson plans with AI assistance</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Lightbulb className="w-3 h-3" />
          AI Powered
        </Badge>
      </div>

      <Tabs defaultValue="generate" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate">Generate Lesson</TabsTrigger>
          <TabsTrigger value="library">My Lessons</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Lesson Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Lesson Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <Select value={lessonForm.subject} onValueChange={(value) => setLessonForm(prev => ({ ...prev, subject: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects.map(subject => (
                          <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="gradeLevel">Grade Level *</Label>
                    <Select value={lessonForm.gradeLevel} onValueChange={(value) => setLessonForm(prev => ({ ...prev, gradeLevel: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {gradeLevels.map(grade => (
                          <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="topic">Topic/Unit *</Label>
                  <Input
                    id="topic"
                    value={lessonForm.topic}
                    onChange={(e) => setLessonForm(prev => ({ ...prev, topic: e.target.value }))}
                    placeholder="e.g., Fractions, Photosynthesis, World War II"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration">Duration</Label>
                    <Input
                      id="duration"
                      value={lessonForm.duration}
                      onChange={(e) => setLessonForm(prev => ({ ...prev, duration: e.target.value }))}
                      placeholder="e.g., 45 minutes"
                    />
                  </div>
                  <div>
                    <Label htmlFor="learningStyle">Learning Style</Label>
                    <Select value={lessonForm.learningStyle} onValueChange={(value) => setLessonForm(prev => ({ ...prev, learningStyle: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select style" />
                      </SelectTrigger>
                      <SelectContent>
                        {learningStyles.map(style => (
                          <SelectItem key={style} value={style}>{style}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select value={lessonForm.difficulty} onValueChange={(value) => setLessonForm(prev => ({ ...prev, difficulty: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      {difficulties.map(difficulty => (
                        <SelectItem key={difficulty} value={difficulty}>{difficulty}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="objectives">Learning Objectives</Label>
                  <Textarea
                    id="objectives"
                    value={lessonForm.objectives}
                    onChange={(e) => setLessonForm(prev => ({ ...prev, objectives: e.target.value }))}
                    placeholder="What should students learn? (optional)"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="specialNeeds">Special Considerations</Label>
                  <Textarea
                    id="specialNeeds"
                    value={lessonForm.specialNeeds}
                    onChange={(e) => setLessonForm(prev => ({ ...prev, specialNeeds: e.target.value }))}
                    placeholder="Any special needs or accommodations? (optional)"
                    rows={2}
                  />
                </div>

                <Button 
                  onClick={handleGenerateLesson}
                  disabled={isGenerating || !lessonForm.subject || !lessonForm.topic || !lessonForm.gradeLevel}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Lesson...
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4 mr-2" />
                      Generate Lesson Plan
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Generated Lesson Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Generated Lesson
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isGenerating ? (
                  <div className="space-y-4">
                    <div className="text-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                      <p className="text-slate-600">AI is creating your personalized lesson plan...</p>
                      <Progress value={75} className="mt-4" />
                    </div>
                  </div>
                ) : generatedLesson ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">{generatedLesson.title}</h3>
                      <div className="flex gap-2">
                        <Badge variant="outline">{generatedLesson.subject}</Badge>
                        <Badge variant="outline">{generatedLesson.gradeLevel}</Badge>
                        <Badge variant="outline">{generatedLesson.duration}</Badge>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Learning Objectives</h4>
                      <ul className="space-y-1 text-sm">
                        {generatedLesson.objectives.map((objective, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{objective}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Activities</h4>
                      <div className="space-y-2">
                        {generatedLesson.activities.map((activity, index) => (
                          <div key={index} className="p-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-sm">{activity.title}</span>
                              <Badge variant="secondary" className="text-xs">{activity.duration}</Badge>
                            </div>
                            <p className="text-sm text-slate-600">{activity.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={handleSaveLesson} className="flex-1">
                        <Download className="w-4 h-4 mr-2" />
                        Save Lesson
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    <p>Fill out the form and generate your lesson plan</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="library" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Lesson Library</CardTitle>
            </CardHeader>
            <CardContent>
              {lessonsLoading ? (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                  <p className="text-slate-600">Loading your lessons...</p>
                </div>
              ) : existingLessons && Array.isArray(existingLessons) && existingLessons.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {(existingLessons as LessonPlan[]).map((lesson) => (
                    <Card key={lesson.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium">{lesson.title}</h4>
                          <Badge variant="outline">{lesson.subject}</Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-3">{lesson.gradeLevel} • {lesson.duration}</p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Play className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="w-3 h-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                  <p>No saved lessons yet</p>
                  <p className="text-sm">Generate your first lesson to see it here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { title: "Interactive Discussion", subject: "All", icon: Users },
                  { title: "Hands-on Activity", subject: "Science", icon: Target },
                  { title: "Problem Solving", subject: "Math", icon: Brain },
                  { title: "Creative Project", subject: "Art", icon: Star },
                  { title: "Group Work", subject: "All", icon: Users },
                  { title: "Individual Practice", subject: "All", icon: BookOpen }
                ].map((template, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4 text-center">
                      <template.icon className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                      <h4 className="font-medium text-sm">{template.title}</h4>
                      <p className="text-xs text-slate-600">{template.subject}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}