import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  FileText, 
  Upload, 
  Eye, 
  CheckCircle, 
  Brain,
  Loader2,
  Sparkles,
  AlertCircle,
  Star,
  MessageSquare,
  Download,
  Share2,
  Edit,
  Camera
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GradedAssignment {
  id: string;
  studentName: string;
  subject: string;
  assignmentTitle: string;
  submittedAt: string;
  grade: number;
  feedback: string;
  rubric: RubricItem[];
  aiInsights: string;
  teacherNotes: string;
  status: 'pending' | 'graded' | 'reviewed';
}

interface RubricItem {
  criterion: string;
  maxPoints: number;
  earnedPoints: number;
  feedback: string;
}

interface GradingAgentProps {
  teacherId: string;
  onAssignmentGraded?: (assignment: GradedAssignment) => void;
}

const GradingAgent: React.FC<GradingAgentProps> = ({
  teacherId,
  onAssignmentGraded
}) => {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [gradedAssignments, setGradedAssignments] = useState<GradedAssignment[]>([]);
  const [currentAssignment, setCurrentAssignment] = useState<GradedAssignment | null>(null);
  const [teacherPreferences, setTeacherPreferences] = useState({
    gradingStyle: 'detailed',
    feedbackTone: 'professional',
    rubricFocus: 'content',
    autoGrade: false,
  });
  const [answerKey, setAnswerKey] = useState('');
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [studentProfile, setStudentProfile] = useState({
    name: 'Student',
    learningStyle: 'visual',
    strengths: [],
    challenges: []
  });
  const [gradingResult, setGradingResult] = useState<GradedAssignment | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        setSelectedFile(file);
        toast({
          title: "File Selected",
          description: `${file.name} is ready for grading`,
        });
      } else {
        toast({
          title: "Invalid File Type",
          description: "Please select a PDF or image file",
          variant: "destructive",
        });
      }
    }
  };

  const gradeAssignment = async () => {
    if (!selectedFile || !answerKey || !subject || !gradeLevel) {
      toast({
        title: "Missing Information",
        description: "Please provide all required information",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('pdf', selectedFile);
      formData.append('userId', teacherId);
      formData.append('userRole', 'teacher');
      formData.append('preferences', JSON.stringify(teacherPreferences));
      formData.append('answerKey', answerKey);
      formData.append('subject', subject);
      formData.append('gradeLevel', gradeLevel);
      formData.append('studentProfile', JSON.stringify(studentProfile));
      formData.append('teacherPreferences', JSON.stringify(teacherPreferences));

      // Use the backend agent API
      const response = await fetch('/api/agents/grading', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.success && data.result) {
        // Transform the agent response to match our GradedAssignment interface
        const gradedAssignment: GradedAssignment = {
          id: Date.now().toString(),
          assignmentTitle: selectedFile.name,
          subject: subject,
          studentName: studentProfile.name,
          submittedAt: new Date().toISOString(),
          grade: data.result.grade?.overall || 0,
          feedback: JSON.stringify({
            strengths: data.result.feedback?.strengths || [],
            areasForImprovement: data.result.feedback?.areasForImprovement || [],
            specificComments: data.result.feedback?.specificComments || []
          }),
          rubric: [],
          aiInsights: data.result.teacherNotes || '',
          teacherNotes: data.result.teacherNotes || '',
          status: 'graded'
        };
        
        setGradingResult(gradedAssignment);
        onAssignmentGraded?.(gradedAssignment);
        toast({
          title: "Assignment Graded!",
          description: "AI has graded the assignment with personalized feedback.",
        });
      } else {
        throw new Error(data.error || 'Failed to grade assignment');
      }
    } catch (error) {
      console.error('Error grading assignment:', error);
      toast({
        title: "Error",
        description: "Failed to grade assignment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateGrade = async (assignmentId: string, newGrade: number, teacherNotes: string) => {
    try {
      const response = await fetch(`/api/teacher/update-grade`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assignmentId,
          grade: newGrade,
          teacherNotes,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setGradedAssignments(prev => 
          prev.map(assignment => 
            assignment.id === assignmentId 
              ? { ...assignment, grade: newGrade, teacherNotes, status: 'reviewed' }
              : assignment
          )
        );
        
        toast({
          title: "Grade Updated",
          description: "Assignment grade has been updated",
        });
      } else {
        throw new Error(data.error || 'Failed to update grade');
      }
    } catch (error) {
      console.error('Error updating grade:', error);
      toast({
        title: "Error",
        description: "Failed to update grade",
        variant: "destructive",
      });
    }
  };

  const generateFeedback = async (assignmentId: string) => {
    setLoading(true);
    try {
      const assignment = gradedAssignments.find(a => a.id === assignmentId);
      if (!assignment) throw new Error('Assignment not found');

      const response = await fetch('/api/ai/generate-feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          assignmentId,
          teacherPreferences,
          currentFeedback: assignment.feedback,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setGradedAssignments(prev => 
          prev.map(a => 
            a.id === assignmentId 
              ? { ...a, feedback: data.feedback, aiInsights: data.insights }
              : a
          )
        );
        
        toast({
          title: "Feedback Generated",
          description: "AI has created personalized feedback",
        });
      } else {
        throw new Error(data.error || 'Failed to generate feedback');
      }
    } catch (error) {
      console.error('Error generating feedback:', error);
      toast({
        title: "Error",
        description: "Failed to generate feedback",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'text-green-600 bg-green-100';
    if (grade >= 80) return 'text-blue-600 bg-blue-100';
    if (grade >= 70) return 'text-yellow-600 bg-yellow-100';
    if (grade >= 60) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'graded': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'reviewed': return <Star className="w-4 h-4 text-blue-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            AI Grading Agent
            <Badge variant="secondary" className="ml-auto">
              OCR + Gemini
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Teacher Preferences */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Grading Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gradingStyle">Grading Style</Label>
                <Select 
                  value={teacherPreferences.gradingStyle} 
                  onValueChange={(value: any) => setTeacherPreferences(prev => ({ ...prev, gradingStyle: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="detailed">Detailed</SelectItem>
                    <SelectItem value="concise">Concise</SelectItem>
                    <SelectItem value="encouraging">Encouraging</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedbackTone">Feedback Tone</Label>
                <Select 
                  value={teacherPreferences.feedbackTone} 
                  onValueChange={(value: any) => setTeacherPreferences(prev => ({ ...prev, feedbackTone: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="constructive">Constructive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rubricFocus">Rubric Focus</Label>
                <Select 
                  value={teacherPreferences.rubricFocus} 
                  onValueChange={(value: any) => setTeacherPreferences(prev => ({ ...prev, rubricFocus: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="content">Content</SelectItem>
                    <SelectItem value="presentation">Presentation</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={teacherPreferences.autoGrade}
                    onChange={(e) => setTeacherPreferences(prev => ({ ...prev, autoGrade: e.target.checked }))}
                    className="rounded"
                  />
                  Auto-grade assignments
                </Label>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Upload Assignment</h3>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="space-y-4">
                <div className="flex justify-center">
                  <Upload className="w-12 h-12 text-gray-400" />
                </div>
                <div>
                  <p className="text-lg font-medium">Upload PDF or Image</p>
                  <p className="text-sm text-gray-500">
                    Drag and drop or click to select a file
                  </p>
                </div>
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Select File
                </Button>
                {selectedFile && (
                  <div className="mt-4">
                    <p className="text-sm text-green-600">
                      Selected: {selectedFile.name}
                    </p>
                    <Button 
                      onClick={gradeAssignment}
                      disabled={loading}
                      className="mt-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Grading...
                        </>
                      ) : (
                        <>
                          <Brain className="w-4 h-4 mr-2" />
                          Grade with AI
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Current Assignment */}
          {currentAssignment && (
            <Card className="border-2 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Recently Graded Assignment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Student</Label>
                    <p className="font-medium">{currentAssignment.studentName}</p>
                  </div>
                  <div>
                    <Label>Subject</Label>
                    <p className="font-medium">{currentAssignment.subject}</p>
                  </div>
                  <div>
                    <Label>Grade</Label>
                    <Badge className={getGradeColor(currentAssignment.grade)}>
                      {currentAssignment.grade}%
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label>AI Insights</Label>
                  <p className="text-sm text-gray-600 mt-1">{currentAssignment.aiInsights}</p>
                </div>

                <div>
                  <Label>Feedback</Label>
                  <Textarea
                    value={currentAssignment.feedback}
                    onChange={(e) => setCurrentAssignment(prev => prev ? { ...prev, feedback: e.target.value } : null)}
                    rows={3}
                    className="mt-1"
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => generateFeedback(currentAssignment.id)}
                    disabled={loading}
                    size="sm"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Regenerate Feedback
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download Report
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share with Student
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Graded Assignments List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Graded Assignments</h3>
            {gradedAssignments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No assignments graded yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {gradedAssignments.map((assignment) => (
                  <Card key={assignment.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(assignment.status)}
                          <div>
                            <h4 className="font-medium">{assignment.studentName}</h4>
                            <p className="text-sm text-gray-600">
                              {assignment.subject} - {assignment.assignmentTitle}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getGradeColor(assignment.grade)}>
                            {assignment.grade}%
                          </Badge>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1">
              <MessageSquare className="w-4 h-4 mr-2" />
              Bulk Feedback
            </Button>
            <Button variant="outline" className="flex-1">
              <Star className="w-4 h-4 mr-2" />
              Grade Analytics
            </Button>
            <Button variant="outline" className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Export Grades
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GradingAgent; 