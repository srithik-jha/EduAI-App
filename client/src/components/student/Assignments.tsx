import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Assignment } from "@shared/schema";
import { Clock, FileText, Brain, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import AssignmentViewer from "./AssignmentViewer";

interface AssignmentsProps {
  assignments: Assignment[];
}

export default function Assignments({ assignments }: AssignmentsProps) {
  const [generatingAssignment, setGeneratingAssignment] = useState<number | null>(null);
  const [generatedAssignment, setGeneratedAssignment] = useState<any>(null);
  const [showAssignmentViewer, setShowAssignmentViewer] = useState(false);
  const { toast } = useToast();

  const generateAssignmentMutation = useMutation({
    mutationFn: async (data: { assignmentId: number; title: string; subject: string; description: string }) => {
      console.log("Sending assignment generation request:", data);
      const response = await apiRequest("POST", "/api/ai/generate-assignment", data);
      console.log("Received assignment response:", response);
      return response;
    },
    onSuccess: (data, variables) => {
      console.log("Assignment generation successful:", data);
      if (data && data.questions && data.questions.length > 0) {
        toast({
          title: "Assignment Generated!",
          description: `Your ${variables.title} assignment is ready with ${data.questions.length} questions.`
        });
        setGeneratedAssignment(data);
        setShowAssignmentViewer(true);
      } else {
        console.error("Invalid assignment data received:", data);
        toast({
          title: "Generation Error",
          description: "Assignment was generated but contains no questions. Please try again.",
          variant: "destructive"
        });
      }
      setGeneratingAssignment(null);
    },
    onError: (error) => {
      console.error("Assignment generation error:", error);
      toast({
        title: "Generation Failed",
        description: "Could not generate assignment. Please try again.",
        variant: "destructive"
      });
      setGeneratingAssignment(null);
    }
  });

  const startAssignment = async (assignmentId: number, title: string, subject?: string, description?: string) => {
    console.log("Starting assignment:", title);
    setGeneratingAssignment(assignmentId);
    
    // Use the assignment data or fallback to mock data
    const assignmentData = {
      assignmentId,
      title,
      subject: subject || "Mathematics",
      description: description || "Practice problems to test your understanding"
    };

    toast({
      title: "Generating Assignment...",
      description: "AI is creating personalized questions for you."
    });

    generateAssignmentMutation.mutate(assignmentData);
  };

  const formatDueDate = (date: Date) => {
    const now = new Date();
    const due = new Date(date);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    if (diffDays > 1) return `Due in ${diffDays} days`;
    return "Overdue";
  };

  const getSeverityColor = (date: Date) => {
    const now = new Date();
    const due = new Date(date);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return "red";
    if (diffDays === 1) return "red";
    if (diffDays <= 3) return "yellow";
    return "green";
  };

  const handleBackToAssignments = () => {
    setShowAssignmentViewer(false);
    setGeneratedAssignment(null);
  };

  const startAssignment = async (assignmentId: number, title: string, subject?: string, description?: string) => {
    setGeneratingAssignment(assignmentId);
    
    // Use the assignment data or fallback to mock data
    const assignmentData = {
      assignmentId,
      title,
      subject: subject || "Mathematics",
      description: description || "Practice problems to test your understanding"
    };

    toast({
      title: "Generating Assignment...",
      description: "AI is creating personalized questions for you."
    });

    generateAssignmentMutation.mutate(assignmentData);
  };

  const formatDueDate = (date: Date) => {
    const now = new Date();
    const due = new Date(date);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    if (diffDays > 1) return `Due in ${diffDays} days`;
    return "Overdue";
  };

  const getSeverityColor = (date: Date) => {
    const now = new Date();
    const due = new Date(date);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return "red";
    if (diffDays === 1) return "red";
    if (diffDays <= 3) return "yellow";
    return "green";
  };

  const handleBackToAssignments = () => {
    setShowAssignmentViewer(false);
    setGeneratedAssignment(null);
  };

  // Show assignment viewer if we have a generated assignment
  if (showAssignmentViewer && generatedAssignment) {
    return (
      <AssignmentViewer 
        assignment={generatedAssignment} 
        onBack={handleBackToAssignments}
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
          {assignments.length > 0 ? assignments.map((assignment) => {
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
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-xs text-edu-blue hover:underline p-0"
                    onClick={() => startAssignment(assignment.id, assignment.title, assignment.subject, assignment.description)}
                    disabled={generatingAssignment === assignment.id}
                  >
                    {generatingAssignment === assignment.id ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        {assignment.status === "pending" ? (
                          <>
                            <Brain className="w-3 h-3 mr-1" />
                            Start Now
                          </>
                        ) : "Continue"}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          }) : (
            <>
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                <div className="flex items-center">
                  <div className="bg-red-500 w-3 h-3 rounded-full mr-3" />
                  <div>
                    <h3 className="font-semibold text-slate-800">Math Homework #5</h3>
                    <p className="text-sm text-slate-600">Algebra - Linear Equations</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-red-600">Due Tomorrow</p>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-xs text-edu-blue hover:underline p-0"
                    onClick={() => startAssignment(1, "Math Homework #5", "Mathematics", "Linear Equations")}
                    disabled={generatingAssignment === 1}
                  >
                    {generatingAssignment === 1 ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Brain className="w-3 h-3 mr-1" />
                        Start Now
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                <div className="flex items-center">
                  <div className="bg-yellow-500 w-3 h-3 rounded-full mr-3" />
                  <div>
                    <h3 className="font-semibold text-slate-800">Science Lab Report</h3>
                    <p className="text-sm text-slate-600">Biology - Cell Structure</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-yellow-600">Due in 3 days</p>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-xs text-edu-blue hover:underline p-0"
                    onClick={() => startAssignment(2, "Science Lab Report", "Biology", "Cell Structure")}
                    disabled={generatingAssignment === 2}
                  >
                    {generatingAssignment === 2 ? (
                      <>
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
