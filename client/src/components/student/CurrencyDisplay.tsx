import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Coins, Gem, Star, Flame, Heart, Trophy,
  TrendingUp, Award, Target
} from "lucide-react";

export default function CurrencyDisplay() {
  const { data: userCurrency, isLoading } = useQuery({
    queryKey: ["/api/users/currency"]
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
    const currentLevel = userCurrency.level;
    const xpForNextLevel = currentLevel * 1000;
    const currentLevelXP = userCurrency.totalXp - ((currentLevel - 1) * 1000);
    const neededXP = xpForNextLevel - userCurrency.totalXp;
    
    return {
      current: currentLevelXP,
      needed: 1000,
      remaining: neededXP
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
            <div className="flex items-center bg-orange-100 px-3 py-1 rounded-full">
              <Coins className="w-4 h-4 text-orange-500 mr-1" />
              <span className="font-bold text-orange-700">{userCurrency.eduCoins}</span>
            </div>
            
            <div className="flex items-center bg-purple-100 px-3 py-1 rounded-full">
              <Gem className="w-4 h-4 text-purple-500 mr-1" />
              <span className="font-bold text-purple-700">{userCurrency.gems}</span>
            </div>
            
            <div className="flex items-center bg-red-100 px-3 py-1 rounded-full">
              <Heart className="w-4 h-4 text-red-500 mr-1" />
              <span className="font-bold text-red-700">{userCurrency.hearts}</span>
            </div>
            
            <div className="flex items-center bg-yellow-100 px-3 py-1 rounded-full">
              <Flame className="w-4 h-4 text-yellow-500 mr-1" />
              <span className="font-bold text-yellow-700">{userCurrency.streak}</span>
            </div>
          </div>

          {/* Level and XP */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="flex items-center">
                <Trophy className="w-4 h-4 text-yellow-500 mr-1" />
                <span className="font-bold text-gray-700">Level {userCurrency.level}</span>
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
        {userCurrency.streak >= 3 && (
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