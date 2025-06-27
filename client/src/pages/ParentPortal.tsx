import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
import AIInteractionTracker from "@/components/parent/AIInteractionTracker";
import ContentLibrary from "@/components/parent/ContentLibrary";
import AssignmentsLessons from "@/components/parent/AssignmentsLessons";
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
  MessageSquare
} from "lucide-react";
import ContentViewer from "@/components/ContentViewer";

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
  const [alertDetailDialog, setAlertDetailDialog] = useState<{isOpen: boolean, alert: any}>({isOpen: false, alert: null});
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [contentViewerOpen, setContentViewerOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<any>(null);

  const handleViewContent = (contentData: any) => {
    setSelectedContent(contentData);
    setContentViewerOpen(true);
  };

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["/api/parent/3/dashboard"],
  });

  const teachers = [
    { id: "1", name: "Ms. Sonam Jha", subject: "Mathematics" },
    { id: "2", name: "Ms. Sonam Jha", subject: "Science" }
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
      senderId: 3,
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
      studentId: 1,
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

  const renderMainContent = () => {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-8">
            <AcademicProgress dashboard={dashboard || null} />
            <RecentActivities activities={[]} />
            <WellnessOverview wellness={null} />
          </div>
        );
      case "assignments-lessons":
        return <AssignmentsLessons onViewContent={handleViewContent} />;
      case "ai-interactions":
        return <AIInteractionTracker />;
      case "alerts":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Alerts & Notifications</h2>
            <div className="grid gap-4">
              {alerts.map((alert, index) => {
                const IconComponent = getAlertIcon(alert.type);
                const color = getAlertColor(alert.severity);

                return (
                  <Card key={index} className={`bg-${color}-50 border-${color}-200`}>
                    <CardContent className="p-6">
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
                          setAlertDetailDialog({isOpen: true, alert: alert})}
                      >
                        {alert.severity === "high" ? "Send Reminder" : 
                         alert.severity === "positive" ? "View Details" : "Take Action"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      case "achievements":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Achievements & Notes</h2>
            <Card className="p-6">
              <CardContent className="p-0">
                <div className="flex items-center mb-4">
                  <Trophy className="w-8 h-8 text-yellow-500 mr-3" />
                  <div>
                    <h3 className="text-lg font-semibold">Recent Achievements</h3>
                    <p className="text-slate-600">Your child's latest accomplishments</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center p-4 bg-yellow-50 rounded-lg">
                    <Trophy className="w-6 h-6 text-yellow-500 mr-3" />
                    <div>
                      <p className="font-medium">Math Master Badge</p>
                      <p className="text-sm text-slate-600">Completed 10 math exercises in a row</p>
                    </div>
                  </div>
                  <div className="flex items-center p-4 bg-green-50 rounded-lg">
                    <Trophy className="w-6 h-6 text-green-500 mr-3" />
                    <div>
                      <p className="font-medium">Science Explorer</p>
                      <p className="text-sm text-slate-600">Finished all chemistry lessons this week</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case "academic":
        return <AcademicProgress dashboard={dashboard || null} />;
      case "activities":
        return <RecentActivities activities={[]} />;
      case "wellness":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Wellness Center</h2>
                <p className="text-slate-600">Monitor your child's mental health and well-being</p>
              </div>
            </div>
            <WellnessOverview wellness={null} />
          </div>
        );
      case "communication":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Communication</h2>
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <CardContent className="p-0">
                  <h3 className="text-lg font-semibold mb-4">Message Teachers</h3>
                  <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-edu-blue hover:bg-edu-blue/90 text-white py-3 flex items-center justify-center">
                        <Mail className="w-4 h-4 mr-2" />
                        Send Message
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
                            placeholder="Type your message here..."
                            value={messageContent}
                            onChange={(e) => setMessageContent(e.target.value)}
                            className="min-h-[100px]"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button 
                          variant="outline" 
                          onClick={() => setIsMessageDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleSendMessage}
                          disabled={sendMessageMutation.isPending}
                        >
                          {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
              <Card className="p-6">
                <CardContent className="p-0">
                  <h3 className="text-lg font-semibold mb-4">Schedule Meeting</h3>
                  <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full py-3 flex items-center justify-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Schedule Conference
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Schedule Parent-Teacher Conference</DialogTitle>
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
                          <Input
                            id="purpose"
                            placeholder="Reason for meeting"
                            value={meetingPurpose}
                            onChange={(e) => setMeetingPurpose(e.target.value)}
                          />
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
                          <Input
                            id="time"
                            type="time"
                            value={preferredTime}
                            onChange={(e) => setPreferredTime(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button 
                          variant="outline" 
                          onClick={() => setIsScheduleDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleScheduleMeeting}
                          disabled={scheduleConferenceMutation.isPending}
                        >
                          {scheduleConferenceMutation.isPending ? "Scheduling..." : "Schedule Meeting"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case "events":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Upcoming Events</h2>
            <div className="grid gap-4">
              <Card className="p-6">
                <CardContent className="p-0">
                  <div className="flex items-center mb-3">
                    <Calendar className="w-6 h-6 text-blue-500 mr-3" />
                    <div>
                      <h3 className="font-semibold">Parent-Teacher Conference</h3>
                      <p className="text-sm text-slate-600">March 15, 2024 at 2:00 PM</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">Math progress discussion with Ms. Sonam Jha</p>
                </CardContent>
              </Card>
              <Card className="p-6">
                <CardContent className="p-0">
                  <div className="flex items-center mb-3">
                    <Calendar className="w-6 h-6 text-green-500 mr-3" />
                    <div>
                      <h3 className="font-semibold">Science Fair</h3>
                      <p className="text-sm text-slate-600">March 20, 2024 at 10:00 AM</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">Student science project presentations</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case "resources":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Parent Resources</h2>
            <div className="grid gap-4">
              <Card className="p-6">
                <CardContent className="p-0">
                  <h3 className="text-lg font-semibold mb-3">Educational Support</h3>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start">
                      How to Help with Math Homework
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      Supporting Your Child's Learning at Home
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      Understanding Grade-Level Expectations
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card className="p-6">
                <CardContent className="p-0">
                  <h3 className="text-lg font-semibold mb-3">Wellness Resources</h3>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start">
                      Managing School Stress
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      Building Healthy Study Habits
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      Supporting Mental Health
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case "content-library":
        return <ContentLibrary />;
      default:
        return (
          <div className="space-y-8">
            <AcademicProgress dashboard={dashboard || null} />
            <RecentActivities activities={[]} />
            <WellnessOverview wellness={null} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <ParentSidebar onSectionClick={setActiveSection} activeSection={activeSection} />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                  <p className="text-sm text-purple-100">Srithik Jha</p>
                  <p className="text-xs text-purple-200">Grade 10</p>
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

          {activeSection === "overview" && (
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {alerts.map((alert, index) => {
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
                          setAlertDetailDialog({isOpen: true, alert: alert})}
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

          <div className="space-y-8">
            {renderMainContent()}

            {activeSection === "overview" && (
              <div className="grid lg:grid-cols-2 gap-8">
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
                                placeholder="Type your message here..."
                                value={messageContent}
                                onChange={(e) => setMessageContent(e.target.value)}
                                className="min-h-[100px]"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button 
                              variant="outline" 
                              onClick={() => setIsMessageDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleSendMessage}
                              disabled={sendMessageMutation.isPending}
                            >
                              {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="w-full py-3 flex items-center justify-center">
                            <Calendar className="w-4 h-4 mr-2" />
                            Schedule Meeting
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle>Schedule Parent-Teacher Conference</DialogTitle>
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
                              <Input
                                id="purpose"
                                placeholder="e.g., Discuss math progress"
                                value={meetingPurpose}
                                onChange={(e) => setMeetingPurpose(e.target.value)}
                              />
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
                              <Input
                                id="time"
                                type="time"
                                value={preferredTime}
                                onChange={(e) => setPreferredTime(e.target.value)}
                              />
                            </div>
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button 
                              variant="outline" 
                              onClick={() => setIsScheduleDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleScheduleMeeting}
                              disabled={scheduleConferenceMutation.isPending}
                            >
                              {scheduleConferenceMutation.isPending ? "Scheduling..." : "Schedule Meeting"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alert Detail Dialog */}
      <Dialog open={alertDetailDialog.isOpen} onOpenChange={(isOpen) => setAlertDetailDialog({isOpen, alert: null})}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {alertDetailDialog.alert?.type === "assignment" && "Assignment Details"}
              {alertDetailDialog.alert?.type === "performance" && "Performance Details"}
              {alertDetailDialog.alert?.type === "achievement" && "Achievement Details"}
            </DialogTitle>
            <DialogDescription>
              Detailed information about this alert.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Message</Label>
                <p className="text-sm text-slate-600 mt-1">{alertDetailDialog.alert?.message}</p>
              </div>

              {alertDetailDialog.alert?.type === "achievement" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Achievement Details</Label>
                  <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                    <p className="text-sm text-green-700">
                      Your child has shown excellent progress in math! This achievement reflects their dedication and improved problem-solving skills.
                    </p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <strong>Date Earned:</strong> Today<br/>
                    <strong>Subject:</strong> Mathematics<br/>
                    <strong>XP Earned:</strong> +50 points
                  </div>
                </div>
              )}

              {alertDetailDialog.alert?.type === "performance" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Performance Analysis</Label>
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-700">
                      Science grade improvement shows consistent study habits and better understanding of key concepts.
                    </p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <strong>Previous Grade:</strong> C+<br/>
                    <strong>Current Grade:</strong> B+<br/>
                    <strong>Improvement:</strong> 12% increase
                  </div>
                </div>
              )}

              {alertDetailDialog.alert?.type === "assignment" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Assignment Information</Label>
                  <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                    <p className="text-sm text-red-700">
                      Math homework requires immediate attention to avoid late submission.
                    </p>
                  </div>
                  <div className="text-sm text-slate-600">
                    <strong>Subject:</strong> Mathematics<br/>
                    <strong>Due Date:</strong> Tomorrow<br/>
                    <strong>Status:</strong> Not Started
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button 
              variant="outline" 
              onClick={() => setAlertDetailDialog({isOpen: false, alert: null})}
            >
              Close
            </Button>
            The code is modified to integrate a ContentViewer component, allowing users to view lessons, assignments, and quizzes in a full viewer when they click "View Details," and updating state management and component rendering accordingly.```text

            {alertDetailDialog.alert?.type === "assignment" && (
              <Button 
                onClick={() => {
                  handleSendReminder("assignment", alertDetailDialog.alert?.message);
                  setAlertDetailDialog({isOpen: false, alert: null});
                }}
              >
                Send Reminder
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ContentViewer 
        isOpen={contentViewerOpen}
        onClose={() => setContentViewerOpen(false)}
        contentData={selectedContent}
      />
    </div>
  );
}