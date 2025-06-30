import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, User, Mail, Calendar, FileText, TrendingDown } from "lucide-react";

interface Student {
  id: number;
  name: string;
  issue: string;
  performance: string;
  severity?: "high" | "medium" | "low";
  avatar?: string;
}

interface StudentsAttentionProps {
  students: Student[];
}

export default function StudentsAttention({ students }: StudentsAttentionProps) {
  const defaultStudents: Student[] = [
    {
      id: 1,
      name: "Emma Thompson",
      issue: "Struggling with quadratic equations",
      performance: "Grade dropped 15% this week",
      severity: "high"
    },
    {
      id: 2,
      name: "Marcus Williams", 
      issue: "Low assignment completion rate",
      performance: "Missing 3 assignments",
      severity: "medium"
    },
    {
      id: 3,
      name: "Sofia Rodriguez",
      issue: "Frequent absences affecting progress",
      performance: "Missed 4 classes this month",
      severity: "high"
    },
    {
      id: 4,
      name: "James Chen",
      issue: "Difficulty with problem-solving approach",
      performance: "Needs additional support",
      severity: "medium"
    },
    {
      id: 5,
      name: "Aisha Patel",
      issue: "Test anxiety impacting performance",
      performance: "Scored 20% below class average",
      severity: "high"
    },
    {
      id: 6,
      name: "David Kim",
      issue: "Disengaged during group activities",
      performance: "Participation dropped significantly",
      severity: "medium"
    },
    {
      id: 7,
      name: "Maya Johnson",
      issue: "Reading comprehension challenges",
      performance: "Struggling with complex texts",
      severity: "high"
    },
    {
      id: 8,
      name: "Lucas Martinez",
      issue: "Math foundation gaps",
      performance: "Basic operations need review",
      severity: "medium"
    },
    {
      id: 9,
      name: "Zoe Anderson",
      issue: "Time management issues",
      performance: "Consistently late with assignments",
      severity: "low"
    },
    {
      id: 10,
      name: "Ethan Brown",
      issue: "Social anxiety affecting participation",
      performance: "Avoids class discussions",
      severity: "medium"
    },
    {
      id: 11,
      name: "Isabella Garcia",
      issue: "English language barriers",
      performance: "Difficulty with academic vocabulary",
      severity: "high"
    },
    {
      id: 12,
      name: "Noah Wilson",
      issue: "Attention span concerns",
      performance: "Frequently distracted in class",
      severity: "medium"
    }
  ];

  const studentsToShow = students.length > 0 ? students : defaultStudents;

  const getSeverityColor = (severity: string = "medium") => {
    switch (severity) {
      case "high": return "red";
      case "medium": return "yellow";
      case "low": return "blue";
      default: return "yellow";
    }
  };

  const getSeverityIcon = (severity: string = "medium") => {
    switch (severity) {
      case "high": return AlertTriangle;
      case "medium": return TrendingDown;
      case "low": return AlertTriangle;
      default: return AlertTriangle;
    }
  };

  const getActionButtons = (student: Student) => (
    <div className="flex gap-2 flex-wrap">
      <Button 
        size="sm" 
        className="bg-edu-blue hover:bg-edu-blue/90 text-white text-xs px-3 py-1"
        title="Send message to parent"
      >
        <Mail className="w-3 h-3 mr-1" />
        Message Parent
      </Button>
      <Button 
        size="sm" 
        className="bg-edu-green hover:bg-edu-green/90 text-white text-xs px-3 py-1"
        title="Create personalized support plan"
      >
        <FileText className="w-3 h-3 mr-1" />
        Support Plan
      </Button>
      {student.severity === "high" && (
        <Button 
          size="sm" 
          className="bg-edu-purple hover:bg-edu-purple/90 text-white text-xs px-3 py-1"
          title="Schedule meeting"
        >
          <Calendar className="w-3 h-3 mr-1" />
          Meet
        </Button>
      )}
    </div>
  );

  return (
    <Card className="edu-card">
      <CardHeader>
        <CardTitle className="flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
          Students Requiring Attention
          <Badge variant="outline" className="ml-2 text-xs">
            {studentsToShow.filter(s => s.severity === "high").length} High Priority
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {studentsToShow.map((student) => {
            const color = getSeverityColor(student.severity);
            const IconComponent = getSeverityIcon(student.severity);
            
            return (
              <div 
                key={student.id}
                className={`flex items-start justify-between p-4 bg-${color}-50 rounded-lg border border-${color}-100 transition-all hover:shadow-sm`}
              >
                <div className="flex items-start flex-1">
                  <div className={`bg-${color}-100 w-12 h-12 rounded-full flex items-center justify-center mr-4 flex-shrink-0`}>
                    <User className={`w-6 h-6 text-${color}-600`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-800">{student.name}</h3>
                      <Badge 
                        variant="outline" 
                        className={`text-xs bg-${color}-100 text-${color}-700 border-${color}-200`}
                      >
                        {student.severity?.toUpperCase() || "MEDIUM"} PRIORITY
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-1">{student.issue}</p>
                    <div className="flex items-center gap-1">
                      <IconComponent className={`w-4 h-4 text-${color}-500`} />
                      <p className={`text-xs text-${color}-600 font-medium`}>{student.performance}</p>
                    </div>
                  </div>
                </div>
                <div className="ml-4 flex-shrink-0">
                  {getActionButtons(student)}
                </div>
              </div>
            );
          })}
        </div>
        
        {studentsToShow.length === 0 && (
          <div className="text-center py-8">
            <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No students requiring immediate attention</p>
            <p className="text-sm text-slate-400">Great job keeping your class on track!</p>
          </div>
        )}
        
        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">
              Total students needing support: <span className="font-semibold">{studentsToShow.length}</span>
            </span>
            <Button variant="ghost" className="text-edu-blue hover:underline text-sm p-0">
              View All Student Analytics
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
