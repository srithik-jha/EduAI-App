import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Assignment } from "@shared/schema";
import { Clock, FileText, BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

interface AssignmentsProps {
  assignments: Assignment[];
}

export default function Assignments({ assignments }: AssignmentsProps) {
  const { user } = useAuth();

  // Get student's enrolled classes
  const { data: studentClasses, isLoading: classesLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "classes"],
    enabled: !!user?.id
  });

  // Get student's actual assignments from enrolled classes
  const { data: studentAssignments, isLoading: assignmentsLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "assignments"],
    enabled: !!user?.id
  });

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

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case 'Mathematics': return 'bg-blue-500';
      case 'Science': return 'bg-green-500';
      case 'English': return 'bg-purple-500';
      case 'History': return 'bg-orange-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <Card className="edu-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-bold text-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Assignments
          </div>
        </CardTitle>
        <Button variant="ghost" className="text-edu-blue hover:underline">
          View All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {assignmentsLoading ? (
            <div className="space-y-3">
              <div className="h-16 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-16 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-16 bg-slate-200 rounded animate-pulse"></div>
            </div>
          ) : studentAssignments && Array.isArray(studentAssignments) && studentAssignments.length > 0 ? (
            (studentAssignments as any[]).map((assignment: any) => {
              const color = getSeverityColor(assignment.dueDate);
              const classInfo = studentClasses && Array.isArray(studentClasses) 
                ? (studentClasses as any[]).find((c: any) => c.id === assignment.classId)
                : null;
              const dueText = formatDueDate(assignment.dueDate);
            
              return (
                <div 
                  key={assignment.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      color === 'red' ? 'bg-red-500' :
                      color === 'yellow' ? 'bg-yellow-500' : 'bg-green-500'
                    }`} />
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${
                      classInfo ? getSubjectColor(classInfo.subject) : 'bg-slate-500'
                    }`}>
                      {classInfo?.subject?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{assignment.title}</h3>
                      <p className="text-sm text-slate-600">
                        {classInfo?.name || assignment.subject} • {assignment.description}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${
                      color === 'red' ? 'text-red-600' :
                      color === 'yellow' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {dueText}
                    </p>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="text-xs text-edu-blue hover:underline p-0 mt-1"
                      onClick={() => {
                        console.log("Starting assignment:", assignment.title);
                      }}
                    >
                      {assignment.status === "pending" ? "Start Now" : "Continue"}
                    </Button>
                  </div>
                </div>
              );
            })
          ) : (
            <Card className="edu-card">
              <CardContent className="p-8 text-center">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">No Assignments Yet</h3>
                <p className="text-slate-600 mb-4">
                  Join a class to see assignments from your teachers.
                </p>
                <Button variant="outline">Join a Class</Button>
              </CardContent>
            </Card>
          )}
        </div>
      </CardContent>
    </Card>
  );
}