import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AcademicProgress from "@/components/parent/AcademicProgress";
import RecentActivities from "@/components/parent/RecentActivities";
import WellnessOverview from "@/components/parent/WellnessOverview";
import ParentSidebar from "@/components/parent/ParentSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, 
  TrendingUp, 
  Trophy, 
  Mail, 
  Calendar, 
  Phone,
  Book,
  Brain,
  Users,
  MessageSquare,
  Video,
  Clock,
  LogOut
} from "lucide-react";

export default function ParentPortal() {
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [meetingPurpose, setMeetingPurpose] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["/api/parent/3/dashboard"],
  });

  const teachers = [
    { id: "1", name: "Ms. Johnson", subject: "Mathematics" },
    { id: "2", name: "Mr. Smith", subject: "English Literature" },
    { id: "3", name: "Dr. Williams", subject: "Science" },
    { id: "4", name: "Mrs. Davis", subject: "History" }
  ];

  const sendMessageMutation = useMutation({
    mutationFn: (messageData: any) => 
      apiRequest("/api/messages", "POST", messageData),
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: "Your message has been sent to the teacher successfully.",
      });
      setIsMessageDialogOpen(false);
      setSelectedTeacher("");
      setMessageSubject("");
      setMessageContent("");
      queryClient.invalidateQueries({ queryKey: ["/api/parent/3/dashboard"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  });

  const scheduleConferenceMutation = useMutation({
    mutationFn: (conferenceData: any) => 
      apiRequest("/api/conferences", "POST", conferenceData),
    onSuccess: () => {
      toast({
        title: "Conference Scheduled",
        description: "Your parent-teacher conference has been scheduled successfully.",
      });
      setIsScheduleDialogOpen(false);
      setMeetingPurpose("");
      setPreferredDate("");
      setPreferredTime("");
      queryClient.invalidateQueries({ queryKey: ["/api/parent/3/dashboard"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to schedule conference. Please try again.",
        variant: "destructive",
      });
    }
  });

  const sendReminderMutation = useMutation({
    mutationFn: (reminderData: any) => 
      apiRequest("/api/reminders", "POST", reminderData),
    onSuccess: () => {
      toast({
        title: "Reminder Sent",
        description: "Reminder has been sent to your child successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send reminder. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSendMessage = () => {
    if (!selectedTeacher || !messageSubject || !messageContent) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    sendMessageMutation.mutate({
      recipientId: parseInt(selectedTeacher),
      subject: messageSubject,
      content: messageContent,
      senderId: 3, // Parent ID
      type: "message"
    });
  };

  const handleScheduleMeeting = () => {
    if (!selectedTeacher || !meetingPurpose || !preferredDate || !preferredTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    scheduleConferenceMutation.mutate({
      teacherId: parseInt(selectedTeacher),
      parentId: 3,
      purpose: meetingPurpose,
      preferredDate,
      preferredTime,
      type: "conference"
    });
  };

  const handleSendReminder = (type: string, message: string) => {
    sendReminderMutation.mutate({
      studentId: 1, // Alex's ID
      parentId: 3,
      type,
      message,
      timestamp: new Date().toISOString()
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-edu-purple mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const alerts = [
    { type: "assignment", message: "Math homework due tomorrow - not started", severity: "high" },
    { type: "performance", message: "Science grade improved by 12% this week", severity: "positive" },
    { type: "achievement", message: 'Earned "Math Master" badge today!', severity: "positive" }
  ];

  const upcomingEvents = [
    { title: "Parent-Teacher Conference", subtitle: "Ms. Johnson - Math", time: "Tomorrow, 3:00 PM", color: "blue" },
    { title: "Science Fair", subtitle: "School Auditorium", time: "Friday, 6:00 PM", color: "green" },
    { title: "Progress Report", subtitle: "Mid-term grades available", time: "Next Monday", color: "orange" }
  ];

  const resources = [
    { icon: Book, title: "Study Tips Guide", subtitle: "Help your child succeed", color: "edu-blue" },
    { icon: Brain, title: "Mental Health Resources", subtitle: "Supporting teen wellness", color: "edu-green" },
    { icon: Users, title: "Parent Community", subtitle: "Connect with other parents", color: "edu-purple" }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "assignment": return AlertTriangle;
      case "performance": return TrendingUp;
      case "achievement": return Trophy;
      default: return AlertTriangle;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case "high": return "red";
      case "positive": return "green";
      case "warning": return "yellow";
      default: return "blue";
    }
  };

  interface Alert {
    type: string;
    message: string;
    severity: string;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <ParentSidebar onSectionClick={setActiveSection} />
      
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Parent Header */}
          <div className="edu-gradient-purple rounded-2xl text-white p-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">Hello, {user?.firstName}!</h1>
                <p className="text-purple-100">Track your child's progress and stay connected</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="bg-white/20 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                    <Users className="w-8 h-8" />
                  </div>
                  <p className="text-sm text-purple-100">Alex Thompson</p>
                  <p className="text-xs text-purple-200">Grade 9</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-purple-100 hover:text-white hover:bg-white/20"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Alert Cards */}
          {activeSection === "overview" && (
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {alerts.map((alert: Alert, index: number) => {
                const IconComponent = getAlertIcon(alert.type);
                const color = getAlertColor(alert.severity);
                
                return (
                  <Card key={index} className={`bg-${color}-50 border-${color}-200 p-6`}>
                    <CardContent className="p-0">
                      <div className="flex items-center mb-3">
                        <IconComponent className={`w-6 h-6 text-${color}-500 mr-3`} />
                        <h3 className={`font-semibold text-${color}-800`}>
                          {alert.type === "assignment" && "Assignment Alert"}
                          {alert.type === "performance" && "Performance Note"}
                          {alert.type === "achievement" && "Achievement"}
                        </h3>
                      </div>
                      <p className={`text-sm text-${color}-700 mb-3`}>{alert.message}</p>
                      <Button 
                        size="sm" 
                        className={`bg-${color}-500 hover:bg-${color}-600 text-white`}
                        onClick={() => alert.severity === "high" ? 
                          handleSendReminder("assignment", alert.message) : 
                          console.log("View details clicked")}
                      >
                        {alert.severity === "high" ? "Send Reminder" : 
                         alert.severity === "positive" ? "View Details" : "Take Action"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <AcademicProgress dashboard={dashboard || null} />
            <RecentActivities activities={[]} />
            <WellnessOverview wellness={null} />
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Communication */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Communication</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-edu-blue hover:bg-edu-blue/90 text-white py-3 flex items-center justify-center">
                        <Mail className="w-4 h-4 mr-2" />
                        Message Teachers
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Send Message to Teacher</DialogTitle>
                        <DialogDescription>
                          Send a message to one of your child's teachers.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="teacher">Select Teacher</Label>
                          <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a teacher" />
                            </SelectTrigger>
                            <SelectContent>
                              {teachers.map((teacher) => (
                                <SelectItem key={teacher.id} value={teacher.id}>
                                  {teacher.name} - {teacher.subject}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="subject">Subject</Label>
                          <Input
                            id="subject"
                            placeholder="Message subject"
                            value={messageSubject}
                            onChange={(e) => setMessageSubject(e.target.value)}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="message">Message</Label>
                          <Textarea
                            id="message"
                            placeholder="Your message..."
                            value={messageContent}
                            onChange={(e) => setMessageContent(e.target.value)}
                            rows={4}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleSendMessage} disabled={!selectedTeacher || !messageSubject || !messageContent}>
                          Send Message
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-edu-green hover:bg-edu-green/90 text-white py-3 flex items-center justify-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Schedule Meeting
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Schedule Teacher Meeting</DialogTitle>
                        <DialogDescription>
                          Request a meeting with one of your child's teachers.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="teacher-meeting">Select Teacher</Label>
                          <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose a teacher" />
                            </SelectTrigger>
                            <SelectContent>
                              {teachers.map((teacher) => (
                                <SelectItem key={teacher.id} value={teacher.id}>
                                  {teacher.name} - {teacher.subject}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="purpose">Meeting Purpose</Label>
                          <Select value={meetingPurpose} onValueChange={setMeetingPurpose}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select purpose" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="academic-progress">Academic Progress</SelectItem>
                              <SelectItem value="behavior-concerns">Behavior Concerns</SelectItem>
                              <SelectItem value="learning-support">Learning Support</SelectItem>
                              <SelectItem value="extracurricular">Extracurricular Activities</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="date">Preferred Date</Label>
                          <Input
                            id="date"
                            type="date"
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="time">Preferred Time</Label>
                          <Select value={preferredTime} onValueChange={setPreferredTime}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="morning">Morning (9:00 AM - 12:00 PM)</SelectItem>
                              <SelectItem value="afternoon">Afternoon (12:00 PM - 4:00 PM)</SelectItem>
                              <SelectItem value="evening">Evening (4:00 PM - 6:00 PM)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleScheduleMeeting} disabled={!selectedTeacher || !meetingPurpose || !preferredDate || !preferredTime}>
                          Schedule Meeting
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button className="w-full bg-edu-purple hover:bg-edu-purple/90 text-white py-3 flex items-center justify-center">
                    <Phone className="w-4 h-4 mr-2" />
                    Request Call
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Events */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  {upcomingEvents.map((event, index) => (
                    <div key={index} className={`p-3 bg-${event.color}-50 rounded-lg border border-${event.color}-100`}>
                      <p className="font-semibold text-slate-800">{event.title}</p>
                      <p className="text-sm text-slate-600">{event.subtitle}</p>
                      <p className={`text-xs text-${event.color}-600 font-medium`}>{event.time}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Resources */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Parent Resources</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  {resources.map((resource, index) => {
                    const IconComponent = resource.icon;
                    return (
                      <a 
                        key={index} 
                        href="#" 
                        className="block p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex items-center">
                          <IconComponent className={`w-5 h-5 text-${resource.color} mr-3`} />
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{resource.title}</p>
                            <p className="text-xs text-slate-600">{resource.subtitle}</p>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

          {/* Main Content Section Based on Active Section */}
          {activeSection === "overview" && (
            <div className="lg:col-span-2 space-y-8">
              <AcademicProgress dashboard={dashboard || null} />
              <RecentActivities activities={[]} />
              <WellnessOverview wellness={null} />
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
