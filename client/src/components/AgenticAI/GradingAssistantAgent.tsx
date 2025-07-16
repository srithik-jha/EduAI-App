import React, { useState, useRef } from 'react';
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
  Upload, 
  FileText, 
  Brain, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Download,
  MessageSquare,
  Target,
  TrendingUp,
  Users,
  Clock,
  Award,
  BookOpen,
  Lightbulb
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface StudentProfile {
  id: string;
  name: string;
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
  accommodations: string[];
  strengths: string[];
  challenges: string[];
  gradeLevel: string;
}

interface GradingResult {
  studentId: string;
  assignmentId: string;
  overallGrade: number;
  totalPoints: number;
  earnedPoints: number;
  feedback: string;
  detailedFeedback: Array<{
    questionNumber: number;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    points: number;
    explanation: string;
    learningRecommendation: string;
  }>;
  learningPathUpdates: Array<{
    topic: string;
    resourceType: 'video' | 'interactive' | 'worksheet' | 'game';
    resourceUrl: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  teacherNotes: string;
  timestamp: string;
}

interface TeacherPreferences {
  gradingStyle: 'detailed' | 'concise' | 'encouraging' | 'strict';
  feedbackTone: 'professional' | 'friendly' | 'motivational' | 'constructive';
  includeLearningRecommendations: boolean;
  autoUpdateLearningPaths: boolean;
  notifyParents: boolean;
}

export default function GradingAssistantAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [answerKey, setAnswerKey] = useState('');
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [teacherPreferences, setTeacherPreferences] = useState<TeacherPreferences>({
    gradingStyle: 'detailed',
    feedbackTone: 'professional',
    includeLearningRecommendations: true,
    autoUpdateLearningPaths: true,
    notifyParents: false
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setUploadedFile(file);
      toast({
        title: "File Uploaded",
        description: `${file.name} is ready for grading`,
      });
    } else {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
    }
  };

  const handleStudentProfileSelect = (studentId: string) => {
    // Mock student profile - in real app, fetch from database
    const mockProfile: StudentProfile = {
      id: studentId,
      name: "Alex Johnson",
      learningStyle: 'visual',
      accommodations: ['extended time', 'visual aids'],
      strengths: ['creative thinking', 'visual learning'],
      challenges: ['dyscalculia', 'attention focus'],
      gradeLevel: '8'
    };
    setStudentProfile(mockProfile);
  };

