import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Users, UserPlus, UserMinus, Link, Unlink } from "lucide-react";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  gradeLevel?: string;
}

interface Relationship {
  id: number;
  studentId?: number;
  parentId?: number;
  teacherId?: number;
  relationshipType: string;
  isActive: boolean;
  createdAt: string;
}

export default function RelationshipManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedParent, setSelectedParent] = useState<string>("");
  const [selectedTeacher, setSelectedTeacher] = useState<string>("");
  const [relationshipType, setRelationshipType] = useState<string>("primary");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const studentsRes = await apiRequest("/api/users?role=student", "GET");
        const students = Array.isArray(studentsRes) ? studentsRes : await studentsRes.json();
        const parentsRes = await apiRequest("/api/users?role=parent", "GET");
        const parents = Array.isArray(parentsRes) ? parentsRes : await parentsRes.json();
        const teachersRes = await apiRequest("/api/users?role=teacher", "GET");
        const teachers = Array.isArray(teachersRes) ? teachersRes : await teachersRes.json();
        setUsers([...(students || []), ...(parents || []), ...(teachers || [])]);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to fetch users",
          variant: "destructive",
        });
      }
    };
    fetchUsers();
  }, [toast]);

  // Fetch relationships
  useEffect(() => {
    const fetchRelationships = async () => {
      try {
        const studentParentRes = await apiRequest("/api/relationships/student-parent", "GET");
        const studentParent = Array.isArray(studentParentRes) ? studentParentRes : await studentParentRes.json();
        const studentTeacherRes = await apiRequest("/api/relationships/student-teacher", "GET");
        const studentTeacher = Array.isArray(studentTeacherRes) ? studentTeacherRes : await studentTeacherRes.json();
        const parentTeacherRes = await apiRequest("/api/relationships/parent-teacher", "GET");
        const parentTeacher = Array.isArray(parentTeacherRes) ? parentTeacherRes : await parentTeacherRes.json();
        setRelationships([...(studentParent || []), ...(studentTeacher || []), ...(parentTeacher || [])]);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to fetch relationships",
          variant: "destructive",
        });
      }
    };
    fetchRelationships();
  }, [toast]);

  const handleCreateStudentParentRelationship = async () => {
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
        relationshipType,
      });
      
      toast({
        title: "Success",
        description: "Student-Parent relationship created successfully",
      });
      
      // Refresh relationships
      const updatedRelationshipsRes = await apiRequest("/api/relationships/student-parent", "GET");
      const updatedRelationships = Array.isArray(updatedRelationshipsRes) ? updatedRelationshipsRes : await updatedRelationshipsRes.json();
      setRelationships(prev => [...prev.filter(r => !r.studentId || !r.parentId), ...updatedRelationships]);
      
      setSelectedStudent("");
      setSelectedParent("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create relationship",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudentTeacherRelationship = async () => {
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
        relationshipType,
      });
      
      toast({
        title: "Success",
        description: "Student-Teacher relationship created successfully",
      });
      
      // Refresh relationships
      const updatedRelationshipsRes = await apiRequest("/api/relationships/student-teacher", "GET");
      const updatedRelationships = Array.isArray(updatedRelationshipsRes) ? updatedRelationshipsRes : await updatedRelationshipsRes.json();
      setRelationships(prev => [...prev.filter(r => !r.studentId || !r.teacherId), ...updatedRelationships]);
      
      setSelectedStudent("");
      setSelectedTeacher("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create relationship",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateParentTeacherRelationship = async () => {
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
        relationshipType,
      });
      
      toast({
        title: "Success",
        description: "Parent-Teacher relationship created successfully",
      });
      
      // Refresh relationships
      const updatedRelationshipsRes = await apiRequest("/api/relationships/parent-teacher", "GET");
      const updatedRelationships = Array.isArray(updatedRelationshipsRes) ? updatedRelationshipsRes : await updatedRelationshipsRes.json();
      setRelationships(prev => [...prev.filter(r => !r.parentId || !r.teacherId), ...updatedRelationships]);
      
      setSelectedParent("");
      setSelectedTeacher("");
      setSelectedStudent("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create relationship",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRelationship = async (relationshipId: number, type: string) => {
    try {
      await apiRequest(`/api/relationships/${type}/${relationshipId}`, "DELETE");
      
      toast({
        title: "Success",
        description: "Relationship deleted successfully",
      });
      
      setRelationships(prev => prev.filter(r => r.id !== relationshipId));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete relationship",
        variant: "destructive",
      });
    }
  };

  const getStudentParentRelationships = () => {
    return relationships.filter(r => r.studentId && r.parentId);
  };

  const getStudentTeacherRelationships = () => {
    return relationships.filter(r => r.studentId && r.teacherId);
  };

  const getParentTeacherRelationships = () => {
    return relationships.filter(r => r.parentId && r.teacherId && r.studentId);
  };

  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : `User ${userId}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Users className="w-6 h-6" />
        <h2 className="text-2xl font-bold">Relationship Manager</h2>
      </div>

      {/* Create Relationships */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Student-Parent Relationship */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Link Student to Parent
            </CardTitle>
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
                      {user.firstName} {user.lastName} (Grade {user.gradeLevel})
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
            <div>
              <Label htmlFor="relationshipType">Relationship Type</Label>
              <Select value={relationshipType} onValueChange={setRelationshipType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="guardian">Guardian</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleCreateStudentParentRelationship} 
              disabled={loading || !selectedStudent || !selectedParent}
              className="w-full"
            >
              <Link className="w-4 h-4 mr-2" />
              Create Relationship
            </Button>
          </CardContent>
        </Card>

        {/* Student-Teacher Relationship */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Link Student to Teacher
            </CardTitle>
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
                      {user.firstName} {user.lastName} (Grade {user.gradeLevel})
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
              <Label htmlFor="relationshipType">Relationship Type</Label>
              <Select value={relationshipType} onValueChange={setRelationshipType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="tutor">Tutor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleCreateStudentTeacherRelationship} 
              disabled={loading || !selectedStudent || !selectedTeacher}
              className="w-full"
            >
              <Link className="w-4 h-4 mr-2" />
              Create Relationship
            </Button>
          </CardContent>
        </Card>

        {/* Parent-Teacher Relationship */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Link Parent to Teacher
            </CardTitle>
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
                      {user.firstName} {user.lastName} (Grade {user.gradeLevel})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="relationshipType">Relationship Type</Label>
              <Select value={relationshipType} onValueChange={setRelationshipType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="academic">Academic</SelectItem>
                  <SelectItem value="communication">Communication</SelectItem>
                  <SelectItem value="conference">Conference</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleCreateParentTeacherRelationship} 
              disabled={loading || !selectedParent || !selectedTeacher || !selectedStudent}
              className="w-full"
            >
              <Link className="w-4 h-4 mr-2" />
              Create Relationship
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* View Relationships */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Student-Parent Relationships */}
        <Card>
          <CardHeader>
            <CardTitle>Student-Parent Relationships</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {getStudentParentRelationships().map(relationship => (
                <div key={relationship.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{getUserName(relationship.studentId!)}</p>
                    <p className="text-sm text-gray-600">→ {getUserName(relationship.parentId!)}</p>
                    <Badge variant="outline" className="text-xs">
                      {relationship.relationshipType}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteRelationship(relationship.id, "student-parent")}
                  >
                    <Unlink className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {getStudentParentRelationships().length === 0 && (
                <p className="text-gray-500 text-center py-4">No relationships found</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Student-Teacher Relationships */}
        <Card>
          <CardHeader>
            <CardTitle>Student-Teacher Relationships</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {getStudentTeacherRelationships().map(relationship => (
                <div key={relationship.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{getUserName(relationship.studentId!)}</p>
                    <p className="text-sm text-gray-600">→ {getUserName(relationship.teacherId!)}</p>
                    <Badge variant="outline" className="text-xs">
                      {relationship.relationshipType}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteRelationship(relationship.id, "student-teacher")}
                  >
                    <Unlink className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {getStudentTeacherRelationships().length === 0 && (
                <p className="text-gray-500 text-center py-4">No relationships found</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Parent-Teacher Relationships */}
        <Card>
          <CardHeader>
            <CardTitle>Parent-Teacher Relationships</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {getParentTeacherRelationships().map(relationship => (
                <div key={relationship.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <p className="font-medium">{getUserName(relationship.parentId!)}</p>
                    <p className="text-sm text-gray-600">→ {getUserName(relationship.teacherId!)}</p>
                    <p className="text-xs text-gray-500">via {getUserName(relationship.studentId!)}</p>
                    <Badge variant="outline" className="text-xs">
                      {relationship.relationshipType}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteRelationship(relationship.id, "parent-teacher")}
                  >
                    <Unlink className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {getParentTeacherRelationships().length === 0 && (
                <p className="text-gray-500 text-center py-4">No relationships found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 