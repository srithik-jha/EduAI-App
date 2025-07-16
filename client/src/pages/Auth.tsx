import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { GraduationCap, Users, BookOpen } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  role: z.enum(["student", "teacher", "parent"]),
  gradeLevel: z.string().optional(),
  teachingSubjects: z.array(z.string()).optional(),
  assignedGrades: z.array(z.string()).optional(),
  childUsername: z.string().optional(), // <-- Add this line
});

export default function Auth() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { login } = useAuth();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      role: "student",
      gradeLevel: "",
      teachingSubjects: [],
      assignedGrades: [],
      childUsername: "", // <-- Add this line
    },
  });

  const onLogin = async (values: z.infer<typeof loginSchema>) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Login successful!",
          description: `Welcome back, ${data.user.firstName}!`,
        });
        
        // Use the AuthContext login function
        login(data.user);
        
        // Redirect to appropriate portal
        const portal = data.user.role === "student" ? "/student" : 
                     data.user.role === "teacher" ? "/teacher" : "/parent";
        window.location.href = portal;
      } else {
        toast({
          title: "Login failed",
          description: data.error || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (error) {
      // Fallback to mock login for testing
      const mockUser = {
        id: 1,
        username: values.username,
        email: "test@example.com",
        role: "student",
        firstName: "Test",
        lastName: "User",
        gradeLevel: "8"
      };
      
      login(mockUser);
      toast({
        title: "Mock Login successful!",
        description: "Welcome back, Test User!",
      });
      window.location.href = "/student";
    } finally {
      setIsLoading(false);
    }
  };

  const onRegister = async (values: z.infer<typeof registerSchema>) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // If parent and childStudentUsername is provided, attempt to link after registration
        if (values.role === "parent" && values.childUsername) {
          // Fetch the student user by username
          const studentRes = await fetch(`/api/users/by-username/${values.childUsername}`);
          if (studentRes.ok) {
            const student = await studentRes.json();
            // Link parent and student
            await fetch("/api/relationships/student-parent", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                studentId: student.id,
                parentId: data.user.id,
                relationshipType: "primary"
              })
            });
          }
        }
        toast({
          title: "Account created successfully!",
          description: `Welcome to EduAI, ${data.user.firstName}! You can now log in.`,
        });
        registerForm.reset();
      } else {
        toast({
          title: "Registration failed",
          description: data.error || "Unable to create account",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Registration failed",
        description: "Unable to connect to server",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const selectedRole = registerForm.watch("role");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">EduAI Platform</h1>
          <p className="text-gray-600">AI-powered education for students, teachers, and parents</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Sign In</TabsTrigger>
            <TabsTrigger value="register">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card>
              <CardHeader>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>Sign in to access your portal</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username or Email</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your username or email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="Enter your password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Signing in..." : "Sign In"}
                    </Button>
                  </form>
                </Form>
                
                {/* Quick Access for Testing */}
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-3">Quick Access (Testing)</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const mockUser = { id: 1, username: "student", email: "student@test.com", role: "student", firstName: "Student", lastName: "User", gradeLevel: "8" };
                        login(mockUser);
                        window.location.href = "/student";
                      }}
                    >
                      Student
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const mockUser = { id: 2, username: "teacher", email: "teacher@test.com", role: "teacher", firstName: "Teacher", lastName: "User", teachingSubjects: ["Math", "Science"] };
                        login(mockUser);
                        window.location.href = "/teacher";
                      }}
                    >
                      Teacher
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        const mockUser = { id: 3, username: "parent", email: "parent@test.com", role: "parent", firstName: "Parent", lastName: "User" };
                        login(mockUser);
                        window.location.href = "/parent";
                      }}
                    >
                      Parent
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register">
            <Card>
              <CardHeader>
                <CardTitle>Create Account</CardTitle>
                <CardDescription>Choose your portal and get started</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>I am a...</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select your role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="student">
                                <div className="flex items-center gap-2">
                                  <GraduationCap className="h-4 w-4" />
                                  Student
                                </div>
                              </SelectItem>
                              <SelectItem value="teacher">
                                <div className="flex items-center gap-2">
                                  <BookOpen className="h-4 w-4" />
                                  Teacher
                                </div>
                              </SelectItem>
                              <SelectItem value="parent">
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4" />
                                  Parent
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={registerForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="Choose a unique username" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="your.email@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {selectedRole === "student" && (
                      <FormField
                        control={registerForm.control}
                        name="gradeLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Grade Level</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select your grade" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="1">1st Grade</SelectItem>
                                <SelectItem value="2">2nd Grade</SelectItem>
                                <SelectItem value="3">3rd Grade</SelectItem>
                                <SelectItem value="4">4th Grade</SelectItem>
                                <SelectItem value="5">5th Grade</SelectItem>
                                <SelectItem value="6">6th Grade</SelectItem>
                                <SelectItem value="7">7th Grade</SelectItem>
                                <SelectItem value="8">8th Grade</SelectItem>
                                <SelectItem value="9">9th Grade</SelectItem>
                                <SelectItem value="10">10th Grade</SelectItem>
                                <SelectItem value="11">11th Grade</SelectItem>
                                <SelectItem value="12">12th Grade</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {selectedRole === "teacher" && (
                      <div className="space-y-4">
                        <FormField
                          control={registerForm.control}
                          name="teachingSubjects"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Teaching Subjects</FormLabel>
                              <FormControl>
                                <Select 
                                  onValueChange={(value) => {
                                    const currentSubjects = field.value || [];
                                    if (!currentSubjects.includes(value)) {
                                      field.onChange([...currentSubjects, value]);
                                    }
                                  }}
                                >
                                  <SelectTrigger>
                                    <SelectValue 
                                      placeholder={
                                        field.value && field.value.length > 0 
                                          ? `${field.value.length} subject(s) selected: ${field.value.join(', ')}`
                                          : "Select subjects you teach"
                                      } 
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                                    <SelectItem value="Science">Science</SelectItem>
                                    <SelectItem value="English">English</SelectItem>
                                    <SelectItem value="History">History</SelectItem>
                                    <SelectItem value="Art">Art</SelectItem>
                                    <SelectItem value="Music">Music</SelectItem>
                                    <SelectItem value="Physical Education">Physical Education</SelectItem>
                                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              {field.value && field.value.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {field.value.map((subject: string) => (
                                    <Badge 
                                      key={subject} 
                                      variant="secondary" 
                                      className="cursor-pointer"
                                      onClick={() => {
                                        field.onChange(field.value?.filter((s: string) => s !== subject) || []);
                                      }}
                                    >
                                      {subject} ×
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={registerForm.control}
                          name="assignedGrades"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Assigned Grade Levels</FormLabel>
                              <FormControl>
                                <Select 
                                  onValueChange={(value) => {
                                    const currentGrades = field.value || [];
                                    if (!currentGrades.includes(value)) {
                                      field.onChange([...currentGrades, value]);
                                    }
                                  }}
                                >
                                  <SelectTrigger>
                                    <SelectValue 
                                      placeholder={
                                        field.value && field.value.length > 0 
                                          ? `${field.value.length} grade(s) selected: ${field.value.join(', ')}`
                                          : "Select grades you teach"
                                      } 
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="1">1st Grade</SelectItem>
                                    <SelectItem value="2">2nd Grade</SelectItem>
                                    <SelectItem value="3">3rd Grade</SelectItem>
                                    <SelectItem value="4">4th Grade</SelectItem>
                                    <SelectItem value="5">5th Grade</SelectItem>
                                    <SelectItem value="6">6th Grade</SelectItem>
                                    <SelectItem value="7">7th Grade</SelectItem>
                                    <SelectItem value="8">8th Grade</SelectItem>
                                    <SelectItem value="9">9th Grade</SelectItem>
                                    <SelectItem value="10">10th Grade</SelectItem>
                                    <SelectItem value="11">11th Grade</SelectItem>
                                    <SelectItem value="12">12th Grade</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              {field.value && field.value.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {field.value.map((grade: string) => (
                                    <Badge 
                                      key={grade} 
                                      variant="secondary" 
                                      className="cursor-pointer"
                                      onClick={() => {
                                        field.onChange(field.value?.filter((g: string) => g !== grade) || []);
                                      }}
                                    >
                                      Grade {grade} ×
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}

                    {selectedRole === "parent" && (
                      <FormField
                        control={registerForm.control}
                        name="childUsername"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Child's Student Username (optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your child's student username to link accounts" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="Create a secure password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Creating account..." : "Create Account"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}