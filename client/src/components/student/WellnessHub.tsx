import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, Smile, Frown, Meh, Angry, Laugh,
  Brain, TreePine, Sparkles, Calendar, Star,
  TrendingUp, Activity, CheckCircle, Target
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const moodOptions = [
  { emoji: "😊", label: "Great", value: 5, color: "green", icon: Laugh },
  { emoji: "🙂", label: "Good", value: 4, color: "blue", icon: Smile },
  { emoji: "😐", label: "Okay", value: 3, color: "yellow", icon: Meh },
  { emoji: "🙁", label: "Not Good", value: 2, color: "orange", icon: Frown },
  { emoji: "😢", label: "Poor", value: 1, color: "red", icon: Angry }
];

export default function WellnessHub() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [stressLevel, setStressLevel] = useState<number>(5);
  const [energyLevel, setEnergyLevel] = useState<number>(5);
  const [notes, setNotes] = useState("");
  const [showWellnessTip, setShowWellnessTip] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: wellnessCheckins } = useQuery({
    queryKey: ["/api/wellness/checkins"]
  }) as { data: any[] | undefined };

  const { data: wellnessTip } = useQuery({
    queryKey: ["/api/wellness/content/tip"],
    enabled: showWellnessTip
  }) as { data: any | undefined };

  const { data: wellnessActivity } = useQuery({
    queryKey: ["/api/wellness/content/activity"],
    enabled: !showWellnessTip
  }) as { data: any | undefined };

  const submitCheckin = useMutation({
    mutationFn: (data: any) => apiRequest("/api/wellness/checkin", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wellness/checkins"] });
      toast({
        title: "Check-in Submitted",
        description: "Thank you for sharing how you're feeling today!"
      });
      // Reset form
      setSelectedMood(null);
      setStressLevel(5);
      setEnergyLevel(5);
      setNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit wellness check-in. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmitCheckin = () => {
    if (selectedMood === null) {
      toast({
        title: "Please Select Mood",
        description: "Choose how you're feeling today before submitting.",
        variant: "destructive"
      });
      return;
    }

    submitCheckin.mutate({
      mood: selectedMood,
      stressLevel,
      energyLevel,
      notes: notes.trim() || null
    });
  };

  const getWellnessStreak = () => {
    if (!wellnessCheckins || wellnessCheckins.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < wellnessCheckins.length; i++) {
      const checkinDate = new Date(wellnessCheckins[i].createdAt);
      const daysDiff = Math.floor((today.getTime() - checkinDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const getAverageMood = () => {
    if (!wellnessCheckins || wellnessCheckins.length === 0) return 0;
    
    const recentCheckins = wellnessCheckins.slice(0, 7); // Last 7 days
    const average = recentCheckins.reduce((sum: number, checkin: any) => sum + checkin.mood, 0) / recentCheckins.length;
    return Math.round(average * 10) / 10;
  };

  const wellnessStreak = getWellnessStreak();
  const averageMood = getAverageMood();

  return (
    <div className="space-y-6">
      {/* Wellness Overview */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Heart className="w-6 h-6 mr-2 text-red-500" />
            Wellness Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-green-500 mr-2" />
                <span className="text-2xl font-bold text-green-700">{wellnessStreak}</span>
              </div>
              <p className="text-sm text-gray-600">Day Streak</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Smile className="w-5 h-5 text-blue-500 mr-2" />
                <span className="text-2xl font-bold text-blue-700">{averageMood}</span>
              </div>
              <p className="text-sm text-gray-600">Avg Mood (7 days)</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <CheckCircle className="w-5 h-5 text-purple-500 mr-2" />
                <span className="text-2xl font-bold text-purple-700">{wellnessCheckins?.length || 0}</span>
              </div>
              <p className="text-sm text-gray-600">Total Check-ins</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Check-in */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-blue-500" />
              Daily Wellness Check-in
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Mood Selection */}
            <div>
              <h4 className="font-medium mb-3">How are you feeling today?</h4>
              <div className="grid grid-cols-5 gap-2">
                {moodOptions.map((mood) => (
                  <Button
                    key={mood.value}
                    variant={selectedMood === mood.value ? "default" : "outline"}
                    className={`h-16 flex flex-col items-center justify-center ${
                      selectedMood === mood.value ? `bg-${mood.color}-500 hover:bg-${mood.color}-600` : ""
                    }`}
                    onClick={() => setSelectedMood(mood.value)}
                  >
                    <span className="text-2xl mb-1">{mood.emoji}</span>
                    <span className="text-xs">{mood.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Stress Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Stress Level</h4>
                <span className="text-sm text-gray-600">{stressLevel}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={stressLevel}
                onChange={(e) => setStressLevel(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>

            {/* Energy Level */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Energy Level</h4>
                <span className="text-sm text-gray-600">{energyLevel}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>

            {/* Notes */}
            <div>
              <h4 className="font-medium mb-2">Additional Notes (Optional)</h4>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How was your day? Any thoughts or feelings you'd like to share?"
                className="min-h-[80px]"
              />
            </div>

            <Button 
              onClick={handleSubmitCheckin}
              disabled={selectedMood === null || submitCheckin.isPending}
              className="w-full"
            >
              {submitCheckin.isPending ? "Submitting..." : "Submit Check-in"}
            </Button>
          </CardContent>
        </Card>

        {/* Wellness Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Brain className="w-5 h-5 mr-2 text-purple-500" />
                Wellness Resources
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={!showWellnessTip ? "default" : "outline"}
                  onClick={() => setShowWellnessTip(false)}
                >
                  Activity
                </Button>
                <Button
                  size="sm"
                  variant={showWellnessTip ? "default" : "outline"}
                  onClick={() => setShowWellnessTip(true)}
                >
                  Tip
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showWellnessTip ? (
              <div className="space-y-4">
                {wellnessTip ? (
                  <>
                    <div className="flex items-center">
                      <Sparkles className="w-5 h-5 text-yellow-500 mr-2" />
                      <Badge variant="outline">{wellnessTip.category}</Badge>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <p className="text-gray-700">{wellnessTip.content}</p>
                    </div>
                    {wellnessTip.actionSteps && (
                      <div>
                        <h4 className="font-medium mb-2">Try this:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                          {wellnessTip.actionSteps.map((step: string, index: number) => (
                            <li key={index}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Brain className="w-8 h-8 animate-pulse text-purple-500 mx-auto mb-2" />
                    <p className="text-gray-500">Loading wellness tip...</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {wellnessActivity ? (
                  <>
                    <div className="flex items-center">
                      <Activity className="w-5 h-5 text-green-500 mr-2" />
                      <h3 className="font-semibold">{wellnessActivity.title}</h3>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <p className="text-gray-700 mb-3">{wellnessActivity.description}</p>
                      {wellnessActivity.duration && (
                        <div className="flex items-center text-sm text-green-700">
                          <Target className="w-4 h-4 mr-1" />
                          Duration: {wellnessActivity.duration}
                        </div>
                      )}
                    </div>
                    {wellnessActivity.benefits && (
                      <div>
                        <h4 className="font-medium mb-2">Benefits:</h4>
                        <p className="text-sm text-gray-600">{wellnessActivity.benefits}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <TreePine className="w-8 h-8 animate-pulse text-green-500 mx-auto mb-2" />
                    <p className="text-gray-500">Loading wellness activity...</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Check-ins */}
      {wellnessCheckins && wellnessCheckins.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {wellnessCheckins.slice(0, 5).map((checkin: any) => {
                const mood = moodOptions.find(m => m.value === checkin.mood);
                return (
                  <div key={checkin.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{mood?.emoji}</span>
                      <div>
                        <p className="font-medium">{mood?.label}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(checkin.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div>Stress: {checkin.stressLevel}/10</div>
                      <div>Energy: {checkin.energyLevel}/10</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}