import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Coins, 
  Gift, 
  Target, 
  TrendingUp, 
  Brain,
  Star,
  Zap,
  Loader2,
  Sparkles,
  CheckCircle,
  AlertCircle,
  ShoppingCart,
  Trophy,
  Award
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EduCoinReward {
  id: string;
  title: string;
  description: string;
  coinAmount: number;
  category: 'academic' | 'behavior' | 'participation' | 'achievement' | 'wellness';
  difficulty: 'easy' | 'medium' | 'hard';
  timeRequired: number; // minutes
  personalized: boolean;
  completed: boolean;
  recommended: boolean;
  aiReason: string;
}

interface StudentProgress {
  totalCoins: number;
  level: number;
  experience: number;
  achievements: string[];
  recentActivities: string[];
  learningStreak: number;
  subjectPerformance: Record<string, number>;
}

interface EduShopRewardAgentProps {
  studentId: string;
  onRewardEarned?: (reward: EduCoinReward) => void;
}

const EduShopRewardAgent: React.FC<EduShopRewardAgentProps> = ({
  studentId,
  onRewardEarned
}) => {
  const [loading, setLoading] = useState(false);
  const [rewards, setRewards] = useState<EduCoinReward[]>([]);
  const [studentProgress, setStudentProgress] = useState<StudentProgress | null>(null);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [personalizedOffers, setPersonalizedOffers] = useState<EduCoinReward[]>([]);
  const { toast } = useToast();

  // Fetch student data and generate personalized rewards
  useEffect(() => {
    fetchStudentData();
  }, [studentId]);

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      // Fetch student progress
      const progressResponse = await fetch(`/api/student/${studentId}/progress`);
      const progressData = await progressResponse.json();
      setStudentProgress(progressData.progress);

      // Fetch available rewards
      const rewardsResponse = await fetch(`/api/student/${studentId}/rewards`);
      const rewardsData = await rewardsResponse.json();
      setRewards(rewardsData.rewards || []);

      // Generate personalized rewards
      await generatePersonalizedRewards(progressData.progress);
    } catch (error) {
      console.error('Error fetching student data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch student data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generatePersonalizedRewards = async (progress: StudentProgress) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/personalized-rewards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          progress,
          currentRewards: rewards,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setPersonalizedOffers(data.personalizedRewards);
        setAiInsights(data.insights);
        
        toast({
          title: "Personalized Rewards",
          description: "AI has created custom rewards just for you!",
        });
      } else {
        throw new Error(data.error || 'Failed to generate personalized rewards');
      }
    } catch (error) {
      console.error('Error generating personalized rewards:', error);
      toast({
        title: "Error",
        description: "Failed to generate personalized rewards",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const claimReward = async (rewardId: string) => {
    try {
      const response = await fetch(`/api/student/${studentId}/claim-reward`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rewardId }),
      });

      const data = await response.json();
      if (data.success) {
        // Update local state
        const updatedRewards = rewards.map(reward =>
          reward.id === rewardId ? { ...reward, completed: true } : reward
        );
        setRewards(updatedRewards);

        const claimedReward = rewards.find(r => r.id === rewardId);
        if (claimedReward) {
          onRewardEarned?.(claimedReward);
        }

        // Update student progress
        if (studentProgress) {
          setStudentProgress({
            ...studentProgress,
            totalCoins: studentProgress.totalCoins + (claimedReward?.coinAmount || 0),
          });
        }

        toast({
          title: "Reward Claimed!",
          description: `You earned ${claimedReward?.coinAmount} EduCoins!`,
        });
      } else {
        throw new Error(data.error || 'Failed to claim reward');
      }
    } catch (error) {
      console.error('Error claiming reward:', error);
      toast({
        title: "Error",
        description: "Failed to claim reward",
        variant: "destructive",
      });
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'academic': return '📚';
      case 'behavior': return '⭐';
      case 'participation': return '👥';
      case 'achievement': return '🏆';
      case 'wellness': return '💖';
      default: return '🎁';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelProgress = () => {
    if (!studentProgress) return 0;
    const currentLevelExp = studentProgress.experience % 1000;
    return (currentLevelExp / 1000) * 100;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-500" />
            AI EduShop Reward Agent
            <Badge variant="secondary" className="ml-auto">
              Personalized
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Student Progress Overview */}
          {studentProgress && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {studentProgress.totalCoins}
                </div>
                <div className="text-sm text-yellow-600">Total EduCoins</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  Level {studentProgress.level}
                </div>
                <div className="text-sm text-blue-600">Current Level</div>
                <Progress value={getLevelProgress()} className="mt-2" />
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {studentProgress.learningStreak}
                </div>
                <div className="text-sm text-green-600">Day Streak</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {studentProgress.achievements.length}
                </div>
                <div className="text-sm text-purple-600">Achievements</div>
              </div>
            </div>
          )}

          {/* AI Insights */}
          {aiInsights && (
            <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
              <div className="flex items-start gap-2">
                <Brain className="w-4 h-4 text-orange-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-orange-800 mb-1">AI Reward Insights</h4>
                  <p className="text-sm text-orange-700">{aiInsights}</p>
                </div>
              </div>
            </div>
          )}

          {/* Personalized Offers */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Personalized Offers</h3>
              <Button 
                onClick={() => generatePersonalizedRewards(studentProgress!)}
                disabled={loading || !studentProgress}
                size="sm"
                variant="outline"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Refresh Offers
                  </>
                )}
              </Button>
            </div>

            {personalizedOffers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Gift className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No personalized offers yet.</p>
                <Button 
                  onClick={() => generatePersonalizedRewards(studentProgress!)}
                  className="mt-2"
                  disabled={loading || !studentProgress}
                >
                  Generate Offers
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {personalizedOffers.map((reward) => (
                  <Card key={reward.id} className="relative border-2 border-yellow-200">
                    {reward.completed && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    )}
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{getCategoryIcon(reward.category)}</span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{reward.title}</h4>
                            <Badge className="bg-yellow-100 text-yellow-800">
                              {reward.coinAmount} 🪙
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{reward.description}</p>
                          
                          <div className="flex items-center gap-2 mb-3">
                            <Badge className={getDifficultyColor(reward.difficulty)}>
                              {reward.difficulty}
                            </Badge>
                            <Badge variant="outline">
                              {reward.timeRequired} min
                            </Badge>
                            {reward.personalized && (
                              <Badge className="bg-purple-100 text-purple-800">
                                <Sparkles className="w-3 h-3 mr-1" />
                                AI Recommended
                              </Badge>
                            )}
                          </div>

                          {reward.aiReason && (
                            <div className="p-2 bg-blue-50 rounded text-xs text-blue-700 mb-3">
                              <strong>Why this for you:</strong> {reward.aiReason}
                            </div>
                          )}

                          {!reward.completed && (
                            <Button 
                              onClick={() => claimReward(reward.id)}
                              className="w-full"
                              size="sm"
                            >
                              <Zap className="w-4 h-4 mr-2" />
                              Claim Reward
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Available Rewards */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">All Available Rewards</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rewards
                .filter(reward => !reward.recommended)
                .map((reward) => (
                  <Card key={reward.id} className="relative">
                    {reward.completed && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    )}
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{getCategoryIcon(reward.category)}</span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium text-sm">{reward.title}</h4>
                            <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                              {reward.coinAmount} 🪙
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600 mb-2">{reward.description}</p>
                          
                          <div className="flex items-center gap-1 mb-2">
                            <Badge className={`${getDifficultyColor(reward.difficulty)} text-xs`}>
                              {reward.difficulty}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {reward.timeRequired}m
                            </Badge>
                          </div>

                          {!reward.completed && (
                            <Button 
                              onClick={() => claimReward(reward.id)}
                              className="w-full"
                              size="sm"
                            >
                              <Star className="w-3 h-3 mr-1" />
                              Claim
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>

          {/* Reward Categories */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Reward Categories</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {(['academic', 'behavior', 'participation', 'achievement', 'wellness'] as const).map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  className="flex flex-col items-center p-4 h-auto"
                >
                  <span className="text-2xl mb-2">{getCategoryIcon(category)}</span>
                  <span className="text-xs capitalize">{category}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Visit Shop
            </Button>
            <Button variant="outline" className="flex-1">
              <Trophy className="w-4 h-4 mr-2" />
              View Achievements
            </Button>
            <Button variant="outline" className="flex-1">
              <Award className="w-4 h-4 mr-2" />
              Leaderboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EduShopRewardAgent; 