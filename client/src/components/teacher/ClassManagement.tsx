import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Users, Plus, MessageSquare, Copy, Settings, BookOpen } from "lucide-react";

export default function ClassManagement() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [announcementText, setAnnouncementText] = useState("");
  const [newClass, setNewClass] = useState({
    name: "",
    subject: "",
    gradeLevel: "",
    schedule: "",
    maxStudents: 30
  });
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: classes = [], isLoading } = useQuery({
    queryKey: [`/api/teacher/${user?.id || 2}/classes`]
  });

  const classArray = Array.isArray(classes) ? classes : [];

  const createClassMutation = useMutation({
    mutationFn: (classData: any) => apiRequest("POST", "/api/class/create", {
      ...classData,
      teacherId: user?.id || 2
    }),
    onSuccess: (response) => {
      response.json().then(newClassData => {
        toast({
          title: "Class created successfully!",
          description: `Class code: ${newClassData.classCode}`
        });
        setIsCreateModalOpen(false);
        setNewClass({
          name: "",
          subject: "",
          gradeLevel: "",
          schedule: "",
          maxStudents: 30
        });
        queryClient.invalidateQueries({ queryKey: ["/api/teacher/2/classes"] });
      });
    },
    onError: () => {
      toast({
        title: "Failed to create class",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: ({ classId, content }: { classId: number; content: string }) => 
      apiRequest("POST", "/api/announcements", {
        classId,
        senderId: user?.id || 2,
        content,
        title: "Class Announcement"
      }),
    onSuccess: () => {
      toast({
        title: "Announcement sent!",
        description: "All students in the class have been notified."
      });
      setAnnouncementText("");
    },
    onError: () => {
      toast({
        title: "Failed to send announcement",
        description: "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const handleCreateClass = () => {
    if (!newClass.name || !newClass.subject || !newClass.gradeLevel) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }
    createClassMutation.mutate(newClass);
  };

  const copyClassCode = (classCode: string) => {
    navigator.clipboard.writeText(classCode);
    toast({
      title: "Class code copied!",
      description: "Students can use this code to join your class."
    });
  };

  const sendAnnouncement = (classId: number) => {
    if (!announcementText.trim()) {
      toast({
        title: "Empty announcement",
        description: "Please enter an announcement message.",
        variant: "destructive"
      });
      return;
    }
    createAnnouncementMutation.mutate({ classId, content: announcementText });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Class Management</h2>
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create New Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="className">Class Name *</Label>
                <Input
                  id="className"
                  value={newClass.name}
                  onChange={(e) => setNewClass(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Advanced Mathematics"
                />
              </div>
              <div>
                <Label htmlFor="subject">Subject *</Label>
                <Select onValueChange={(value) => setNewClass(prev => ({ ...prev, subject: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="History">History</SelectItem>
                    <SelectItem value="Art">Art</SelectItem>
                    <SelectItem value="Music">Music</SelectItem>
                    <SelectItem value="Physical Education">Physical Education</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="gradeLevel">Grade Level *</Label>
                <Select onValueChange={(value) => setNewClass(prev => ({ ...prev, gradeLevel: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {[...Array(12)].map((_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>Grade {i + 1}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="schedule">Schedule</Label>
                <Input
                  id="schedule"
                  value={newClass.schedule}
                  onChange={(e) => setNewClass(prev => ({ ...prev, schedule: e.target.value }))}
                  placeholder="e.g., Mon/Wed/Fri 9:00-10:00 AM"
                />
              </div>
              <div>
                <Label htmlFor="maxStudents">Maximum Students</Label>
                <Input
                  id="maxStudents"
                  type="number"
                  value={newClass.maxStudents}
                  onChange={(e) => setNewClass(prev => ({ ...prev, maxStudents: parseInt(e.target.value) || 30 }))}
                  min="1"
                  max="50"
                />
              </div>
              <Button 
                onClick={handleCreateClass} 
                className="w-full"
                disabled={createClassMutation.isPending}
              >
                {createClassMutation.isPending ? "Creating..." : "Create Class"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {classArray.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No classes yet
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Create your first class to start managing students and content.
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create First Class
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {classArray.map((classItem: any) => (
            <Card key={classItem.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{classItem.name}</CardTitle>
                    <p className="text-slate-600 mt-1">
                      {classItem.subject} • Grade {classItem.gradeLevel}
                    </p>
                    {classItem.schedule && (
                      <p className="text-sm text-slate-500 mt-1">{classItem.schedule}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">
                      {classItem.students?.length || 0}/{classItem.maxStudents} students
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyClassCode(classItem.classCode)}
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      {classItem.classCode}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-slate-500" />
                      <span className="text-sm text-slate-600">
                        {classItem.students?.length || 0} students enrolled
                      </span>
                    </div>
                    <Button size="sm" variant="outline">
                      <Users className="w-4 h-4 mr-1" />
                      Manage Students
                    </Button>
                    <Button size="sm" variant="outline">
                      <Settings className="w-4 h-4 mr-1" />
                      Class Settings
                    </Button>
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium text-slate-800 mb-2">
                      Send Announcement
                    </h4>
                    <div className="flex space-x-2">
                      <Textarea
                        placeholder="Type your announcement message..."
                        value={announcementText}
                        onChange={(e) => setAnnouncementText(e.target.value)}
                        rows={2}
                        className="flex-1"
                      />
                      <Button
                        onClick={() => sendAnnouncement(classItem.id)}
                        disabled={createAnnouncementMutation.isPending}
                      >
                        <MessageSquare className="w-4 h-4 mr-1" />
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}