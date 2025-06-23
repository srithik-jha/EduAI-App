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
import WellnessSection from "@/components/student/WellnessSection";
import Assessment from "@/components/student/Assessment";
import ProgressAchievements from "@/components/student/ProgressAchievements";
import ClassEnrollment from "@/components/student/ClassEnrollment";
import DuolingoFeatures from "@/components/student/DuolingoFeatures";
import SmartScheduler from "@/components/student/SmartScheduler";
import RewardsSystem from "@/components/student/RewardsSystem";
import SocialFeatures from "@/components/student/SocialFeatures";
import StoryMode from "@/components/student/StoryMode";
import EnhancedProgress from "@/components/student/EnhancedProgress";
import PersonalizedLearning from "@/components/student/PersonalizedLearning";
import AILessonGenerator from "@/components/student/AILessonGenerator";
import SmartStudyPlanner from "@/components/student/SmartStudyPlanner";
import { useAuth } from "@/contexts/AuthContext";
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
  Users,
  Star,
  Target,
  Calendar,
  Gem,
  UserPlus,
  BookOpenText,
  TrendingUp,
  Wand2,
  Calendar as CalendarSchedule
} from "lucide-react";
import { mockLearningPaths, mockAssignments } from "@/lib/mockData";

export default function StudentPortal() {
  const [activeSection, setActiveSection] = useState("learning-paths");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const studentLevel = 7;
  const currentXP = 1240;
  const nextLevelXP = 1500;
  const xpProgress = (currentXP / nextLevelXP) * 100;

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
      component: WellnessSection
    },
    {
      id: "join-class",
      label: "Join Class",
      icon: Users,
      component: ClassEnrollment
    },
    {
      id: "smart-scheduler",
      label: "Smart Scheduler",
      icon: Calendar,
      component: SmartScheduler
    },
    {
      id: "rewards",
      label: "Rewards & Shop",
      icon: Gem,
      component: RewardsSystem
    },
    {
      id: "social",
      label: "Friends & Social",
      icon: UserPlus,
      component: SocialFeatures
    },
    {
      id: "story-mode",
      label: "Story Adventures",
      icon: BookOpenText,
      component: StoryMode
    },
    {
      id: "enhanced-progress",
      label: "Progress Tracking",
      icon: TrendingUp,
      component: EnhancedProgress
    },
    {
      id: "personalized-learning",
      label: "AI Recommendations",
      icon: Brain,
      component: PersonalizedLearning
    },
    {
      id: "ai-lesson-generator",
      label: "AI Lesson Creator",
      icon: Wand2,
      component: AILessonGenerator
    },
    {
      id: "smart-study-planner",
      label: "Smart Planner",
      icon: CalendarSchedule,
      component: SmartStudyPlanner
    },
    {
      id: "gamification",
      label: "My Progress",
      icon: Trophy,
      component: () => <DuolingoFeatures userLevel={studentLevel} xpPoints={1250} streakDays={12} gems={85} />
    }
  ];

  const ActiveComponent = sidebarItems.find(item => item.id === activeSection)?.component || (() => <LearningPaths paths={mockLearningPaths} />);

  const handleLogout = () => {
    logout();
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
                <h2 className="font-bold text-lg">{user?.firstName ? `${user.firstName} ${user.lastName}` : user?.username}</h2>
                <p className="text-sm text-slate-600">Level {studentLevel} Explorer</p>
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
            <div className="mb-8 relative">
              {/* Gamified Header with animations */}
              <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-6 text-white mb-6 relative overflow-hidden">
                {/* Floating elements */}
                <div className="absolute top-2 right-4 w-6 h-6 bg-white/20 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                <div className="absolute top-8 right-12 w-4 h-4 bg-white/30 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></div>
                <div className="absolute bottom-4 left-8 w-5 h-5 bg-white/25 rounded-full animate-bounce" style={{animationDelay: '0.6s'}}></div>
                
                <div className="flex items-center justify-between relative z-10">
                  <div>
                    <h1 className="text-3xl font-bold mb-2 animate-pulse">
                      {sidebarItems.find(item => item.id === activeSection)?.label}
                    </h1>
                    <p className="text-blue-100 mb-3">
                      {activeSection === "learning-paths" && "🎯 Explore personalized learning journeys tailored to your goals"}
                      {activeSection === "assignments" && "📚 Complete your assignments and unlock new achievements"}
                      {activeSection === "games" && "🎮 Level up through fun and interactive learning games"}
                      {activeSection === "assessment" && "🧠 Tell us how you prefer to learn for better recommendations"}
                      {activeSection === "progress" && "🏆 Track your achievements and celebrate your learning victories"}
                      {activeSection === "ai-tutor" && "🤖 Get personalized help from your AI learning companion"}
                      {activeSection === "wellness" && "💚 Check in on your wellbeing and mental health journey"}
                      {activeSection === "gamification" && "🏅 Track streaks, earn badges, and compete on leaderboards"}
                    </p>
                    
                    {/* Quick Stats */}
                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
                        <Star className="w-4 h-4 text-yellow-300 mr-1" />
                        <span>1,250 XP</span>
                      </div>
                      <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
                        <Target className="w-4 h-4 text-green-300 mr-1" />
                        <span>12 Day Streak</span>
                      </div>
                      <div className="flex items-center bg-white/20 rounded-full px-3 py-1">
                        <Trophy className="w-4 h-4 text-orange-300 mr-1" />
                        <span>Level {studentLevel}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Level Progress Circle */}
                  <div className="text-center">
                    <div className="relative w-24 h-24">
                      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="none" />
                        <circle 
                          cx="50" 
                          cy="50" 
                          r="40" 
                          stroke="url(#gradient)" 
                          strokeWidth="8" 
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 40}`}
                          strokeDashoffset={`${2 * Math.PI * 40 * (1 - 0.75)}`}
                          className="transition-all duration-1000 ease-out"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#fbbf24" />
                            <stop offset="100%" stopColor="#f97316" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{studentLevel}</div>
                          <div className="text-xs opacity-80">Level</div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 text-xs">750/1000 XP</div>
                  </div>
                </div>
              </div>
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