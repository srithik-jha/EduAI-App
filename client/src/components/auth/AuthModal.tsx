import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Eye, EyeOff, UserPlus, LogIn } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    firstName: "",
    lastName: "",
    role: "",
    gradeLevel: "",
    teachingSubjects: [] as string[],
    assignedGrades: [] as string[],
    department: ""
  });
  const { toast } = useToast();

  const authMutation = useMutation({
    mutationFn: (data: any) => 
      apiRequest("POST", isSignUp ? "/api/auth/register" : "/api/auth/login", data),
    onSuccess: (response) => {
      response.json().then(data => {
        localStorage.setItem("user", JSON.stringify(data.user));
        onSuccess(data.user);
        onClose();
        toast({
          title: isSignUp ? "Account created successfully!" : "Welcome back!",
          description: `Logged in as ${data.user.firstName} ${data.user.lastName}`
        });
      });
    },
    onError: (error: any) => {
      toast({
        title: isSignUp ? "Registration failed" : "Login failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSignUp) {
      if (!formData.username || !formData.password || !formData.email || 
          !formData.firstName || !formData.lastName || !formData.role) {
        toast({
          title: "Missing information",
          description: "Please fill in all required fields.",
          variant: "destructive"
        });
        return;
      }
    } else {
      if (!formData.username || !formData.password) {
        toast({
          title: "Missing information", 
          description: "Please enter username and password.",
          variant: "destructive"
        });
        return;
      }
    }

    authMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubjectToggle = (subject: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      teachingSubjects: checked 
        ? [...prev.teachingSubjects, subject]
        : prev.teachingSubjects.filter(s => s !== subject)
    }));
  };

  const handleGradeToggle = (grade: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      assignedGrades: checked
        ? [...prev.assignedGrades, grade]
        : prev.assignedGrades.filter(g => g !== grade)
    }));
  };

  const resetForm = () => {
    setFormData({
      username: "",
      password: "",
      email: "",
      firstName: "",
      lastName: "",
      role: "",
      gradeLevel: "",
      teachingSubjects: [],
      assignedGrades: [],
      department: ""
    });
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    resetForm();
  };

  const subjects = [
    "Mathematics", "Science", "English", "History", "Physics", "Chemistry", 
    "Biology", "Geography", "Art", "Music", "Physical Education", "Computer Science"
  ];

  const grades = [
    "Kindergarten", "1st Grade", "2nd Grade", "3rd Grade", "4th Grade", "5th Grade",
    "6th Grade", "7th Grade", "8th Grade", "9th Grade", "10th Grade", "11th Grade", "12th Grade"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isSignUp ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
            {isSignUp ? "Create Account" : "Sign In"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleInputChange("firstName", e.target.value)}
                required={isSignUp}
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleInputChange("lastName", e.target.value)}
                required={isSignUp}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="username">Username *</Label>
            <Input
              id="username"
              value={formData.username}
              onChange={(e) => handleInputChange("username", e.target.value)}
              required
            />
          </div>

          {isSignUp && (
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <Label htmlFor="password">Password *</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {isSignUp && (
            <>
              <div>
                <Label htmlFor="role">Role *</Label>
                <Select onValueChange={(value) => handleInputChange("role", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                    <SelectItem value="parent">Parent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === "student" && (
                <div>
                  <Label htmlFor="gradeLevel">Grade Level</Label>
                  <Select onValueChange={(value) => handleInputChange("gradeLevel", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade level" />
                    </SelectTrigger>
                    <SelectContent>
                      {grades.map(grade => (
                        <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {formData.role === "teacher" && (
                <>
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      value={formData.department}
                      onChange={(e) => handleInputChange("department", e.target.value)}
                      placeholder="e.g., Mathematics Department"
                    />
                  </div>

                  <div>
                    <Label>Teaching Subjects *</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2 max-h-32 overflow-y-auto">
                      {subjects.map(subject => (
                        <div key={subject} className="flex items-center space-x-2">
                          <Checkbox
                            id={subject}
                            checked={formData.teachingSubjects.includes(subject)}
                            onCheckedChange={(checked) => 
                              handleSubjectToggle(subject, checked as boolean)
                            }
                          />
                          <Label htmlFor={subject} className="text-sm">
                            {subject}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Assigned Grades *</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2 max-h-32 overflow-y-auto">
                      {grades.map(grade => (
                        <div key={grade} className="flex items-center space-x-2">
                          <Checkbox
                            id={grade}
                            checked={formData.assignedGrades.includes(grade)}
                            onCheckedChange={(checked) => 
                              handleGradeToggle(grade, checked as boolean)
                            }
                          />
                          <Label htmlFor={grade} className="text-sm">
                            {grade}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          <Button 
            type="submit" 
            className="w-full"
            disabled={authMutation.isPending}
          >
            {authMutation.isPending 
              ? (isSignUp ? "Creating Account..." : "Signing In...") 
              : (isSignUp ? "Create Account" : "Sign In")
            }
          </Button>

          <div className="text-center">
            <Button
              type="button"
              variant="link"
              onClick={switchMode}
              className="text-sm"
            >
              {isSignUp 
                ? "Already have an account? Sign in" 
                : "Need an account? Sign up"
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}