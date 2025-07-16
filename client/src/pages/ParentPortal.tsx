import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AcademicProgress from "@/components/parent/AcademicProgress";
import AssignmentsLessons from "@/components/parent/AssignmentsLessons";
import RecentActivities from "@/components/parent/RecentActivities";
import WellnessOverview from "@/components/parent/WellnessOverview";
import ParentSidebar from "@/components/parent/ParentSidebar";
import AIInteractionTracker from "@/components/parent/AIInteractionTracker";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, 
  TrendingUp, 
  Trophy, 
  Mail, 
  Calendar, 
  Users,
  LogOut,
  MessageSquare,
  Bell,
  Activity,
  Brain,
  HelpCircle,
  BookOpen,
  Home,
  Target,
  Heart,
  Clock,
  UserPlus,
  Settings,
  Send,
  Phone,
  Video,
  Plus,
  CheckCircle,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Search,
  Filter,
  Download,
  Share,
  Star,
  Award,
  BookOpen as BookOpenIcon,
  GraduationCap,
  BarChart3,
  Menu,
  X,
  FileText
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import io from "socket.io-client";
import { useQuery as useReactQuery } from "@tanstack/react-query";
import React from "react"; // Added missing import for React

interface Student {
  id: string;
  name: string;
  grade: string;
  teacher: string;
  subjects: string[];
  lastActive: string;
  isLinked: boolean;
  academicProgress: number;
  attendanceRate: number;
  recentGrades: Array<{
    subject: string;
    grade: string;
    date: string;
  }>;
}

interface Teacher {
  id: string;
  name: string;
  subject: string;
  email: string;
  phone: string;
  availability: string[];
  linkedStudents: string[];
}

interface Message {
  id: string;
  from: string;
  to: string;
  subject: string;
  content: string;
  timestamp: string;
  read: boolean;
  type: 'email' | 'chat' | 'meeting';
}

