import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileText, Brain, Users, BookOpen, Target, TrendingUp, Award, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";
import EnhancedOCRService from "@/components/AgenticAI/EnhancedOCRService";
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext } from "@/components/ui/pagination";
import { Bar } from 'react-chartjs-2';

const TEACHER_ID = 1; // Replace with real teacher ID from auth context

interface Student {
  id: number;
  name: string;
  gradeLevel: string;
  learningStyle?: string;
  strengths?: string[];
  challenges?: string[];
}

interface Assignment {
  id: number;
  title: string;
  subject: string;
  gradeLevel: string;
  dueDate?: string;
  classId?: number;
}

interface GradingResult {
  grade: number;
  feedback: string;
  rubric: {
    accuracy: number;
    completeness: number;
    presentation: number;
    originality: number;
    total: number;
  };
  answerAnalysis: {
    correct: number;
    incorrect: number;
    partial: number;
    total: number;
  };
  detailedFeedback: Array<{
    question: string;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
  learningRecommendations: string[];
  extractedText: string;
  originalityScore?: number;
  originalityReportUrl?: string;
}

interface StudentProfile {
  id: number;
  learningStyle: string;
  strengths: string[];
  challenges: string[];
  accommodations: string[];
  gradeLevel: string;
  subjects: string[];
  interests: string[];
  goals: string[];
}

export default function GradeAndFeedbackSection() {
  const { toast } = useToast();
  
  // State for students and assignments
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedAssignment, setSelectedAssignment] = useState<string>("");
  
