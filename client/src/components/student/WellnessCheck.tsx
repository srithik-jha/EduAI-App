import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Smile, Meh, Frown, Heart, Brain, Zap, Moon, Utensils, Activity } from "lucide-react";

export default function WellnessCheck() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [stressLevel, setStressLevel] = useState<number>(1);
  const [sleepHours, setSleepHours] = useState<number>(8);
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [notes, setNotes] = useState("");
  const [showExtended, setShowExtended] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const wellnessCheckinMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/student/${user?.id}/wellness-checkin`, data),
    onSuccess: () => {
      toast({
        title: "Wellness check-in completed",
        description: "Your wellness data helps us personalize your learning experience!"
      });
      queryClient.invalidateQueries({ queryKey: [`/api/student/${user?.id}/dashboard`] });
      setShowExtended(false);
    }
  });

  const moods = [
    { id: "excited", label: "Excited", icon: Smile, color: "green" },
    { id: "happy", label: "Happy", icon: Smile, color: "green" },
    { id: "okay", label: "Okay", icon: Meh, color: "yellow" },
    { id: "tired", label: "Tired", icon: Moon, color: "blue" },
    { id: "stressed", label: "Stressed", icon: Frown, color: "red" },
    { id: "overwhelmed", label: "Overwhelmed", icon: Brain, color: "red" }
  ];

  const energyLevels = [
    { value: 1, label: "Very Low", color: "red" },
    { value: 2, label: "Low", color: "orange" },
    { value: 3, label: "Moderate", color: "yellow" },
    { value: 4, label: "High", color: "green" },
    { value: 5, label: "Very High", color: "green" }
  ];

  const handleQuickMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    wellnessCheckinMutation.mutate({
      mood,
      stressLevel: mood === "excited" || mood === "happy" ? 1 : mood === "okay" ? 2 : mood === "tired" ? 3 : 4,
      notes: `Quick check-in: feeling ${mood}`
    });
  };

  const handleExtendedSubmit = () => {
    if (!selectedMood) return;
    
    wellnessCheckinMutation.mutate({
      mood: selectedMood,
      stressLevel,
      energyLevel,
      sleepHours,
      notes: notes || `Detailed check-in: mood ${selectedMood}, energy ${energyLevel}/5, ${sleepHours} hours sleep`
    });
  };

  return (
    <Card className="edu-card">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <Heart className="w-5 h-5 mr-2" />
            Wellness Check-in
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowExtended(!showExtended)}
          >
            {showExtended ? "Quick" : "Detailed"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-slate-600 mb-3">How are you feeling today?</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {moods.map((mood) => {
              const IconComponent = mood.icon;
              return (
                <Button
                  key={mood.id}
                  variant="outline"
                  className={`p-3 text-center flex flex-col items-center hover:bg-slate-50 transition-colors border ${
                    selectedMood === mood.id ? `border-${mood.color}-500 bg-${mood.color}-50` : ""
                  }`}
                  onClick={() => {
                    setSelectedMood(mood.id);
                    if (!showExtended) handleQuickMoodSelect(mood.id);
                  }}
                  disabled={wellnessCheckinMutation.isPending}
                >
                  <IconComponent className={`w-5 h-5 text-${mood.color}-500 mb-1`} />
                  <p className="text-xs">{mood.label}</p>
                </Button>
              );
            })}
          </div>
        </div>

        {showExtended && selectedMood && (
          <>
            <Separator />
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium flex items-center mb-2">
                  <Brain className="w-4 h-4 mr-1" />
                  Stress Level (1-5)
                </Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <Button
                      key={level}
                      variant="outline"
                      size="sm"
                      className={`flex-1 ${stressLevel === level ? 'bg-blue-50 border-blue-500' : ''}`}
                      onClick={() => setStressLevel(level)}
                    >
                      {level}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium flex items-center mb-2">
                  <Zap className="w-4 h-4 mr-1" />
                  Energy Level
                </Label>
                <div className="flex gap-2">
                  {energyLevels.map((level) => (
                    <Button
                      key={level.value}
                      variant="outline"
                      size="sm"
                      className={`flex-1 text-xs ${energyLevel === level.value ? `bg-${level.color}-50 border-${level.color}-500` : ''}`}
                      onClick={() => setEnergyLevel(level.value)}
                    >
                      {level.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium flex items-center mb-2">
                  <Moon className="w-4 h-4 mr-1" />
                  Hours of Sleep Last Night
                </Label>
                <div className="flex gap-2">
                  {[4, 5, 6, 7, 8, 9, 10].map((hours) => (
                    <Button
                      key={hours}
                      variant="outline"
                      size="sm"
                      className={`flex-1 ${sleepHours === hours ? 'bg-purple-50 border-purple-500' : ''}`}
                      onClick={() => setSleepHours(hours)}
                    >
                      {hours}h
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2">What's on your mind? (Optional)</Label>
                <Textarea
                  placeholder="Share anything that might affect your learning today..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-20"
                />
              </div>

              <Button 
                onClick={handleExtendedSubmit}
                disabled={wellnessCheckinMutation.isPending}
                className="w-full"
              >
                Complete Check-in
              </Button>
            </div>
          </>
        )}

        {wellnessCheckinMutation.isPending && (
          <p className="text-xs text-slate-500 text-center">Recording your wellness data...</p>
        )}

        <div className="bg-slate-50 p-3 rounded-lg">
          <h4 className="text-sm font-medium mb-2 flex items-center">
            <Activity className="w-4 h-4 mr-1" />
            Wellness Tips
          </h4>
          <div className="text-xs text-slate-600 space-y-1">
            <p>• Take a 5-minute break every hour</p>
            <p>• Try deep breathing when stressed</p>
            <p>• Stay hydrated throughout the day</p>
            <p>• Get 7-9 hours of sleep for better focus</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
