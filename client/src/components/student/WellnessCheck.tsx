import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Smile, Meh, Frown, Heart } from "lucide-react";

export default function WellnessCheck() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const wellnessCheckinMutation = useMutation({
    mutationFn: (mood: string) => apiRequest("POST", "/api/student/1/wellness-checkin", {
      mood,
      stressLevel: mood === "great" ? 1 : mood === "good" ? 2 : mood === "okay" ? 3 : 4
    }),
    onSuccess: () => {
      toast({
        title: "Wellness check-in recorded",
        description: "Thank you for sharing how you're feeling today!"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/student/1/dashboard"] });
    }
  });

  const moods = [
    { id: "great", label: "Great", icon: Smile, color: "green" },
    { id: "okay", label: "Okay", icon: Meh, color: "yellow" },
    { id: "stressed", label: "Stressed", icon: Frown, color: "red" }
  ];

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    wellnessCheckinMutation.mutate(mood);
  };

  return (
    <Card className="edu-card">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Heart className="w-5 h-5 mr-2" />
          Wellness Check-in
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-600 mb-4">How are you feeling today?</p>
        <div className="grid grid-cols-3 gap-2">
          {moods.map((mood) => {
            const IconComponent = mood.icon;
            return (
              <Button
                key={mood.id}
                variant="outline"
                className={`p-3 text-center flex flex-col items-center hover:bg-slate-50 transition-colors border ${
                  selectedMood === mood.id ? `border-${mood.color}-500 bg-${mood.color}-50` : ""
                }`}
                onClick={() => handleMoodSelect(mood.id)}
                disabled={wellnessCheckinMutation.isPending}
              >
                <IconComponent className={`w-6 h-6 text-${mood.color}-500 mb-1`} />
                <p className="text-xs">{mood.label}</p>
              </Button>
            );
          })}
        </div>
        {wellnessCheckinMutation.isPending && (
          <p className="text-xs text-slate-500 mt-2 text-center">Recording your check-in...</p>
        )}
      </CardContent>
    </Card>
  );
}
