import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trophy, Medal, Star, Target, Flame, Zap, Crown, Award } from "lucide-react";

export default function ProgressAchievements() {
  const studentLevel = 7;
  const currentXP = 1240;
  const nextLevelXP = 1500;
  const xpProgress = (currentXP / nextLevelXP) * 100;

  const achievements = [
    {
      id: 1,
      title: "Math Master",
      description: "Completed 50 math problems correctly",
      icon: Trophy,
      earned: true,
      date: "2024-01-15",
      category: "Math",
      rarity: "gold"
    },
    {
      id: 2,
      title: "Reading Champion",
      description: "Read 10 books this month",
      icon: Star,
      earned: true,
      date: "2024-01-10",
      category: "Reading",
      rarity: "silver"
    },
    {
      id: 3,
      title: "Science Explorer",
      description: "Complete 5 science experiments",
      icon: Zap,
      earned: false,
      progress: 3,
      total: 5,
      category: "Science",
      rarity: "bronze"
    },
    {
      id: 4,
      title: "Perfect Week",
      description: "Complete all assignments for a week",
      icon: Crown,
      earned: true,
      date: "2024-01-08",
      category: "General",
      rarity: "gold"
    },
    {
      id: 5,
      title: "Speed Demon",
      description: "Complete 20 quick quizzes under 30 seconds",
      icon: Flame,
      earned: false,
      progress: 12,
      total: 20,
      category: "General",
      rarity: "silver"
    },
    {
      id: 6,
      title: "Collaboration Star",
      description: "Work with 10 different classmates",
      icon: Award,
      earned: false,
      progress: 6,
      total: 10,
      category: "Social",
      rarity: "bronze"
    }
  ];

  const subjects = [
    { name: "Mathematics", progress: 78, grade: "A-", color: "bg-blue-500" },
    { name: "Science", progress: 85, grade: "A", color: "bg-green-500" },
    { name: "English", progress: 72, grade: "B+", color: "bg-purple-500" },
    { name: "History", progress: 68, grade: "B", color: "bg-orange-500" }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "gold": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "silver": return "text-gray-600 bg-gray-50 border-gray-200";
      case "bronze": return "text-amber-600 bg-amber-50 border-amber-200";
      default: return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const getIconColor = (rarity: string, earned: boolean) => {
    if (!earned) return "text-gray-400";
    switch (rarity) {
      case "gold": return "text-yellow-500";
      case "silver": return "text-gray-500";
      case "bronze": return "text-amber-500";
      default: return "text-blue-500";
    }
  };

  return (
    <div className="space-y-6">
      {/* XP Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-edu-blue" />
            Your Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-edu-blue text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                  {studentLevel}
                </div>
                <div>
                  <p className="font-medium">Level {studentLevel}</p>
                  <p className="text-sm text-muted-foreground">Learning Explorer</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-edu-blue">{currentXP}</p>
                <p className="text-sm text-muted-foreground">XP</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {studentLevel + 1}</span>
                <span>{currentXP}/{nextLevelXP} XP</span>
              </div>
              <Progress value={xpProgress} className="h-3" />
              <p className="text-xs text-muted-foreground">
                {nextLevelXP - currentXP} XP needed for next level
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subject Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subjects.map((subject) => (
              <div key={subject.name} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{subject.name}</span>
                  <Badge variant="outline">{subject.grade}</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={subject.progress} className="flex-1" />
                  <span className="text-sm text-muted-foreground w-12">
                    {subject.progress}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement) => {
              const Icon = achievement.icon;
              const isEarned = achievement.earned;
              
              return (
                <div
                  key={achievement.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    isEarned
                      ? getRarityColor(achievement.rarity)
                      : "border-gray-200 bg-gray-50"
                  } ${isEarned ? "shadow-sm" : "opacity-60"}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon 
                      className={`h-8 w-8 ${getIconColor(achievement.rarity, isEarned)}`} 
                    />
                    <div className="flex-1">
                      <h3 className="font-medium">{achievement.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {achievement.description}
                      </p>
                      
                      {isEarned ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {achievement.category}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Earned {achievement.date}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{achievement.progress || 0}/{achievement.total || 1}</span>
                          </div>
                          <Progress 
                            value={((achievement.progress || 0) / (achievement.total || 1)) * 100} 
                            className="h-2"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Goals */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Goals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Complete 5 math assignments</span>
              </div>
              <Badge className="bg-green-500">5/5</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Read for 30 minutes daily</span>
              </div>
              <Badge variant="outline" className="text-blue-600">4/7 days</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span>Complete science project</span>
              </div>
              <Badge variant="outline" className="text-orange-600">In Progress</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}