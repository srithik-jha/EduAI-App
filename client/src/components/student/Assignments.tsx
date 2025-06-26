import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Assignment } from "@shared/schema";
import { Clock, FileText } from "lucide-react";

interface AssignmentsProps {
  assignments: Assignment[];
}

export default function Assignments({ assignments }: AssignmentsProps) {
  const startAssignment = (assignmentId: number, title: string) => {
    console.log("Starting assignment:", title);
    // TODO: Navigate to assignment page or open assignment modal
    // For now, just log the action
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
                    onClick={() => startAssignment(assignment.id, assignment.title)}
                  >
                    {assignment.status === "pending" ? "Start Now" : "Continue"}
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
                    onClick={() => startAssignment(1, "Math Homework #5")}
                  >
                    Start Now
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
                    onClick={() => {
                      console.log("Continuing Science Lab Report");
                      // Navigate to assignment
                    }}
                  >
                    Continue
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
