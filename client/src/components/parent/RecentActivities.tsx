import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type Activity } from "@shared/schema";
import { Clock, Book, Gamepad2, FileText, HelpCircle, Trophy } from "lucide-react";

interface RecentActivitiesProps {
  activities: Activity[];
}

export default function RecentActivities({ activities }: RecentActivitiesProps) {
  const defaultActivities = [
    {
      id: 1,
      title: "Completed Math Assignment #5",
      description: "Algebra - Linear Equations",
      type: "assignment",
      score: 95,
      xpEarned: 50,
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
    },
    {
      id: 2,
      title: "Played Science Hangman",
      description: "Cell Biology Terms",
      type: "game",
      score: null,
      xpEarned: 25,
      completedAt: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
    },
    {
      id: 3,
      title: "Used AI Tutor Session",
      description: "Quadratic Equations Help",
      type: "lesson",
      score: null,
      xpEarned: 30,
      completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
    },
    {
      id: 4,
      title: "Completed History Quiz",
      description: "World War II Timeline",
      type: "quiz",
      score: 88,
      xpEarned: 40,
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    }
  ];

  const activitiesToShow = activities.length > 0 ? activities : defaultActivities;

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "assignment": return Book;
      case "game": return Gamepad2;
      case "lesson": return FileText;
      case "quiz": return HelpCircle;
      default: return Clock;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "assignment": return "bg-edu-blue";
      case "game": return "bg-edu-green";
      case "lesson": return "bg-edu-orange";
      case "quiz": return "bg-edu-purple";
      default: return "bg-slate-500";
    }
  };

  const getScoreBadge = (score: number | null, type: string) => {
    if (score === null) return null;
    
    let colorClass = "bg-slate-100 text-slate-800";
    if (score >= 90) colorClass = "bg-green-100 text-green-800";
    else if (score >= 80) colorClass = "bg-blue-100 text-blue-800";
    else if (score >= 70) colorClass = "bg-yellow-100 text-yellow-800";
    else colorClass = "bg-red-100 text-red-800";

    return (
      <Badge className={`${colorClass} text-sm font-medium`}>
        {score}%
      </Badge>
    );
  };

  const getXPBadge = (xp: number) => (
    <Badge className="bg-purple-100 text-purple-800 text-sm">
      +{xp} XP
    </Badge>
  );

  const formatTimeAgo = (date: Date | string | null | undefined) => {
    const now = new Date();
    
    if (!date) {
      return "Just now";
    }
    
    let activityDate: Date;
    
    if (typeof date === 'string') {
      activityDate = new Date(date);
    } else if (date instanceof Date) {
      activityDate = date;
    } else {
      return "Just now";
    }
    
    if (!activityDate || isNaN(activityDate.getTime())) {
      return "Just now";
    }
    
    const diffTime = now.getTime() - activityDate.getTime();
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return activityDate.toLocaleDateString();
  };

  return (
    <Card className="edu-card">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="w-5 h-5 mr-2" />
          Recent Activities
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activitiesToShow.map((activity) => {
            const IconComponent = getActivityIcon(activity.type);
            const color = getActivityColor(activity.type);
            
            return (
              <div 
                key={activity.id}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center flex-1">
                  <div className={`${color} w-10 h-10 rounded-full flex items-center justify-center mr-4`}>
                    <IconComponent className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 truncate">{activity.title}</h3>
                    <p className="text-sm text-slate-600 truncate">{activity.description}</p>
                    <p className="text-xs text-slate-500">{formatTimeAgo(activity.completedAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {activity.score !== null && getScoreBadge(activity.score, activity.type)}
                  {activity.xpEarned && getXPBadge(activity.xpEarned)}
                </div>
              </div>
            );
          })}
        </div>
        
        {activitiesToShow.length === 0 && (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No recent activities</p>
            <p className="text-sm text-slate-400">Activities will appear here as your child learns</p>
          </div>
        )}
        
        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-slate-600">
              <span>Total XP this week: 
                <span className="font-semibold text-purple-600 ml-1">
                  {activitiesToShow
                    .filter(a => {
                      const activityDate = a.completedAt ? new Date(a.completedAt) : null;
                      return activityDate && !isNaN(activityDate.getTime()) && 
                             activityDate.getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000;
                    })
                    .reduce((total, a) => total + (a.xpEarned || 0), 0)}
                </span>
              </span>
            </div>
            <Badge variant="outline" className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              Learning Streak: 5 days
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
