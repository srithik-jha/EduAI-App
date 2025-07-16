import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, Users, Bell, FileText, TrendingUp } from "lucide-react";

interface ClassData {
  id: number;
  name: string;
  subject: string;
  teacher: string;
  studentCount: number;
  assignmentCount: number;
  pendingAssignments: number;
  classCode: string;
}

export default function ClassTabs() {
  const [activeClass, setActiveClass] = useState<string>("");
  const { user } = useAuth();

  const { data: studentClasses, isLoading: classesLoading } = useQuery<ClassData[]>({
    queryKey: ["/api/student", user?.id, "classes"],
    enabled: !!user?.id,
    refetchInterval: 30000
  });

  useEffect(() => {
    if (studentClasses && studentClasses.length > 0 && !activeClass) {
      setActiveClass(studentClasses[0].id.toString());
    }
  }, [studentClasses, activeClass]);

  if (classesLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-edu-blue mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your classes...</p>
        </div>
      </div>
    );
  }

  if (!studentClasses || studentClasses.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-edu-blue" />
              No Classes Joined
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              You haven't joined any classes yet. Ask your teacher for a class code to get started!
            </p>
            <Button variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Join a Class
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">My Classes</h2>
        <Badge variant="outline" className="text-sm">
          {studentClasses.length} {studentClasses.length === 1 ? 'Class' : 'Classes'}
        </Badge>
      </div>

      <Tabs value={activeClass} onValueChange={setActiveClass} className="space-y-6">
        <TabsList className="grid w-full grid-cols-auto gap-2 overflow-x-auto">
          {studentClasses.map((classItem: ClassData) => (
            <TabsTrigger 
              key={classItem.id} 
              value={classItem.id.toString()}
              className="flex items-center gap-2 min-w-fit"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">{classItem.name}</span>
              <span className="sm:hidden">{classItem.name.split(' ')[0]}</span>
              {classItem.pendingAssignments > 0 && (
                <Badge variant="destructive" className="ml-1 text-xs">
                  {classItem.pendingAssignments}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {studentClasses.map((classItem: ClassData) => (
          <TabsContent key={classItem.id} value={classItem.id.toString()} className="space-y-6">
            <Card className="edu-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center">
                      <BookOpen className="w-5 h-5 mr-2 text-edu-blue" />
                      {classItem.name}
                    </CardTitle>
                    <p className="text-slate-600 mt-1">
                      Teacher: {classItem.teacher} • {classItem.subject}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">{classItem.classCode}</Badge>
                    <p className="text-sm text-slate-500 mt-1">
                      {classItem.studentCount} students
                    </p>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Bell className="w-5 h-5 mr-2 text-orange-500" />
                    Live Updates from Teacher
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-slate-500">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No announcements yet</p>
                    <p className="text-sm">Check back soon for updates from your teacher!</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-edu-green" />
                    Assignments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-slate-500">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No assignments for this class yet</p>
                    <p className="text-sm">Your teacher will post assignments here</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-edu-purple" />
                  Class Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-edu-blue">{classItem.assignmentCount}</div>
                    <div className="text-sm text-slate-600">Total Assignments</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-edu-green">
                      {classItem.assignmentCount > 0 
                        ? Math.round(((classItem.assignmentCount - classItem.pendingAssignments) / classItem.assignmentCount) * 100)
                        : 0}%
                    </div>
                    <div className="text-sm text-slate-600">Completion Rate</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-500">{classItem.pendingAssignments}</div>
                    <div className="text-sm text-slate-600">Pending</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
} 