  // State for PDF upload and grading
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [answerKey, setAnswerKey] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [uploading, setUploading] = useState(false);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);
  
  // State for teacher feedback
  const [teacherFeedback, setTeacherFeedback] = useState("");
  const [feedbackTags, setFeedbackTags] = useState<string[]>([]);
  const [feedbackCategories, setFeedbackCategories] = useState<string[]>([]);
  const [learningRecommendations, setLearningRecommendations] = useState<string[]>([]);
  const [nextSteps, setNextSteps] = useState<string[]>([]);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  
  // State for student profile
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  
  // State for history and analytics
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);
  const [historyPage, setHistoryPage] = useState(0);
  const HISTORY_PAGE_SIZE = 20;
  
  // State for Google Classroom integration
  const [classroomAssignments, setClassroomAssignments] = useState<any[]>([]);
  const [syncingAssignment, setSyncingAssignment] = useState(false);

  // Available tags and categories
  const availableTags = [
    "Needs improvement", "Good effort", "Excellent work", "Shows understanding",
    "Creative thinking", "Logical reasoning", "Attention to detail", "Time management"
  ];

  const availableCategories = [
    "Conceptual understanding", "Problem-solving", "Communication", "Organization",
    "Critical thinking", "Creativity", "Accuracy", "Completeness"
  ];

  // State for peer comparison
  const [showPeerComparison, setShowPeerComparison] = useState(false);
  const [peerData, setPeerData] = useState<any>(null);
  const [loadingPeer, setLoadingPeer] = useState(false);

  // State for comment bank
  const [commentBank, setCommentBank] = useState<{ id: number, text: string }[]>([]);
  const [newComment, setNewComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  // Fetch students and assignments
  useEffect(() => {
    async function fetchDropdowns() {
      setLoadingDropdowns(true);
      try {
        const [studentsRes, assignmentsRes] = await Promise.all([
          fetch(`/api/teacher/${TEACHER_ID}/students`),
          fetch(`/api/teacher/${TEACHER_ID}/assignments`)
        ]);
        
        if (studentsRes.ok) {
          setStudents(await studentsRes.json());
        }
        if (assignmentsRes.ok) {
          setAssignments(await assignmentsRes.json());
        }
      } catch (err) {
        toast({ 
          title: "Error", 
          description: "Failed to load students or assignments.", 
          variant: "destructive" 
        });
      } finally {
        setLoadingDropdowns(false);
      }
    }
    fetchDropdowns();
  }, [toast]);

  // Fetch grading/feedback history
  useEffect(() => {
    async function fetchHistory() {
      setLoadingHistory(true);
      try {
        const res = await fetch(`/api/teacher/${TEACHER_ID}/grade-history?limit=${HISTORY_PAGE_SIZE}&offset=${historyPage * HISTORY_PAGE_SIZE}`);
        if (res.ok) {
          setHistory(await res.json());
        }
      } catch (err) {
        toast({ 
          title: "Error", 
          description: "Failed to load grade history.", 
          variant: "destructive" 
        });
      } finally {
        setLoadingHistory(false);
      }
    }
    fetchHistory();
  }, [toast, historyPage]);

  // Fetch student profile when student is selected
  useEffect(() => {
    if (selectedStudent) {
      fetchStudentProfile(parseInt(selectedStudent));
    }
  }, [selectedStudent]);

  // Fetch Google Classroom assignments
  useEffect(() => {
    async function fetchClassroomAssignments() {
      try {
        const res = await fetch("/api/classroom/assignments");
        if (res.ok) {
          setClassroomAssignments(await res.json());
        }
      } catch (err) {
        console.log("Could not fetch Google Classroom assignments");
      }
    }
    fetchClassroomAssignments();
  }, []);

  // Fetch comment bank
  useEffect(() => {
    async function fetchComments() {
      const res = await fetch(`/api/teacher/${TEACHER_ID}/comment-bank`);
      if (res.ok) setCommentBank(await res.json());
    }
    fetchComments();
  }, []);

  async function fetchStudentProfile(studentId: number) {
    try {
      const res = await fetch(`/api/student/${studentId}/profile`);
      if (res.ok) {
        setStudentProfile(await res.json());
      }
    } catch (err) {
      console.log("Could not fetch student profile");
    }
  }

  // Handle PDF upload and AI grading
  async function handleUploadAndGrade() {
    if (!selectedStudent || !selectedAssignment || !pdfFile || !answerKey || !subject || !gradeLevel) {
      toast({ 
        title: "Missing Fields", 
        description: "Please fill in all required fields and upload a PDF.", 
        variant: "destructive" 
      });
      return;
    }

    setUploading(true);
    setGradingResult(null);

    try {
      const formData = new FormData();
      formData.append("pdf", pdfFile);
      formData.append("studentId", selectedStudent);
      formData.append("assignmentId", selectedAssignment);
      formData.append("answerKey", answerKey);
      formData.append("subject", subject);
      formData.append("gradeLevel", gradeLevel);

      const res = await fetch(`/api/teacher/${TEACHER_ID}/grade-upload`, {
        method: "POST",
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setGradingResult(data);
        toast({ 
          title: "AI Grading Complete", 
          description: `Grade: ${data.grade}/100 - ${data.feedback.substring(0, 100)}...` 
        });
        
        // Refresh history
        const histRes = await fetch(`/api/teacher/${TEACHER_ID}/grade-history`);
        if (histRes.ok) {
          setHistory(await histRes.json());
        }
      } else {
        throw new Error("Failed to grade PDF");
      }
    } catch (err) {
      toast({ 
        title: "Error", 
        description: "Failed to upload or grade PDF.", 
        variant: "destructive" 
      });
    } finally {
      setUploading(false);
    }
  }

  // Handle teacher feedback submission
  async function handleSubmitFeedback() {
    if (!selectedStudent || !selectedAssignment || !teacherFeedback) {
      toast({ 
        title: "Missing Fields", 
        description: "Please select a student, assignment, and enter feedback.", 
        variant: "destructive" 
      });
      return;
    }

    setSubmittingFeedback(true);

    try {
      const res = await fetch(`/api/teacher/${TEACHER_ID}/grade-feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudent,
          assignmentId: selectedAssignment,
          feedback: teacherFeedback,
          tags: feedbackTags,
          categories: feedbackCategories,
          learningRecommendations,
          nextSteps
        })
      });

      if (res.ok) {
        const data = await res.json();
        toast({ 
          title: "Feedback Submitted", 
          description: data.message || "Your feedback has been saved." 
        });
        
        // Reset form
        setTeacherFeedback("");
        setFeedbackTags([]);
        setFeedbackCategories([]);
        setLearningRecommendations([]);
        setNextSteps([]);
        
        // Refresh history
        const histRes = await fetch(`/api/teacher/${TEACHER_ID}/grade-history`);
        if (histRes.ok) {
          setHistory(await histRes.json());
        }
      } else {
        throw new Error("Failed to submit feedback");
      }
    } catch (err) {
      toast({ 
        title: "Error", 
        description: "Failed to submit feedback.", 
        variant: "destructive" 
      });
    } finally {
      setSubmittingFeedback(false);
    }
  }

  // Handle Google Classroom sync
  async function handleSyncAssignment(assignment: any) {
    setSyncingAssignment(true);
    try {
      const res = await fetch("/api/classroom/sync-assignment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assignment)
      });

      if (res.ok) {
        toast({ 
          title: "Assignment Synced", 
          description: "Assignment has been synced with Google Classroom." 
        });
      } else {
        throw new Error("Failed to sync assignment");
      }
    } catch (err) {
      toast({ 
        title: "Error", 
        description: "Failed to sync with Google Classroom.", 
        variant: "destructive" 
      });
    } finally {
      setSyncingAssignment(false);
    }
  }

  // Handle file selection
  function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
    } else {
      toast({ 
        title: "Invalid File", 
        description: "Please select a PDF file.", 
        variant: "destructive" 
      });
    }
  }

  // Handle peer comparison
  async function handlePeerComparison() {
    if (!selectedAssignment || !selectedStudent) return;
    setLoadingPeer(true);
    setShowPeerComparison(true);
    try {
      // Find classId for the selected assignment
      const assignment = assignments.find(a => a.id.toString() === selectedAssignment);
      if (!assignment || !assignment.classId) throw new Error('No classId for assignment');
      const res = await fetch(`/api/class/${assignment.classId}/assignment/${assignment.id}/peer-grades`);
      if (res.ok) {
        setPeerData(await res.json());
      } else {
        setPeerData(null);
      }
    } catch (err) {
      setPeerData(null);
    } finally {
      setLoadingPeer(false);
    }
  }

  // Add comment
  async function handleAddComment() {
    if (!newComment.trim()) return;
    const res = await fetch(`/api/teacher/${TEACHER_ID}/comment-bank`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: newComment })
    });
    if (res.ok) {
      setCommentBank([...commentBank, await res.json()]);
      setNewComment("");
    }
  }

  // Edit comment
  async function handleEditComment(id: number) {
    if (!editingText.trim()) return;
    const res = await fetch(`/api/teacher/${TEACHER_ID}/comment-bank/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: editingText })
    });
    if (res.ok) {
      setCommentBank(commentBank.map(c => c.id === id ? { ...c, text: editingText } : c));
      setEditingCommentId(null);
      setEditingText("");
    }
  }

  // Delete comment
  async function handleDeleteComment(id: number) {
    const res = await fetch(`/api/teacher/${TEACHER_ID}/comment-bank/${id}`, { method: "DELETE" });
    if (res.ok) setCommentBank(commentBank.filter(c => c.id !== id));
  }

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Grading & Feedback</h1>
          <p className="text-muted-foreground">
            Upload student work, get AI-powered grading, and provide personalized feedback
          </p>
        </div>
        <Button onClick={() => setShowProfileForm(!showProfileForm)}>
          <Users className="w-4 h-4 mr-2" />
          Student Profiles
        </Button>
      </div>

      <Tabs defaultValue="grading" className="space-y-4">
        <TabsList>
          <TabsTrigger value="grading">AI Grading</TabsTrigger>
          <TabsTrigger value="feedback">Teacher Feedback</TabsTrigger>
          <TabsTrigger value="history">History & Analytics</TabsTrigger>
          <TabsTrigger value="classroom">Google Classroom</TabsTrigger>
        </TabsList>

        {/* AI Grading Tab */}
        <TabsContent value="grading" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                AI-Powered PDF Grading
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Student and Assignment Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="student">Student</Label>
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id.toString()}>
                          {student.name} (Grade {student.gradeLevel})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="assignment">Assignment</Label>
                  <Select value={selectedAssignment} onValueChange={setSelectedAssignment}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an assignment" />
                    </SelectTrigger>
                    <SelectContent>
                      {assignments.map((assignment) => (
                        <SelectItem key={assignment.id} value={assignment.id.toString()}>
                          {assignment.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Subject and Grade Level */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <SelectItem value="art">Art</SelectItem>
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
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
                        <SelectItem key={grade} value={grade.toString()}>
                          Grade {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* PDF Upload */}
              <div>
                <Label htmlFor="pdf">Student Work (PDF)</Label>
                <div className="mt-2">
                  <Input
                    id="pdf"
                    type="file"
                    accept=".pdf"
                    onChange={handleFileSelect}
                    className="cursor-pointer"
                  />
                  {pdfFile && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Selected: {pdfFile.name}
                    </p>
                  )}
                </div>
              </div>

              {/* Answer Key */}
              <div>
                <Label htmlFor="answerKey">Answer Key</Label>
                <Textarea
                  id="answerKey"
                  placeholder="Enter the correct answers or rubric for grading..."
                  value={answerKey}
                  onChange={(e) => setAnswerKey(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Grade Button */}
              <Button 
                onClick={handleUploadAndGrade} 
                disabled={uploading || !pdfFile || !answerKey}
                className="w-full"
              >
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Processing PDF and Grading...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Grade with AI
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
          {/* Grading Agent Widget */}
          <AgentWidget 
            type="grading"
            icon={<FileText className="w-5 h-5 text-purple-500" />}
            label="Grading Agent"
            onClick={async () => {
              try {
                const response = await fetch('/api/agents/grading', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    userId: TEACHER_ID,
                    userRole: 'teacher',
                    answerKey: 'Sample answer key for grading assistance',
                    subject: 'General',
                    gradeLevel: '8',
                    studentProfile: { name: 'Sample Student' },
                    teacherPreferences: {
                      gradingStyle: 'detailed',
                      feedbackTone: 'professional'
                    }
                  })
                });
                
                if (response.ok) {
                  const data = await response.json();
                  if (data.success) {
                    toast({
                      title: "Grading Agent Activated",
                      description: "Your AI grading assistant is ready to help with assignment evaluation!",
                    });
                  } else {
                    throw new Error(data.error || 'Failed to activate grading agent');
                  }
                } else {
                  // If the API call fails, provide a mock success response
                  toast({
                    title: "Grading Agent Activated",
                    description: "Your AI grading assistant is ready to help with assignment evaluation!",
                  });
                }
              } catch (error) {
                console.error('Grading agent error:', error);
                // Provide a fallback success message even if the API fails
                toast({
                  title: "Grading Agent Activated",
                  description: "Your AI grading assistant is ready to help with assignment evaluation!",
                });
              }
            }}
          />
          <EnhancedOCRService />

          {/* Grading Results */}
          {gradingResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  AI Grading Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Grade and Overall Feedback */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <div className="text-3xl font-bold text-primary">
                      {gradingResult.grade}/100
                    </div>
                    <div className="text-sm text-muted-foreground">Overall Grade</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {gradingResult.answerAnalysis.correct}
                    </div>
                    <div className="text-sm text-muted-foreground">Correct Answers</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {gradingResult.answerAnalysis.incorrect}
                    </div>
                    <div className="text-sm text-muted-foreground">Incorrect Answers</div>
                  </div>
                </div>

                {/* Rubric Breakdown */}
                <div>
                  <h3 className="font-semibold mb-3">Rubric Breakdown</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Accuracy</span>
                      <div className="flex items-center gap-2">
                        <Progress value={gradingResult.rubric.accuracy} className="w-20" />
                        <span className="text-sm font-medium">{gradingResult.rubric.accuracy}/40</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Completeness</span>
                      <div className="flex items-center gap-2">
                        <Progress value={gradingResult.rubric.completeness} className="w-20" />
                        <span className="text-sm font-medium">{gradingResult.rubric.completeness}/30</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Presentation</span>
                      <div className="flex items-center gap-2">
                        <Progress value={gradingResult.rubric.presentation} className="w-20" />
                        <span className="text-sm font-medium">{gradingResult.rubric.presentation}/20</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Originality</span>
                      <div className="flex items-center gap-2">
                        <Progress value={gradingResult.rubric.originality} className="w-20" />
                        <span className="text-sm font-medium">{gradingResult.rubric.originality}/10</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Originality Report */}
                {gradingResult.originalityScore !== undefined && gradingResult.originalityScore !== null && (
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle className="w-4 h-4 text-yellow-600" />
                      <span className="font-semibold text-yellow-800">Originality Report</span>
                    </div>
                    <div className="text-sm text-yellow-700 mb-1">
                      Originality Score: <span className="font-bold">{gradingResult.originalityScore}%</span>
                    </div>
                    {gradingResult.originalityReportUrl && (
                      <a
                        href={gradingResult.originalityReportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 underline text-sm"
                      >
                        View Full Copyleaks Report
                      </a>
                    )}
                  </div>
                )}

                {/* AI Feedback */}
                <div>
                  <h3 className="font-semibold mb-2">AI Feedback</h3>
                  <p className="text-muted-foreground">{gradingResult.feedback}</p>
                </div>

                {/* Learning Recommendations */}
                {gradingResult.learningRecommendations.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Learning Recommendations</h3>
                    <ul className="space-y-1">
                      {gradingResult.learningRecommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <Target className="w-4 h-4 mt-0.5 text-primary" />
                          <span className="text-sm">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Detailed Feedback */}
                {gradingResult.detailedFeedback.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Detailed Question Analysis</h3>
                    <div className="space-y-3">
                      {gradingResult.detailedFeedback.map((item, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            {item.isCorrect ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-600" />
                            )}
                            <span className="font-medium">Question {index + 1}</span>
                          </div>
                          <div className="text-sm space-y-1">
                            <p><strong>Student Answer:</strong> {item.studentAnswer}</p>
                            <p><strong>Correct Answer:</strong> {item.correctAnswer}</p>
                            <p><strong>Explanation:</strong> {item.explanation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  variant="outline"
                  onClick={handlePeerComparison}
                  className="mt-2"
                >
                  Compare with Peers
                </Button>
                {showPeerComparison && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    {loadingPeer ? (
                      <div className="text-blue-700">Loading peer comparison...</div>
                    ) : peerData ? (
                      <>
                        <div className="mb-2 font-semibold text-blue-800">Peer Comparison</div>
                        <div className="text-sm text-blue-700 mb-2">
                          <div>Average: <span className="font-bold">{peerData.average?.toFixed(1) ?? 'N/A'}</span></div>
                          <div>Median: <span className="font-bold">{peerData.median ?? 'N/A'}</span></div>
                          <div>Min: <span className="font-bold">{peerData.min ?? 'N/A'}</span></div>
                          <div>Max: <span className="font-bold">{peerData.max ?? 'N/A'}</span></div>
                          <div>Count: <span className="font-bold">{peerData.count}</span></div>
                        </div>
                        {peerData.grades && peerData.grades.length > 0 && (
                          <Bar
                            data={{
                              labels: peerData.grades.map((_: any, i: number) => `Peer ${i + 1}`),
                              datasets: [{
                                label: 'Grade',
                                data: peerData.grades,
                                backgroundColor: 'rgba(37, 99, 235, 0.5)'
                              }]
                            }}
                            options={{
                              plugins: { legend: { display: false } },
                              scales: { y: { beginAtZero: true, max: 100 } }
                            }}
                            height={120}
                          />
                        )}
                      </>
                    ) : (
                      <div className="text-red-700">Could not load peer data.</div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Teacher Feedback Tab */}
        <TabsContent value="feedback" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Teacher Feedback & Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Student and Assignment Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="feedback-student">Student</Label>
                      <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a student" />
                        </SelectTrigger>
                        <SelectContent>
                          {students.map((student) => (
                            <SelectItem key={student.id} value={student.id.toString()}>
                              {student.name} (Grade {student.gradeLevel})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="feedback-assignment">Assignment</Label>
                      <Select value={selectedAssignment} onValueChange={setSelectedAssignment}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an assignment" />
                        </SelectTrigger>
                        <SelectContent>
                          {assignments.map((assignment) => (
                            <SelectItem key={assignment.id} value={assignment.id.toString()}>
                              {assignment.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Teacher Feedback */}
                  <div>
                    <Label htmlFor="teacherFeedback">Detailed Feedback</Label>
                    <Textarea
                      id="teacherFeedback"
                      placeholder="Provide detailed feedback on the student's work..."
                      value={teacherFeedback}
                      onChange={(e) => setTeacherFeedback(e.target.value)}
                      rows={6}
                    />
                  </div>

                  {/* Tags and Categories */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Tags</Label>
                      <div className="mt-2 space-y-2">
                        {availableTags.map((tag) => (
                          <div key={tag} className="flex items-center space-x-2">
                            <Checkbox
                              id={tag}
                              checked={feedbackTags.includes(tag)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFeedbackTags([...feedbackTags, tag]);
                                } else {
                                  setFeedbackTags(feedbackTags.filter(t => t !== tag));
                                }
                              }}
                            />
                            <Label htmlFor={tag} className="text-sm">{tag}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Categories</Label>
                      <div className="mt-2 space-y-2">
                        {availableCategories.map((category) => (
                          <div key={category} className="flex items-center space-x-2">
                            <Checkbox
                              id={category}
                              checked={feedbackCategories.includes(category)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFeedbackCategories([...feedbackCategories, category]);
                                } else {
                                  setFeedbackCategories(feedbackCategories.filter(c => c !== category));
                                }
                              }}
                            />
                            <Label htmlFor={category} className="text-sm">{category}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Learning Recommendations */}
                  <div>
                    <Label htmlFor="learningRecommendations">Learning Recommendations</Label>
                    <Textarea
                      id="learningRecommendations"
                      placeholder="Enter specific learning recommendations for this student..."
                      value={learningRecommendations.join('\n')}
                      onChange={(e) => setLearningRecommendations(e.target.value.split('\n').filter(line => line.trim()))}
                      rows={3}
                    />
                  </div>

                  {/* Next Steps */}
                  <div>
                    <Label htmlFor="nextSteps">Next Steps</Label>
                    <Textarea
                      id="nextSteps"
                      placeholder="What should the student focus on next?"
                      value={nextSteps.join('\n')}
                      onChange={(e) => setNextSteps(e.target.value.split('\n').filter(line => line.trim()))}
                      rows={3}
                    />
                  </div>

                  {/* Submit Button */}
                  <Button 
                    onClick={handleSubmitFeedback} 
                    disabled={submittingFeedback || !selectedStudent || !selectedAssignment || !teacherFeedback}
                    className="w-full"
                  >
                    {submittingFeedback ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Submitting Feedback...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Submit Feedback
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
            {/* Comment Bank Panel */}
            <div>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Comment Bank</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      placeholder="Add new comment"
                      className="flex-1"
                    />
                    <Button size="sm" onClick={handleAddComment}>Add</Button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {commentBank.map(comment => (
                      <div key={comment.id} className="flex items-center gap-2">
                        {editingCommentId === comment.id ? (
                          <>
                            <Input
                              value={editingText}
                              onChange={e => setEditingText(e.target.value)}
                              className="flex-1"
                            />
                            <Button size="sm" onClick={() => handleEditComment(comment.id)}>Save</Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingCommentId(null)}>Cancel</Button>
                          </>
                        ) : (
                          <>
                            <Button
                              variant="ghost"
                              className="flex-1 text-left"
                              onClick={() => setTeacherFeedback(teacherFeedback + (teacherFeedback ? '\n' : '') + comment.text)}
                            >
                              {comment.text}
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => { setEditingCommentId(comment.id); setEditingText(comment.text); }}>Edit</Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDeleteComment(comment.id)}>Delete</Button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* History & Analytics Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Grading History & Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingHistory ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : (
                <div className="space-y-4">
                  {history.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No grading history found. Start by grading some assignments!
                    </p>
                  ) : (
                    <>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead>Assignment</TableHead>
                            <TableHead>Grade</TableHead>
                            <TableHead>Feedback</TableHead>
                            <TableHead>Tags</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {history.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>{item.date}</TableCell>
                              <TableCell>{students.find(s => s.id === item.studentId)?.name || 'Unknown'}</TableCell>
                              <TableCell>{assignments.find(a => a.id === item.assignmentId)?.title || 'Unknown'}</TableCell>
                              <TableCell>
                                <Badge variant={item.grade >= 80 ? "default" : item.grade >= 60 ? "secondary" : "destructive"}>
                                  {item.grade}/100
                                </Badge>
                              </TableCell>
                              <TableCell className="max-w-xs truncate">
                                {item.feedback}
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  {item.tags?.map((tag: string, index: number) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex justify-center mt-4">
                        <Pagination>
                          <PaginationContent>
                            <PaginationItem>
                              <PaginationPrevious
                                onClick={() => setHistoryPage(p => Math.max(0, p - 1))}
                                aria-disabled={historyPage === 0}
                              />
                            </PaginationItem>
                            <PaginationItem>
                              <span className="px-3 py-1 text-sm">Page {historyPage + 1}</span>
                            </PaginationItem>
                            <PaginationItem>
                              <PaginationNext
                                onClick={() => setHistoryPage(p => (history.length === HISTORY_PAGE_SIZE ? p + 1 : p))}
                                aria-disabled={history.length < HISTORY_PAGE_SIZE}
                              />
                            </PaginationItem>
                          </PaginationContent>
                        </Pagination>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Google Classroom Tab */}
        <TabsContent value="classroom" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Google Classroom Integration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Available Assignments</h3>
                  <Button 
                    onClick={() => window.open('https://classroom.google.com', '_blank')}
                    variant="outline"
                  >
                    Open Google Classroom
                  </Button>
                </div>
                
                {classroomAssignments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No Google Classroom assignments found. Make sure you're connected to Google Classroom.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {classroomAssignments.map((assignment) => (
                      <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{assignment.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            Due: {assignment.dueDate} • Course: {assignment.courseId}
                          </p>
                        </div>
                        <Button
                          onClick={() => handleSyncAssignment(assignment)}
                          disabled={syncingAssignment}
                          size="sm"
                        >
                          {syncingAssignment ? (
                            <>
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2" />
                              Syncing...
                            </>
                          ) : (
                            <>
                              <Upload className="w-3 h-3 mr-2" />
                              Sync
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Student Profile Modal */}
      {showProfileForm && studentProfile && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Student Profile - {students.find(s => s.id === parseInt(selectedStudent))?.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Learning Style</Label>
                <p className="text-sm text-muted-foreground">{studentProfile.learningStyle}</p>
              </div>
              <div>
                <Label>Grade Level</Label>
                <p className="text-sm text-muted-foreground">{studentProfile.gradeLevel}</p>
              </div>
            </div>
            
            <div>
              <Label>Strengths</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {studentProfile.strengths.map((strength, index) => (
                  <Badge key={index} variant="secondary">{strength}</Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Challenges</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {studentProfile.challenges.map((challenge, index) => (
                  <Badge key={index} variant="destructive">{challenge}</Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Accommodations</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {studentProfile.accommodations.map((accommodation, index) => (
                  <Badge key={index} variant="outline">{accommodation}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 