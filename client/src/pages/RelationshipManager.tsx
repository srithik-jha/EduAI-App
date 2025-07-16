import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export default function RelationshipManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedParent, setSelectedParent] = useState<string>("");
  const [selectedTeacher, setSelectedTeacher] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const students = (await apiRequest("/api/users?role=student", "GET")) as unknown as User[];
        const parents = (await apiRequest("/api/users?role=parent", "GET")) as unknown as User[];
        const teachers = (await apiRequest("/api/users?role=teacher", "GET")) as unknown as User[];
        setUsers([...students, ...parents, ...teachers]);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };
    fetchUsers();
  }, []);

  const handleLinkStudentToParent = async () => {
    if (!selectedStudent || !selectedParent) {
      toast({
        title: "Error",
        description: "Please select both student and parent",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/api/relationships/student-parent", "POST", {
        studentId: parseInt(selectedStudent),
        parentId: parseInt(selectedParent),
        relationshipType: "primary",
      });
      
      toast({
        title: "Success",
        description: "Student linked to parent successfully",
      });
      
      setSelectedStudent("");
      setSelectedParent("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to link student to parent",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLinkStudentToTeacher = async () => {
    if (!selectedStudent || !selectedTeacher) {
      toast({
        title: "Error",
        description: "Please select both student and teacher",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/api/relationships/student-teacher", "POST", {
        studentId: parseInt(selectedStudent),
        teacherId: parseInt(selectedTeacher),
        relationshipType: "primary",
      });
      
      toast({
        title: "Success",
        description: "Student linked to teacher successfully",
      });
      
      setSelectedStudent("");
      setSelectedTeacher("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to link student to teacher",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLinkParentToTeacher = async () => {
    if (!selectedParent || !selectedTeacher || !selectedStudent) {
      toast({
        title: "Error",
        description: "Please select parent, teacher, and student",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/api/relationships/parent-teacher", "POST", {
        parentId: parseInt(selectedParent),
        teacherId: parseInt(selectedTeacher),
        studentId: parseInt(selectedStudent),
        relationshipType: "academic",
      });
      
      toast({
        title: "Success",
        description: "Parent linked to teacher successfully",
      });
      
      setSelectedParent("");
      setSelectedTeacher("");
      setSelectedStudent("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to link parent to teacher",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Relationship Manager</h1>
      
      <div className="grid md:grid-cols-3 gap-6">
        {/* Link Student to Parent */}
        <Card>
          <CardHeader>
            <CardTitle>Link Student to Parent</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="student">Student</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "student").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="parent">Parent</Label>
              <Select value={selectedParent} onValueChange={setSelectedParent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select parent" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "parent").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleLinkStudentToParent} 
              disabled={loading || !selectedStudent || !selectedParent}
              className="w-full"
            >
              Link Student to Parent
            </Button>
          </CardContent>
        </Card>

        {/* Link Student to Teacher */}
        <Card>
          <CardHeader>
            <CardTitle>Link Student to Teacher</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="student">Student</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "student").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="teacher">Teacher</Label>
              <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                <SelectTrigger>
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "teacher").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleLinkStudentToTeacher} 
              disabled={loading || !selectedStudent || !selectedTeacher}
              className="w-full"
            >
              Link Student to Teacher
            </Button>
          </CardContent>
        </Card>

        {/* Link Parent to Teacher */}
        <Card>
          <CardHeader>
            <CardTitle>Link Parent to Teacher</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="parent">Parent</Label>
              <Select value={selectedParent} onValueChange={setSelectedParent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select parent" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "parent").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="teacher">Teacher</Label>
              <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                <SelectTrigger>
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "teacher").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="student">Student (Connecting)</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === "student").map(user => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.firstName} {user.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleLinkParentToTeacher} 
              disabled={loading || !selectedParent || !selectedTeacher || !selectedStudent}
              className="w-full"
            >
              Link Parent to Teacher
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 