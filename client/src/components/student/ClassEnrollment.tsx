import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { UserPlus, BookOpen, Users } from "lucide-react";

export default function ClassEnrollment() {
  const [classCode, setClassCode] = useState("");
  const { toast } = useToast();
  const { user } = useAuth();

  const enrollMutation = useMutation({
    mutationFn: (code: string) => apiRequest("POST", "/api/class/enroll", {
      classCode: code,
      studentId: user?.id || 1
    }),
    onSuccess: (response) => {
      response.json().then(data => {
        toast({
          title: "Successfully enrolled!",
          description: `You've joined ${data.class.name} - ${data.class.subject}`
        });
        setClassCode("");
      });
    },
    onError: (error: any) => {
      toast({
        title: "Enrollment failed",
        description: "Class code not found or enrollment error. Please check the code and try again.",
        variant: "destructive"
      });
    }
  });

  const handleEnroll = () => {
    if (!classCode.trim()) {
      toast({
        title: "Missing class code",
        description: "Please enter a class code to join.",
        variant: "destructive"
      });
      return;
    }
    
    if (classCode.length !== 6) {
      toast({
        title: "Invalid class code",
        description: "Class codes are 6 characters long.",
        variant: "destructive"
      });
      return;
    }

    enrollMutation.mutate(classCode.toUpperCase());
  };

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-edu-blue/10 rounded-full flex items-center justify-center mb-4">
          <UserPlus className="w-6 h-6 text-edu-blue" />
        </div>
        <CardTitle>Join a Class</CardTitle>
        <p className="text-slate-600 text-sm">
          Enter the class code provided by your teacher to join their class
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="classCode">Class Code</Label>
          <Input
            id="classCode"
            value={classCode}
            onChange={(e) => setClassCode(e.target.value.toUpperCase())}
            placeholder="Enter 6-character code"
            maxLength={6}
            className="text-center text-lg font-mono tracking-wider"
          />
        </div>
        
        <Button 
          onClick={handleEnroll} 
          className="w-full"
          disabled={enrollMutation.isPending}
        >
          {enrollMutation.isPending ? "Joining..." : "Join Class"}
        </Button>

        <div className="text-center text-sm text-slate-500 mt-6">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-1">
              <BookOpen className="w-4 h-4" />
              <span>Access lessons</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>Connect with classmates</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}