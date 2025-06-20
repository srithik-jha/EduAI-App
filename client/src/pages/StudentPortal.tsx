import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import LearningPaths from "@/components/student/LearningPaths";
import LearningGames from "@/components/student/LearningGames";
import AIBuddy from "@/components/student/AIBuddy";
import Assignments from "@/components/student/Assignments";
import WellnessCheck from "@/components/student/WellnessCheck";
import Assessment from "@/components/student/Assessment";
import ProgressAchievements from "@/components/student/ProgressAchievements";
import ClassEnrollment from "@/components/student/ClassEnrollment";
import { 
  BookOpen, 
  PenTool, 
  GamepadIcon, 
  Brain, 
  Trophy, 
  MessageCircle, 
  Heart,
  Home,
  User,
  LogOut,
  Menu,
  X,
  Users
} from "lucide-react";
import { mockLearningPaths, mockAssignments } from "@/lib/mockData";

export default function StudentPortal() {
  const [activeSection, setActiveSection] = useState("learning-paths");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, signOut } = useAuth();

  const studentLevel = 7;
  const currentXP = 1240;
  const nextLevelXP = 1500;
  const xpProgress = (currentXP / nextLevelXP) * 100;

  // Redirect if not authenticated or not a student
  if (!user || user.role !== "student") {
    window.location.href = "/";
    return null;
  }

  const sidebarItems = [
    {
      id: "learning-paths",
      label: "Learning Paths",
      icon: BookOpen,
      component: () => <LearningPaths paths={mockLearningPaths} />
    },
    {
      id: "assignments",
      label: "Assignments & Lessons",
      icon: PenTool,
      component: () => <Assignments assignments={mockAssignments} />
    },
    {
      id: "games",
      label: "Games",
      icon: GamepadIcon,
      component: LearningGames
    },
    {
      id: "assessment",
      label: "Assessment",
      icon: Brain,
      component: Assessment
    },
    {
      id: "progress",
      label: "Progress & Achievements",
      icon: Trophy,
      component: ProgressAchievements
    },
    {
      id: "ai-tutor",
      label: "AI Tutor",
      icon: MessageCircle,
      component: AIBuddy
    },
    {
      id: "wellness",
      label: "Wellness",
      icon: Heart,
      component: WellnessCheck
    }
  ];

  const ActiveComponent = sidebarItems.find(item => item.id === activeSection)?.component || (() => <LearningPaths paths={mockLearningPaths} />);

  const handleLogout = () => {
    signOut();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-3">
              <div className="bg-edu-blue text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                {studentLevel}
              </div>
              <div>
                <h2 className="font-bold text-lg">{user?.firstName} {user?.lastName}</h2>
                <p className="text-sm text-slate-600">Level {studentLevel} Explorer • {user?.gradeLevel}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* XP Progress */}
          <div className="p-6 border-b">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {studentLevel + 1}</span>
                <span>{currentXP}/{nextLevelXP} XP</span>
              </div>
              <Progress value={xpProgress} className="h-2" />
              <p className="text-xs text-slate-600">
                {nextLevelXP - currentXP} XP needed for next level
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      isActive
                        ? 'bg-edu-blue text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white shadow-sm border-b p-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="font-bold text-lg">Student Portal</h1>
            <div></div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          <div className="max-w-5xl mx-auto">
            {/* Welcome Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                {sidebarItems.find(item => item.id === activeSection)?.label}
              </h1>
              <p className="text-slate-600">
                {activeSection === "learning-paths" && "Explore personalized learning journeys tailored to your goals"}
                {activeSection === "assignments" && "Complete your assignments and lessons"}
                {activeSection === "games" && "Learn through fun and interactive games"}
                {activeSection === "assessment" && "Tell us how you prefer to learn"}
                {activeSection === "progress" && "Track your achievements and learning progress"}
                {activeSection === "ai-tutor" && "Get help from your AI learning companion"}
                {activeSection === "wellness" && "Check in on your wellbeing and mental health"}
              </p>
            </div>

            {/* Active Component */}
            <ActiveComponent />
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}