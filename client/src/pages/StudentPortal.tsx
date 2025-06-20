import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import LearningPaths from "@/components/student/LearningPaths";
import LearningGames from "@/components/student/LearningGames";
import AIBuddy from "@/components/student/AIBuddy";
import Assignments from "@/components/student/Assignments";
import WellnessCheck from "@/components/student/WellnessCheck";
import Assessment from "@/components/student/Assessment";
import ProgressAchievements from "@/components/student/ProgressAchievements";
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
  X
} from "lucide-react";

export default function StudentPortal() {
  const [activeSection, setActiveSection] = useState("learning-paths");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const studentLevel = 7;
  const currentXP = 1240;
  const nextLevelXP = 1500;
  const xpProgress = (currentXP / nextLevelXP) * 100;

  const sidebarItems = [
    {
      id: "learning-paths",
      label: "Learning Paths",
      icon: BookOpen,
      component: LearningPaths
    },
    {
      id: "assignments",
      label: "Assignments & Lessons",
      icon: PenTool,
      component: Assignments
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

  const ActiveComponent = sidebarItems.find(item => item.id === activeSection)?.component || LearningPaths;

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Header */}
        <div className="edu-gradient-blue rounded-2xl text-white p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, Alex! 👋</h1>
              <p className="text-blue-100">Ready to continue your learning journey?</p>
            </div>
            <div className="text-center">
              <div className="bg-white/20 rounded-full w-20 h-20 flex items-center justify-center mb-2">
                <span className="text-2xl font-bold">{studentLevel}</span>
              </div>
              <p className="text-sm text-blue-100">Level</p>
            </div>
          </div>
          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-blue-100">XP Progress</span>
              <span className="text-sm text-blue-100">{currentXP} / {nextLevelXP} XP</span>
            </div>
            <div className="bg-white/20 rounded-full h-3">
              <div 
                className="bg-yellow-400 h-3 rounded-full transition-all duration-500" 
                style={{ width: `${xpProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="edu-card p-6">
            <CardContent className="p-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Learning Streak</p>
                  <p className="text-2xl font-bold text-edu-orange">12 days</p>
                </div>
                <Flame className="w-8 h-8 text-edu-orange" />
              </div>
            </CardContent>
          </Card>
          <Card className="edu-card p-6">
            <CardContent className="p-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Badges Earned</p>
                  <p className="text-2xl font-bold text-edu-green">{dashboard?.achievements?.length || 8}</p>
                </div>
                <Medal className="w-8 h-8 text-edu-green" />
              </div>
            </CardContent>
          </Card>
          <Card className="edu-card p-6">
            <CardContent className="p-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Assignments Due</p>
                  <p className="text-2xl font-bold text-red-500">{dashboard?.assignments?.length || 3}</p>
                </div>
                <Clock className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="edu-card p-6">
            <CardContent className="p-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Wellness Score</p>
                  <p className="text-2xl font-bold text-edu-purple">85%</p>
                </div>
                <Heart className="w-8 h-8 text-edu-purple" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <LearningPaths paths={dashboard?.learningPaths || []} />
            <LearningGames />
            <Assignments assignments={dashboard?.assignments || []} />
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <AIBuddy />
            
            {/* Achievements */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Recent Achievements</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  {dashboard?.achievements?.slice(-2).map((achievement, index) => (
                    <div key={achievement.id} className="flex items-center">
                      <div className="bg-yellow-100 w-10 h-10 rounded-full flex items-center justify-center mr-3">
                        <Medal className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{achievement.title}</p>
                        <p className="text-xs text-slate-600">{achievement.description}</p>
                      </div>
                    </div>
                  )) || (
                    <>
                      <div className="flex items-center">
                        <div className="bg-yellow-100 w-10 h-10 rounded-full flex items-center justify-center mr-3">
                          <Medal className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Math Master</p>
                          <p className="text-xs text-slate-600">Completed 10 algebra problems</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <div className="bg-green-100 w-10 h-10 rounded-full flex items-center justify-center mr-3">
                          <Medal className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Science Explorer</p>
                          <p className="text-xs text-slate-600">Finished cell biology path</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <WellnessCheck />
          </div>
        </div>
      </div>
    </div>
  );
}
