import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ClassOverview from "@/components/teacher/ClassOverview";
import AICreator from "@/components/teacher/AICreator";
import StudentsAttention from "@/components/teacher/StudentsAttention";
import { Book, FileText, HelpCircle, PenTool, Calendar, Bell, Plus } from "lucide-react";

export default function TeacherPortal() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["/api/teacher/2/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-edu-green mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    {
      icon: Book,
      title: "Create Lesson",
      description: "AI-powered lesson builder",
      color: "edu-blue",
      action: "lesson"
    },
    {
      icon: FileText,
      title: "Create Assignment", 
      description: "Generate custom assignments",
      color: "edu-green",
      action: "assignment"
    },
    {
      icon: HelpCircle,
      title: "Create Quiz",
      description: "Build interactive quizzes",
      color: "edu-orange",
      action: "quiz"
    },
    {
      icon: PenTool,
      title: "Grade & Feedback",
      description: "AI-assisted grading",
      color: "edu-purple",
      action: "grading"
    }
  ];

  const todaysSchedule = [
    { subject: "Algebra I", period: "Period 1", time: "8:00 AM", color: "blue" },
    { subject: "Geometry", period: "Period 3", time: "10:00 AM", color: "green" },
    { subject: "Faculty Meeting", period: "Conference Room", time: "2:00 PM", color: "orange" }
  ];

  const recentActivity = [
    { icon: "check", text: "Quiz #3 graded automatically", time: "2 hours ago", color: "green" },
    { icon: "bell", text: "Parent conference request", time: "4 hours ago", color: "blue" },
    { icon: "plus", text: "New lesson plan created", time: "Yesterday", color: "edu-green" }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Teacher Header */}
        <div className="edu-gradient-green rounded-2xl text-white p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome, Ms. Johnson! 👩‍🏫</h1>
              <p className="text-green-100">Manage your classes and track student progress</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-white/20 rounded-lg p-3">
                <p className="text-2xl font-bold">{dashboard?.stats?.totalStudents || 127}</p>
                <p className="text-xs text-green-100">Total Students</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3">
                <p className="text-2xl font-bold">{dashboard?.stats?.activeClasses || 5}</p>
                <p className="text-xs text-green-100">Active Classes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <AICreator key={index} type={action.action}>
                <Card className="edu-card edu-card-hover p-6 cursor-pointer text-center">
                  <CardContent className="p-0">
                    <IconComponent className={`w-8 h-8 text-${action.color} mx-auto mb-3`} />
                    <h3 className="font-semibold text-slate-800 mb-1">{action.title}</h3>
                    <p className="text-sm text-slate-600">{action.description}</p>
                  </CardContent>
                </Card>
              </AICreator>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <ClassOverview dashboard={dashboard} />
            <StudentsAttention students={dashboard?.studentsNeedingHelp || []} />
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Calendar */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Today's Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  {todaysSchedule.map((item, index) => (
                    <div key={index} className={`flex items-center justify-between p-3 bg-${item.color}-50 rounded-lg`}>
                      <div>
                        <p className="font-semibold text-slate-800">{item.subject}</p>
                        <p className="text-sm text-slate-600">{item.period}</p>
                      </div>
                      <p className={`text-sm text-${item.color}-600 font-medium`}>{item.time}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3 text-sm">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start">
                      <div className={`w-2 h-2 bg-${activity.color} rounded-full mt-2 mr-3 flex-shrink-0`} />
                      <div>
                        <p className="text-slate-800">{activity.text}</p>
                        <p className="text-slate-500 text-xs">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">This Week</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Assignments Created</span>
                    <span className="font-semibold text-slate-800">{dashboard?.stats?.weeklyStats?.assignments || 12}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Feedback Given</span>
                    <span className="font-semibold text-slate-800">{dashboard?.stats?.weeklyStats?.feedback || 47}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Students Helped</span>
                    <span className="font-semibold text-slate-800">{dashboard?.stats?.weeklyStats?.helped || 23}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