interface Meeting {
  id: string;
  title: string;
  teacher: string;
  student: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

export default function ParentPortal() {
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isLinkStudentDialogOpen, setIsLinkStudentDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [meetingPurpose, setMeetingPurpose] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [alertDetailDialog, setAlertDetailDialog] = useState<{isOpen: boolean, alert: any}>({isOpen: false, alert: null});
  const [isActionPlanDialogOpen, setIsActionPlanDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");
  const socketRef = useRef<any>(null);
  const [resourceModal, setResourceModal] = useState<{open: boolean, type: string | null}>({open: false, type: null});
  const [testDialogOpen, setTestDialogOpen] = useState(false);

  // Add debugging function
  const handleResourceClick = (type: string) => {
    console.log('Resource button clicked:', type);
    setResourceModal({open: true, type});
  };

  // Mock alerts data
  const alerts = [
    { type: "assignment", message: "Math homework due tomorrow - not started", severity: "high", timestamp: "2024-01-15 10:30 AM" },
    { type: "performance", message: "Science grade improved by 12% this week", severity: "positive", timestamp: "2024-01-14 2:15 PM" },
    { type: "achievement", message: 'Earned "Math Master" badge today!', severity: "positive", timestamp: "2024-01-13 9:45 AM" }
  ];

  // Enhanced mock data with better functionality
  const mockStudents: Student[] = [
    {
      id: "1",
      name: "Emma Johnson",
      grade: "8th Grade",
      teacher: "Ms. Sarah Wilson",
      subjects: ["Math", "Science", "English", "History"],
      lastActive: new Date().toISOString(),
      isLinked: true,
      academicProgress: 87,
      attendanceRate: 94,
      recentGrades: [
        { subject: "Math", grade: "A-", date: "2024-01-15" },
        { subject: "Science", grade: "B+", date: "2024-01-12" },
        { subject: "English", grade: "A", date: "2024-01-10" }
      ]
    },
    {
      id: "2", 
      name: "Alex Johnson",
      grade: "6th Grade",
      teacher: "Mr. David Chen",
      subjects: ["Math", "Science", "English"],
      lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      isLinked: false,
      academicProgress: 92,
      attendanceRate: 98,
      recentGrades: [
        { subject: "Math", grade: "A", date: "2024-01-14" },
        { subject: "Science", grade: "A-", date: "2024-01-11" },
        { subject: "English", grade: "B+", date: "2024-01-09" }
      ]
    }
  ];

  const mockTeachers: Teacher[] = [
    { 
      id: "1", 
      name: "Ms. Sarah Wilson", 
      subject: "Mathematics", 
      email: "sarah.wilson@school.edu",
      phone: "(555) 123-4567",
      availability: ["Mon 3-4 PM", "Wed 2-3 PM", "Fri 1-2 PM"],
      linkedStudents: ["Emma Johnson"]
    },
    { 
      id: "2", 
      name: "Mr. David Chen", 
      subject: "Science", 
      email: "david.chen@school.edu",
      phone: "(555) 234-5678",
      availability: ["Tue 4-5 PM", "Thu 3-4 PM"],
      linkedStudents: ["Alex Johnson"]
    },
    {
      id: "3",
      name: "Mrs. Jennifer Davis",
      subject: "English Literature",
      email: "jennifer.davis@school.edu",
      phone: "(555) 345-6789",
      availability: ["Mon 4-5 PM", "Wed 3-4 PM"],
      linkedStudents: []
    }
  ];

  const mockMessages: Message[] = [
    {
      id: "1",
      from: "Ms. Sarah Wilson",
      to: "Parent",
      subject: "Emma's Progress Update",
      content: "Emma is doing excellent in mathematics. She has shown great improvement in algebra concepts.",
      timestamp: new Date().toISOString(),
      read: false,
      type: "email"
    },
    {
      id: "2",
      from: "Parent",
      to: "Mr. David Chen",
      subject: "Alex's Science Project",
      content: "Alex is excited about the upcoming science fair. Can you provide some guidance on his project?",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      read: true,
      type: "email"
    }
  ];

  const mockMeetings: Meeting[] = [
    {
      id: "1",
      title: "Parent-Teacher Conference",
      teacher: "Ms. Sarah Wilson",
      student: "Emma Johnson",
      date: "2024-01-25",
      time: "3:00 PM",
      status: "scheduled",
      notes: "Discuss Emma's progress in mathematics and upcoming assignments."
    },
    {
      id: "2",
      title: "Science Project Discussion",
      teacher: "Mr. David Chen",
      student: "Alex Johnson",
      date: "2024-01-28",
      time: "4:00 PM",
      status: "scheduled",
      notes: "Review Alex's science fair project and provide feedback."
    }
  ];

  // Enhanced real-time data fetching
  const { data: students, isLoading: studentsLoading, refetch: refetchStudents } = useQuery({
    queryKey: ["parent-students", user?.id],
    refetchInterval: 15000, // Refresh every 15 seconds
    queryFn: async () => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/students`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return mockStudents;
      } catch (error) {
        console.error("Failed to fetch students:", error);
        return mockStudents;
      }
    }
  });

  const { data: teachers, isLoading: teachersLoading } = useQuery({
    queryKey: ["parent-teachers", user?.id],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/teachers`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return mockTeachers;
      } catch (error) {
        console.error("Failed to fetch teachers:", error);
        return mockTeachers;
      }
    }
  });

