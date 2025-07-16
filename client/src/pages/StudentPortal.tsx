import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import ClassTabs from "@/components/student/ClassTabs";
import DuolingoFeatures from "@/components/student/DuolingoFeatures";
import SmartScheduler from "@/components/student/SmartScheduler";
import RewardsSystem from "@/components/student/RewardsSystem";
import SocialFeatures from "@/components/student/SocialFeatures";
import StoryMode from "@/components/student/StoryMode";
import EnhancedProgress from "@/components/student/EnhancedProgress";
import AILessonGenerator from "@/components/student/AILessonGenerator";
import SmartStudyPlanner from "@/components/student/SmartStudyPlanner";
import EnhancedItemShop from "@/components/student/EnhancedItemShop";
import AnimatedAchievementShowcase from "@/components/student/AnimatedAchievementShowcase";
import RewardsOnly from "@/components/student/RewardsOnly";
import LikeTest from "@/components/student/LikeTest";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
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
  Calendar as CalendarSchedule,
  ShoppingBag,
  Bot,
  Coins,
  Settings
} from "lucide-react";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";
import ProactiveStudyAgent from "@/components/AgenticAI/ProactiveStudyAgent";
import WellnessAgent from "@/components/AgenticAI/WellnessAgent";
import EduShopRewardAgent from "@/components/AgenticAI/EduShopRewardAgent";
import KidFriendlyGamifiedUI from "@/components/AgenticAI/KidFriendlyGamifiedUI";
import TestAgentConnection from "@/components/AgenticAI/TestAgentConnection";
import HelpRequestModal from "@/components/student/HelpRequestModal";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AccessibilitySettings from "@/components/accessibility/AccessibilitySettings";
import { AccessibilityProvider } from "@/components/accessibility/AccessibilityProvider";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

