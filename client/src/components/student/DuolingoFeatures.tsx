import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Flame, 
  Crown, 
  Trophy, 
  Star, 
  Zap, 
  Target, 
  Medal,
  Gem,
  Award,
  TrendingUp,
  Users,
  Calendar,
  Clock
} from "lucide-react";

interface DuolingoFeaturesProps {
  userLevel: number;
  xpPoints: number;
  streakDays: number;
  gems: number;
}

export default function DuolingoFeatures({ userLevel, xpPoints, streakDays, gems }: DuolingoFeaturesProps) {
  const [selectedTab, setSelectedTab] = useState("overview");

  const badges = [
    { id: 1, name: "Scholar", icon: "🎓", description: "Complete 7 lessons", earned: true, rarity: "common" },
    { id: 2, name: "Speed Demon", icon: "⚡", description: "Finish lesson in under 2 minutes", earned: true, rarity: "rare" },
    { id: 3, name: "Perfectionist", icon: "💎", description: "Get 100% on 5 lessons in a row", earned: false, rarity: "legendary" },
    { id: 4, name: "Night Owl", icon: "🦉", description: "Study after 10 PM", earned: true, rarity: "common" },
    { id: 5, name: "Early Bird", icon: "🐦", description: "Study before 7 AM", earned: false, rarity: "rare" },
    { id: 6, name: "Streak Master", icon: "🔥", description: "Maintain 30-day streak", earned: false, rarity: "epic" }
  ];

  const leaderboard = [
    { rank: 1, name: "Srithik Jha", xp: 1250, avatar: "🏆", isCurrentUser: true },
    { rank: 2, name: "Priyansh Makhija", xp: 1180, avatar: "🥈" },
    { rank: 3, name: "Alex Chen", xp: 1050, avatar: "🥉" },
    { rank: 4, name: "Maya Patel", xp: 980, avatar: "👑" },
    { rank: 5, name: "Jordan Smith", xp: 920, avatar: "⭐" }
  ];

  const achievements = [
    { title: "Math Wizard", progress: 75, total: 100, reward: "50 Gems" },
    { title: "Science Explorer", progress: 45, total: 60, reward: "Badge" },
    { title: "Language Master", progress: 30, total: 50, reward: "Special Avatar" }
  ];

  const getBadgeColor = (rarity: string) => {
    switch (rarity) {
      case "common": return "bg-gray-100 border-gray-300 text-gray-700";
      case "rare": return "bg-blue-100 border-blue-300 text-blue-700";
      case "epic": return "bg-purple-100 border-purple-300 text-purple-700";
      case "legendary": return "bg-yellow-100 border-yellow-300 text-yellow-700";
      default: return "bg-gray-100 border-gray-300 text-gray-700";
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Streak and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Flame className="w-8 h-8 text-orange-500 animate-pulse" />
              <span className="text-3xl font-bold text-orange-600 ml-2">{streakDays}</span>
            </div>
            <p className="text-sm font-medium text-orange-700">Day Streak</p>
            <p className="text-xs text-orange-600 mt-1">Keep it up!</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Zap className="w-8 h-8 text-blue-500 animate-bounce" />
              <span className="text-3xl font-bold text-blue-600 ml-2">{xpPoints}</span>
            </div>
            <p className="text-sm font-medium text-blue-700">Total XP</p>
            <p className="text-xs text-blue-600 mt-1">Level {userLevel}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Gem className="w-8 h-8 text-purple-500 animate-spin" style={{animationDuration: '3s'}} />
              <span className="text-3xl font-bold text-purple-600 ml-2">{gems}</span>
            </div>
            <p className="text-sm font-medium text-purple-700">Gems</p>
            <p className="text-xs text-purple-600 mt-1">Spend wisely!</p>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Crown className="w-5 h-5 text-yellow-500 mr-2" />
            Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Level {userLevel}</span>
              <span className="text-sm text-slate-600">{xpPoints}/1500 XP</span>
            </div>
            <Progress value={(xpPoints / 1500) * 100} className="h-3" />
            <p className="text-xs text-slate-600">250 XP until Level {userLevel + 1}</p>
          </div>
        </CardContent>
      </Card>

      {/* Active Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 text-green-500 mr-2" />
            Active Challenges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {achievements.map((achievement, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">{achievement.title}</span>
                  <Badge variant="outline">{achievement.reward}</Badge>
                </div>
                <Progress value={(achievement.progress / achievement.total) * 100} className="h-2" />
                <p className="text-xs text-slate-600">{achievement.progress}/{achievement.total} completed</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderBadges = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {badges.map((badge) => (
        <Card 
          key={badge.id} 
          className={`transition-all duration-300 hover:scale-105 ${
            badge.earned ? getBadgeColor(badge.rarity) : 'bg-gray-50 border-gray-200 opacity-50'
          }`}
        >
          <CardContent className="p-4 text-center">
            <div className="text-4xl mb-2 animate-bounce" style={{animationDelay: `${badge.id * 0.1}s`}}>
              {badge.icon}
            </div>
            <h3 className="font-semibold text-sm mb-1">{badge.name}</h3>
            <p className="text-xs text-slate-600 mb-2">{badge.description}</p>
            <Badge variant={badge.earned ? "default" : "secondary"} className="text-xs">
              {badge.earned ? "Earned" : "Locked"}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderLeaderboard = () => (
    <div className="space-y-3">
      {leaderboard.map((user) => (
        <Card 
          key={user.rank} 
          className={`transition-all duration-300 hover:scale-102 ${
            user.isCurrentUser ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200' : 'hover:bg-slate-50'
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{user.avatar}</div>
                <div>
                  <h3 className={`font-semibold ${user.isCurrentUser ? 'text-blue-700' : 'text-slate-800'}`}>
                    {user.name} {user.isCurrentUser && "(You)"}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">Rank #{user.rank}</Badge>
                    {user.rank === 1 && <Badge className="bg-yellow-500 text-white text-xs">🥇 Champion</Badge>}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-1">
                  <Zap className="w-4 h-4 text-blue-500" />
                  <span className="font-bold text-lg">{user.xp}</span>
                </div>
                <p className="text-xs text-slate-600">XP this week</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-slate-100 rounded-lg p-1">
        <Button
          variant={selectedTab === "overview" ? "default" : "ghost"}
          size="sm"
          onClick={() => setSelectedTab("overview")}
          className="flex-1"
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Overview
        </Button>
        <Button
          variant={selectedTab === "badges" ? "default" : "ghost"}
          size="sm"
          onClick={() => setSelectedTab("badges")}
          className="flex-1"
        >
          <Award className="w-4 h-4 mr-2" />
          Badges
        </Button>
        <Button
          variant={selectedTab === "leaderboard" ? "default" : "ghost"}
          size="sm"
          onClick={() => setSelectedTab("leaderboard")}
          className="flex-1"
        >
          <Users className="w-4 h-4 mr-2" />
          Leaderboard
        </Button>
      </div>

      {/* Tab Content */}
      {selectedTab === "overview" && renderOverview()}
      {selectedTab === "badges" && renderBadges()}
      {selectedTab === "leaderboard" && renderLeaderboard()}
    </div>
  );
}