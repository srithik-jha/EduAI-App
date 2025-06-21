import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, Mail, Calendar, Phone, Clock, User, Send } from "lucide-react";

export default function ParentCommunication() {
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");

  const recentMessages = [
    {
      id: 1,
      sender: "Ms. Johnson",
      subject: "Math Progress Update",
      content: "Alex has shown remarkable improvement in algebra. The recent quiz score of 92% demonstrates strong understanding of quadratic equations.",
      timestamp: "2 hours ago",
      read: false,
      type: "received",
      subject_tag: "Mathematics"
    },
    {
      id: 2,
      sender: "Dr. Williams",
      subject: "Science Project Reminder",
      content: "Just a friendly reminder that the chemistry project is due next Friday. Alex has made good progress but should focus on the conclusion section.",
      timestamp: "1 day ago", 
      read: true,
      type: "received",
      subject_tag: "Science"
    },
    {
      id: 3,
      sender: "You",
      subject: "Re: Parent-Teacher Conference",
      content: "Thank you for scheduling the meeting. I'm looking forward to discussing Alex's progress in English Literature.",
      timestamp: "2 days ago",
      read: true,
      type: "sent",
      subject_tag: "English"
    },
    {
      id: 4,
      sender: "Mrs. Davis",
      subject: "History Assignment Extension",
      content: "I've approved Alex's request for a 2-day extension on the World War II research paper. New due date is next Wednesday.",
      timestamp: "3 days ago",
      read: true,
      type: "received",
      subject_tag: "History"
    }
  ];

  const teachers = [
    { id: "1", name: "Ms. Johnson", subject: "Mathematics", email: "johnson@school.edu" },
    { id: "2", name: "Mr. Smith", subject: "English Literature", email: "smith@school.edu" },
    { id: "3", name: "Dr. Williams", subject: "Science", email: "williams@school.edu" },
    { id: "4", name: "Mrs. Davis", subject: "History", email: "davis@school.edu" }
  ];

  const upcomingMeetings = [
    {
      id: 1,
      teacher: "Ms. Johnson",
      subject: "Mathematics",
      date: "June 25, 2025",
      time: "3:00 PM",
      type: "Parent-Teacher Conference",
      location: "Room 204"
    },
    {
      id: 2,
      teacher: "Dr. Williams", 
      subject: "Science",
      date: "June 28, 2025",
      time: "2:30 PM",
      type: "Progress Review",
      location: "Science Lab"
    }
  ];

  const quickActions = [
    {
      id: "absence",
      title: "Report Absence",
      description: "Notify teachers about planned or unexpected absences",
      icon: Calendar
    },
    {
      id: "concern",
      title: "Raise Concern",
      description: "Discuss academic or behavioral concerns",
      icon: MessageCircle
    },
    {
      id: "praise",
      title: "Share Praise",
      description: "Share positive feedback about teaching or progress",
      icon: Mail
    },
    {
      id: "meeting",
      title: "Request Meeting",
      description: "Schedule a parent-teacher conference",
      icon: Phone
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Communication Hub</h2>
        <p className="text-slate-600">Stay connected with Alex's teachers and school</p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              return (
                <button
                  key={action.id}
                  className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                  onClick={() => {
                    if (action.id === "meeting") setIsScheduleDialogOpen(true);
                    else setIsMessageDialogOpen(true);
                  }}
                >
                  <IconComponent className="w-6 h-6 text-blue-600 mb-2" />
                  <h3 className="font-medium text-slate-800 text-sm">{action.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{action.description}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Messages */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Messages</CardTitle>
            <Button size="sm" onClick={() => setIsMessageDialogOpen(true)}>
              <Send className="w-4 h-4 mr-2" />
              New Message
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentMessages.map((message) => (
              <div
                key={message.id}
                className={`p-4 rounded-lg border ${
                  !message.read && message.type === "received"
                    ? "border-blue-200 bg-blue-50"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-slate-600" />
                    <span className={`font-medium ${
                      message.type === "sent" ? "text-blue-600" : "text-slate-800"
                    }`}>
                      {message.sender}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {message.subject_tag}
                    </Badge>
                    {!message.read && message.type === "received" && (
                      <Badge variant="default" className="text-xs bg-blue-600">
                        New
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {message.timestamp}
                  </span>
                </div>
                <h4 className="font-medium text-slate-800 mb-2">{message.subject}</h4>
                <p className="text-sm text-slate-600 line-clamp-2">{message.content}</p>
                <div className="mt-3 flex space-x-2">
                  <Button size="sm" variant="outline">
                    View Full Message
                  </Button>
                  {message.type === "received" && (
                    <Button size="sm" variant="ghost">
                      Reply
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Meetings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Meetings</CardTitle>
            <Button size="sm" variant="outline" onClick={() => setIsScheduleDialogOpen(true)}>
              <Calendar className="w-4 h-4 mr-2" />
              Schedule
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingMeetings.map((meeting) => (
              <div key={meeting.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-slate-800">{meeting.teacher}</span>
                    <Badge variant="outline" className="text-xs">{meeting.subject}</Badge>
                  </div>
                  <Badge variant="default" className="text-xs bg-green-600">
                    Confirmed
                  </Badge>
                </div>
                <h4 className="font-medium text-slate-800 mb-1">{meeting.type}</h4>
                <div className="text-sm text-slate-600 space-y-1">
                  <p>{meeting.date} at {meeting.time}</p>
                  <p>Location: {meeting.location}</p>
                </div>
                <div className="mt-3 flex space-x-2">
                  <Button size="sm" variant="outline">
                    Join Video Call
                  </Button>
                  <Button size="sm" variant="ghost">
                    Reschedule
                  </Button>
                </div>
              </div>
            ))}
            
            <div className="p-4 rounded-lg border border-dashed border-slate-300 text-center">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-500 mb-2">No more meetings scheduled</p>
              <Button size="sm" variant="outline" onClick={() => setIsScheduleDialogOpen(true)}>
                Schedule New Meeting
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Teacher Directory */}
      <Card>
        <CardHeader>
          <CardTitle>Teacher Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-slate-800">{teacher.name}</h3>
                    <p className="text-sm text-slate-600">{teacher.subject}</p>
                    <p className="text-xs text-slate-500">{teacher.email}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={() => setIsMessageDialogOpen(true)}>
                      <Mail className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setIsScheduleDialogOpen(true)}>
                      <Calendar className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Message Dialog */}
      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send Message to Teacher</DialogTitle>
            <DialogDescription>
              Send a message to one of Alex's teachers.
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
                className="min-h-[120px]"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsMessageDialogOpen(false)}>
              Cancel
            </Button>
            <Button>
              Send Message
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Schedule Meeting Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Schedule Parent-Teacher Meeting</DialogTitle>
            <DialogDescription>
              Request a meeting with one of Alex's teachers.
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
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select purpose" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="progress">Discuss Academic Progress</SelectItem>
                  <SelectItem value="concerns">Address Concerns</SelectItem>
                  <SelectItem value="behavior">Behavior Discussion</SelectItem>
                  <SelectItem value="goals">Set Learning Goals</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">Preferred Date</Label>
                <Input id="date" type="date" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="time">Preferred Time</Label>
                <Input id="time" type="time" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any specific topics you'd like to discuss..."
                className="min-h-[80px]"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
              Cancel
            </Button>
            <Button>
              Request Meeting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}