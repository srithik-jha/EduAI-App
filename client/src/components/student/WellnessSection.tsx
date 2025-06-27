import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Brain, 
  Activity, 
  BookOpen, 
  Users, 
  Lightbulb,
  Play,
  Clock,
  Target,
  TrendingUp,
  Calendar,
  MessageCircle,
  Bell,
  TrendingDown,
  Minus
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import ArticleDialog from "@/components/ArticleDialog";

interface WellnessActivity {
  id: string;
  title: string;
  description: string;
  duration: string;
  benefits: string;
  instructions: string[];
  category: string;
}

interface WellnessTip {
  id: string;
  title: string;
  content: string;
  category: string;
}

export default function WellnessSection() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: wellnessActivities, isLoading: activitiesLoading } = useQuery<WellnessActivity>({
    queryKey: ["/api/wellness/content/activity"],
    enabled: activeTab === "activities"
  });

  const { data: wellnessTips, isLoading: tipsLoading } = useQuery<WellnessTip>({
    queryKey: ["/api/wellness/content/tip"],
    enabled: activeTab === "dashboard"
  });

  // Real wellness data
  const { data: wellnessData, isLoading: wellnessLoading } = useQuery({
    queryKey: ["/api/wellness/checkins"],
    enabled: !!user?.id
  });

  // Real class data
  const { data: studentClasses, isLoading: classesLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "classes"],
    enabled: !!user?.id
  });

  // Live announcements
  const { data: announcements, isLoading: announcementsLoading } = useQuery({
    queryKey: ["/api/student", user?.id, "announcements"],
    enabled: !!user?.id
  });

  const moodTrackerMutation = useMutation({
    mutationFn: (moodData: any) => 
      apiRequest("POST", "/api/student/1/wellness-checkin", moodData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student", user?.id, "wellness"] });
    }
  });

  const handleMoodSubmit = (mood: string, stressLevel: number, notes?: string) => {
    moodTrackerMutation.mutate({
      mood,
      stressLevel,
      notes
    });
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-slate-500" />;
    }
  };

  const mockCommunityPosts = [
    {
      id: 1,
      author: "Sarah M.",
      content: "Just completed my first mindfulness session! Feeling much more centered for my math test tomorrow.",
      likes: 12,
      time: "2 hours ago"
    },
    {
      id: 2,
      author: "Alex K.",
      content: "The breathing exercises really helped me during my presentation today. Thanks for the tip!",
      likes: 8,
      time: "4 hours ago"
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Wellness Center</h1>
        <p className="text-slate-600">Take care of your mental and physical well-being</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="announcements">Live Updates</TabsTrigger>
          <TabsTrigger value="ai-support">AI Support</TabsTrigger>
          <TabsTrigger value="mood-tracker">Mood Tracker</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Wellness Overview */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Heart className="w-5 h-5 mr-2 text-red-500" />
                  This Week's Wellness
                </CardTitle>
              </CardHeader>
              <CardContent>
                {wellnessLoading ? (
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-200 rounded animate-pulse"></div>
                    <div className="h-2 bg-slate-200 rounded animate-pulse"></div>
                    <div className="h-4 bg-slate-200 rounded animate-pulse"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600">Weekly Check-ins</span>
                      <Badge className={`${
                        ((wellnessData as any)?.completionRate || 0) >= 70 ? "bg-green-100 text-green-800" : 
                        ((wellnessData as any)?.completionRate || 0) >= 50 ? "bg-yellow-100 text-yellow-800" : 
                        "bg-red-100 text-red-800"
                      }`}>
                        {(wellnessData as any)?.weeklyCheckins || 0}/{(wellnessData as any)?.totalCheckins || 7} Complete
                      </Badge>
                    </div>
                    <Progress value={(wellnessData as any)?.completionRate || 0} className="h-2" />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600">Stress Level</span>
                      <span className={`text-sm font-medium ${
                        (wellnessData as any)?.stressLevel === 'Low' ? 'text-green-600' :
                        (wellnessData as any)?.stressLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {(wellnessData as any)?.stressLevel || 'Unknown'}
                      </span>
                    </div>
                    <Progress value={(wellnessData as any)?.stressScore || 0} className="h-2" />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600">Mood Trend</span>
                      {getTrendIcon((wellnessData as any)?.moodTrend || 'stable')}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-blue-500" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("mood-tracker")}
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    Daily Check-in
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("activities")}
                  >
                    <Activity className="w-4 h-4 mr-2" />
                    Breathing Exercise
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("ai-support")}
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Talk to AI Counselor
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Daily Tip */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                  Daily Wellness Tip
                </CardTitle>
              </CardHeader>
              <CardContent>
                {wellnessTips ? (
                  <div>
                    <h4 className="font-medium text-slate-800 mb-2">{wellnessTips.title}</h4>
                    <p className="text-sm text-slate-600">{wellnessTips.content}</p>
                    <Badge className="mt-3" variant="secondary">{wellnessTips.category}</Badge>
                  </div>
                ) : (
                  <div>
                    <h4 className="font-medium text-slate-800 mb-2">Take Regular Breaks</h4>
                    <p className="text-sm text-slate-600">
                      Every 25 minutes of study, take a 5-minute break to help maintain focus and reduce stress.
                    </p>
                    <Badge className="mt-3" variant="secondary">Academic</Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Class Overview Section */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Your Classes</h3>
            {classesLoading ? (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="h-24 bg-slate-200 rounded animate-pulse"></div>
                <div className="h-24 bg-slate-200 rounded animate-pulse"></div>
              </div>
            ) : studentClasses && Array.isArray(studentClasses) && studentClasses.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {(studentClasses as any[]).map((classItem: any) => (
                  <Card key={classItem.id} className="edu-card">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-slate-800">{classItem.name}</h4>
                        <Badge variant="outline">{classItem.subject}</Badge>
                      </div>
                      <p className="text-sm text-slate-600 mb-2">Teacher: {classItem.teacher}</p>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>{classItem.studentCount} students</span>
                        <span>{classItem.pendingAssignments} pending assignments</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="edu-card">
                <CardContent className="p-6 text-center">
                  <p className="text-slate-600">You're not enrolled in any classes yet.</p>
                  <Button className="mt-4" variant="outline">Join a Class</Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="announcements" className="space-y-6">
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="w-5 h-5 mr-2 text-blue-500" />
                Live Announcements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {announcementsLoading ? (
                <div className="space-y-4">
                  <div className="h-16 bg-slate-200 rounded animate-pulse"></div>
                  <div className="h-16 bg-slate-200 rounded animate-pulse"></div>
                  <div className="h-16 bg-slate-200 rounded animate-pulse"></div>
                </div>
              ) : announcements && Array.isArray(announcements) && announcements.length > 0 ? (
                <div className="space-y-4">
                  {(announcements as any[]).map((announcement: any) => (
                    <div key={announcement.id} className="border-l-4 border-blue-500 pl-4 py-3 bg-blue-50 rounded-r">
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-medium text-slate-800">{announcement.className}</h5>
                        <span className="text-xs text-slate-500">
                          {new Date(announcement.sentAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{announcement.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600">No announcements yet</p>
                  <p className="text-sm text-slate-500">Check back later for updates from your teachers</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai-support" className="space-y-6">
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="w-5 h-5 mr-2 text-purple-500" />
                AI Wellness Support
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-slate-600">
                  Our AI counselor is here to provide personalized wellness support and guidance.
                </p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="p-4 border-blue-200 bg-blue-50">
                    <h4 className="font-medium text-blue-800 mb-2">Stress Management</h4>
                    <p className="text-sm text-blue-600 mb-3">
                      Get personalized strategies for managing academic stress and anxiety.
                    </p>
                    <Button 
                      size="sm" 
                      className="bg-blue-600 hover:bg-blue-700"
                      onClick={() => setArticleDialog({isOpen: true, topic: "Stress Management Techniques for Students"})}
                    >
                      Start Session
                    </Button>
                  </Card>
                  
                  <Card className="p-4 border-green-200 bg-green-50">
                    <h4 className="font-medium text-green-800 mb-2">Mood Support</h4>
                    <p className="text-sm text-green-600 mb-3">
                      Talk through your feelings and get emotional support when needed.
                    </p>
                    <Button 
                      size="sm" 
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => setArticleDialog({isOpen: true, topic: "Emotional Support and Mood Management for Students"})}
                    >
                      Start Session
                    </Button>
                  </Card>
                  
                  <Card className="p-4 border-purple-200 bg-purple-50">
                    <h4 className="font-medium text-purple-800 mb-2">Study-Life Balance</h4>
                    <p className="text-sm text-purple-600 mb-3">
                      Learn how to balance academics with personal well-being.
                    </p>
                    <Button 
                      size="sm" 
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => setArticleDialog({isOpen: true, topic: "Study-Life Balance Strategies for Academic Success"})}
                    >
                      Start Session
                    </Button>
                  </Card>
                  
                  <Card className="p-4 border-orange-200 bg-orange-50">
                    <h4 className="font-medium text-orange-800 mb-2">Goal Setting</h4>
                    <p className="text-sm text-orange-600 mb-3">
                      Set achievable wellness goals and track your progress.
                    </p>
                    <Button 
                      size="sm" 
                      className="bg-orange-600 hover:bg-orange-700"
                      onClick={() => setArticleDialog({isOpen: true, topic: "Goal Setting and Achievement Strategies for Students"})}
                    >
                      Start Session
                    </Button>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mood-tracker" className="space-y-6">
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Heart className="w-5 h-5 mr-2 text-red-500" />
                Daily Mood Tracker
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-slate-800 mb-3">How are you feeling today?</h4>
                  <div className="grid grid-cols-5 gap-3">
                    {[
                      { mood: "great", emoji: "😊", label: "Great", color: "green" },
                      { mood: "good", emoji: "🙂", label: "Good", color: "blue" },
                      { mood: "okay", emoji: "😐", label: "Okay", color: "yellow" },
                      { mood: "stressed", emoji: "😰", label: "Stressed", color: "orange" },
                      { mood: "sad", emoji: "😢", label: "Sad", color: "red" }
                    ].map((option) => (
                      <Button
                        key={option.mood}
                        variant="outline"
                        className="flex flex-col h-20 hover:bg-slate-50"
                        onClick={() => handleMoodSubmit(option.mood, 2)}
                      >
                        <span className="text-2xl mb-1">{option.emoji}</span>
                        <span className="text-xs">{option.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-slate-800 mb-3">Stress Level (1-5)</h4>
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <Button
                        key={level}
                        variant="outline"
                        size="sm"
                        className="w-12 h-12"
                        onClick={() => handleMoodSubmit("okay", level)}
                      >
                        {level}
                      </Button>
                    ))}
                  </div>
                </div>

                {moodTrackerMutation.isPending && (
                  <p className="text-sm text-slate-500">Recording your mood...</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {wellnessActivities ? (
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-green-500" />
                      {wellnessActivities.title}
                    </span>
                    <Badge variant="secondary">{wellnessActivities.duration}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">{wellnessActivities.description}</p>
                  <div className="space-y-2 mb-4">
                    <h5 className="font-medium text-slate-800">Instructions:</h5>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-600">
                      {wellnessActivities.instructions?.map((step: string, index: number) => (
                        <li key={index}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <Button className="w-full">
                    <Play className="w-4 h-4 mr-2" />
                    Start Activity
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-green-500" />
                      Mindful Breathing
                    </span>
                    <Badge variant="secondary">5 minutes</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">
                    A simple breathing exercise to help reduce stress and increase focus.
                  </p>
                  <Button className="w-full">
                    <Play className="w-4 h-4 mr-2" />
                    Start Activity
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-blue-500" />
                  Wellness Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button
                    variant="ghost"
                    className="w-full p-3 border rounded-lg hover:bg-slate-50 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Sleep Hygiene and Recovery for Academic Success"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-slate-800">Sleep Hygiene Guide</h5>
                      <p className="text-sm text-slate-600">Tips for better sleep and academic performance</p>
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full p-3 border rounded-lg hover:bg-slate-50 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Effective Study Break Strategies for Better Learning"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-slate-800">Study Break Ideas</h5>
                      <p className="text-sm text-slate-600">Effective ways to recharge during study sessions</p>
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full p-3 border rounded-lg hover:bg-slate-50 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Mindfulness and Meditation Practices for Students"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-slate-800">Mindfulness for Students</h5>
                      <p className="text-sm text-slate-600">Introduction to mindfulness practices</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="edu-card">
              <CardHeader>
                <CardTitle>Mental Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-blue-50 rounded-lg hover:bg-blue-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Crisis Support and Mental Health Resources for Students"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-blue-800">Crisis Support</h5>
                      <p className="text-sm text-blue-600">24/7 helpline and resources</p>
                    </div>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-blue-50 rounded-lg hover:bg-blue-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Student Counseling Services and When to Seek Help"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-blue-800">Counseling Services</h5>
                      <p className="text-sm text-blue-600">Professional support available</p>
                    </div>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-blue-50 rounded-lg hover:bg-blue-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Understanding Anxiety and Depression in Students"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-blue-800">Mental Health Awareness</h5>
                      <p className="text-sm text-blue-600">Understanding common challenges</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="edu-card">
              <CardHeader>
                <CardTitle>Study Wellness</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-green-50 rounded-lg hover:bg-green-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Effective Time Management Strategies for Students"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-green-800">Time Management</h5>
                      <p className="text-sm text-green-600">Balance study and personal time</p>
                    </div>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-green-50 rounded-lg hover:bg-green-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Academic Stress Reduction Techniques for Better Learning"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-green-800">Stress Reduction</h5>
                      <p className="text-sm text-green-600">Techniques for academic stress</p>
                    </div>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-green-50 rounded-lg hover:bg-green-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Creating Effective Study Habits and Learning Environment"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-green-800">Study Habits</h5>
                      <p className="text-sm text-green-600">Build lasting learning routines</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="edu-card">
              <CardHeader>
                <CardTitle>Physical Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-purple-50 rounded-lg hover:bg-purple-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Simple Exercise Routines for Busy Students"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-purple-800">Exercise Routines</h5>
                      <p className="text-sm text-purple-600">Simple workouts for students</p>
                    </div>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-purple-50 rounded-lg hover:bg-purple-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Brain-Boosting Nutrition and Healthy Eating for Students"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-purple-800">Nutrition Tips</h5>
                      <p className="text-sm text-purple-600">Healthy eating for brain power</p>
                    </div>
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full p-3 bg-purple-50 rounded-lg hover:bg-purple-100 justify-start h-auto"
                    onClick={() => setArticleDialog({isOpen: true, topic: "Sleep Hygiene and Recovery for Academic Success"})}
                  >
                    <div className="text-left">
                      <h5 className="font-medium text-purple-800">Sleep & Recovery</h5>
                      <p className="text-sm text-purple-600">Better rest for better learning</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="community" className="space-y-6">
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-purple-500" />
                Wellness Community
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockCommunityPosts.map((post) => (
                  <div key={post.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-800">{post.author}</span>
                      <span className="text-sm text-slate-500">{post.time}</span>
                    </div>
                    <p className="text-slate-600 mb-3">{post.content}</p>
                    <div className="flex items-center space-x-4">
                      <Button variant="ghost" size="sm">
                        <Heart className="w-4 h-4 mr-1" />
                        {post.likes}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Reply
                      </Button>
                    </div>
                  </div>
                ))}

                <Button className="w-full" variant="outline">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Share Your Experience
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* AI-Generated Article Dialog */}
      <ArticleDialog 
        isOpen={articleDialog.isOpen}
        onClose={() => setArticleDialog({isOpen: false, topic: ""})}
        topic={articleDialog.topic}
        audience="student"
      />
    </div>
  );
}