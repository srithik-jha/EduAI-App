import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Coins, Gem, Star, Flame, Heart, Trophy,
  TrendingUp, Award, Target
} from "lucide-react";
import { useState } from "react";

interface UserCurrency {
  hearts: number;
  streak: number;
  level: number;
  eduCoins: number;
  gems: number;
}

export default function CurrencyDisplay() {
  const { data: userCurrency, isLoading } = useQuery<UserCurrency>({
    queryKey: ["/api/users/currency"]
  });

  const [userData, setUserData] = useState<{
    level: number;
    totalXp: number;
    eduCoins: number;
    gems: number;
  }>({
    level: 1,
    totalXp: 0,
    eduCoins: 0,
    gems: 0
  });

  if (isLoading || !userCurrency) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getXPToNextLevel = () => {
    const level = userData.level;
    const currentXp = userData.totalXp;
    const xpToNextLevel = Math.pow(level + 1, 2) * 100 - currentXp;
    
    return {
      current: currentXp,
      needed: xpToNextLevel,
      remaining: xpToNextLevel
    };
  };

  const levelProgress = getXPToNextLevel();
  const progressPercentage = (levelProgress.current / levelProgress.needed) * 100;

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          {/* Currency Display */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Coins className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold">{userData.eduCoins}</span>
              </div>
              <span className="text-sm text-muted-foreground">EduCoins</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Gem className="w-5 h-5 text-purple-500" />
                <span className="font-semibold">{userData.gems}</span>
              </div>
              <span className="text-sm text-muted-foreground">Gems</span>
            </div>
            
            <div className="flex items-center bg-red-100 px-3 py-1 rounded-full">
              <Heart className="w-4 h-4 text-red-500 mr-1" />
              <span className="font-bold text-red-700">{userCurrency?.hearts || 0}</span>
            </div>
            
            <div className="flex items-center bg-yellow-100 px-3 py-1 rounded-full">
              <Flame className="w-4 h-4 text-yellow-500 mr-1" />
              <span className="font-bold text-yellow-700">{userCurrency?.streak || 0}</span>
            </div>
          </div>

          {/* Level and XP */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="flex items-center">
                <Trophy className="w-4 h-4 text-yellow-500 mr-1" />
                <span className="font-bold text-gray-700">Level {userCurrency?.level || 1}</span>
              </div>
              <div className="text-xs text-gray-500">
                {levelProgress.current} / {levelProgress.needed} XP
              </div>
            </div>
            
            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        {userCurrency?.streak && userCurrency.streak >= 3 && (
          <div className="mt-2 flex items-center justify-center">
            <Badge variant="secondary" className="text-xs">
              <TrendingUp className="w-3 h-3 mr-1" />
              {userCurrency.streak} day streak - Keep it up!
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}