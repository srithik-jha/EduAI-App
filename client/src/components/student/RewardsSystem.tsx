import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Gem, 
  Trophy, 
  Flame, 
  Heart, 
  Star, 
  Gift,
  Shield,
  Crown,
  Zap,
  Target,
  Users,
  Calendar,
  BookOpen,
  Brain,
  Timer,
  Award,
  ShoppingBag,
  Sparkles
} from "lucide-react";

interface UserRewards {
  lingots: number;
  gems: number;
  streak: number;
  hearts: number;
  level: number;
  xp: number;
  totalXp: number;
  achievements: Achievement[];
  dailyQuests: Quest[];
  weeklyQuests: Quest[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  unlocked: boolean;
  unlockedDate?: string;
  progress: number;
  maxProgress: number;
  reward: {
    lingots?: number;
    gems?: number;
    xp?: number;
  };
}

interface Quest {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  progress: number;
  maxProgress: number;
  timeLeft: string;
  reward: {
    lingots?: number;
    gems?: number;
    xp?: number;
  };
  completed: boolean;
}

interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  price: number;
  currency: 'lingots' | 'gems';
  category: 'power-ups' | 'cosmetics' | 'lessons';
  owned: boolean;
}

export default function RewardsSystem() {
  const [userRewards, setUserRewards] = useState<UserRewards>({
    lingots: 245,
    gems: 1580,
    streak: 12,
    hearts: 4,
    level: 7,
    xp: 1240,
    totalXp: 8750,
    achievements: [],
    dailyQuests: [],
    weeklyQuests: []
  });

  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [selectedTab, setSelectedTab] = useState("overview");

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = () => {
    const achievements: Achievement[] = [
      {
        id: "first-lesson",
        title: "Getting Started",
        description: "Complete your first lesson",
        icon: BookOpen,
        color: "blue",
        unlocked: true,
        unlockedDate: "2024-03-01",
        progress: 1,
        maxProgress: 1,
        reward: { lingots: 10, xp: 50 }
      },
      {
        id: "streak-3",
        title: "Consistent Learner",
        description: "Maintain a 3-day streak",
        icon: Flame,
        color: "orange",
        unlocked: true,
        unlockedDate: "2024-03-03",
        progress: 3,
        maxProgress: 3,
        reward: { lingots: 15, xp: 75 }
      },
      {
        id: "perfect-lesson",
        title: "Perfectionist",
        description: "Complete a lesson without any mistakes",
        icon: Star,
        color: "yellow",
        unlocked: true,
        unlockedDate: "2024-03-05",
        progress: 1,
        maxProgress: 1,
        reward: { gems: 20, xp: 100 }
      },
      {
        id: "streak-7",
        title: "Week Warrior",
        description: "Maintain a 7-day streak",
        icon: Crown,
        color: "purple",
        unlocked: true,
        unlockedDate: "2024-03-07",
        progress: 7,
        maxProgress: 7,
        reward: { lingots: 25, gems: 15, xp: 150 }
      },
      {
        id: "speed-demon",
        title: "Speed Demon",
        description: "Complete 5 lessons in under 30 minutes",
        icon: Zap,
        color: "green",
        unlocked: false,
        progress: 3,
        maxProgress: 5,
        reward: { gems: 30, xp: 200 }
      },
      {
        id: "social-butterfly",
        title: "Social Butterfly",
        description: "Add 3 friends and compare progress",
        icon: Users,
        color: "pink",
        unlocked: false,
        progress: 1,
        maxProgress: 3,
        reward: { lingots: 20, gems: 25 }
      },
      {
        id: "brain-trainer",
        title: "Brain Trainer",
        description: "Complete 50 quiz questions correctly",
        icon: Brain,
        color: "indigo",
        unlocked: false,
        progress: 23,
        maxProgress: 50,
        reward: { gems: 50, xp: 300 }
      },
      {
        id: "streak-30",
        title: "Dedication Master",
        description: "Maintain a 30-day streak",
        icon: Trophy,
        color: "gold",
        unlocked: false,
        progress: 12,
        maxProgress: 30,
        reward: { lingots: 100, gems: 75, xp: 500 }
      }
    ];

    const dailyQuests: Quest[] = [
      {
        id: "daily-lesson",
        title: "Daily Learning",
        description: "Complete 1 lesson today",
        icon: BookOpen,
        color: "blue",
        progress: 1,
        maxProgress: 1,
        timeLeft: "18h 32m",
        reward: { lingots: 5, xp: 25 },
        completed: true
      },
      {
        id: "daily-streak",
        title: "Keep the Streak",
        description: "Maintain your learning streak",
        icon: Flame,
        color: "orange",
        progress: 1,
        maxProgress: 1,
        timeLeft: "18h 32m",
        reward: { lingots: 3, xp: 15 },
        completed: true
      },
      {
        id: "daily-quiz",
        title: "Quiz Master",
        description: "Answer 10 quiz questions correctly",
        icon: Brain,
        color: "purple",
        progress: 7,
        maxProgress: 10,
        timeLeft: "18h 32m",
        reward: { gems: 10, xp: 30 },
        completed: false
      }
    ];

    const weeklyQuests: Quest[] = [
      {
        id: "weekly-lessons",
        title: "Weekly Scholar",
        description: "Complete 15 lessons this week",
        icon: Target,
        color: "green",
        progress: 8,
        maxProgress: 15,
        timeLeft: "4d 12h",
        reward: { lingots: 25, gems: 20, xp: 150 },
        completed: false
      },
      {
        id: "weekly-perfect",
        title: "Perfect Week",
        description: "Complete 5 lessons without mistakes",
        icon: Star,
        color: "yellow",
        progress: 2,
        maxProgress: 5,
        timeLeft: "4d 12h",
        reward: { gems: 30, xp: 200 },
        completed: false
      },
      {
        id: "weekly-social",
        title: "Social Learner",
        description: "Share 3 achievements with friends",
        icon: Users,
        color: "pink",
        progress: 0,
        maxProgress: 3,
        timeLeft: "4d 12h",
        reward: { lingots: 15, gems: 25 },
        completed: false
      }
    ];

    const items: ShopItem[] = [
      {
        id: "streak-freeze",
        name: "Streak Freeze",
        description: "Protect your streak for one day if you forget to practice",
        icon: Shield,
        color: "blue",
        price: 10,
        currency: "lingots",
        category: "power-ups",
        owned: false
      },
      {
        id: "double-xp",
        name: "Double XP",
        description: "Earn double XP for the next 15 minutes",
        icon: Zap,
        color: "yellow",
        price: 25,
        currency: "gems",
        category: "power-ups",
        owned: false
      },
      {
        id: "heart-refill",
        name: "Heart Refill",
        description: "Restore all your hearts instantly",
        icon: Heart,
        color: "red",
        price: 15,
        currency: "gems",
        category: "power-ups",
        owned: false
      },
      {
        id: "bonus-lesson",
        name: "Bonus Skills",
        description: "Unlock exclusive bonus lessons and topics",
        icon: Crown,
        color: "purple",
        price: 50,
        currency: "lingots",
        category: "lessons",
        owned: false
      },
      {
        id: "owl-outfit-wizard",
        name: "Wizard Outfit",
        description: "Dress Duo the owl as a wise wizard",
        icon: Sparkles,
        color: "purple",
        price: 40,
        currency: "gems",
        category: "cosmetics",
        owned: false
      },
      {
        id: "owl-outfit-superhero",
        name: "Superhero Cape",
        description: "Give Duo a heroic superhero cape",
        icon: Star,
        color: "red",
        price: 35,
        currency: "gems",
        category: "cosmetics",
        owned: false
      }
    ];

    setUserRewards(prev => ({
      ...prev,
      achievements,
      dailyQuests,
      weeklyQuests
    }));
    setShopItems(items);
  };

  const buyItem = (item: ShopItem) => {
    const canAfford = item.currency === 'lingots' 
      ? userRewards.lingots >= item.price 
      : userRewards.gems >= item.price;

    if (!canAfford) return;

    setUserRewards(prev => ({
      ...prev,
      lingots: item.currency === 'lingots' ? prev.lingots - item.price : prev.lingots,
      gems: item.currency === 'gems' ? prev.gems - item.price : prev.gems
    }));

    setShopItems(prev => 
      prev.map(shopItem => 
        shopItem.id === item.id ? { ...shopItem, owned: true } : shopItem
      )
    );
  };

  const renderOverview = () => (
    <div className="grid gap-6">
      {/* Main Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-orange-200">
          <CardContent className="p-4 text-center">
            <Gem className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-600">{userRewards.lingots}</div>
            <p className="text-sm text-orange-700">Lingots</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4 text-center">
            <Sparkles className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-600">{userRewards.gems}</div>
            <p className="text-sm text-purple-700">Gems</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
          <CardContent className="p-4 text-center">
            <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2 animate-pulse" />
            <div className="text-2xl font-bold text-orange-600">{userRewards.streak}</div>
            <p className="text-sm text-orange-700">Day Streak</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
          <CardContent className="p-4 text-center">
            <div className="flex justify-center mb-2">
              {[...Array(5)].map((_, i) => (
                <Heart 
                  key={i} 
                  className={`w-5 h-5 ${i < userRewards.hearts ? 'text-red-500 fill-current' : 'text-gray-300'}`} 
                />
              ))}
            </div>
            <div className="text-2xl font-bold text-red-600">{userRewards.hearts}/5</div>
            <p className="text-sm text-red-700">Hearts</p>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Crown className="w-5 h-5 mr-2 text-yellow-500" />
            Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Level {userRewards.level}</span>
              <span className="text-sm text-slate-600">{userRewards.xp}/1500 XP</span>
            </div>
            <Progress value={(userRewards.xp / 1500) * 100} className="h-3" />
            <p className="text-sm text-slate-600">
              {1500 - userRewards.xp} XP until Level {userRewards.level + 1}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
            Recent Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {userRewards.achievements.filter(a => a.unlocked).slice(0, 4).map((achievement) => {
              const IconComponent = achievement.icon;
              return (
                <div key={achievement.id} className={`flex items-center p-3 bg-${achievement.color}-50 rounded-lg border border-${achievement.color}-200`}>
                  <IconComponent className={`w-8 h-8 text-${achievement.color}-500 mr-3`} />
                  <div>
                    <h4 className="font-semibold text-slate-800">{achievement.title}</h4>
                    <p className="text-sm text-slate-600">{achievement.description}</p>
                    {achievement.unlockedDate && (
                      <p className="text-xs text-slate-500">Unlocked {achievement.unlockedDate}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAchievements = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">All Achievements</h3>
        <Badge variant="outline">
          {userRewards.achievements.filter(a => a.unlocked).length}/{userRewards.achievements.length} Unlocked
        </Badge>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        {userRewards.achievements.map((achievement) => {
          const IconComponent = achievement.icon;
          return (
            <Card key={achievement.id} className={`${achievement.unlocked ? 'bg-white' : 'bg-slate-50 opacity-75'}`}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg bg-${achievement.color}-100 border border-${achievement.color}-200 ${!achievement.unlocked && 'grayscale'}`}>
                    <IconComponent className={`w-6 h-6 text-${achievement.color}-500`} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-slate-800">{achievement.title}</h4>
                      {achievement.unlocked && <Badge variant="outline" className="text-green-600 border-green-200">Unlocked</Badge>}
                    </div>
                    
                    <p className="text-sm text-slate-600 mb-2">{achievement.description}</p>
                    
                    {!achievement.unlocked && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>Progress</span>
                          <span>{achievement.progress}/{achievement.maxProgress}</span>
                        </div>
                        <Progress value={(achievement.progress / achievement.maxProgress) * 100} className="h-2" />
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-3 mt-2 text-xs text-slate-500">
                      {achievement.reward.lingots && (
                        <div className="flex items-center">
                          <Gem className="w-3 h-3 mr-1 text-orange-500" />
                          <span>+{achievement.reward.lingots}</span>
                        </div>
                      )}
                      {achievement.reward.gems && (
                        <div className="flex items-center">
                          <Sparkles className="w-3 h-3 mr-1 text-purple-500" />
                          <span>+{achievement.reward.gems}</span>
                        </div>
                      )}
                      {achievement.reward.xp && (
                        <div className="flex items-center">
                          <Star className="w-3 h-3 mr-1 text-blue-500" />
                          <span>+{achievement.reward.xp} XP</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  const renderQuests = () => (
    <div className="space-y-6">
      {/* Daily Quests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-500" />
            Daily Quests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userRewards.dailyQuests.map((quest) => {
              const IconComponent = quest.icon;
              return (
                <div key={quest.id} className={`flex items-center justify-between p-4 rounded-lg border ${quest.completed ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center space-x-3">
                    <IconComponent className={`w-6 h-6 text-${quest.color}-500`} />
                    <div>
                      <h4 className="font-medium text-slate-800">{quest.title}</h4>
                      <p className="text-sm text-slate-600">{quest.description}</p>
                      {!quest.completed && (
                        <div className="flex items-center space-x-2 mt-1">
                          <Progress value={(quest.progress / quest.maxProgress) * 100} className="h-1 w-24" />
                          <span className="text-xs text-slate-500">{quest.progress}/{quest.maxProgress}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-2 text-sm">
                      {quest.reward.lingots && (
                        <div className="flex items-center text-orange-600">
                          <Gem className="w-4 h-4 mr-1" />
                          <span>+{quest.reward.lingots}</span>
                        </div>
                      )}
                      {quest.reward.gems && (
                        <div className="flex items-center text-purple-600">
                          <Sparkles className="w-4 h-4 mr-1" />
                          <span>+{quest.reward.gems}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{quest.timeLeft} left</p>
                    {quest.completed && (
                      <Badge className="bg-green-500 text-white mt-1">Complete!</Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Quests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2 text-green-500" />
            Weekly Challenges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userRewards.weeklyQuests.map((quest) => {
              const IconComponent = quest.icon;
              return (
                <div key={quest.id} className="flex items-center justify-between p-4 rounded-lg border bg-slate-50 border-slate-200">
                  <div className="flex items-center space-x-3">
                    <IconComponent className={`w-6 h-6 text-${quest.color}-500`} />
                    <div>
                      <h4 className="font-medium text-slate-800">{quest.title}</h4>
                      <p className="text-sm text-slate-600">{quest.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Progress value={(quest.progress / quest.maxProgress) * 100} className="h-2 w-32" />
                        <span className="text-sm text-slate-500">{quest.progress}/{quest.maxProgress}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-2 text-sm mb-1">
                      {quest.reward.lingots && (
                        <div className="flex items-center text-orange-600">
                          <Gem className="w-4 h-4 mr-1" />
                          <span>+{quest.reward.lingots}</span>
                        </div>
                      )}
                      {quest.reward.gems && (
                        <div className="flex items-center text-purple-600">
                          <Sparkles className="w-4 h-4 mr-1" />
                          <span>+{quest.reward.gems}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{quest.timeLeft} left</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderShop = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Lingot Shop</h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <Gem className="w-5 h-5 text-orange-500 mr-2" />
            <span className="font-semibold">{userRewards.lingots}</span>
          </div>
          <div className="flex items-center">
            <Sparkles className="w-5 h-5 text-purple-500 mr-2" />
            <span className="font-semibold">{userRewards.gems}</span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="power-ups">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="power-ups">Power-ups</TabsTrigger>
          <TabsTrigger value="cosmetics">Cosmetics</TabsTrigger>
          <TabsTrigger value="lessons">Bonus Content</TabsTrigger>
        </TabsList>

        {['power-ups', 'cosmetics', 'lessons'].map((category) => (
          <TabsContent key={category} value={category}>
            <div className="grid md:grid-cols-2 gap-4">
              {shopItems.filter(item => item.category === category).map((item) => {
                const IconComponent = item.icon;
                const canAfford = item.currency === 'lingots' 
                  ? userRewards.lingots >= item.price 
                  : userRewards.gems >= item.price;
                
                return (
                  <Card key={item.id} className={`${item.owned ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg bg-${item.color}-100 border border-${item.color}-200`}>
                            <IconComponent className={`w-6 h-6 text-${item.color}-500`} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800">{item.name}</h4>
                            <p className="text-sm text-slate-600">{item.description}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          {item.currency === 'lingots' ? (
                            <Gem className="w-4 h-4 text-orange-500 mr-1" />
                          ) : (
                            <Sparkles className="w-4 h-4 text-purple-500 mr-1" />
                          )}
                          <span className="font-semibold">{item.price}</span>
                        </div>
                        
                        {item.owned ? (
                          <Badge className="bg-green-500 text-white">Owned</Badge>
                        ) : (
                          <Button 
                            size="sm" 
                            onClick={() => buyItem(item)}
                            disabled={!canAfford}
                            className={canAfford ? 'bg-blue-600 hover:bg-blue-700' : ''}
                          >
                            <ShoppingBag className="w-4 h-4 mr-1" />
                            Buy
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Rewards & Progress</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-orange-100 px-3 py-1 rounded-full">
            <Gem className="w-4 h-4 text-orange-500 mr-2" />
            <span className="font-semibold text-orange-700">{userRewards.lingots}</span>
          </div>
          <div className="flex items-center bg-purple-100 px-3 py-1 rounded-full">
            <Sparkles className="w-4 h-4 text-purple-500 mr-2" />
            <span className="font-semibold text-purple-700">{userRewards.gems}</span>
          </div>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="quests">Quests</TabsTrigger>
          <TabsTrigger value="shop">Shop</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">{renderOverview()}</TabsContent>
        <TabsContent value="achievements">{renderAchievements()}</TabsContent>
        <TabsContent value="quests">{renderQuests()}</TabsContent>
        <TabsContent value="shop">{renderShop()}</TabsContent>
      </Tabs>
    </div>
  );
}