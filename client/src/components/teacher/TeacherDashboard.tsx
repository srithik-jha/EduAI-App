import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  GraduationCap, 
  Users, 
  BookOpen, 
  TrendingUp, 
  AlertCircle,
  Clock,
  Target,
  Award,
  MessageSquare,
  BarChart3,
  Calendar,
  Plus
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";
import TeacherHelpRequests from "./TeacherHelpRequests";
import { useToast } from "@/hooks/use-toast";
import GradingAssistantAgent from "@/components/AgenticAI/GradingAssistantAgent";
import LessonPlanningAgent from "@/components/AgenticAI/LessonPlanningAgent";

// ... existing interfaces and component code ...

export default function TeacherDashboard() {
  // ... existing state and logic ...
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const { toast } = useToast();

  return (
    <div className="space-y-6 relative">
      <div className="flex gap-4 mb-4">
        <Button variant={activeTab === "dashboard" ? "default" : "outline"} onClick={() => setActiveTab("dashboard")}>Dashboard</Button>
        <Button variant={activeTab === "help" ? "default" : "outline"} onClick={() => setActiveTab("help")}>Help Requests</Button>
      </div>
      {activeTab === "help" ? (
        <TeacherHelpRequests teacherId={user?.id || 1} />
      ) : (
        <>
          {/* ... existing dashboard content ... */}
          {/* AI Agents Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GradingAssistantAgent />
            <LessonPlanningAgent />
          </div>
        </>
      )}
    </div>
  );
} 