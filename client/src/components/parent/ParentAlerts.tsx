import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, Trophy, Clock } from "lucide-react";

export default function ParentAlerts() {
  const alerts = [
    {
      id: 1,
      type: "assignment",
      title: "Math Homework Due Tomorrow",
      message: "Alex hasn't started the algebra problem set that's due tomorrow morning",
      time: "2 hours ago",
      priority: "high",
      subject: "Mathematics"
    },
    {
      id: 2,
      type: "performance",
      title: "Science Grade Improvement",
      message: "Alex's science grade has improved by 12% over the past week",
      time: "1 day ago",
      priority: "positive",
      subject: "Science"
    },
    {
      id: 3,
      type: "achievement",
      title: "Math Master Badge Earned",
      message: "Alex earned the 'Math Master' badge for completing 10 algebra problems correctly",
      time: "3 hours ago",
      priority: "positive",
      subject: "Mathematics"
    },
    {
      id: 4,
      type: "wellness",
      title: "Stress Level Alert",
      message: "Elevated stress levels reported in yesterday's wellness check-in",
      time: "1 day ago",
      priority: "medium",
      subject: "Wellness"
    },
    {
      id: 5,
      type: "attendance",
      title: "Perfect Attendance Week",
      message: "Alex has maintained perfect attendance for the entire week",
      time: "6 hours ago",
      priority: "positive",
      subject: "General"
    }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "assignment": return AlertTriangle;
      case "performance": return TrendingUp;
      case "achievement": return Trophy;
      case "wellness": return AlertTriangle;
      case "attendance": return Clock;
      default: return AlertTriangle;
    }
  };

  const getAlertColor = (priority: string) => {
    switch (priority) {
      case "high": return "red";
      case "positive": return "green";
      case "medium": return "yellow";
      default: return "blue";
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high": return { text: "High Priority", variant: "destructive" as const };
      case "medium": return { text: "Medium", variant: "secondary" as const };
      case "positive": return { text: "Good News", variant: "default" as const };
      default: return { text: "Info", variant: "outline" as const };
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Alerts & Notifications</h2>
        <p className="text-slate-600">Stay updated with important information about Alex's progress</p>
      </div>

      <div className="grid gap-4">
        {alerts.map((alert) => {
          const IconComponent = getAlertIcon(alert.type);
          const color = getAlertColor(alert.priority);
          const badge = getPriorityBadge(alert.priority);
          
          return (
            <Card key={alert.id} className={`border-l-4 border-l-${color}-500`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg bg-${color}-100`}>
                      <IconComponent className={`w-5 h-5 text-${color}-600`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-slate-800">{alert.title}</CardTitle>
                      <p className="text-sm text-slate-500">{alert.subject} • {alert.time}</p>
                    </div>
                  </div>
                  <Badge variant={badge.variant} className="text-xs">
                    {badge.text}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-slate-600 mb-4">{alert.message}</p>
                <div className="flex space-x-2">
                  {alert.priority === "high" && (
                    <Button size="sm" className={`bg-${color}-600 hover:bg-${color}-700 text-white`}>
                      Take Action
                    </Button>
                  )}
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                  {alert.type === "assignment" && (
                    <Button size="sm" variant="outline">
                      Send Reminder
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-800">Alert Preferences</h3>
              <p className="text-sm text-blue-600">Customize how you receive notifications</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="border-blue-300 text-blue-700 hover:bg-blue-100">
            Manage Alert Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}