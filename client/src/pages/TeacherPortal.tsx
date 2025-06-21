import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ClassOverview from "@/components/teacher/ClassOverview";
import AICreator from "@/components/teacher/AICreator";
import StudentsAttention from "@/components/teacher/StudentsAttention";
import ContentLibrary from "@/components/teacher/ContentLibrary";
import ClassManagement from "@/components/teacher/ClassManagement";
import AIInteractionTracker from "@/components/teacher/AIInteractionTracker";
import { useAuth } from "@/contexts/AuthContext";
import { Book, FileText, HelpCircle, PenTool, Calendar, Bell, Plus, Users, AlertTriangle, Clock, BarChart3, Menu, X, LogOut, MessageSquare } from "lucide-react";

export default function TeacherPortal() {
  const [activeSection, setActiveSection] = useState("content-creation");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["/api/teacher/2/dashboard"],
  });

  const sidebarItems = [
    {
      id: "content-creation",
      label: "AI Content Creator",
      icon: PenTool,
      badge: "AI"
    },
    {
      id: "content-library", 
      label: "Content Library",
      icon: FileText,
      badge: null
    },
    {
      id: "class-management",
      label: "Class Management", 
      icon: Users,
      badge: null
    },
    {
      id: "class-overview",
      label: "Class Overview",
      icon: BarChart3,
      badge: "127"
    },
    {
      id: "students-attention",
      label: "Students Requiring Attention",
      icon: AlertTriangle,
      badge: "2"
    },
    {
      id: "schedule",
      label: "Today's Schedule",
      icon: Clock,
      badge: null
    },
    {
      id: "recent-activity",
      label: "Recent Activity",
      icon: Bell,
      badge: "12"
    },
    {
      id: "ai-interactions",
      label: "Student AI Questions",
      icon: MessageSquare,
      badge: null
    },
    {
      id: "this-week",
      label: "This Week",
      icon: BarChart3,
      badge: null
    }
  ];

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

  const renderContent = () => {
    switch (activeSection) {
      case "content-creation":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">AI Content Creation</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {quickActions.map((action, index) => (
                <AICreator key={index} type={action.action}>
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <div className={`w-12 h-12 rounded-lg bg-${action.color} flex items-center justify-center mr-4`}>
                          <action.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">{action.title}</h3>
                          <p className="text-sm text-slate-600">{action.description}</p>
                        </div>
                      </div>
                      <Button className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Create with AI
                      </Button>
                    </CardContent>
                  </Card>
                </AICreator>
              ))}
            </div>
          </div>
        );
      case "content-library":
        return <ContentLibrary />;
      case "class-management":
        return <ClassManagement />;
      case "class-overview":
        return <ClassOverview dashboard={dashboard || {}} />;
      case "attention-monitoring":
        return <StudentsAttention students={[]} />;
      case "schedule":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Today's Schedule</h2>
            <div className="space-y-4">
              {todaysSchedule.map((item, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full bg-${item.color}-500 mr-3`}></div>
                        <div>
                          <h3 className="font-semibold">{item.subject}</h3>
                          <p className="text-sm text-slate-600">{item.period}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium">{item.time}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      case "recent-activity":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Recent Activity</h2>
            <div className="space-y-3">
              {recentActivity.map((activity, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full bg-${activity.color}-100 flex items-center justify-center mr-3`}>
                        <Bell className="w-4 h-4 text-slate-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.text}</p>
                        <p className="text-xs text-slate-500">{activity.time}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      case "ai-interactions":
        return <AIInteractionTracker />;
      case "this-week":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">This Week Summary</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-edu-blue mb-2">12</div>
                  <p className="text-slate-600">Assignments Created</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-edu-green mb-2">47</div>
                  <p className="text-slate-600">Feedback Given</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-edu-orange mb-2">23</div>
                  <p className="text-slate-600">Students Helped</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transition-transform duration-300 ease-in-out`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-3">
              <div className="bg-edu-green text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </div>
              <div>
                <h2 className="font-bold text-lg">{user?.firstName} {user?.lastName}</h2>
                <p className="text-sm text-slate-600">Teacher Portal</p>
                {user?.teachingSubjects && user.teachingSubjects.length > 0 && (
                  <p className="text-xs text-slate-500">{user.teachingSubjects.join(', ')}</p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <nav className="p-4 space-y-2 flex-1">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                    activeSection === item.id
                      ? 'bg-edu-blue text-white'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="flex items-center">
                    <IconComponent className="w-5 h-5 mr-3" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && (
                    <Badge variant={activeSection === item.id ? "secondary" : "outline"} className="text-xs">
                      {item.badge}
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => logout()}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className="w-4 h-4" />
          </Button>
          <h1 className="text-lg font-semibold">Teacher Portal</h1>
          <div></div>
        </div>

        <div className="p-6">
          {/* Teacher Header */}
          <div className="edu-gradient-green rounded-2xl text-white p-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">Welcome, {user?.firstName} {user?.lastName}!</h1>
                <p className="text-green-100">Manage your classes and track student progress</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-2xl font-bold">127</p>
                  <p className="text-xs text-green-100">Total Students</p>
                </div>
                <div className="bg-white/20 rounded-lg p-3">
                  <p className="text-2xl font-bold">5</p>
                  <p className="text-xs text-green-100">Active Classes</p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
