import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/queryClient";
import { Bell, Send, Users, CheckCircle } from "lucide-react";

interface Class {
  id: number;
  name: string;
  subject: string;
  studentCount: number;
}

export default function TeacherAnnouncements() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedClasses, setSelectedClasses] = useState<number[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [responses, setResponses] = useState<any[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch teacher's classes
  const { data: classes, isLoading: classesLoading } = useQuery({
    queryKey: ["/api/teacher", user?.id, "classes"],
    enabled: !!user?.id
  });

  const announcementMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", `/api/teacher/${user?.id}/announcement`, data);
      if (response && (response as any).message) {
        toast({
          title: "Success",
          description: (response as any).message,
          variant: "default",
        });
        setTitle("");
        setContent("");
        setSelectedClasses([]);
        queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
        return response;
      }
      throw new Error("Unexpected response format");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send announcement",
        description: error.message || "Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleClassToggle = (classId: number) => {
    setSelectedClasses(prev => 
      prev.includes(classId) 
        ? prev.filter(id => id !== classId)
        : [...prev, classId]
    );
  };

  const handleSelectAll = () => {
    if (classes && (classes as any).length > 0) {
      setSelectedClasses((classes as any).map((c: Class) => c.id));
    }
  };

  const handleClearAll = () => {
    setSelectedClasses([]);
  };

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in both title and content.",
        variant: "destructive"
      });
      return;
    }

    if (selectedClasses.length === 0) {
      toast({
        title: "No Classes Selected",
        description: "Please select at least one class to send the announcement to.",
        variant: "destructive"
      });
      return;
    }

    announcementMutation.mutate({
      classIds: selectedClasses,
      title: title.trim(),
      content: content.trim()
    });
  };

  if (classesLoading) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-edu-green mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your classes...</p>
        </div>
      </div>
    );
  }

  if (!classes || (classes as any).length === 0) {
    return (
      <div className="space-y-6">
        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2 text-orange-500" />
              No Classes Found
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600">
              You don't have any classes yet. Create a class first to send announcements.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">📢 Send Announcements</h2>
        <p className="text-slate-600">Keep your students updated with live announcements</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Announcement Form */}
        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2 text-orange-500" />
              Create Announcement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Announcement Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter announcement title..."
                maxLength={100}
              />
            </div>

            <div>
              <Label htmlFor="content">Message Content</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your announcement message..."
                rows={6}
                maxLength={500}
              />
              <p className="text-xs text-slate-500 mt-1">
                {content.length}/500 characters
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={selectedClasses.length === (classes as any).length}
              >
                Select All Classes
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearAll}
                disabled={selectedClasses.length === 0}
              >
                Clear Selection
              </Button>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={announcementMutation.isPending || !title.trim() || !content.trim() || selectedClasses.length === 0}
              className="w-full"
            >
              {announcementMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Announcement
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Class Selection */}
        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-edu-blue" />
              Select Classes ({selectedClasses.length}/{(classes as any).length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(classes as any).map((classItem: Class) => (
                <div
                  key={classItem.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedClasses.includes(classItem.id)
                      ? 'bg-edu-blue/10 border-edu-blue'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                  onClick={() => handleClassToggle(classItem.id)}
                >
                  <Checkbox
                    checked={selectedClasses.includes(classItem.id)}
                    onChange={() => handleClassToggle(classItem.id)}
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-800">{classItem.name}</h4>
                    <p className="text-sm text-slate-600">
                      {classItem.subject} • {classItem.studentCount} students
                    </p>
                  </div>
                  {selectedClasses.includes(classItem.id) && (
                    <CheckCircle className="w-5 h-5 text-edu-blue" />
                  )}
                </div>
              ))}
            </div>

            {selectedClasses.length > 0 && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Ready to send!</strong> Your announcement will be delivered to{' '}
                  {selectedClasses.length} class{selectedClasses.length === 1 ? '' : 'es'} 
                  with live updates for students.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Announcements */}
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="w-5 h-5 mr-2 text-orange-500" />
            Recent Announcements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* This would show recent announcements from the database */}
            <div className="text-center py-8 text-slate-500">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No recent announcements to display</p>
              <p className="text-sm">Your announcements will appear here once sent</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 