  const processGrading = async () => {
    if (!uploadedFile || !answerKey || !subject || !gradeLevel || !studentProfile) {
      toast({
        title: "Missing Information",
        description: "Please provide all required information",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    try {
      // Step 1: OCR Processing
      setProcessingStep('Extracting text from PDF...');
      setProgress(20);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 2: Answer Comparison
      setProcessingStep('Comparing answers with answer key...');
      setProgress(40);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 3: Personalized Feedback Generation
      setProcessingStep('Generating personalized feedback...');
      setProgress(60);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 4: Learning Path Updates
      setProcessingStep('Updating learning paths...');
      setProgress(80);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Step 5: Finalizing Results
      setProcessingStep('Finalizing results...');
      setProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mock grading result
      const mockResult: GradingResult = {
        studentId: studentProfile.id,
        assignmentId: `assignment_${Date.now()}`,
        overallGrade: 85,
        totalPoints: 100,
        earnedPoints: 85,
        feedback: `Great work, ${studentProfile.name}! You showed strong understanding of ${subject} concepts. I noticed you excel at visual problem-solving, which is perfect for your learning style. Consider using more visual aids for the areas where you struggled.`,
        detailedFeedback: [
          {
            questionNumber: 1,
            studentAnswer: "2 + 3 = 6",
            correctAnswer: "2 + 3 = 5",
            isCorrect: false,
            points: 0,
            explanation: "This is a basic addition error. Remember to count carefully.",
            learningRecommendation: "Try using visual counting aids or number lines to strengthen addition skills."
          },
          {
            questionNumber: 2,
            studentAnswer: "4 x 5 = 20",
            correctAnswer: "4 x 5 = 20",
            isCorrect: true,
            points: 10,
            explanation: "Perfect! You correctly used multiplication.",
            learningRecommendation: "Excellent multiplication skills! You can now practice more complex problems."
          }
        ],
        learningPathUpdates: [
          {
            topic: "Basic Addition",
            resourceType: "interactive",
            resourceUrl: "https://example.com/addition-game",
            priority: "high"
          },
          {
            topic: "Visual Math Aids",
            resourceType: "video",
            resourceUrl: "https://example.com/visual-math",
            priority: "medium"
          }
        ],
        teacherNotes: "Student shows strong visual learning abilities. Recommend using more visual aids for mathematical concepts.",
        timestamp: new Date().toISOString()
      };

      setGradingResult(mockResult);
      
      toast({
        title: "Grading Complete",
        description: `Graded ${uploadedFile.name} with ${mockResult.overallGrade}% accuracy`,
      });

    } catch (error) {
      console.error('Grading error:', error);
      toast({
        title: "Grading Failed",
        description: "There was an error processing the assignment",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setProgress(0);
      setProcessingStep('');
    }
  };

  const downloadReport = () => {
    if (!gradingResult) return;
    
    const report = {
      student: studentProfile?.name,
      assignment: uploadedFile?.name,
      grade: gradingResult.overallGrade,
      feedback: gradingResult.feedback,
      detailedFeedback: gradingResult.detailedFeedback,
      learningRecommendations: gradingResult.learningPathUpdates
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grading-report-${studentProfile?.name}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <Brain className="w-4 h-4 mr-2" />
          Grading Assistant Agent
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-500" />
            AI Grading Assistant
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="configure">Configure</TabsTrigger>
            <TabsTrigger value="process">Process</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload Student Work
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-2">
                    Upload a PDF file containing student work
                  </p>
                  <Button onClick={() => fileInputRef.current?.click()}>
                    Choose PDF File
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
                {uploadedFile && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                    <FileText className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">{uploadedFile.name}</span>
                    <Badge variant="secondary">Ready</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="configure" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Assignment Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Select value={subject} onValueChange={setSubject}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select subject" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="math">Mathematics</SelectItem>
                        <SelectItem value="science">Science</SelectItem>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="history">History</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="gradeLevel">Grade Level</Label>
                    <Select value={gradeLevel} onValueChange={setGradeLevel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select grade level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6">Grade 6</SelectItem>
                        <SelectItem value="7">Grade 7</SelectItem>
                        <SelectItem value="8">Grade 8</SelectItem>
                        <SelectItem value="9">Grade 9</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="answerKey">Answer Key</Label>
                    <Textarea
                      id="answerKey"
                      placeholder="Enter the correct answers..."
                      value={answerKey}
                      onChange={(e) => setAnswerKey(e.target.value)}
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Student Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="student">Select Student</Label>
                    <Select onValueChange={handleStudentProfileSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose student" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student1">Alex Johnson</SelectItem>
                        <SelectItem value="student2">Sam Wilson</SelectItem>
                        <SelectItem value="student3">Jordan Lee</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {studentProfile && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span className="text-sm font-medium">{studentProfile.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        <span className="text-sm">Learning Style: {studentProfile.learningStyle}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        <span className="text-sm">Grade: {studentProfile.gradeLevel}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Teacher Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gradingStyle">Grading Style</Label>
                    <Select 
                      value={teacherPreferences.gradingStyle} 
                      onValueChange={(value) => setTeacherPreferences(prev => ({ ...prev, gradingStyle: value as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="detailed">Detailed</SelectItem>
                        <SelectItem value="concise">Concise</SelectItem>
                        <SelectItem value="encouraging">Encouraging</SelectItem>
                        <SelectItem value="strict">Strict</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="feedbackTone">Feedback Tone</Label>
                    <Select 
                      value={teacherPreferences.feedbackTone} 
                      onValueChange={(value) => setTeacherPreferences(prev => ({ ...prev, feedbackTone: value as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="friendly">Friendly</SelectItem>
                        <SelectItem value="motivational">Motivational</SelectItem>
                        <SelectItem value="constructive">Constructive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="process" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Processing Assignment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isProcessing ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium">{processingStep}</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-gray-600">
                      Using AI to analyze student work and generate personalized feedback...
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <Brain className="w-12 h-12 mx-auto text-purple-500" />
                    <p className="text-sm text-gray-600">
                      Ready to process the assignment with AI-powered grading
                    </p>
                    <Button onClick={processGrading} className="w-full">
                      Start Grading Process
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {gradingResult ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Grading Results</span>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={downloadReport}>
                          <Download className="w-4 h-4 mr-2" />
                          Download Report
                        </Button>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <Award className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                        <div className="text-2xl font-bold text-blue-600">{gradingResult.overallGrade}%</div>
                        <div className="text-sm text-blue-600">Overall Grade</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
                        <div className="text-2xl font-bold text-green-600">{gradingResult.earnedPoints}/{gradingResult.totalPoints}</div>
                        <div className="text-sm text-green-600">Points Earned</div>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <Lightbulb className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                        <div className="text-2xl font-bold text-purple-600">{gradingResult.learningPathUpdates.length}</div>
                        <div className="text-sm text-purple-600">Learning Recommendations</div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Personalized Feedback</h3>
                      <p className="text-sm bg-gray-50 p-3 rounded-lg">{gradingResult.feedback}</p>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Detailed Analysis</h3>
                      <div className="space-y-2">
                        {gradingResult.detailedFeedback.map((feedback, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              {feedback.isCorrect ? (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              ) : (
                                <XCircle className="w-4 h-4 text-red-600" />
                              )}
                              <span className="font-medium">Question {feedback.questionNumber}</span>
                              <Badge variant="secondary">{feedback.points} pts</Badge>
                            </div>
                            <div className="text-sm space-y-1">
                              <p><strong>Student Answer:</strong> {feedback.studentAnswer}</p>
                              <p><strong>Correct Answer:</strong> {feedback.correctAnswer}</p>
                              <p><strong>Explanation:</strong> {feedback.explanation}</p>
                              <p><strong>Learning Recommendation:</strong> {feedback.learningRecommendation}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Learning Path Updates</h3>
                      <div className="space-y-2">
                        {gradingResult.learningPathUpdates.map((update, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                            <div>
                              <div className="font-medium">{update.topic}</div>
                              <div className="text-sm text-gray-600">{update.resourceType} resource</div>
                            </div>
                            <Badge variant={update.priority === 'high' ? 'destructive' : 'secondary'}>
                              {update.priority} priority
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">No grading results available yet</p>
                  <p className="text-sm text-gray-500">Complete the grading process to see results</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
} 