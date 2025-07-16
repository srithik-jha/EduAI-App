import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Book, Users, FileText, Calendar, Plus, Edit, Trash2, Eye, CheckCircle, Clock, AlertCircle } from "lucide-react";

export default function ClassManagement() {
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    gradeLevel: "",
    description: "",
    schedule: "",
    maxStudents: ""
  });

  // Mock data - replace with real API calls
  const classes = [
    {
      id: 1,
      name: "Algebra I - Period 1",
      subject: "Mathematics",
      gradeLevel: "9th Grade",
      studentCount: 24,
      averageGrade: 87,
      lastActivity: "2 hours ago",
      status: "active"
    },
    {
      id: 2,
      name: "Geometry - Period 3",
      subject: "Mathematics",
      gradeLevel: "10th Grade",
      studentCount: 22,
      averageGrade: 91,
      lastActivity: "1 day ago",
      status: "active"
    },
    {
      id: 3,
      name: "English Literature - Period 5",
      subject: "English",
      gradeLevel: "11th Grade",
      studentCount: 18,
      averageGrade: 89,
      lastActivity: "3 hours ago",
      status: "active"
    }
  ];

  const assignments = [
    {
      id: 1,
      title: "Chapter 5 Quiz",
      class: "Algebra I - Period 1",
      dueDate: "2024-01-15",
      submissions: 18,
      totalStudents: 24,
      status: "active"
    },
    {
      id: 2,
      title: "Geometry Proof Assignment",
      class: "Geometry - Period 3",
      dueDate: "2024-01-20",
      submissions: 15,
      totalStudents: 22,
      status: "active"
    }
  ];

  const handleCreateClass = () => {
    // Add class creation logic here
    toast({
      title: "Class Created",
      description: "New class has been created successfully."
    });
    setIsCreateDialogOpen(false);
    setFormData({
      name: "",
      subject: "",
      gradeLevel: "",
      description: "",
      schedule: "",
      maxStudents: ""
    });
  };

  const handleEditClass = () => {
    // Add class editing logic here
    toast({
      title: "Class Updated",
      description: "Class has been updated successfully."
    });
    setIsEditDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Class Management</h1>
          <p className="text-slate-600">Manage your classes, assignments, and student progress</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="class-name">Class Name</Label>
                <Input
                  id="class-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter class name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
              <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Select value={formData.subject} onValueChange={(value) => setFormData({ ...formData, subject: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="mathematics">Mathematics</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="science">Science</SelectItem>
                      <SelectItem value="history">History</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                  <Label htmlFor="grade-level">Grade Level</Label>
                  <Select value={formData.gradeLevel} onValueChange={(value) => setFormData({ ...formData, gradeLevel: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="9th">9th Grade</SelectItem>
                      <SelectItem value="10th">10th Grade</SelectItem>
                      <SelectItem value="11th">11th Grade</SelectItem>
                      <SelectItem value="12th">12th Grade</SelectItem>
                  </SelectContent>
                </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter class description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="schedule">Schedule</Label>
                <Input
                  id="schedule"
                    value={formData.schedule}
                    onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                    placeholder="e.g., Mon/Wed/Fri 9:00 AM"
                />
              </div>
              <div>
                  <Label htmlFor="max-students">Max Students</Label>
                <Input
                    id="max-students"
                  type="number"
                    value={formData.maxStudents}
                    onChange={(e) => setFormData({ ...formData, maxStudents: e.target.value })}
                    placeholder="30"
                />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateClass}>
                  Create Class
              </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="classes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="classes">Classes</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
        </TabsList>

        <TabsContent value="classes" className="space-y-4">
          <div className="grid gap-4">
            {classes.map((cls) => (
              <Card key={cls.id} className="edu-card">
            <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Book className="w-5 h-5 text-blue-500" />
                      <div>
                        <CardTitle className="text-lg">{cls.name}</CardTitle>
                        <p className="text-sm text-slate-600">{cls.subject} • {cls.gradeLevel}</p>
                      </div>
                    </div>
                <div className="flex items-center gap-2">
                      <Badge variant="outline">{cls.studentCount} students</Badge>
                      <Button size="sm" variant="outline" onClick={() => {
                        setSelectedClass(cls);
                        setIsEditDialogOpen(true);
                      }}>
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{cls.averageGrade}%</div>
                      <div className="text-sm text-blue-600">Average Grade</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{cls.studentCount}</div>
                      <div className="text-sm text-green-600">Enrolled Students</div>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <div className="text-sm text-orange-600">Last Activity</div>
                      <div className="text-sm text-orange-600">{cls.lastActivity}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
                </div>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Active Assignments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assignment</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Submissions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell className="font-medium">{assignment.title}</TableCell>
                      <TableCell>{assignment.class}</TableCell>
                      <TableCell>{assignment.dueDate}</TableCell>
                      <TableCell>
                        {assignment.submissions}/{assignment.totalStudents}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {assignment.submissions === assignment.totalStudents ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <Clock className="w-3 h-3 mr-1" />
                          )}
                          {assignment.submissions === assignment.totalStudents ? "Complete" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                            <Edit className="w-4 h-4" />
                  </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Student Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">64</div>
                  <div className="text-sm text-blue-600">Total Students</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">89%</div>
                  <div className="text-sm text-green-600">Average Attendance</div>
                  </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-3xl font-bold text-orange-600">87%</div>
                  <div className="text-sm text-orange-600">Average Grade</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Class Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-class-name">Class Name</Label>
              <Input
                id="edit-class-name"
                value={selectedClass?.name || ""}
                onChange={(e) => setSelectedClass({ ...selectedClass, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-subject">Subject</Label>
                <Select value={selectedClass?.subject || ""} onValueChange={(value) => setSelectedClass({ ...selectedClass, subject: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="History">History</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-grade-level">Grade Level</Label>
                <Select value={selectedClass?.gradeLevel || ""} onValueChange={(value) => setSelectedClass({ ...selectedClass, gradeLevel: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9th Grade">9th Grade</SelectItem>
                    <SelectItem value="10th Grade">10th Grade</SelectItem>
                    <SelectItem value="11th Grade">11th Grade</SelectItem>
                    <SelectItem value="12th Grade">12th Grade</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditClass}>
                Save Changes
              </Button>
            </div>
      </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}