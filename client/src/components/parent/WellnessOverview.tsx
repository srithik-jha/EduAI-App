import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { type WellnessCheckin } from "@shared/schema";
import { Heart, Smile, Meh, Frown, Brain, TrendingUp, AlertCircle, Lightbulb } from "lucide-react";

interface WellnessOverviewProps {
  wellness: WellnessCheckin | null;
}

export default function WellnessOverview({ wellness }: WellnessOverviewProps) {
  // Mock wellness data if none provided
  const mockWellness = {
    mood: "good",
    stressLevel: 2,
    notes: "Feeling confident about math today",
    checkinDate: new Date()
  };

  const wellnessData = wellness || mockWellness;

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case "great": return Smile;
      case "good": return Smile;
      case "okay": return Meh;
      case "stressed": return Frown;
      case "sad": return Frown;
      default: return Meh;
    }
  };

  const getMoodColor = (mood: string) => {
    switch (mood) {
      case "great": return "green";
      case "good": return "green";
      case "okay": return "yellow";
      case "stressed": return "red";
      case "sad": return "red";
      default: return "yellow";
    }
  };

  const getMoodLabel = (mood: string) => {
    switch (mood) {
      case "great": return "Excellent";
      case "good": return "Good";
      case "okay": return "Okay";
      case "stressed": return "Stressed";
      case "sad": return "Struggling";
      default: return "Unknown";
    }
  };

  const getStressLevel = (level: number | null) => {
    if (!level) return "Unknown";
    if (level <= 2) return "Low";
    if (level <= 3) return "Moderate";
    return "High";
  };

  const getStressColor = (level: number | null) => {
    if (!level) return "slate";
    if (level <= 2) return "green";
    if (level <= 3) return "yellow";
    return "red";
  };

  const wellnessTips = [
    "Alex has been maintaining good study habits. Consider celebrating this achievement with a fun family activity!",
    "Regular sleep schedule is important for academic performance and emotional well-being.",
    "Encourage physical activity and outdoor time to help manage stress levels.",
    "Open communication about school challenges can help identify areas where support is needed."
  ];

  const MoodIcon = getMoodIcon(wellnessData.mood);
  const moodColor = getMoodColor(wellnessData.mood);
  const stressColor = getStressColor(wellnessData.stressLevel);

  return (
    <Card className="edu-card">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Heart className="w-5 h-5 mr-2" />
          Wellness & Mental Health
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className={`bg-${moodColor}-50 rounded-lg p-4 border border-${moodColor}-100`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800">Overall Mood</h3>
              <MoodIcon className={`w-6 h-6 text-${moodColor}-500`} />
            </div>
            <p className={`text-2xl font-bold text-${moodColor}-600`}>
              {getMoodLabel(wellnessData.mood)}
            </p>
            <p className="text-sm text-slate-600">Based on daily check-ins</p>
            <div className="mt-3">
              <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                <span>Mood Trend</span>
                <span>This Week</span>
              </div>
              <Progress value={wellnessData.mood === "good" ? 80 : 60} className="h-2" />
            </div>
          </div>
          
          <div className={`bg-${stressColor}-50 rounded-lg p-4 border border-${stressColor}-100`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800">Stress Level</h3>
              <Brain className={`w-6 h-6 text-${stressColor}-500`} />
            </div>
            <p className={`text-2xl font-bold text-${stressColor}-600`}>
              {getStressLevel(wellnessData.stressLevel)}
            </p>
            <p className="text-sm text-slate-600">
              {wellnessData.stressLevel && wellnessData.stressLevel <= 2 
                ? "Healthy range maintained" 
                : "Monitoring needed"}
            </p>
            <div className="mt-3">
              <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                <span>Stress Management</span>
                <span>{wellnessData.stressLevel}/5</span>
              </div>
              <Progress 
                value={wellnessData.stressLevel ? (5 - wellnessData.stressLevel) * 20 : 60} 
                className="h-2" 
              />
            </div>
          </div>
        </div>

        {/* Wellness Insights */}
        <div className="bg-slate-50 rounded-lg p-4 mb-4">
          <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            Wellness Insights
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
            <div>
              <p className="text-lg font-bold text-green-600">7</p>
              <p className="text-xs text-slate-600">Good Days</p>
            </div>
            <div>
              <p className="text-lg font-bold text-blue-600">5</p>
              <p className="text-xs text-slate-600">Check-ins</p>
            </div>
            <div>
              <p className="text-lg font-bold text-purple-600">85%</p>
              <p className="text-xs text-slate-600">Positive Mood</p>
            </div>
            <div>
              <p className="text-lg font-bold text-orange-600">12</p>
              <p className="text-xs text-slate-600">Day Streak</p>
            </div>
          </div>
        </div>

        {/* Latest Check-in */}
        {wellnessData.notes && (
          <div className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-100">
            <h4 className="font-semibold text-slate-800 mb-2 flex items-center">
              <Heart className="w-4 h-4 mr-2 text-blue-500" />
              Latest Check-in Note
            </h4>
            <p className="text-sm text-slate-700 italic">"{wellnessData.notes}"</p>
            <p className="text-xs text-slate-500 mt-2">
              {new Date(wellnessData.checkinDate).toLocaleDateString()}
            </p>
          </div>
        )}

        {/* Wellness Tips */}
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
          <div className="flex items-start">
            <Lightbulb className="w-5 h-5 text-yellow-500 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-yellow-800 mb-1">Wellness Tip</h4>
              <p className="text-sm text-yellow-700">
                {wellnessTips[Math.floor(Math.random() * wellnessTips.length)]}
              </p>
            </div>
          </div>
        </div>

        {/* Action Items */}
        {(wellnessData.stressLevel && wellnessData.stressLevel > 3) && (
          <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5" />
              <div>
                <h4 className="font-semibold text-red-800 mb-1">Attention Needed</h4>
                <p className="text-sm text-red-700">
                  Alex's stress levels are elevated. Consider reaching out to teachers or school counselor.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
