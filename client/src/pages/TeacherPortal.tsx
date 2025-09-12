import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ClassOverview from "@/components/teacher/ClassOverview";
import AICreator from "@/components/teacher/AICreator";
import StudentsAttention from "@/components/teacher/StudentsAttention";
import ContentLibrary from "@/components/teacher/ContentLibrary";
import ClassManagement from "@/components/teacher/ClassManagement";
import AIInteractionTracker from "@/components/teacher/AIInteractionTracker";
import GradeAndFeedbackSection from "@/components/teacher/GradeAndFeedbackSection";
import HelpRequests from "@/components/teacher/HelpRequests";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Book, FileText, HelpCircle, PenTool, Calendar, Bell, Plus, Users, AlertTriangle, Clock, BarChart3, Menu, X, LogOut, MessageSquare, Brain, Heart, Coins, Settings, Send, Target, TrendingUp, Activity, RefreshCw, CheckCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import LessonPlanningAgent from "@/components/AgenticAI/LessonPlanningAgent";
import GradingAssistantAgent from "@/components/AgenticAI/GradingAssistantAgent";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";
import { Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

interface DashboardStats {
  totalStudents: number;
  activeClasses: number;
  pendingAssignments: number;
  studentsNeedingAttention: number;
  recentActivity: number;
  averageGrade: number;
  attendanceRate: number;
  aiInteractions: number;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  targetAudience: 'students' | 'parents' | 'both';
  classId?: string;
  priority: 'low' | 'medium' | 'high';
  scheduledFor?: string;
  createdAt: string;
  status: 'draft' | 'sent' | 'scheduled';
}

interface Class {
  id: string;
  name: string;
  subject: string;
  studentCount: number;
  averageGrade: number;
  lastActivity: string;
}

export default function TeacherPortal() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAnnouncementDialogOpen, setIsAnnouncementDialogOpen] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    targetAudience: "students" as 'students' | 'parents' | 'both',
    classId: "",
    priority: "medium" as 'low' | 'medium' | 'high',
    scheduledFor: "",
    status: "draft" as 'draft' | 'sent' | 'scheduled'
  });
  
  const [toReview, setToReview] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [showDrafts, setShowDrafts] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Real-time dashboard data with accurate numbers and live updates
  const { data: dashboard, isLoading, refetch: refetchDashboard } = useQuery({
    queryKey: ["teacher-dashboard", user?.id],
    refetchInterval: 30000, // Refresh every 30 seconds
    queryFn: async () => {
      try {
        const response = await fetch(`/api/teacher/${user?.id}/dashboard`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return null; // No mock data, let the UI handle empty state
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        return null;
      }
    }
  });

  // Fetch classes for announcement targeting with enhanced data
  const { data: classes } = useQuery({
    queryKey: ["teacher-classes", user?.id],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/teacher/${user?.id}/classes`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return []; // No mock data, let the UI handle empty state
      } catch (error) {
        console.error("Failed to fetch classes:", error);
        return [];
      }
    }
  });

  // Enhanced announcements with draft/sent/scheduled statuses
  const { data: announcements, isLoading: announcementsLoading, refetch: refetchAnnouncements } = useQuery({
    queryKey: ["teacher-announcements", user?.id],
    refetchInterval: 10000, // Refresh every 10 seconds
    queryFn: async () => {
      try {
        const response = await fetch(`/api/teacher/${user?.id}/announcements`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return []; // No mock data, let the UI handle empty state
      } catch (error) {
        console.error("Failed to fetch announcements:", error);
        return [];
      }
    }
  });

  // Enhanced announcement mutation with better error handling
  const sendAnnouncementMutation = useMutation({
    mutationFn: async (announcementData: any) => {
      try {
        const response = await fetch(`/api/teacher/${user?.id}/announcements`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(announcementData)
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to send announcement: ${errorText}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error("Announcement error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["teacher-announcements", user?.id] });
      toast({
        title: "Announcement Sent",
        description: data.message || "Your announcement has been sent successfully.",
      });
      setIsAnnouncementDialogOpen(false);
      setAnnouncementForm({
        title: "",
        content: "",
        targetAudience: "students",
        classId: "",
        priority: "medium",
        scheduledFor: "",
        status: "draft"
      });
    },
    onError: (error: any) => {
      console.error("Failed to send announcement:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send announcement. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSendAnnouncement = () => {
    if (!announcementForm.title || !announcementForm.content) {
      toast({
        title: "Missing Information",
        description: "Please fill in both title and content.",
        variant: "destructive",
      });
      return;
    }

    const newAnnouncement: Announcement = {
      id: Date.now().toString(),
      title: announcementForm.title,
      content: announcementForm.content,
      targetAudience: announcementForm.targetAudience,
      classId: announcementForm.classId || undefined,
      priority: announcementForm.priority,
      status: announcementForm.status,
      scheduledFor: announcementForm.scheduledFor || undefined,
      createdAt: new Date().toISOString()
    };

    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Announcement Created",
        description: `Announcement "${newAnnouncement.title}" has been ${newAnnouncement.status}.`,
      });
      setAnnouncementForm({
        title: "",
        content: "",
        targetAudience: "students",
        classId: "",
        priority: "medium",
        scheduledFor: "",
        status: "draft"
      });
      setIsAnnouncementDialogOpen(false);
      refetchAnnouncements();
    }, 1000);
  };

  const handleRefreshDashboard = async () => {
    setIsRefreshing(true);
    try {
      await refetchDashboard();
      toast({
        title: "Dashboard Updated",
        description: "Latest data has been loaded.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to refresh dashboard data.",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const getFriendlyMessage = (action: any) => {
    switch (action.type) {
      case "assignment_submitted":
        return `${action.student} submitted their assignment`;
      case "grade_updated":
        return `Updated grade for ${action.student}`;
      case "ai_interaction":
        return `${action.student} used AI tutor`;
      case "attendance_marked":
        return `Marked attendance for ${action.student}`;
      case "assignment_created":
        return `Created new assignment`;
      default:
        return "Activity recorded";
    }
  };

  const getScheduleMessage = (item: any) => {
    const dueDate = new Date(item.dueDate);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "Overdue";
    if (diffDays === 0) return "Due today";
    if (diffDays === 1) return "Due tomorrow";
    return `Due in ${diffDays} days`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getAudienceIcon = (audience: string) => {
    switch (audience) {
      case "students":
        return <Users className="w-4 h-4" />;
      case "parents":
        return <Users className="w-4 h-4" />;
      case "both":
        return <Users className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="space-y-6">
            {/* Dashboard Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Teacher Dashboard</h1>
                <p className="text-slate-600">Welcome back, {user?.firstName || "Teacher"}!</p>
              </div>
              <Button
                variant="outline"
                onClick={handleRefreshDashboard}
                disabled={isRefreshing}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
            
            {isLoading ? (
              <div className="text-center py-8">
                <Loader2 className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></Loader2>
                <p className="text-slate-500 mt-2">Loading dashboard...</p>
                    </div>
            ) : dashboard ? (
              <>
                {/* Stats Cards */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="edu-card">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Total Students</p>
                          <p className="text-2xl font-bold">{dashboard.stats?.totalStudents || 0}</p>
                          </div>
                        <Users className="w-8 h-8 text-blue-500" />
                          </div>
                </CardContent>
              </Card>

                  <Card className="edu-card">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Active Classes</p>
                          <p className="text-2xl font-bold">{dashboard.stats?.activeClasses || 0}</p>
                      </div>
                        <Book className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

                  <Card className="edu-card">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Pending Assignments</p>
                          <p className="text-2xl font-bold">{dashboard.stats?.pendingAssignments || 0}</p>
            </div>
                        <FileText className="w-8 h-8 text-orange-500" />
          </div>
                    </CardContent>
                  </Card>

                  <Card className="edu-card">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-600">Students Needing Attention</p>
                          <p className="text-2xl font-bold">{dashboard.stats?.studentsNeedingAttention || 0}</p>
                        </div>
                        <AlertTriangle className="w-8 h-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>
                </div>

                {/* Students Attention Section */}
                <StudentsAttention students={dashboard.studentsNeedingAttention || []} />

                {/* Recent Activity and Upcoming Deadlines */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                        {dashboard.recentActivity?.map((activity: any) => (
                          <div key={activity.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                              <p className="text-sm font-medium">{getFriendlyMessage(activity)}</p>
                              <p className="text-xs text-slate-500">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

                  <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Upcoming Deadlines
                  </CardTitle>
                </CardHeader>
                <CardContent>
                      <div className="space-y-3">
                        {dashboard.upcomingDeadlines?.map((item: any) => (
                          <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div>
                              <p className="text-sm font-medium">{item.title}</p>
                              <p className="text-xs text-slate-500">{item.class}</p>
                    </div>
                            <div className="text-right">
                              <p className="text-sm font-medium">{getScheduleMessage(item)}</p>
                              <p className="text-xs text-slate-500">{item.submissions} submissions</p>
                    </div>
                    </div>
                        ))}
                  </div>
                </CardContent>
              </Card>
                </div>

                {/* Class Performance Overview */}
                <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Class Performance Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dashboard.classes?.map((classItem: any) => (
                        <div key={classItem.id} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{classItem.name}</h4>
                            <Badge variant="outline">{classItem.studentCount} students</Badge>
                    </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Average Grade:</span>
                              <span className="font-medium">{classItem.averageGrade}%</span>
                    </div>
                            <div className="flex justify-between text-sm">
                              <span>Last Activity:</span>
                              <span className="text-slate-500">{classItem.lastActivity}</span>
                    </div>
                  </div>
                    </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-500">Failed to load dashboard data.</p>
            </div>
            )}
          </div>
        );

      case "announcements":
        return (
          <div className="space-y-6">
            {/* Announcement Dialog and Announcement List UI */}
            <Dialog open={isAnnouncementDialogOpen} onOpenChange={setIsAnnouncementDialogOpen}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Send Announcement</DialogTitle>
                  <DialogDescription>
                    Compose an announcement for your students and/or their parents.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
              <div>
                    <Label htmlFor="announcement-title">Title</Label>
                    <Input
                      id="announcement-title"
                      value={announcementForm.title}
                      onChange={e => setAnnouncementForm(f => ({ ...f, title: e.target.value }))}
                      placeholder="Enter announcement title"
                    />
            </div>
                  <div>
                    <Label htmlFor="announcement-content">Content</Label>
                    <Textarea
                      id="announcement-content"
                      value={announcementForm.content}
                      onChange={e => setAnnouncementForm(f => ({ ...f, content: e.target.value }))}
                      placeholder="Enter your announcement"
                      rows={4}
                    />
          </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Label htmlFor="announcement-class">Class</Label>
                      <Select value={announcementForm.classId} onValueChange={v => setAnnouncementForm(f => ({ ...f, classId: v }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a class" />
                        </SelectTrigger>
                        <SelectContent>
                          {classes?.map((c: any) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <Label htmlFor="announcement-audience">Audience</Label>
                      <Select value={announcementForm.targetAudience} onValueChange={v => setAnnouncementForm(f => ({ ...f, targetAudience: v as any }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose audience" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="students">Students</SelectItem>
                          <SelectItem value="parents">Parents</SelectItem>
                          <SelectItem value="both">Both</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1">
                      <Label htmlFor="announcement-priority">Priority</Label>
                      <Select value={announcementForm.priority} onValueChange={v => setAnnouncementForm(f => ({ ...f, priority: v as any }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="announcement-schedule">Schedule (optional)</Label>
                    <Input
                      id="announcement-schedule"
                      type="datetime-local"
                      value={announcementForm.scheduledFor}
                      onChange={e => setAnnouncementForm(f => ({ ...f, scheduledFor: e.target.value }))}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAnnouncementDialogOpen(false)}>
                      Cancel
                    </Button>
              <Button
                      onClick={async () => {
                        // Send announcement to backend
                        const res = await fetch(`/api/teacher/${user?.id}/announcement`, {
                          method: "POST",
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
                          },
                          body: JSON.stringify({
                            classIds: announcementForm.classId ? [announcementForm.classId] : classes?.map((c: any) => c.id),
                            title: announcementForm.title,
                            content: announcementForm.content,
                            targetAudience: announcementForm.targetAudience,
                            priority: announcementForm.priority,
                            scheduledFor: announcementForm.scheduledFor
                          })
                        });
                        if (res.ok) {
                          toast({ title: "Announcement Sent", description: "Your announcement has been sent." });
                          setAnnouncementForm({
                            title: "",
                            content: "",
                            targetAudience: "students",
                            classId: "",
                            priority: "medium",
                            scheduledFor: "",
                            status: "draft"
                          });
                          setIsAnnouncementDialogOpen(false);
                          refetchAnnouncements();
                        } else {
                          toast({ title: "Error", description: "Failed to send announcement.", variant: "destructive" });
                        }
                      }}
                      disabled={!announcementForm.title || !announcementForm.content}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Send
              </Button>
            </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Announcements Section */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Announcements
                  <Button size="sm" className="ml-auto" onClick={() => setIsAnnouncementDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-1" /> New Announcement
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
            {announcementsLoading ? (
                  <div className="text-center py-4">
                    <Loader2 className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto" />
              </div>
            ) : (
                  <div className="space-y-3">
                    {announcements?.length === 0 && <div className="text-slate-500">No announcements yet.</div>}
                    {announcements?.map((a: any) => (
                      <div key={a.id} className="flex flex-col md:flex-row md:items-center gap-2 p-3 bg-slate-50 rounded-lg border">
                          <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${a.priority === 'high' ? 'bg-red-100 text-red-700' : a.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{a.priority}</span>
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${a.status === 'sent' ? 'bg-green-100 text-green-700' : a.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{a.status}</span>
                            <span className="px-2 py-1 rounded text-xs font-semibold bg-slate-100 text-slate-700">{a.targetAudience}</span>
                            <span className="px-2 py-1 rounded text-xs font-semibold bg-slate-100 text-slate-700">{classes?.find((c: any) => c.id === a.classId)?.name || 'All Classes'}</span>
                            </div>
                          <div className="font-semibold text-lg mt-1">{a.title}</div>
                          <div className="text-slate-700 text-sm mt-1">{a.content}</div>
                          {a.scheduledFor && <div className="text-xs text-blue-500 mt-1">Scheduled for: {new Date(a.scheduledFor).toLocaleString()}</div>}
                          <div className="text-xs text-slate-400 mt-1">Created: {new Date(a.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
                            </div>
        );

      case "classes":
        return <ClassOverview dashboard={dashboard} />;

      case "assignments":
        return <ClassManagement />;

      case "grading":
        return <GradeAndFeedbackSection />;

      case "ai-tools":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">AI Tools</h1>
                <p className="text-slate-600">Advanced AI agents for teaching and grading</p>
              </div>
            </div>

            {/* AI Agents Section */}
            <div className="grid md:grid-cols-2 gap-6">
              <GradingAssistantAgent />
              <LessonPlanningAgent />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    AI Content Creator
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-3">
                    <AICreator type="lesson">
                      <Button className="w-full" variant="outline">
                        <Book className="w-4 h-4 mr-2" />
                        Create Lesson
                      </Button>
                    </AICreator>
                    <AICreator type="assignment">
                      <Button className="w-full" variant="outline">
                        <FileText className="w-4 h-4 mr-2" />
                        Create Assignment
                      </Button>
                    </AICreator>
                    <AICreator type="quiz">
                      <Button className="w-full" variant="outline">
                        <Target className="w-4 h-4 mr-2" />
                        Create Quiz
                      </Button>
                    </AICreator>
                  </div>
                </CardContent>
              </Card>

              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Content Library
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ContentLibrary />
                </CardContent>
              </Card>
            </div>

            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Student AI Interactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AIInteractionTracker />
              </CardContent>
            </Card>
          </div>
        );

      case "help-requests":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Help Requests</h1>
                <p className="text-slate-600">Manage student help requests and 1:1 sessions</p>
              </div>
            </div>
            <HelpRequests teacherId={user?.id?.toString() || ""} />
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Teacher Portal</h1>
            <p className="text-slate-600">Select a section from the sidebar to get started.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h1 className="text-xl font-bold text-slate-800">Teacher Portal</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <Button
              variant={activeSection === "dashboard" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("dashboard")}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <Button
              variant={activeSection === "announcements" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("announcements")}
            >
              <Bell className="w-4 h-4 mr-2" />
              Announcements
            </Button>
            <Button
              variant={activeSection === "classes" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("classes")}
            >
              <Book className="w-4 h-4 mr-2" />
              Classes
            </Button>
            <Button
              variant={activeSection === "assignments" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("assignments")}
            >
              <FileText className="w-4 h-4 mr-2" />
              Assignments
            </Button>
            <Button
              variant={activeSection === "grading" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("grading")}
            >
              <PenTool className="w-4 h-4 mr-2" />
              Grading
            </Button>
            <Button
              variant={activeSection === "ai-tools" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("ai-tools")}
            >
              <Brain className="w-4 h-4 mr-2" />
              AI Tools
            </Button>
            <Button
              variant={activeSection === "help-requests" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("help-requests")}
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Help Requests
            </Button>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button variant="ghost" className="w-full justify-start text-red-600" onClick={() => {}}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 relative">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white shadow-sm border-b p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="font-bold text-lg">Teacher Portal</h1>
            <div></div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </div>


    </div>
  );
}