function GeneralSettings() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [gradeLevel, setGradeLevel] = useState(user?.gradeLevel || "");
  const [saving, setSaving] = useState(false);

  // Notification preferences (localStorage per user)
  const notifKey = user ? `student-notifications-${user.id}` : undefined;
  const [emailNotif, setEmailNotif] = useState(() => {
    if (!notifKey) return true;
    const saved = localStorage.getItem(notifKey);
    if (saved) return JSON.parse(saved).email;
    return true;
  });
  const [smsNotif, setSmsNotif] = useState(() => {
    if (!notifKey) return false;
    const saved = localStorage.getItem(notifKey);
    if (saved) return JSON.parse(saved).sms;
    return false;
  });

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const handleSave = () => {
    if (!user) return;
    setSaving(true);
    const updatedUser = { ...user, firstName, lastName, gradeLevel };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    login(updatedUser); // update context
    // Save notification preferences
    if (notifKey) {
      localStorage.setItem(notifKey, JSON.stringify({ email: emailNotif, sms: smsNotif }));
    }
    setSaving(false);
    toast({
      title: "Profile Updated",
      description: "Your profile and notification settings have been saved.",
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPassword(true);
    // Simulate password check/change
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: "Error", description: "Please fill in all password fields.", variant: "destructive" });
      setChangingPassword(false);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Error", description: "New passwords do not match.", variant: "destructive" });
      setChangingPassword(false);
      return;
    }
    // Simulate success
    setTimeout(() => {
      setChangingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({ title: "Password Changed", description: "Your password has been updated." });
    }, 1000);
  };

  return (
    <div className="space-y-10 max-w-lg">
      {/* Profile Section */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold mb-2">Profile</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <Input value={user?.email || ""} disabled className="bg-slate-100" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">First Name</label>
              <Input value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name</label>
              <Input value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>
          {user?.gradeLevel !== undefined && (
            <div>
              <label className="block text-sm font-medium mb-1">Grade Level</label>
              <Input value={gradeLevel} onChange={e => setGradeLevel(e.target.value)} />
            </div>
          )}
        </div>
      </div>

      {/* Notification Preferences Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold mb-2">Notifications</h3>
        <div className="flex items-center justify-between">
          <span className="text-sm">Email Notifications</span>
          <Switch checked={emailNotif} onCheckedChange={setEmailNotif} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">SMS Notifications</span>
          <Switch checked={smsNotif} onCheckedChange={setSmsNotif} />
        </div>
      </div>

      {/* Password Change Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold mb-2">Change Password</h3>
        <form className="space-y-3" onSubmit={handlePasswordChange}>
          <div>
            <label className="block text-sm font-medium mb-1">Current Password</label>
            <Input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} autoComplete="current-password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">New Password</label>
            <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} autoComplete="new-password" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirm New Password</label>
            <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password" />
          </div>
          <Button type="submit" disabled={changingPassword} className="mt-2">
            {changingPassword ? "Changing..." : "Change Password"}
          </Button>
        </form>
      </div>

      {/* Save Button for Profile/Notifications */}
      <Button onClick={handleSave} disabled={saving} className="mt-4">
        {saving ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
}

function StudentPortalContent() {
  const [activeSection, setActiveSection] = useState("learning-paths");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const { toast } = useToast();

  const studentLevel = 7;
  const currentXP = 1240;
  const nextLevelXP = 1500;
  const xpProgress = (currentXP / nextLevelXP) * 100;

  // Fetch student dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ["student-dashboard", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const response = await fetch(`/api/student/${user.id}/dashboard`);
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      return response.json();
    },
    enabled: !!user?.id
  });

  const sidebarItems = [
    {
      id: "learning-paths",
      label: "Learning Paths",
      icon: BookOpen,
      component: () => (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">My Learning Paths</h3>
            {dashboardLoading ? (
              <div className="text-center py-8">
                <p className="text-slate-500">Loading learning paths...</p>
              </div>
            ) : (
              <LearningPaths paths={dashboardData?.learningPaths || []} />
            )}
          </div>
        </div>
      )
    },
    {
      id: "assignments",
      label: "Assignments & Lessons",
      icon: PenTool,
      component: () => (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">My Assignments</h3>
            {dashboardLoading ? (
              <div className="text-center py-8">
                <p className="text-slate-500">Loading assignments...</p>
              </div>
            ) : (
              <Assignments assignments={dashboardData?.assignments || []} />
            )}
          </div>
        </div>
      )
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
      component: () => (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Achievement Showcase & Collaborative Rewards
            </h3>
            <AnimatedAchievementShowcase />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Star className="h-5 w-5" />
              Personal Progress Overview
            </h3>
            <ProgressAchievements />
          </div>
        </div>
      )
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
      id: "my-classes",
      label: "My Classes",
      icon: BookOpen,
      component: ClassTabs
    },
    {
      id: "schedule-planner",
      label: "Schedule & Planning",
      icon: Calendar,
      component: () => (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Smart Scheduling & Study Planning
            </h3>
            <Tabs defaultValue="scheduler" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="scheduler">Smart Scheduler</TabsTrigger>
                <TabsTrigger value="planner">Study Planner</TabsTrigger>
              </TabsList>
              <TabsContent value="scheduler" className="mt-6">
                <SmartScheduler />
              </TabsContent>
              <TabsContent value="planner" className="mt-6">
                <SmartStudyPlanner />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )
    },
    {
      id: "rewards",
      label: "Rewards & Achievements",
      icon: Trophy,
      component: () => <RewardsOnly />
    },
    {
      id: "like-test",
      label: "Skill Tests & XP Boost",
      icon: Target,
      component: LikeTest
    },
    {
      id: "shop",
      label: "EduShop",
      icon: ShoppingBag,
      component: () => (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Enhanced Item Shop
            </h3>
            <EnhancedItemShop />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Gem className="h-5 w-5" />
              AI Reward Agent
            </h3>
            <EduShopRewardAgent studentId={String(user?.id || '')} />
          </div>
        </div>
      )
    },
    {
      id: "ai-agents",
      label: "AI Learning Friends",
      icon: Bot,
      component: () => (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Your AI Learning Adventure
            </h3>
            <KidFriendlyGamifiedUI studentId={String(user?.id || '')} />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Proactive Study Agent
            </h3>
            <ProactiveStudyAgent studentId={String(user?.id || '')} />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Wellness Agent
            </h3>
            <WellnessAgent studentId={String(user?.id || '')} />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Coins className="h-5 w-5" />
              Agent Connection Test
            </h3>
            <TestAgentConnection userId={String(user?.id || '')} userRole="student" />
          </div>
        </div>
      )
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
      id: "progress-overview",
      label: "Progress & Stats",
      icon: Trophy,
      component: () => (
        <div className="space-y-6">
          <DuolingoFeatures userLevel={studentLevel} xpPoints={1250} streakDays={12} gems={85} />
          <EnhancedProgress />
        </div>
      )
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      component: () => (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Settings className="h-6 w-6 text-blue-600" />
            Settings
          </h3>
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
            </TabsList>
            <TabsContent value="general">
              <GeneralSettings />
            </TabsContent>
            <TabsContent value="accessibility">
              <AccessibilitySettings />
            </TabsContent>
          </Tabs>
        </div>
      )
    }
  ];

  const ActiveComponent = sidebarItems.find(item => item.id === activeSection)?.component || (() => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">My Learning Paths</h3>
        {dashboardLoading ? (
          <div className="text-center py-8">
            <p className="text-slate-500">Loading learning paths...</p>
          </div>
        ) : (
          <LearningPaths paths={dashboardData?.learningPaths || []} />
        )}
      </div>
    </div>
  ));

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
      <div className="flex-1 lg:ml-0 relative">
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
          <div className="max-w-6xl mx-auto p-4">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-slate-800">Student Dashboard</h1>
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white" onClick={() => setHelpModalOpen(true)}>
                Request 1:1 Help
              </Button>
            </div>
            <HelpRequestModal isOpen={helpModalOpen} onClose={() => setHelpModalOpen(false)} studentId={user?.id || 1} />
            <ActiveComponent />
          </div>
        </div>
        
        {/* Agent Widgets - positioned in bottom right corner */}
        {activeSection === "learning-paths" && (
          <AgentWidget
            type="study"
            icon={<Brain className="w-5 h-5 text-blue-500" />}
            label="Learning Agent"
            onClick={async () => {
              try {
                const response = await fetch('/api/agents/learning-path', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    userId: user?.id || '1',
                    userRole: 'student',
                    subject: 'General',
                    gradeLevel: '8'
                  })
                });
                const data = await response.json();
                if (data.success) {
                  toast({
                    title: "Learning Path Generated",
                    description: "Your personalized learning path is ready!",
                  });
                } else {
                  throw new Error(data.error || 'Failed to generate learning path');
                }
              } catch (error) {
                console.error('Learning agent error:', error);
                toast({
                  title: "Error",
                  description: "Failed to generate learning path",
                  variant: "destructive",
                });
              }
            }}
          />
        )}
        
        {activeSection === "assignments" && (
          <AgentWidget
            type="lesson"
            icon={<BookOpen className="w-5 h-5 text-purple-500" />}
            label="Lesson Agent"
            onClick={async () => {
              try {
                const response = await fetch('/api/agents/lesson-planning', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    userId: user?.id || '1',
                    userRole: 'student',
                    subject: 'General',
                    gradeLevel: '8'
                  })
                });
                const data = await response.json();
                if (data.success) {
                  toast({
                    title: "Lesson Plan Generated",
                    description: "Your personalized lesson plan is ready!",
                  });
                } else {
                  throw new Error(data.error || 'Failed to generate lesson plan');
                }
              } catch (error) {
                console.error('Lesson agent error:', error);
                toast({
                  title: "Error",
                  description: "Failed to generate lesson plan",
                  variant: "destructive",
                });
              }
            }}
          />
        )}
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

export default function StudentPortal() {
  return (
    <AccessibilityProvider>
      <StudentPortalContent />
    </AccessibilityProvider>
  );
}