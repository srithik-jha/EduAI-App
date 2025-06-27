import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import LessonViewer from "./LessonViewer";
import { 
  Book, 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Eye,
  Calendar,
  Target,
  TrendingUp,
  Users,
  Play
} from "lucide-react";

interface Assignment {
  id: number;
  title: string;
  subject: string;
  dueDate: string;
  status: 'completed' | 'in-progress' | 'not-started' | 'overdue';
  grade?: number;
  feedback?: string;
  description: string;
  estimatedTime: string;
  instructions?: string;
  totalPoints?: number;
  questions?: any[];
}

interface Lesson {
  id: number;
  title: string;
  subject: string;
  completedAt?: string;
  duration: string;
  progress: number;
  type: 'video' | 'interactive' | 'reading' | 'practice';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  gradeLevel?: string;
  outline?: string;
}

interface Quiz {
  id: number;
  title: string;
  subject: string;
  description: string;
  estimatedTime: string;
  totalPoints: number;
  questions: any[];
}


export default function AssignmentsLessons({ onViewContent }: { onViewContent?: (content: any) => void }) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [isLessonViewerOpen, setIsLessonViewerOpen] = useState(false);

  // Mock data for assignments
  const assignments: Assignment[] = [
    {
      id: 1,
      title: "Linear Equations Practice",
      subject: "Mathematics",
      dueDate: "2025-06-25",
      status: "in-progress",
      description: "Solve 15 linear equation problems with step-by-step solutions",
      estimatedTime: "45 minutes",
      instructions: "Complete all questions to the best of your ability.",
      totalPoints: 100,
      questions: []
    },
    {
      id: 2,
      title: "Cell Biology Report",
      subject: "Science",
      dueDate: "2025-06-27",
      status: "not-started",
      description: "Write a 500-word report on plant and animal cell differences",
      estimatedTime: "2 hours",
      instructions: "Write a detailed report.",
      totalPoints: 50,
      questions: []
    },
    {
      id: 3,
      title: "Shakespeare Essay",
      subject: "English",
      dueDate: "2025-06-24",
      status: "completed",
      grade: 92,
      feedback: "Excellent analysis of character development. Great use of textual evidence.",
      description: "Analyze character development in Romeo and Juliet",
      estimatedTime: "1.5 hours",
      instructions: "Analyze character development in Romeo and Juliet",
      totalPoints: 75,
      questions: []
    },
    {
      id: 4,
      title: "History Timeline",
      subject: "History",
      dueDate: "2025-06-23",
      status: "overdue",
      description: "Create a timeline of major events in World War II",
      estimatedTime: "1 hour",
      instructions: "Create a timeline of major events in World War II",
      totalPoints: 60,
      questions: []
    }
  ];

  // Mock data for lessons
  const lessons: Lesson[] = [
    {
      id: 1,
      title: "Introduction to Quadratic Functions",
      subject: "Mathematics",
      completedAt: "2025-06-23",
      duration: "25 minutes",
      progress: 100,
      type: "interactive",
      difficulty: "intermediate",
      description: "Learn the basics of quadratic functions with interactive graphing",
      gradeLevel: "High School",
      outline: "1. Definition of Quadratic Functions, 2. Graphing Quadratic Functions, 3. Solving Quadratic Equations"
    },
    {
      id: 2,
      title: "Photosynthesis Process",
      subject: "Science",
      duration: "30 minutes",
      progress: 75,
      type: "video",
      difficulty: "beginner",
      description: "Understanding how plants convert sunlight into energy",
      gradeLevel: "Middle School",
      outline: "1. Introduction to Photosynthesis, 2. Light-Dependent Reactions, 3. Light-Independent Reactions"
    },
    {
      id: 3,
      title: "Poetry Analysis Techniques",
      subject: "English",
      completedAt: "2025-06-22",
      duration: "20 minutes",
      progress: 100,
      type: "reading",
      difficulty: "advanced",
      description: "Methods for analyzing poetic devices and themes",
      gradeLevel: "College",
      outline: "1. Identifying Poetic Devices, 2. Analyzing Themes, 3. Interpreting Meaning"
    },
    {
      id: 4,
      title: "Ancient Rome Politics",
      subject: "History",
      duration: "35 minutes",
      progress: 40,
      type: "interactive",
      difficulty: "intermediate",
      description: "Explore the political system of ancient Roman civilization",
      gradeLevel: "High School",
      outline: "1. Roman Republic, 2. Roman Empire, 3. Political Institutions"
    }
  ];

    // Mock data for quizzes
    const quizzes: Quiz[] = [
      {
        id: 1,
        title: "Math Quiz",
        subject: "Mathematics",
        description: "A quiz on basic math concepts",
        estimatedTime: "30 minutes",
        totalPoints: 50,
        questions: []
      },
      {
        id: 2,
        title: "Science Quiz",
        subject: "Science",
        description: "A quiz on basic science concepts",
        estimatedTime: "30 minutes",
        totalPoints: 50,
        questions: []
      }
    ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return CheckCircle;
      case "in-progress": return Clock;
      case "overdue": return AlertTriangle;
      default: return FileText;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "green";
      case "in-progress": return "blue";
      case "overdue": return "red";
      default: return "slate";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video": return Play;
      case "interactive": return Target;
      case "reading": return Book;
      case "practice": return FileText;
      default: return Book;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner": return "green";
      case "intermediate": return "yellow";
      case "advanced": return "red";
      default: return "slate";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric",
      year: "numeric"
    });
  };

  const getDaysUntilDue = (dueDateString: string) => {
    const dueDate = new Date(dueDateString);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleViewLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setIsLessonViewerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Assignments & Lessons</h2>
          <p className="text-slate-600">Track your child's academic progress and learning activities</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className="bg-blue-100 text-blue-800">
            <TrendingUp className="w-3 h-3 mr-1" />
            This Week
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="assignments" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="assignments" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Assignments
          </TabsTrigger>
          <TabsTrigger value="lessons" className="flex items-center gap-2">
            <Book className="w-4 h-4" />
            Lessons
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-4">
          <div className="grid gap-4">
            {assignments.map((assignment) => {
              const StatusIcon = getStatusIcon(assignment.status);
              const statusColor = getStatusColor(assignment.status);
              const daysUntilDue = getDaysUntilDue(assignment.dueDate);

              return (
                <Card key={assignment.id} className={`border-l-4 border-l-${statusColor}-500`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className={`bg-${statusColor}-100 p-2 rounded-lg`}>
                          <StatusIcon className={`w-5 h-5 text-${statusColor}-600`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-slate-800">{assignment.title}</h3>
                            <Badge variant="outline" className="text-xs">
                              {assignment.subject}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{assignment.description}</p>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Due {formatDate(assignment.dueDate)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {assignment.estimatedTime}
                            </span>
                            {daysUntilDue >= 0 && assignment.status !== 'completed' && (
                              <span className={`font-medium ${daysUntilDue <= 1 ? 'text-red-600' : 'text-slate-600'}`}>
                                {daysUntilDue === 0 ? 'Due today' : 
                                 daysUntilDue === 1 ? 'Due tomorrow' :
                                 `${daysUntilDue} days left`}
                              </span>
                            )}
                            {daysUntilDue < 0 && assignment.status !== 'completed' && (
                              <span className="font-medium text-red-600">
                                {Math.abs(daysUntilDue)} days overdue
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`bg-${statusColor}-100 text-${statusColor}-800 capitalize`}>
                          {assignment.status.replace('-', ' ')}
                        </Badge>
                        {assignment.grade && (
                          <Badge className="bg-green-100 text-green-800">
                            {assignment.grade}%
                          </Badge>
                        )}
                      </div>
                    </div>
                    {assignment.feedback && (
                      <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-100">
                        <p className="text-sm text-green-800 font-medium mb-1">Teacher Feedback:</p>
                        <p className="text-sm text-green-700">"{assignment.feedback}"</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Assignment Summary */}
          <Card className="bg-slate-50">
            <CardContent className="p-6">
              <h4 className="font-semibold text-slate-800 mb-4">Assignment Summary</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {assignments.filter(a => a.status === 'completed').length}
                  </p>
                  <p className="text-xs text-slate-600">Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {assignments.filter(a => a.status === 'in-progress').length}
                  </p>
                  <p className="text-xs text-slate-600">In Progress</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    {assignments.filter(a => a.status === 'overdue').length}
                  </p>
                  <p className="text-xs text-slate-600">Overdue</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-600">
                    {assignments.filter(a => a.grade).reduce((acc, a) => acc + (a.grade || 0), 0) / 
                     assignments.filter(a => a.grade).length || 0}%
                  </p>
                  <p className="text-xs text-slate-600">Avg Grade</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lessons" className="space-y-4">
          <div className="grid gap-4">
            {lessons.map((lesson) => {
              const TypeIcon = getTypeIcon(lesson.type);
              const difficultyColor = getDifficultyColor(lesson.difficulty);

              return (
                <Card key={lesson.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className="bg-edu-blue/10 p-2 rounded-lg">
                          <TypeIcon className="w-5 h-5 text-edu-blue" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-slate-800">{lesson.title}</h3>
                            <Badge variant="outline" className="text-xs">
                              {lesson.subject}
                            </Badge>
                            <Badge className={`bg-${difficultyColor}-100 text-${difficultyColor}-800 text-xs capitalize`}>
                              {lesson.difficulty}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-3">{lesson.description}</p>
                          <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {lesson.duration}
                            </span>
                            <span className="capitalize">{lesson.type}</span>
                            {lesson.completedAt && (
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="w-3 h-3" />
                                Completed {formatDate(lesson.completedAt)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress value={lesson.progress} className="flex-1 h-2" />
                            <span className="text-sm font-medium text-slate-600">
                              {lesson.progress}%
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onViewContent && onViewContent({
                        title: lesson.title,
                        subject: lesson.subject,
                        gradeLevel: lesson.gradeLevel,
                        type: 'lesson',
                        content: {
                          title: lesson.title,
                          description: lesson.description,
                          outline: lesson.outline
                        }
                      })}
                    >
                      <Eye className="w-4 h-4" />
                      View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Lesson Summary */}
          <Card className="bg-slate-50">
            <CardContent className="p-6">
              <h4 className="font-semibold text-slate-800 mb-4">Learning Progress</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {lessons.filter(l => l.progress === 100).length}
                  </p>
                  <p className="text-xs text-slate-600">Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {lessons.filter(l => l.progress > 0 && l.progress < 100).length}
                  </p>
                  <p className="text-xs text-slate-600">In Progress</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.round(lessons.reduce((acc, l) => acc + l.progress, 0) / lessons.length)}%
                  </p>
                  <p className="text-xs text-slate-600">Avg Progress</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-600">
                    {lessons.reduce((acc, l) => {
                      const duration = parseInt(l.duration);
                      return acc + (isNaN(duration) ? 0 : duration);
                    }, 0)}
                  </p>
                  <p className="text-xs text-slate-600">Minutes Learned</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Lesson Viewer Dialog */}
      <Dialog open={isLessonViewerOpen} onOpenChange={setIsLessonViewerOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Lesson Details</DialogTitle>
          </DialogHeader>
          {selectedLesson && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{selectedLesson.title}</h3>
                  <p className="text-slate-600">{selectedLesson.subject} • {selectedLesson.difficulty}</p>
                </div>
                <Badge className={`bg-${getDifficultyColor(selectedLesson.difficulty)}-100 text-${getDifficultyColor(selectedLesson.difficulty)}-800`}>
                  {selectedLesson.difficulty}
                </Badge>
              </div>

              <div className="bg-slate-50 rounded-lg p-4">
                <h4 className="font-medium mb-2">Lesson Overview</h4>
                <p className="text-sm text-slate-700 mb-4">{selectedLesson.description}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-slate-600">Duration:</span> {selectedLesson.duration}
                  </div>
                  <div>
                    <span className="font-medium text-slate-600">Type:</span> {selectedLesson.type}
                  </div>
                  <div>
                    <span className="font-medium text-slate-600">Progress:</span> {selectedLesson.progress}%
                  </div>
                  <div>
                    <span className="font-medium text-slate-600">Status:</span> 
                    {selectedLesson.progress === 100 ? ' Completed' : ' In Progress'}
                  </div>
                </div>
              </div>

              {selectedLesson.completedAt && (
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h4 className="font-medium text-green-800">Completed</h4>
                  </div>
                  <p className="text-sm text-green-700">
                    Your child completed this lesson on {formatDate(selectedLesson.completedAt)}
                  </p>
                </div>
              )}

              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Learning Objectives</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Understanding core concepts and terminology</li>
                  <li>• Practical application through interactive exercises</li>
                  <li>• Building foundational knowledge for advanced topics</li>
                  <li>• Developing critical thinking and problem-solving skills</li>
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}