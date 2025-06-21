import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Heart, TrendingUp, AlertTriangle, Clock, Calendar, Activity } from "lucide-react";

export default function ParentWellness() {
  const wellnessData = {
    overallScore: 78,
    mood: "Good",
    stressLevel: "Low",
    sleepQuality: "Good",
    energyLevel: "High",
    lastCheckin: "2 hours ago"
  };

  const weeklyTrend = [
    { day: "Mon", mood: 85, stress: 20, energy: 80 },
    { day: "Tue", mood: 75, stress: 35, energy: 70 },
    { day: "Wed", mood: 90, stress: 15, energy: 85 },
    { day: "Thu", mood: 80, stress: 25, energy: 75 },
    { day: "Fri", mood: 88, stress: 18, energy: 82 },
    { day: "Sat", mood: 92, stress: 10, energy: 90 },
    { day: "Sun", mood: 85, stress: 15, energy: 85 }
  ];

  const concerns = [
    {
      id: 1,
      type: "sleep",
      title: "Sleep Pattern Concern",
      description: "Alex has been staying up late for the past 3 nights",
      severity: "medium",
      recommendations: ["Set consistent bedtime", "Limit screen time before bed", "Create relaxing bedtime routine"]
    },
    {
      id: 2,
      type: "stress",
      title: "Test Anxiety",
      description: "Elevated stress levels reported before math tests",
      severity: "high",
      recommendations: ["Practice relaxation techniques", "Break study sessions into smaller chunks", "Consider talking to school counselor"]
    }
  ];

  const activities = [
    {
      id: 1,
      name: "Deep Breathing Exercise",
      completed: true,
      date: "Today",
      duration: "5 minutes",
      impact: "Helped reduce stress"
    },
    {
      id: 2,
      name: "Gratitude Journal",
      completed: true,
      date: "Yesterday",
      duration: "10 minutes",
      impact: "Improved mood"
    },
    {
      id: 3,
      name: "Physical Activity",
      completed: false,
      date: "Today",
      duration: "30 minutes",
      impact: "Planned"
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "red";
      case "medium": return "yellow";
      case "low": return "green";
      default: return "blue";
    }
  };

  const getMoodEmoji = (score: number) => {
    if (score >= 85) return "😊";
    if (score >= 70) return "🙂";
    if (score >= 55) return "😐";
    if (score >= 40) return "😞";
    return "😢";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Wellness & Mental Health</h2>
        <p className="text-slate-600">Monitor Alex's emotional well-being and mental health</p>
      </div>

      {/* Overall Wellness Score */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-purple-800 mb-1">Overall Wellness Score</h3>
              <p className="text-purple-600 text-sm">Based on recent check-ins and activities</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600">{wellnessData.overallScore}</div>
              <p className="text-sm text-purple-600">out of 100</p>
            </div>
          </div>
          <Progress value={wellnessData.overallScore} className="h-3 mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <Heart className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <p className="font-medium text-purple-800">{wellnessData.mood}</p>
              <p className="text-xs text-purple-600">Mood</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <p className="font-medium text-purple-800">{wellnessData.stressLevel}</p>
              <p className="text-xs text-purple-600">Stress</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <Clock className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <p className="font-medium text-purple-800">{wellnessData.sleepQuality}</p>
              <p className="text-xs text-purple-600">Sleep</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <Activity className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <p className="font-medium text-purple-800">{wellnessData.energyLevel}</p>
              <p className="text-xs text-purple-600">Energy</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Wellness Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weeklyTrend.map((day) => (
                <div key={day.day} className="flex items-center space-x-4">
                  <div className="w-12 text-sm font-medium text-slate-600">{day.day}</div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Mood</span>
                      <span className="text-sm font-medium">{getMoodEmoji(day.mood)} {day.mood}%</span>
                    </div>
                    <Progress value={day.mood} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4">
              View Detailed Report
            </Button>
          </CardContent>
        </Card>

        {/* Areas of Concern */}
        <Card>
          <CardHeader>
            <CardTitle>Areas Needing Attention</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {concerns.map((concern) => {
              const severityColor = getSeverityColor(concern.severity);
              return (
                <div key={concern.id} className={`p-4 rounded-lg border-l-4 border-l-${severityColor}-500 bg-${severityColor}-50`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-slate-800">{concern.title}</h4>
                    <Badge variant="outline" className={`text-${severityColor}-700 border-${severityColor}-300`}>
                      {concern.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">{concern.description}</p>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-slate-700">Recommendations:</p>
                    {concern.recommendations.map((rec, index) => (
                      <p key={index} className="text-xs text-slate-600">• {rec}</p>
                    ))}
                  </div>
                  <Button size="sm" variant="outline" className="mt-3">
                    Create Action Plan
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Wellness Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Wellness Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {activities.map((activity) => (
              <div key={activity.id} className={`p-4 rounded-lg border ${
                activity.completed ? "border-green-200 bg-green-50" : "border-slate-200 bg-slate-50"
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-800">{activity.name}</h4>
                  <Badge variant={activity.completed ? "default" : "outline"} className="text-xs">
                    {activity.completed ? "Completed" : "Planned"}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm text-slate-600">
                  <p>Duration: {activity.duration}</p>
                  <p>Date: {activity.date}</p>
                  <p className={activity.completed ? "text-green-600" : "text-slate-500"}>
                    {activity.impact}
                  </p>
                </div>
                {!activity.completed && (
                  <Button size="sm" className="w-full mt-3">
                    Mark Complete
                  </Button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 flex space-x-3">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Heart className="w-4 h-4 mr-2" />
              Schedule Wellness Check-in
            </Button>
            <Button variant="outline">
              View All Activities
            </Button>
            <Button variant="outline">
              Contact School Counselor
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="bg-slate-50">
        <CardContent className="p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Quick Wellness Actions</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <button className="p-4 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-colors text-left">
              <Calendar className="w-6 h-6 text-purple-600 mb-2" />
              <h4 className="font-medium text-slate-800">Schedule Check-in</h4>
              <p className="text-sm text-slate-600">Set up regular wellness conversations</p>
            </button>
            <button className="p-4 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-colors text-left">
              <Heart className="w-6 h-6 text-purple-600 mb-2" />
              <h4 className="font-medium text-slate-800">Wellness Resources</h4>
              <p className="text-sm text-slate-600">Access mental health resources</p>
            </button>
            <button className="p-4 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50 transition-colors text-left">
              <AlertTriangle className="w-6 h-6 text-purple-600 mb-2" />
              <h4 className="font-medium text-slate-800">Report Concern</h4>
              <p className="text-sm text-slate-600">Share any wellness concerns</p>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}