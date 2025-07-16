import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Smile, 
  Activity, 
  TrendingUp, 
  Brain,
  Calendar,
  Clock,
  Target,
  Loader2,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MoodLog {
  id: string;
  date: string;
  mood: 'excellent' | 'good' | 'neutral' | 'bad' | 'terrible';
  energy: number; // 1-10
  stress: number; // 1-10
  sleep: number; // hours
  activities: string[];
  notes: string;
}

interface WellnessActivity {
  id: string;
  title: string;
  description: string;
  category: 'physical' | 'mental' | 'social' | 'creative' | 'mindfulness';
  duration: number; // minutes
  energyLevel: 'low' | 'medium' | 'high';
  moodBoost: number; // 1-10
  stressReduction: number; // 1-10
  completed: boolean;
  recommended: boolean;
}

interface WellnessAgentProps {
  studentId: string;
  onActivityComplete?: (activity: WellnessActivity) => void;
}

const WellnessAgent: React.FC<WellnessAgentProps> = ({
  studentId,
  onActivityComplete
}) => {
  const [loading, setLoading] = useState(false);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [wellnessActivities, setWellnessActivities] = useState<WellnessActivity[]>([]);
  const [currentMood, setCurrentMood] = useState<MoodLog | null>(null);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [wellnessStreak, setWellnessStreak] = useState(0);
  const { toast } = useToast();

  // Fetch student wellness data
  useEffect(() => {
    fetchWellnessData();
  }, [studentId]);

  const fetchWellnessData = async () => {
    setLoading(true);
    try {
      // Fetch mood logs
      const moodResponse = await fetch(`/api/student/${studentId}/mood-logs`);
      const moodData = await moodResponse.json();
      setMoodLogs(moodData.moodLogs || []);

      // Fetch wellness activities
      const activitiesResponse = await fetch(`/api/student/${studentId}/wellness-activities`);
      const activitiesData = await activitiesResponse.json();
      setWellnessActivities(activitiesData.activities || []);

      // Get current mood (most recent)
      if (moodData.moodLogs && moodData.moodLogs.length > 0) {
        setCurrentMood(moodData.moodLogs[0]);
      }

      // Calculate wellness streak
      calculateWellnessStreak(moodData.moodLogs || []);

      // Generate AI recommendations
      await generateWellnessRecommendations(moodData.moodLogs || []);
    } catch (error) {
      console.error('Error fetching wellness data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch wellness data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateWellnessStreak = (logs: MoodLog[]) => {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const log = logs.find(l => l.date === dateStr);
      if (log && (log.mood === 'excellent' || log.mood === 'good')) {
        streak++;
      } else {
        break;
      }
    }
    
    setWellnessStreak(streak);
  };

  const generateWellnessRecommendations = async (logs: MoodLog[]) => {
    setLoading(true);
    try {
      // Use the backend agent API
      const response = await fetch('/api/agents/wellness', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: studentId,
          userRole: 'student',
          gradeLevel: 'unknown', // TODO: get real gradeLevel if available
          preferences: {}, // TODO: get real preferences if available
          moodLogs: logs,
          activityHistory: wellnessActivities,
          stressIndicators: [] // TODO: get real stress indicators if available
        }),
      });

      const data = await response.json();
      if (data.success && data.result) {
        setWellnessActivities(data.result.recommendedActivities || []);
        setAiInsights(data.result.moodAnalysis?.currentState || '');
        
        // Check if agent notifications are enabled
        const agentNotificationsEnabled = localStorage.getItem('agentNotifications') !== 'false';
        if (agentNotificationsEnabled) {
          toast({
            title: "Wellness Insights",
            description: "AI has analyzed your mood patterns and suggested personalized activities!",
          });
        }
      } else {
        throw new Error(data.error || 'Failed to generate recommendations');
      }
    } catch (error) {
      console.error('Error generating wellness recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to generate wellness recommendations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const logMood = async (mood: MoodLog['mood'], energy: number, stress: number, sleep: number, notes: string) => {
    try {
      const newMoodLog: Omit<MoodLog, 'id'> = {
        date: new Date().toISOString().split('T')[0],
        mood,
        energy,
        stress,
        sleep,
        activities: [],
        notes,
      };

      const response = await fetch(`/api/student/${studentId}/mood-logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newMoodLog),
      });

      const data = await response.json();
      if (data.success) {
        setMoodLogs([data.moodLog, ...moodLogs]);
        setCurrentMood(data.moodLog);
        
        // Regenerate recommendations based on new mood
        await generateWellnessRecommendations([data.moodLog, ...moodLogs]);
        
        // Check if agent notifications are enabled
        const agentNotificationsEnabled = localStorage.getItem('agentNotifications') !== 'false';
        if (agentNotificationsEnabled) {
          toast({
            title: "Mood Logged",
            description: "Your mood has been recorded. Check out your personalized wellness suggestions!",
          });
        }
      } else {
        throw new Error(data.error || 'Failed to log mood');
      }
    } catch (error) {
      console.error('Error logging mood:', error);
      toast({
        title: "Error",
        description: "Failed to log mood",
        variant: "destructive",
      });
    }
  };

  const completeActivity = async (activityId: string) => {
    try {
      const updatedActivities = wellnessActivities.map(activity =>
        activity.id === activityId ? { ...activity, completed: true } : activity
      );
      setWellnessActivities(updatedActivities);

      const completedActivity = wellnessActivities.find(a => a.id === activityId);
      if (completedActivity) {
        onActivityComplete?.(completedActivity);
      }

      // Send completion data to AI for future recommendations
      await fetch('/api/ai/wellness-activity-complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          activityId,
          completedAt: new Date().toISOString(),
        }),
      });

      // Check if agent notifications are enabled
      const agentNotificationsEnabled = localStorage.getItem('agentNotifications') !== 'false';
      if (agentNotificationsEnabled) {
        toast({
          title: "Activity Completed!",
          description: "Great job! Keep up the wellness routine.",
        });
      }
    } catch (error) {
      console.error('Error completing activity:', error);
    }
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'neutral': return 'text-yellow-600 bg-yellow-100';
      case 'bad': return 'text-orange-600 bg-orange-100';
      case 'terrible': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'physical': return '🏃‍♂️';
      case 'mental': return '🧠';
      case 'social': return '👥';
      case 'creative': return '🎨';
      case 'mindfulness': return '🧘‍♀️';
      default: return '💫';
    }
  };

  const getEnergyColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            AI Wellness Agent
            <Badge variant="secondary" className="ml-auto">
              Personalized
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Wellness Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-pink-50 rounded-lg">
              <div className="text-2xl font-bold text-pink-600">{wellnessStreak}</div>
              <div className="text-sm text-pink-600">Day Streak</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {wellnessActivities.filter(a => a.completed).length}
              </div>
              <div className="text-sm text-blue-600">Activities Done</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {moodLogs.length > 0 ? Math.round(moodLogs.reduce((acc, log) => {
                  const moodValues = { excellent: 5, good: 4, neutral: 3, bad: 2, terrible: 1 };
                  return acc + moodValues[log.mood];
                }, 0) / moodLogs.length) : 0}/5
              </div>
              <div className="text-sm text-green-600">Avg Mood</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {currentMood ? currentMood.sleep : 0}h
              </div>
              <div className="text-sm text-purple-600">Last Sleep</div>
            </div>
          </div>

          {/* AI Insights */}
          {aiInsights && (
            <div className="p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg">
              <div className="flex items-start gap-2">
                <Brain className="w-4 h-4 text-purple-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-purple-800 mb-1">AI Wellness Insights</h4>
                  <p className="text-sm text-purple-700">{aiInsights}</p>
                </div>
              </div>
            </div>
          )}

          {/* Quick Mood Log */}
          {!currentMood || currentMood.date !== new Date().toISOString().split('T')[0] ? (
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
              <CardContent className="pt-6">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <Smile className="w-4 h-4" />
                  How are you feeling today?
                </h4>
                <div className="grid grid-cols-5 gap-2 mb-4">
                  {(['excellent', 'good', 'neutral', 'bad', 'terrible'] as const).map((mood) => (
                    <Button
                      key={mood}
                      variant="outline"
                      className="flex flex-col items-center p-2 h-auto"
                      onClick={() => logMood(mood, 5, 5, 8, '')}
                    >
                      <span className="text-lg mb-1">
                        {mood === 'excellent' ? '😄' : 
                         mood === 'good' ? '🙂' : 
                         mood === 'neutral' ? '😐' : 
                         mood === 'bad' ? '😔' : '😢'}
                      </span>
                      <span className="text-xs capitalize">{mood}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-700">
                  Mood logged for today! 
                  <Badge className={`ml-2 ${getMoodColor(currentMood.mood)}`}>
                    {currentMood.mood}
                  </Badge>
                </span>
              </div>
            </div>
          )}

          {/* Recommended Activities */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Recommended Activities</h3>
              <Button 
                onClick={() => generateWellnessRecommendations(moodLogs)}
                disabled={loading}
                size="sm"
                variant="outline"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Refresh
                  </>
                )}
              </Button>
            </div>

            {wellnessActivities.filter(a => a.recommended).length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No activities recommended yet.</p>
                <Button 
                  onClick={() => generateWellnessRecommendations(moodLogs)}
                  className="mt-2"
                  disabled={loading}
                >
                  Get Recommendations
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wellnessActivities
                  .filter(activity => activity.recommended)
                  .map((activity) => (
                    <Card key={activity.id} className="relative">
                      {activity.completed && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                      )}
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{getCategoryIcon(activity.category)}</span>
                          <div className="flex-1">
                            <h4 className="font-medium mb-1">{activity.title}</h4>
                            <p className="text-sm text-gray-600 mb-3">{activity.description}</p>
                            
                            <div className="flex items-center gap-2 mb-3">
                              <Badge className={getEnergyColor(activity.energyLevel)}>
                                {activity.energyLevel} energy
                              </Badge>
                              <Badge variant="outline">
                                {activity.duration} min
                              </Badge>
                            </div>

                            <div className="space-y-2 mb-4">
                              <div className="flex items-center justify-between text-xs">
                                <span>Mood Boost</span>
                                <span>{activity.moodBoost}/10</span>
                              </div>
                              <Progress value={activity.moodBoost * 10} className="h-1" />
                              
                              <div className="flex items-center justify-between text-xs">
                                <span>Stress Reduction</span>
                                <span>{activity.stressReduction}/10</span>
                              </div>
                              <Progress value={activity.stressReduction * 10} className="h-1" />
                            </div>

                            {!activity.completed && (
                              <Button 
                                onClick={() => completeActivity(activity.id)}
                                className="w-full"
                                size="sm"
                              >
                                <Zap className="w-4 h-4 mr-2" />
                                Start Activity
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </div>

          {/* Wellness Categories */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Wellness Categories</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {(['physical', 'mental', 'social', 'creative', 'mindfulness'] as const).map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  className="flex flex-col items-center p-4 h-auto"
                >
                  <span className="text-2xl mb-2">{getCategoryIcon(category)}</span>
                  <span className="text-xs capitalize">{category}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1">
              <Calendar className="w-4 h-4 mr-2" />
              View History
            </Button>
            <Button variant="outline" className="flex-1">
              <TrendingUp className="w-4 h-4 mr-2" />
              Progress Report
            </Button>
            <Button variant="outline" className="flex-1">
              <Target className="w-4 h-4 mr-2" />
              Set Goals
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WellnessAgent; 