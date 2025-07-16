import { useState, useEffect } from "react";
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
  Minus,
  Smile,
  Frown,
  Meh,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Plus,
  X,
  Loader2,
  Zap
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import ArticleDialog from "@/components/ArticleDialog";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";
import ActivityPlayer from "./ActivityPlayer";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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

interface WellnessData {
  weeklyCheckins: number;
  totalCheckins: number;
  completionRate: number;
  stressLevel: string;
  stressScore: number;
  moodTrend: string;
  currentMood: string;
  lastCheckin: string;
}

export default function WellnessSection() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [stressLevel, setStressLevel] = useState<number>(0);
  const [moodNotes, setMoodNotes] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [wellnessActivities, setWellnessActivities] = useState<WellnessActivity[]>([]);
  const [wellnessTips, setWellnessTips] = useState<WellnessTip[]>([]);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeWellnessActivity, setActiveWellnessActivity] = useState<WellnessActivity | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<{
    title: string;
    content: string;
    badge: string;
    icon: React.ReactNode;
  } | null>(null);

  // Enhanced mock wellness data with improved accuracy
  const mockWellnessData: WellnessData = {
    weeklyCheckins: 5,
    totalCheckins: 7,
    completionRate: 71,
    stressLevel: "Medium",
    stressScore: 65,
    moodTrend: "improving",
    currentMood: "good",
    lastCheckin: new Date().toISOString()
  };

  // Enhanced wellness activities with more variety
  const mockWellnessActivities: WellnessActivity[] = [
    {
      id: "1",
      title: "Mindful Breathing Exercise",
      description: "A simple breathing technique to help reduce stress and increase focus. Perfect for before tests or when feeling overwhelmed.",
      duration: "5 minutes",
      benefits: "Reduces stress, improves focus, lowers heart rate",
      instructions: [
        "Find a comfortable seated position",
        "Close your eyes and take a deep breath in through your nose",
        "Hold the breath for 4 seconds",
        "Slowly exhale through your mouth for 6 seconds",
        "Repeat this cycle for 5 minutes",
        "Focus on the sensation of your breath"
      ],
      category: "Stress Management"
    },
    {
      id: "2",
      title: "Study Break Stretches",
      description: "Simple stretches to relieve tension and improve circulation during long study sessions.",
      duration: "3 minutes",
      benefits: "Relieves muscle tension, improves circulation, reduces eye strain",
      instructions: [
        "Stand up and stretch your arms overhead",
        "Gently twist your torso from side to side",
        "Roll your shoulders backward and forward",
        "Stretch your neck by tilting your head side to side",
        "Take a short walk around your study area"
      ],
      category: "Physical Wellness"
    },
    {
      id: "3",
      title: "Gratitude Journaling",
      description: "Write down three things you're grateful for each day to improve mental well-being.",
      duration: "5 minutes",
      benefits: "Improves mood, reduces stress, increases positive thinking",
      instructions: [
        "Find a quiet space to write",
        "Think about your day and identify three good things",
        "Write them down in detail",
        "Reflect on why these things made you grateful",
        "Make this a daily habit"
      ],
      category: "Mental Wellness"
    }
  ];

  // Enhanced wellness tips with more practical advice
  const mockWellnessTips: WellnessTip[] = [
    {
      id: "1",
      title: "Take Regular Study Breaks",
      content: "Every 25 minutes of focused study, take a 5-minute break. This helps maintain concentration and reduces mental fatigue. Use your breaks to stretch, walk around, or do something enjoyable.",
      category: "Study Wellness"
    },
    {
      id: "2",
      title: "Stay Hydrated",
      content: "Drink water regularly throughout the day. Dehydration can affect your concentration and mood. Keep a water bottle nearby during study sessions.",
      category: "Physical Wellness"
    },
    {
      id: "3",
      title: "Practice Positive Self-Talk",
      content: "Replace negative thoughts with positive ones. Instead of 'I can't do this,' try 'I'm learning and improving.' This builds confidence and reduces stress.",
      category: "Mental Wellness"
    }
  ];

  // Initialize wellness activities and tips
  useEffect(() => {
    setWellnessActivities(mockWellnessActivities);
    setWellnessTips(mockWellnessTips);
  }, []);

  // Enhanced wellness data fetching with better error handling
  const { data: wellnessData, isLoading: wellnessLoading, refetch: refetchWellness } = useQuery({
    queryKey: ["wellness-data", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      try {
        const response = await fetch(`/api/student/${user?.id}/wellness-data`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          return await response.json();
        }
        // Fallback to mock data
        return mockWellnessData;
      } catch (error) {
        console.error("Failed to fetch wellness data:", error);
        return mockWellnessData;
      }
    },
    retry: 2,
    retryDelay: 1000
  });

  // Enhanced mood tracker mutation with better error handling
  const moodTrackerMutation = useMutation({
    mutationFn: async (moodData: any) => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/student/${user?.id}/wellness-checkin`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(moodData)
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to submit wellness check-in: ${errorText}`);
        }
        
        return await response.json();
      } catch (error) {
        console.error("Wellness check-in error:", error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["wellness-data", user?.id] });
      toast({
        title: "Mood Check-in Recorded",
        description: data.message || "Thank you for sharing how you're feeling today.",
      });
      setSelectedMood("");
      setStressLevel(0);
      setMoodNotes("");
    },
    onError: (error: any) => {
      console.error("Wellness check-in failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to record mood check-in. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleMoodCheckin = () => {
    if (!selectedMood) {
      toast({
        title: "Missing Information",
        description: "Please select your current mood.",
        variant: "destructive",
      });
      return;
    }

    const moodData = {
      mood: selectedMood,
      stressLevel,
      notes: moodNotes,
      timestamp: new Date().toISOString(),
      studentId: user?.id
    };

    moodTrackerMutation.mutate(moodData);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "improving":
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case "declining":
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case "great":
        return <Smile className="w-5 h-5 text-green-500" />;
      case "good":
        return <Smile className="w-5 h-5 text-blue-500" />;
      case "okay":
        return <Meh className="w-5 h-5 text-yellow-500" />;
      case "bad":
        return <Frown className="w-5 h-5 text-red-500" />;
      default:
        return <Meh className="w-5 h-5 text-gray-500" />;
    }
  };

  // Fetch wellness newspaper articles
  const { data: wellnessArticlesData, isLoading: articlesLoading, error: articlesError } = useQuery({
    queryKey: ["/api/wellness/articles"],
    queryFn: async () => {
      const res = await fetch("/api/wellness/articles");
      return await res.json();
    }
  });
  const wellnessArticles = wellnessArticlesData?.articles || [];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Wellness Center</h1>
        <p className="text-slate-600">Track your mental and physical well-being</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="mood-tracker">Mood Tracker</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="tips">Wellness Tips</TabsTrigger>
          <TabsTrigger value="articles">Articles</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Wellness Overview */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500" />
                  Wellness Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {wellnessLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Weekly Check-ins</span>
                      <span className="font-semibold">{wellnessData?.weeklyCheckins || 0}/7</span>
                    </div>
                    <Progress value={wellnessData?.completionRate || 0} className="h-2" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Current Mood</span>
                      <div className="flex items-center gap-2">
                        {getMoodIcon(wellnessData?.currentMood || "okay")}
                        <span className="text-sm font-medium capitalize">{wellnessData?.currentMood || "okay"}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Stress Level</span>
                      <Badge variant={wellnessData?.stressLevel === "High" ? "destructive" : wellnessData?.stressLevel === "Medium" ? "secondary" : "default"}>
                        {wellnessData?.stressLevel || "Low"}
                      </Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    onClick={() => setActiveTab("mood-tracker")}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    Check-in Mood
                  </Button>
                  <Button 
                    onClick={() => setActiveTab("activities")}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Activity
                  </Button>
                  <Button 
                    onClick={() => setArticleDialog({isOpen: true, topic: "stress-management"})}
                    className="w-full justify-start"
                    variant="outline"
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Read Wellness Article
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Wellness Tips */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  Today's Tip
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-slate-600">
                    Take regular breaks during study sessions. Every 25 minutes of focused work, take a 5-minute break to stretch and refresh your mind.
                  </p>
                  <Button 
                    onClick={() => setActiveTab("tips")}
                    variant="link" 
                    className="p-0 h-auto text-blue-600"
                  >
                    View all tips →
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mood-tracker" className="mt-6">
          <Card className="edu-card max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Mood Check-in
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Mood Selection */}
                <div>
                  <label className="block text-sm font-medium mb-3">How are you feeling today?</label>
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { value: "great", label: "Great", icon: <Smile className="w-6 h-6" /> },
                      { value: "good", label: "Good", icon: <Smile className="w-6 h-6" /> },
                      { value: "okay", label: "Okay", icon: <Meh className="w-6 h-6" /> },
                      { value: "bad", label: "Bad", icon: <Frown className="w-6 h-6" /> }
                    ].map((mood) => (
                      <button
                        key={mood.value}
                        onClick={() => setSelectedMood(mood.value)}
                        className={`p-4 rounded-lg border-2 transition-colors ${
                          selectedMood === mood.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          {mood.icon}
                          <span className="text-sm font-medium">{mood.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stress Level */}
                <div>
                  <label className="block text-sm font-medium mb-3">
                    Stress Level (1-10): {stressLevel}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={stressLevel}
                    onChange={(e) => setStressLevel(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium mb-2">Additional Notes (Optional)</label>
                  <textarea
                    value={moodNotes}
                    onChange={(e) => setMoodNotes(e.target.value)}
                    placeholder="How was your day? Any specific concerns or highlights?"
                    className="w-full p-3 border border-slate-300 rounded-lg resize-none"
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  onClick={handleMoodCheckin}
                  disabled={!selectedMood || isLoading}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Recording...
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4 mr-2" />
                      Submit Check-in
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wellnessActivities.map((activity) => (
              <Card key={activity.id} className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{activity.title}</span>
                    <Badge variant="secondary">{activity.duration}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-4">{activity.description}</p>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-sm mb-2">Benefits:</h4>
                      <p className="text-xs text-slate-600">{activity.benefits}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm mb-2">Instructions:</h4>
                      <ol className="text-xs text-slate-600 space-y-1">
                        {activity.instructions.map((instruction, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-blue-500 font-medium">{index + 1}.</span>
                            <span>{instruction}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <Button className="w-full mt-4" variant="outline" onClick={() => setActiveWellnessActivity(activity)}>
                      <Play className="w-4 h-4 mr-2" />
                      Start Activity
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {/* ActivityPlayer Modal for Wellness Activities */}
          {activeWellnessActivity && (
            <ActivityPlayer
              activity={{
                id: activeWellnessActivity.id,
                title: activeWellnessActivity.title,
                type: "practice",
                duration: activeWellnessActivity.duration,
                difficulty: "beginner",
                status: "available",
                xp: 10,
                description: activeWellnessActivity.description,
                skills: [activeWellnessActivity.category],
                content: {
                  instructions: activeWellnessActivity.instructions,
                  benefits: activeWellnessActivity.benefits
                }
              }}
              onComplete={() => setActiveWellnessActivity(null)}
              onClose={() => setActiveWellnessActivity(null)}
            />
          )}
        </TabsContent>

        <TabsContent value="tips" className="mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            {wellnessTips.map((tip) => (
              <Card key={tip.id} className="edu-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" />
                    {tip.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600">{tip.content}</p>
                  <Badge variant="outline" className="mt-3">{tip.category}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="articles" className="mt-6">
          <div className="space-y-6">
            {/* Physical Wellness */}
            <div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-green-500" />
                Physical Wellness
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Exercise for Students",
                  content: `Staying active as a student is more important than you might think. Between classes, homework, and social life, it's easy to let physical activity slip through the cracks. But did you know that even short bursts of exercise can boost your mood, sharpen your focus, and help you manage stress?\n\nImagine this: Jamie, a busy student, started doing a 10-minute workout every morning. At first, it felt like a chore, but soon Jamie noticed more energy throughout the day and better concentration during study sessions.\n\nYou don't need a gym membership or fancy equipment. Try bodyweight exercises, yoga, or even a brisk walk around campus. The key is consistency—find something you enjoy and stick with it.\n\nTip: Set a daily reminder to move, even if it's just for a few minutes. Your mind and body will thank you!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Physical Health",
                  icon: <Activity className="w-5 h-5 text-green-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Exercise for Students</h4>
                    <p className="text-sm text-slate-600 mb-3">Simple exercises you can do in your dorm room or study space to stay active and energized.</p>
                    <Badge variant="outline" className="text-xs">Physical Health</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Sleep Hygiene",
                  content: `Sleep is crucial for academic success and overall well-being. Poor sleep can lead to fatigue, decreased concentration, and even mental health issues.\n\nSarah, a diligent student, realized she needed to improve her sleep habits. She started by setting a consistent bedtime and ensuring her room was dark and quiet. She also made a rule to put her phone away 30 minutes before bed.\n\nTip: Go to bed 30 minutes earlier tonight and keep your phone out of reach. Log how you feel in the morning!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Sleep",
                  icon: <Clock className="w-5 h-5 text-blue-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Sleep Hygiene</h4>
                    <p className="text-sm text-slate-600 mb-3">Tips for better sleep quality and establishing healthy sleep patterns for academic success.</p>
                    <Badge variant="outline" className="text-xs">Sleep</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Nutrition for Brain Power",
                  content: `Your brain is your most powerful tool for learning. What you eat directly affects your cognitive function, mood, and energy levels.\n\nMaria, a student who struggled with focus, discovered that her diet played a significant role. She started incorporating brain-boosting foods like berries, nuts, and dark chocolate into her meals. She also made sure to eat a balanced meal rich in protein and complex carbohydrates.\n\nTip: Add one brain-boosting food (like berries or nuts) to your next meal. Reflect on your focus afterward!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Nutrition",
                  icon: <Lightbulb className="w-5 h-5 text-yellow-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Nutrition for Brain Power</h4>
                    <p className="text-sm text-slate-600 mb-3">Foods that boost concentration, memory, and cognitive function during study sessions.</p>
                    <Badge variant="outline" className="text-xs">Nutrition</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Emotional Wellness */}
            <div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Emotional Wellness
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Managing Academic Stress",
                  content: `Academic pressure can be overwhelming. It's important to find healthy ways to manage stress and maintain a positive mindset.\n\nAlex, a student who struggled with anxiety, learned that his stress was directly linked to his study habits. He started practicing mindfulness meditation and deep breathing exercises before his study sessions. He also made a point to take regular breaks and engage in activities he enjoyed.\n\nTip: Try a 5-minute breathing exercise before your next study session. Note any changes in your stress level.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Stress Management",
                  icon: <AlertTriangle className="w-5 h-5 text-red-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Managing Academic Stress</h4>
                    <p className="text-sm text-slate-600 mb-3">Effective strategies for handling pressure from exams, assignments, and academic expectations.</p>
                    <Badge variant="outline" className="text-xs">Stress Management</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Building Self-Confidence",
                  content: `Self-confidence is key to academic success and personal growth. It's important to recognize your strengths and achievements.\n\nSarah, a student who doubted her abilities, started writing down three things she did well each day. She shared one of them with a friend, who provided positive feedback. This simple practice helped her build confidence and reduce imposter syndrome.\n\nTip: Write down three things you did well this week. Share one with a friend or mentor!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Self-Esteem",
                  icon: <Smile className="w-5 h-5 text-green-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Building Self-Confidence</h4>
                    <p className="text-sm text-slate-600 mb-3">Techniques to develop a positive self-image and overcome imposter syndrome in academic settings.</p>
                    <Badge variant="outline" className="text-xs">Self-Esteem</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Emotional Intelligence",
                  content: `Emotional intelligence (EQ) is the ability to understand and manage your own emotions and the emotions of others. It's crucial for healthy relationships and academic success.\n\nMaria, a student who struggled with interpersonal conflicts, learned that her EQ was low. She started practicing active listening and empathy. She noticed how her interactions with classmates improved, and her grades also rose.\n\nTip: Practice active listening in your next conversation. Notice how it changes the interaction.\n\nReady to level up? Take on today's quest below!`,
                  badge: "EQ",
                  icon: <Users className="w-5 h-5 text-blue-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Emotional Intelligence</h4>
                    <p className="text-sm text-slate-600 mb-3">Understanding and managing emotions to improve relationships and academic performance.</p>
                    <Badge variant="outline" className="text-xs">EQ</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Social Wellness */}
            <div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Social Wellness
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Building Study Groups",
                  content: `Collaborative learning is a powerful way to enhance your academic experience. It's important to find effective study partnerships.\n\nAlex, a student who felt isolated, started reaching out to classmates for help. He found a group of friends who shared similar study interests. They met regularly to discuss topics, quiz each other, and support one another.\n\nTip: Invite a classmate to join a study group or help someone with a topic you know well.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Collaboration",
                  icon: <Users className="w-5 h-5 text-blue-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Building Study Groups</h4>
                    <p className="text-sm text-slate-600 mb-3">How to create effective study partnerships and collaborative learning environments.</p>
                    <Badge variant="outline" className="text-xs">Collaboration</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Communication Skills",
                  content: `Effective communication is the foundation of healthy relationships. It's important to develop strong interpersonal skills.\n\nMaria, a student who struggled with assertiveness, learned that her EQ was low. She started practicing active listening and empathy. She noticed how her interactions with classmates improved, and her grades also rose.\n\nTip: Give a genuine compliment to someone today and observe their reaction.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Communication",
                  icon: <MessageCircle className="w-5 h-5 text-purple-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Communication Skills</h4>
                    <p className="text-sm text-slate-600 mb-3">Improving interpersonal communication for better academic and personal relationships.</p>
                    <Badge variant="outline" className="text-xs">Communication</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Balancing Social Life",
                  content: `Finding the right balance between academic responsibilities and social connections is essential for overall well-being.\n\nSarah, a student who felt overwhelmed by her social life, learned to prioritize her studies. She set specific times for studying and socializing. She also made a point to schedule fun breaks with friends after a study session.\n\nTip: Schedule a fun break with friends after a study session. Balance is key!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Life Balance",
                  icon: <Users className="w-5 h-5 text-blue-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Balancing Social Life</h4>
                    <p className="text-sm text-slate-600 mb-3">Finding the right balance between academic responsibilities and social connections.</p>
                    <Badge variant="outline" className="text-xs">Life Balance</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Spiritual Wellness */}
            <div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-500" />
                Spiritual Wellness
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Mindfulness Practices",
                  content: `Mindfulness is a powerful tool for reducing stress and improving mental clarity. It's important to practice it regularly.\n\nAlex, a student who struggled with anxiety, started practicing mindfulness meditation. He found it helped him stay present and focused during study sessions. He also made a point to practice deep breathing exercises whenever he felt overwhelmed.\n\nTip: Do a 5-minute guided meditation. Log your mood before and after.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Mindfulness",
                  icon: <Lightbulb className="w-5 h-5 text-yellow-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Mindfulness Practices</h4>
                    <p className="text-sm text-slate-600 mb-3">Simple meditation and mindfulness techniques for inner peace and mental clarity.</p>
                    <Badge variant="outline" className="text-xs">Mindfulness</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Finding Purpose",
                  content: `Having a clear sense of purpose is essential for motivation and personal growth. It's important to discover your values and align them with your academic journey.\n\nMaria, a student who felt directionless, started writing down her values and aspirations. She discovered that her passion for helping others aligned with her desire to become a doctor. This realization motivated her to pursue her goals with determination.\n\nTip: Write a short paragraph about what motivates you to learn. Revisit it when you need inspiration.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Purpose",
                  icon: <Lightbulb className="w-5 h-5 text-yellow-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Finding Purpose</h4>
                    <p className="text-sm text-slate-600 mb-3">Discovering your values and aligning your academic journey with personal meaning.</p>
                    <Badge variant="outline" className="text-xs">Purpose</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Gratitude Practices",
                  content: `Cultivating gratitude is a powerful way to improve mental health and academic satisfaction. It's important to practice it regularly.\n\nSarah, a student who struggled with anxiety, started writing down three things she was grateful for each day. She shared one of them with someone she cared about. This simple practice helped her reduce stress and increase happiness.\n\nTip: List three things you're grateful for and share one with someone you care about.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Gratitude",
                  icon: <Smile className="w-5 h-5 text-green-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Gratitude Practices</h4>
                    <p className="text-sm text-slate-600 mb-3">Cultivating gratitude to improve mental health and academic satisfaction.</p>
                    <Badge variant="outline" className="text-xs">Gratitude</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Intellectual Wellness */}
            <div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-indigo-500" />
                Intellectual Wellness
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Critical Thinking Skills",
                  content: `Critical thinking is the foundation of academic success and problem-solving. It's important to develop analytical thinking and problem-solving abilities.\n\nMaria, a student who struggled with complex assignments, learned that her critical thinking skills needed improvement. She started analyzing news articles, identifying facts and opinions, and discussing them with peers. This practice helped her develop better analytical skills.\n\nTip: Pick a news article and analyze it: What are the facts? What are opinions? Discuss with a peer.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Critical Thinking",
                  icon: <Brain className="w-5 h-5 text-indigo-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Critical Thinking Skills</h4>
                    <p className="text-sm text-slate-600 mb-3">Developing analytical thinking and problem-solving abilities for academic success.</p>
                    <Badge variant="outline" className="text-xs">Critical Thinking</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Learning Styles",
                  content: `Understanding your unique learning preferences is crucial for optimizing your study methods. It's important to identify your learning style.\n\nAlex, a student who struggled with memorization, learned that his learning style was auditory. He started using flashcards and audio recordings to help him retain information. He also made a point to discuss concepts with classmates.\n\nTip: Try a new study technique (like mind mapping or flashcards) and rate its effectiveness for you.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Learning",
                  icon: <BookOpen className="w-5 h-5 text-blue-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Learning Styles</h4>
                    <p className="text-sm text-slate-600 mb-3">Understanding your unique learning preferences and optimizing your study methods.</p>
                    <Badge variant="outline" className="text-xs">Learning</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Creative Thinking",
                  content: `Creative thinking is essential for innovation and problem-solving. It's important to enhance creativity and innovative thinking.\n\nMaria, a student who struggled with creativity, learned that her EQ was low. She started brainstorming 10 uses for a paperclip and challenging herself to think outside the box. This practice helped her develop better creative thinking skills.\n\nTip: Brainstorm 10 uses for a paperclip. Challenge yourself to think outside the box!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Creativity",
                  icon: <Lightbulb className="w-5 h-5 text-yellow-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Creative Thinking</h4>
                    <p className="text-sm text-slate-600 mb-3">Techniques to enhance creativity and innovative thinking in academic work.</p>
                    <Badge variant="outline" className="text-xs">Creativity</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Occupational Wellness */}
            <div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                Occupational Wellness
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Career Planning",
                  content: `Planning your career is a crucial step towards achieving your professional goals. It's important to explore career paths and prepare for future success.\n\nSarah, a student who felt directionless, started researching careers she was interested in. She wrote down three skills needed for each career and identified her own strengths. This helped her make informed decisions about her future.\n\nTip: Research a career you're interested in and write down three skills needed for it.\n\nReady to level up? Take on today's quest below!`,
                  badge: "Career",
                  icon: <Lightbulb className="w-5 h-5 text-yellow-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Career Planning</h4>
                    <p className="text-sm text-slate-600 mb-3">Strategies for exploring career paths and preparing for future professional success.</p>
                    <Badge variant="outline" className="text-xs">Career</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Time Management",
                  content: `Effective time management is essential for achieving academic and personal goals. It's important to plan and prioritize your day.\n\nMaria, a student who struggled with procrastination, learned that her productivity was low. She started planning her next day in advance, blocking time for study, breaks, and fun. She also made a point to stick to her plan.\n\nTip: Plan your next day in advance, blocking time for study, breaks, and fun. Stick to your plan!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Productivity",
                  icon: <Clock className="w-5 h-5 text-blue-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Time Management</h4>
                    <p className="text-sm text-slate-600 mb-3">Effective scheduling and prioritization techniques for academic and personal responsibilities.</p>
                    <Badge variant="outline" className="text-xs">Productivity</Badge>
                  </CardContent>
                </Card>
                <Card className="edu-card cursor-pointer" onClick={() => setSelectedArticle({
                  title: "Skill Development",
                  content: `Identifying and developing transferable skills is crucial for academic and professional growth. It's important to improve your skills.\n\nAlex, a student who struggled with public speaking, learned that his EQ was low. He started practicing active listening and empathy. He noticed how his interactions with classmates improved, and his grades also rose.\n\nTip: Pick a skill you want to improve and practice it for 15 minutes today. Track your progress!\n\nReady to level up? Take on today's quest below!`,
                  badge: "Skills",
                  icon: <Lightbulb className="w-5 h-5 text-yellow-500" />
                })}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-800 mb-2">Skill Development</h4>
                    <p className="text-sm text-slate-600 mb-3">Identifying and developing transferable skills for academic and professional growth.</p>
                    <Badge variant="outline" className="text-xs">Skills</Badge>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Newspaper-style Wellness Articles */}
        <TabsContent value="articles" className="mt-6">
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-500" />
                  Wellness News & Articles
                </CardTitle>
              </CardHeader>
              <CardContent>
                {articlesLoading ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" />
                    <p className="text-slate-500">Loading wellness articles...</p>
                  </div>
                ) : articlesError ? (
                  <div className="text-center py-8 text-red-500">
                    <p>Unable to load wellness articles. Please try again later.</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    {wellnessArticles.map((article: any) => (
                      <Card key={article.id} className="border border-slate-200 shadow-none hover:shadow-md transition-shadow newspaper-article">
                        <CardContent className="p-4">
                          <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                            <span>{article.date}</span>
                            <span>•</span>
                            <span>By {article.author}</span>
                          </div>
                          <h3 className="font-bold text-lg mb-1 text-slate-800">{article.title}</h3>
                          <p className="text-slate-600 mb-2 italic">{article.summary}</p>
                          <div className="text-slate-700 mb-2" style={{ fontFamily: 'serif', fontSize: '1rem', lineHeight: '1.6' }}>
                            {article.content}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <ArticleDialog 
        isOpen={articleDialog.isOpen} 
        onClose={() => setArticleDialog({isOpen: false, topic: ""})}
        topic={articleDialog.topic}
      />
      {/* Article Dialog */}
      <Dialog open={!!selectedArticle} onOpenChange={() => setSelectedArticle(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedArticle?.icon}
              {selectedArticle?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2 text-slate-700 whitespace-pre-line" style={{ fontFamily: 'serif', fontSize: '1.1rem', lineHeight: '1.7' }}>
            {selectedArticle?.content}
          </div>
          {/* Gamified Quest Section */}
          {selectedArticle && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200 flex flex-col items-center">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="default" className="bg-yellow-400 text-yellow-900 text-base px-3 py-1">Wellness Quest</Badge>
                <span className="text-sm text-blue-700 font-semibold">+50 XP</span>
              </div>
              <div className="text-slate-800 text-center text-base font-medium mb-2">
                {(() => {
                  switch(selectedArticle.title) {
                    case "Exercise for Students":
                      return "Complete a 10-minute workout today. Track your energy and mood before and after!";
                    case "Sleep Hygiene":
                      return "Go to bed 30 minutes earlier tonight and keep your phone out of reach. Log how you feel in the morning!";
                    case "Nutrition for Brain Power":
                      return "Add one brain-boosting food (like berries or nuts) to your next meal. Reflect on your focus afterward!";
                    case "Managing Academic Stress":
                      return "Try a 5-minute breathing exercise before your next study session. Note any changes in your stress level.";
                    case "Building Self-Confidence":
                      return "Write down three things you did well this week. Share one with a friend or mentor!";
                    case "Emotional Intelligence":
                      return "Practice active listening in your next conversation. Notice how it changes the interaction.";
                    case "Building Study Groups":
                      return "Invite a classmate to join a study group or help someone with a topic you know well.";
                    case "Communication Skills":
                      return "Give a genuine compliment to someone today and observe their reaction.";
                    case "Balancing Social Life":
                      return "Schedule a fun break with friends after a study session. Balance is key!";
                    case "Mindfulness Practices":
                      return "Do a 5-minute guided meditation. Log your mood before and after.";
                    case "Finding Purpose":
                      return "Write a short paragraph about what motivates you to learn. Revisit it when you need inspiration.";
                    case "Gratitude Practices":
                      return "List three things you're grateful for and share one with someone you care about.";
                    case "Critical Thinking Skills":
                      return "Pick a news article and analyze it: What are the facts? What are opinions? Discuss with a peer.";
                    case "Learning Styles":
                      return "Try a new study technique (like mind mapping or flashcards) and rate its effectiveness for you.";
                    case "Creative Thinking":
                      return "Brainstorm 10 uses for a paperclip. Challenge yourself to think outside the box!";
                    case "Career Planning":
                      return "Research a career you're interested in and write down three skills needed for it.";
                    case "Time Management":
                      return "Plan your next day in advance, blocking time for study, breaks, and fun. Stick to your plan!";
                    case "Skill Development":
                      return "Pick a skill you want to improve and practice it for 15 minutes today. Track your progress!";
                    default:
                      return "Complete today's wellness quest and earn XP!";
                  }
                })()}
              </div>
              <span className="text-xs text-slate-500">Complete this quest to earn XP and level up your wellness journey!</span>
            </div>
          )}
          <Badge variant="outline" className="mt-4">{selectedArticle?.badge}</Badge>
        </DialogContent>
      </Dialog>
    </div>
  );
}