import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Brain, Loader2, Calendar, Clock, CheckCircle, Eye, Play, RotateCcw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import AssignmentViewer from "./AssignmentViewer";

interface Assignment {
  id: number;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  status: string;
  grade?: number;
  completed: boolean;
}

interface AssignmentsProps {
  assignments?: Assignment[];
}

export default function Assignments({ assignments: propAssignments }: AssignmentsProps) {
  const { user } = useAuth();
  const [generatingAssignment, setGeneratingAssignment] = useState<number | null>(null);
  const [generatedAssignment, setGeneratedAssignment] = useState<any>(null);
  const [showAssignmentViewer, setShowAssignmentViewer] = useState(false);
  const [viewerMode, setViewerMode] = useState<'review' | 'start' | 'continue'>('start');
  const [existingAnswers, setExistingAnswers] = useState<Record<string, string>>({});

  // Fetch assignments from backend if not provided as props
  const { data: fetchedAssignments, isLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "assignments"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/student/${user?.id}/assignments`);
      return response as unknown as { success: boolean; assignments: Assignment[] };
    },
    enabled: !!user?.id && !propAssignments,
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const assignments = propAssignments || fetchedAssignments?.assignments || [];

  const getSeverityColor = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return "red";
    if (diffDays <= 1) return "red";
    if (diffDays <= 3) return "yellow";
    return "green";
  };

  const formatDueDate = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return "Overdue";
    if (diffDays === 0) return "Due Today";
    if (diffDays === 1) return "Due Tomorrow";
    if (diffDays <= 7) return `Due in ${diffDays} days`;
    return due.toLocaleDateString();
  };

  const startAssignment = async (assignmentId: number, title: string, subject?: string, description?: string, mode: 'review' | 'start' | 'continue' = 'start') => {
    setGeneratingAssignment(assignmentId);
    setViewerMode(mode);
    
    try {
      // Simulate assignment generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, you'd call an API to generate the assignment content
      console.log(`Starting assignment: ${title} in ${mode} mode`);
      
      // For demo purposes, create a sample assignment
      const sampleAssignment = {
        title: title,
        subject: subject || 'General',
        description: description || 'Complete this assignment to earn points and improve your skills.',
        questions: [
          {
            id: '1',
            question: 'What is the capital of France?',
            type: 'multiple-choice' as const,
            options: ['London', 'Berlin', 'Paris', 'Madrid'],
            correctAnswer: '2',
            points: 10,
            explanation: 'Paris is the capital and largest city of France.',
            difficulty: 'easy' as const,
            source: 'Geography textbook'
          },
          {
            id: '2',
            question: 'The Earth revolves around the Sun.',
            type: 'true-false' as const,
            correctAnswer: '0',
            points: 5,
            explanation: 'This is true. The Earth orbits around the Sun in an elliptical path.',
            difficulty: 'easy' as const,
            source: 'Science curriculum'
          },
          {
            id: '3',
            question: 'Explain the process of photosynthesis in your own words.',
            type: 'essay' as const,
            points: 15,
            explanation: 'Photosynthesis is the process by which plants convert light energy into chemical energy.',
            difficulty: 'medium' as const,
            source: 'Biology textbook'
          }
        ],
        totalPoints: 30,
        estimatedTime: '20 min',
        instructions: 'Read each question carefully and provide your best answer.'
      };
      
      setGeneratedAssignment(sampleAssignment);
      setShowAssignmentViewer(true);
      
    } catch (error) {
      console.error("Error starting assignment:", error);
    } finally {
      setGeneratingAssignment(null);
    }
  };

  const handleBackToAssignments = () => {
    setShowAssignmentViewer(false);
    setGeneratedAssignment(null);
    setViewerMode('start');
    setExistingAnswers({});
  };

  if (isLoading) {
    return (
      <Card className="edu-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <p className="text-slate-500">Loading assignments...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show assignment viewer if we have a generated assignment
  if (showAssignmentViewer && generatedAssignment) {
    return (
      <AssignmentViewer 
        assignment={generatedAssignment} 
        onBack={handleBackToAssignments}
        mode={viewerMode}
        existingAnswers={existingAnswers}
      />
    );
  }

  return (
    <Card className="edu-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          Upcoming Assignments
        </CardTitle>
        <Button variant="ghost" className="text-edu-blue hover:underline">
          View All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {assignments.length > 0 ? assignments.map((assignment: Assignment) => {
            const color = getSeverityColor(assignment.dueDate);
            const dueText = formatDueDate(assignment.dueDate);
            
            return (
              <div 
                key={assignment.id}
                className={`flex items-center justify-between p-4 bg-${color}-50 rounded-lg border border-${color}-100`}
              >
                <div className="flex items-center">
                  <div className={`bg-${color}-500 w-3 h-3 rounded-full mr-3`} />
                  <div>
                    <h3 className="font-semibold text-slate-800">{assignment.title}</h3>
                    <p className="text-sm text-slate-600">{assignment.subject} - {assignment.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold text-${color}-600`}>{dueText}</p>
                  <div className="flex gap-2 mt-2">
                    {assignment.completed ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-xs text-green-600 hover:text-green-700"
                        onClick={() => startAssignment(assignment.id, assignment.title, assignment.subject, assignment.description, 'review')}
                        disabled={generatingAssignment === assignment.id}
                      >
                        {generatingAssignment === assignment.id ? (
                          <>
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3 mr-1" />
                            Review
                          </>
                        )}
                      </Button>
                    ) : assignment.status === "pending" ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-xs text-blue-600 hover:text-blue-700"
                        onClick={() => startAssignment(assignment.id, assignment.title, assignment.subject, assignment.description, 'start')}
                        disabled={generatingAssignment === assignment.id}
                      >
                        {generatingAssignment === assignment.id ? (
                          <>
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 mr-1" />
                            Start
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-xs text-orange-600 hover:text-orange-700"
                        onClick={() => startAssignment(assignment.id, assignment.title, assignment.subject, assignment.description, 'continue')}
                        disabled={generatingAssignment === assignment.id}
                      >
                        {generatingAssignment === assignment.id ? (
                          <>
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Continue
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-500">No assignments due at the moment!</p>
              <p className="text-sm text-slate-400">Check back later for new assignments.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