  const { data: messages, isLoading: messagesLoading, refetch: refetchMessages } = useQuery({
    queryKey: ["parent-messages", user?.id],
    refetchInterval: 10000, // Refresh every 10 seconds
    queryFn: async () => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/messages`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return [];
      } catch (error) {
        console.error("Failed to fetch messages:", error);
        return [];
      }
    }
  });

  const { data: meetings, isLoading: meetingsLoading, refetch: refetchMeetings } = useQuery({
    queryKey: ["parent-meetings", user?.id],
    refetchInterval: 30000, // Refresh every 30 seconds
    queryFn: async () => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/meetings`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        return [];
      } catch (error) {
        console.error("Failed to fetch meetings:", error);
        return [];
      }
    }
  });

  // Enhanced message sending with better error handling
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: any) => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(messageData)
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to send message: ${errorText}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error("Message sending error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["parent-messages", user?.id] });
      toast({
        title: "Message Sent",
        description: "Your message has been sent successfully.",
      });
      setMessageSubject("");
      setMessageContent("");
      setIsMessageDialogOpen(false);
    },
    onError: (error: any) => {
      console.error("Message sending failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Enhanced meeting scheduling with better error handling
  const scheduleMeetingMutation = useMutation({
    mutationFn: async (meetingData: any) => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/meetings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(meetingData)
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to schedule meeting: ${errorText}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error("Meeting scheduling error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["parent-meetings", user?.id] });
      toast({
        title: "Meeting Scheduled",
        description: "Your meeting has been scheduled successfully.",
      });
      setMeetingPurpose("");
      setPreferredDate("");
      setPreferredTime("");
      setIsScheduleDialogOpen(false);
    },
    onError: (error: any) => {
      console.error("Meeting scheduling failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to schedule meeting. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Enhanced student-teacher linking with better error handling
  const linkStudentMutation = useMutation({
    mutationFn: async (linkData: any) => {
      try {
        const response = await fetch(`/api/parent/${user?.id}/link-student`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(linkData)
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to link student: ${errorText}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error("Student linking error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["parent-students", user?.id] });
      toast({
        title: "Student Linked",
        description: "Student has been successfully linked to your account.",
      });
      setSelectedStudent("");
      setSelectedTeacher("");
      setIsLinkStudentDialogOpen(false);
    },
    onError: (error: any) => {
      console.error("Student linking failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to link student. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSendMessage = () => {
    if (!messageSubject || !messageContent || !selectedTeacher) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const messageData = {
      subject: messageSubject,
      content: messageContent,
      teacherId: selectedTeacher,
      parentId: user?.id,
      timestamp: new Date().toISOString()
    };

    sendMessageMutation.mutate(messageData);
  };

  const handleScheduleMeeting = () => {
    if (!meetingPurpose || !preferredDate || !preferredTime || !selectedTeacher) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const meetingData = {
      purpose: meetingPurpose,
      preferredDate,
      preferredTime,
      teacherId: selectedTeacher,
      parentId: user?.id,
      status: 'scheduled',
      timestamp: new Date().toISOString()
    };

    scheduleMeetingMutation.mutate(meetingData);
  };

  const handleLinkStudent = () => {
    if (!selectedStudent || !selectedTeacher) {
      toast({
        title: "Missing Information",
        description: "Please select both student and teacher.",
        variant: "destructive",
      });
      return;
    }

    const linkData = {
      studentId: selectedStudent,
      teacherId: selectedTeacher,
      parentId: user?.id,
      timestamp: new Date().toISOString()
    };

    linkStudentMutation.mutate(linkData);
  };

  const handleSendReminder = (type: string, message: string) => {
    toast({
      title: "Reminder Sent",
      description: message,
    });
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    
    const newMessage = {
      id: Date.now().toString(),
      content: chatInput,
      sender: "parent",
      timestamp: new Date().toISOString()
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    setChatInput("");
    
    // Simulate teacher response
    setTimeout(() => {
      const responseMessage = {
        id: (Date.now() + 1).toString(),
        content: "Thank you for your message. I'll get back to you soon.",
        sender: "teacher",
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, responseMessage]);
    }, 2000);
  };

  const handleStartCall = async () => {
        toast({
      title: "Call Initiated",
      description: "Connecting to teacher...",
        });
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "academic":
        return <BookOpen className="w-4 h-4" />;
      case "attendance":
        return <Clock className="w-4 h-4" />;
      case "behavior":
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getFriendlyMessage = (type: string, severity: string) => {
    switch (type) {
      case "academic":
        return severity === "high" 
          ? "Your child may need additional academic support"
          : "Your child is making good progress";
      case "attendance":
        return severity === "high"
          ? "Your child has missed several classes"
          : "Your child has good attendance";
      case "behavior":
        return severity === "high"
          ? "There have been some behavioral concerns"
          : "Your child is behaving well in class";
      default:
        return "General update about your child";
    }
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "academic":
        return <BookOpen className="w-4 h-4" />;
      case "social":
        return <Users className="w-4 h-4" />;
      case "health":
        return <Heart className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 90) return "text-green-600";
    if (progress >= 80) return "text-blue-600";
    if (progress >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const renderMainContent = () => {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-8">
            <AcademicProgress dashboard={students || []} />
            <RecentActivities activities={[]} />
            <WellnessOverview wellness={students || []} />
          </div>
        );
      case "alerts":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Alerts & Notifications</h1>
                <p className="text-slate-600">Stay informed about your child's progress</p>
              </div>
            </div>
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Recent Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                                  <div className="space-y-4">
                    {alerts?.map((alert: any, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                        {alert.type === "assignment" && <AlertTriangle className="w-4 h-4 text-red-500 mt-1" />}
                        {alert.type === "performance" && <TrendingUp className="w-4 h-4 text-green-500 mt-1" />}
                        {alert.type === "achievement" && <Trophy className="w-4 h-4 text-yellow-500 mt-1" />}
                        <div className="flex-1">
                          <p className="text-sm font-medium">{alert.message}</p>
                          <p className="text-xs text-slate-500">{alert.timestamp}</p>
                        </div>
                        <Badge className={getAlertColor(alert.severity)}>
                          {alert.severity}
                        </Badge>
                      </div>
                    ))}
                  </div>
              </CardContent>
            </Card>
          </div>
        );
      case "achievements":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Achievements & Awards</h1>
                <p className="text-slate-600">Celebrate your child's accomplishments</p>
              </div>
            </div>
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {students?.map((student: any) => 
                    student.achievements?.map((achievement: any, index: number) => (
                      <div key={index} className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center gap-2 mb-2">
                          <Trophy className="w-5 h-5 text-yellow-600" />
                          <span className="font-semibold text-yellow-800">{achievement.title}</span>
                        </div>
                        <p className="text-sm text-yellow-700">{achievement.description}</p>
                        <p className="text-xs text-yellow-600 mt-2">{achievement.date}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case "academic":
        return <AcademicProgress dashboard={students || []} />;
      case "assignments":
        return <AssignmentsLessons />;
      case "activities":
        return <RecentActivities activities={[]} />;
      case "wellness":
        return <WellnessOverview wellness={students || []} />;
      case "communication":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Communication Center</h1>
                <p className="text-slate-600">Connect with teachers and stay informed</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Messages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {messages?.slice(0, 5).map((message: Message) => (
                      <div key={message.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                        <MessageSquare className="w-4 h-4 text-blue-500 mt-1" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">{message.subject}</p>
                            <Badge variant={message.read ? "secondary" : "default"}>
                              {message.read ? "Read" : "New"}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">{message.content.substring(0, 100)}...</p>
                          <p className="text-xs text-slate-500">{message.timestamp}</p>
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
                    Scheduled Meetings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {meetings?.slice(0, 3).map((meeting: Meeting) => (
                      <div key={meeting.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                        <Calendar className="w-4 h-4 text-green-500 mt-1" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">{meeting.title}</p>
                            <Badge className={getPriorityColor(meeting.status)}>
                              {meeting.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600">{meeting.teacher} - {meeting.student}</p>
                          <p className="text-xs text-slate-500">
                            {meeting.date} at {meeting.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case "events":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">School Events & Activities</h1>
                <p className="text-slate-600">Stay updated on school events and activities</p>
              </div>
            </div>
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Upcoming Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-blue-800">Parent-Teacher Conference</span>
                    </div>
                    <p className="text-sm text-blue-700">Annual parent-teacher conference to discuss student progress</p>
                    <p className="text-xs text-blue-600 mt-2">March 15, 2024 at 3:00 PM</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-green-600" />
                      <span className="font-semibold text-green-800">Science Fair</span>
                    </div>
                    <p className="text-sm text-green-700">Annual science fair showcasing student projects</p>
                    <p className="text-xs text-green-600 mt-2">April 20, 2024 at 6:00 PM</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case "ai-interactions":
        return <AIInteractionTracker />;
      case "resources":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Resources & Support</h1>
                <p className="text-slate-600">Access helpful resources and support materials</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Learning Resources
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('study-guides')}>
                      <BookOpen className="w-4 h-4 mr-2" />
                      Study Guides
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('practice-tests')}>
                      <Target className="w-4 h-4 mr-2" />
                      Practice Tests
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('tutoring')}>
                      <Brain className="w-4 h-4 mr-2" />
                      Tutoring Resources
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Wellness Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('mental-health')}>
                      <Heart className="w-4 h-4 mr-2" />
                      Mental Health Resources
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('physical-wellness')}>
                      <Activity className="w-4 h-4 mr-2" />
                      Physical Wellness
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('social-support')}>
                      <Users className="w-4 h-4 mr-2" />
                      Social Support
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5" />
                    Help & Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('faq')}>
                      <HelpCircle className="w-4 h-4 mr-2" />
                      FAQ
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('contact')}>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Contact Support
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => handleResourceClick('settings')}>
                      <Settings className="w-4 h-4 mr-2" />
                      Account Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Parent Portal</h1>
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
            <h1 className="text-xl font-bold text-slate-800">Parent Portal</h1>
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
              variant={activeSection === "overview" ? "default" : "ghost"}
                      className="w-full justify-start"
              onClick={() => setActiveSection("overview")}
                    >
              <Home className="w-4 h-4 mr-2" />
              Overview
                    </Button>
                    <Button 
              variant={activeSection === "alerts" ? "default" : "ghost"}
                      className="w-full justify-start"
              onClick={() => setActiveSection("alerts")}
                    >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Alerts
            </Button>
            <Button 
              variant={activeSection === "achievements" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("achievements")}
            >
              <Trophy className="w-4 h-4 mr-2" />
              Achievements
            </Button>
            <Button
              variant={activeSection === "academic" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("academic")}
                    >
              <BookOpen className="w-4 h-4 mr-2" />
              Academic Progress
                    </Button>
                    <Button 
              variant={activeSection === "assignments" ? "default" : "ghost"}
                      className="w-full justify-start"
              onClick={() => setActiveSection("assignments")}
            >
              <FileText className="w-4 h-4 mr-2" />
              Assignments & Lessons
            </Button>
            <Button
              variant={activeSection === "activities" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("activities")}
                    >
              <Activity className="w-4 h-4 mr-2" />
              Recent Activities
            </Button>
            <Button
              variant={activeSection === "wellness" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("wellness")}
            >
              <Heart className="w-4 h-4 mr-2" />
              Wellness Overview
            </Button>
            <Button
              variant={activeSection === "communication" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("communication")}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Communication Center
            </Button>
            <Button
              variant={activeSection === "events" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("events")}
            >
              <Calendar className="w-4 h-4 mr-2" />
              School Events
            </Button>
            <Button
              variant={activeSection === "ai-interactions" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("ai-interactions")}
            >
              <Brain className="w-4 h-4 mr-2" />
              AI Interactions
            </Button>
            <Button
              variant={activeSection === "resources" ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => setActiveSection("resources")}
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Resources
            </Button>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button variant="ghost" className="w-full justify-start" onClick={() => {}}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" className="w-full justify-start text-red-600" onClick={() => logout()}>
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
            <h1 className="font-bold text-lg">Parent Portal</h1>
            <div></div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          <div className="max-w-6xl mx-auto">
            {renderMainContent()}
          </div>
        </div>
      </div>

      {/* Message Dialog */}
      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Send Message to Teacher</DialogTitle>
            <DialogDescription>
              Send a message to your child's teacher.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="teacher">Select Teacher</Label>
              <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers?.map((teacher: Teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={messageSubject}
                onChange={(e) => setMessageSubject(e.target.value)}
                placeholder="Enter message subject"
              />
            </div>
            <div>
              <Label htmlFor="content">Message</Label>
              <Textarea
                id="content"
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Enter your message"
                rows={4}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSendMessage}
                disabled={sendMessageMutation.isPending}
              >
                {sendMessageMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Schedule Meeting Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Parent-Teacher Meeting</DialogTitle>
            <DialogDescription>
              Schedule a meeting with your child's teacher.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="meeting-teacher">Select Teacher</Label>
              <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers?.map((teacher: Teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="purpose">Meeting Purpose</Label>
              <Input
                id="purpose"
                value={meetingPurpose}
                onChange={(e) => setMeetingPurpose(e.target.value)}
                placeholder="Brief description of meeting purpose"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Preferred Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="time">Preferred Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleScheduleMeeting}
                disabled={scheduleMeetingMutation.isPending}
              >
                {scheduleMeetingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Meeting
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Link Student Dialog */}
      <Dialog open={isLinkStudentDialogOpen} onOpenChange={setIsLinkStudentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Link Student Account</DialogTitle>
            <DialogDescription>
              Link your child's student account to your parent account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="student">Select Student</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent>
                  {students?.filter((student: Student) => !student.isLinked).map((student: Student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} - {student.grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="teacher-for-link">Select Teacher</Label>
              <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers?.map((teacher: Teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsLinkStudentDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleLinkStudent}
                disabled={linkStudentMutation.isPending}
              >
                {linkStudentMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Linking...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Link Student
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource Modal - Moved to root level */}
      <Dialog open={resourceModal.open} onOpenChange={open => {
        console.log('Dialog onOpenChange:', open);
        setResourceModal({open, type: open ? resourceModal.type : null});
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {resourceModal.type === 'study-guides' && 'Study Guides'}
              {resourceModal.type === 'practice-tests' && 'Practice Tests'}
              {resourceModal.type === 'tutoring' && 'Tutoring Resources'}
              {resourceModal.type === 'mental-health' && 'Mental Health Resources'}
              {resourceModal.type === 'physical-wellness' && 'Physical Wellness'}
              {resourceModal.type === 'social-support' && 'Social Support'}
              {resourceModal.type === 'faq' && 'Frequently Asked Questions'}
              {resourceModal.type === 'contact' && 'Contact Support'}
              {resourceModal.type === 'settings' && 'Account Settings'}
            </DialogTitle>
            <DialogDescription>
              {resourceModal.type === 'study-guides' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="#" className="text-blue-600 underline">Math Study Guide (PDF)</a></li>
                  <li><a href="#" className="text-blue-600 underline">Science Study Guide (PDF)</a></li>
                  <li><a href="#" className="text-blue-600 underline">English Study Guide (PDF)</a></li>
                </ul>
              )}
              {resourceModal.type === 'practice-tests' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="#" className="text-blue-600 underline">Math Practice Test</a></li>
                  <li><a href="#" className="text-blue-600 underline">Science Practice Test</a></li>
                  <li><a href="#" className="text-blue-600 underline">English Practice Test</a></li>
                </ul>
              )}
              {resourceModal.type === 'tutoring' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="#" className="text-blue-600 underline">Find a Tutor</a></li>
                  <li><a href="#" className="text-blue-600 underline">Online Tutoring Platform</a></li>
                </ul>
              )}
              {resourceModal.type === 'mental-health' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="#" className="text-blue-600 underline">School Counseling Services</a></li>
                  <li><a href="#" className="text-blue-600 underline">National Mental Health Hotline</a></li>
                </ul>
              )}
              {resourceModal.type === 'physical-wellness' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="#" className="text-blue-600 underline">PE Activities for Home</a></li>
                  <li><a href="#" className="text-blue-600 underline">Healthy Eating Tips</a></li>
                </ul>
              )}
              {resourceModal.type === 'social-support' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li><a href="#" className="text-blue-600 underline">Peer Support Groups</a></li>
                  <li><a href="#" className="text-blue-600 underline">Parent Community Forum</a></li>
                </ul>
              )}
              {resourceModal.type === 'faq' && (
                <ul className="list-disc pl-6 space-y-2">
                  <li>How do I contact my child's teacher?</li>
                  <li>How do I view my child's grades?</li>
                  <li>How do I schedule a meeting?</li>
                </ul>
              )}
              {resourceModal.type === 'contact' && (
                <form className="space-y-4">
                  <Label htmlFor="support-email">Your Email</Label>
                  <Input id="support-email" type="email" placeholder="you@email.com" />
                  <Label htmlFor="support-message">Message</Label>
                  <Textarea id="support-message" placeholder="Describe your issue or question..." rows={4} />
                  <Button type="submit">Send</Button>
                </form>
              )}
              {resourceModal.type === 'settings' && (
                <div>
                  <Button asChild variant="link">
                    <a href="/settings">Go to Account Settings</a>
                  </Button>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* TEST DIALOG BUTTON */}
      <div className="fixed bottom-4 right-4 z-50">
        <Button onClick={() => setTestDialogOpen(true)} variant="default">Open Test Dialog</Button>
        <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Test Dialog</DialogTitle>
              <DialogDescription>
                If you see this, Dialogs are working!
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}