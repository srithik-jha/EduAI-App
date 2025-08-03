import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Trophy, Star, Zap, Crown, Medal, Gift, Users, Target, 
  BookOpen, Heart, Sparkles, Award, CheckCircle, Flame
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
  isCollaborative?: boolean;
  collaborators?: string[];
  earnedAt?: string; // Added for claimed achievements
}

interface CollaborativeReward {
  id: number;
  title: string;
  description: string;
  requiredParticipants: number;
  currentParticipants: number;
  participants: string[];
  reward: {
    type: 'currency' | 'item' | 'badge';
    amount?: number;
    itemId?: number;
    badgeId?: number;
  };
  expiresAt: string;
  isActive: boolean;
}

function AchievementCard({ achievement, onClick }: { achievement: Achievement, onClick: () => void }) {
  const getIconComponent = (iconName: string) => {
    const icons: Record<string, any> = {
      trophy: Trophy, star: Star, zap: Zap, crown: Crown, medal: Medal,
      gift: Gift, users: Users, target: Target, book: BookOpen, heart: Heart,
      sparkles: Sparkles, award: Award, check: CheckCircle, flame: Flame
    };
    return icons[iconName] || Trophy;
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 border-gray-300 text-gray-700';
      case 'rare': return 'bg-blue-100 border-blue-300 text-blue-700';
      case 'epic': return 'bg-purple-100 border-purple-300 text-purple-700';
      case 'legendary': return 'bg-yellow-100 border-yellow-300 text-yellow-700';
      default: return 'bg-gray-100 border-gray-300 text-gray-700';
    }
  };

  const IconComponent = getIconComponent(achievement.icon);
  const isUnlocked = !!achievement.unlockedAt;
  const isClaimed = !!achievement.earnedAt;

  return (
    <Card 
      className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
        isUnlocked ? getRarityColor(achievement.rarity) : 'bg-gray-50 border-gray-200'
      } ${isUnlocked ? 'animate-pulse' : 'opacity-60'}`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <IconComponent className={`w-8 h-8 ${isUnlocked ? 'text-current' : 'text-gray-400'}`} />
          {achievement.isCollaborative && (
            <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
              <Users className="w-3 h-3 mr-1" />
              Team
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg">{achievement.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
        
        {achievement.progress !== undefined && achievement.maxProgress && (
          <div className="mb-2">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progress</span>
              <span>{achievement.progress}/{achievement.maxProgress}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <Badge variant="secondary" className="capitalize">
            {achievement.category}
          </Badge>
          <div className="flex items-center">
            <Star className="w-3 h-3 text-yellow-500 mr-1" />
            <span className="font-semibold">{achievement.points}</span>
          </div>
        </div>

        {isClaimed && (
          <div className="mt-4 bg-green-50 p-3 rounded-lg">
            <div className="flex items-center text-green-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">
                Claimed on {new Date(achievement.earnedAt!).toLocaleDateString()}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CollaborativeRewardCard({ reward, onJoin }: { reward: CollaborativeReward, onJoin: (id: number) => void }) {
  const timeLeft = new Date(reward.expiresAt).getTime() - new Date().getTime();
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  
  return (
    <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-blue-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg text-green-800">{reward.title}</CardTitle>
          <Badge className="bg-green-600">
            {hoursLeft}h left
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-4">{reward.description}</p>
        
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Participants</span>
            <span>{reward.currentParticipants}/{reward.requiredParticipants}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-green-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${(reward.currentParticipants / reward.requiredParticipants) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="text-gray-600">Reward: </span>
            <span className="font-semibold">
              {reward.reward.type === 'currency' && `${reward.reward.amount} EduCoins`}
              {reward.reward.type === 'item' && 'Special Item'}
              {reward.reward.type === 'badge' && 'Exclusive Badge'}
            </span>
          </div>
          
          <Button 
            onClick={() => onJoin(reward.id)}
            disabled={reward.currentParticipants >= reward.requiredParticipants}
            size="sm"
            className="bg-green-600 hover:bg-green-700"
          >
            {reward.participants.includes('current_user') ? 'Joined' : 'Join Challenge'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AnimatedAchievementShowcase() {
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [activeTab, setActiveTab] = useState<'achievements' | 'collaborative'>('achievements');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: achievements = [] } = useQuery({
    queryKey: ["/api/achievements"],
    queryFn: () => fetch('/api/achievements').then(res => res.json())
  });

  const { data: collaborativeRewards = [] } = useQuery({
    queryKey: ["/api/collaborative-rewards"],
    queryFn: () => fetch('/api/collaborative-rewards').then(res => res.json())
  });

  const joinCollaborativeReward = useMutation({
    mutationFn: (rewardId: number) => 
      fetch(`/api/collaborative-rewards/${rewardId}/join`, { method: 'POST' })
        .then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/collaborative-rewards"] });
      toast({
        title: "Joined Challenge!",
        description: "You've joined the collaborative reward challenge.",
      });
    }
  });

  const claimAchievement = async (achievement: Achievement) => {
    try {
      // Get the current user ID from auth context or localStorage
      const userId = localStorage.getItem('userId') || '1';
      
      const res = await fetch('/api/achievements/claim', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({ 
          achievementId: achievement.id, 
          studentId: userId 
        })
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      if (data && data.earnedAt) {
        toast({
          title: 'Achievement Claimed!',
          description: `"${achievement.title}" is now in your library.`
        });
        queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
        queryClient.invalidateQueries({ queryKey: ["achievements"] });
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (e) {
      console.error('Achievement claim error:', e);
      toast({
        title: 'Error',
        description: 'Failed to claim achievement. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // Achievement unlock animation effect
  useEffect(() => {
    const unlockedAchievements = achievements.filter((a: Achievement) => 
      a.unlockedAt && new Date(a.unlockedAt).getTime() > Date.now() - 5000
    );
    
    unlockedAchievements.forEach((achievement: Achievement) => {
      toast({
        title: "🎉 Achievement Unlocked!",
        description: `You earned "${achievement.title}" for ${achievement.points} points!`,
        duration: 5000,
      });
    });
  }, [achievements, toast]);

  const unlockedAchievements = achievements.filter((a: Achievement) => a.unlockedAt);
  const lockedAchievements = achievements.filter((a: Achievement) => !a.unlockedAt);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Achievement Showcase</h1>
        <p className="text-gray-600">Track your progress and unlock amazing rewards</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-4 border-b">
        <button
          onClick={() => setActiveTab('achievements')}
          className={`pb-2 px-4 font-medium transition-colors ${
            activeTab === 'achievements'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Trophy className="w-4 h-4 inline mr-2" />
          Achievements
        </button>
        <button
          onClick={() => setActiveTab('collaborative')}
          className={`pb-2 px-4 font-medium transition-colors ${
            activeTab === 'collaborative'
              ? 'text-green-600 border-b-2 border-green-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="w-4 h-4 inline mr-2" />
          Team Challenges
        </button>
      </div>

      {/* Content */}
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <div className="text-2xl font-bold">{unlockedAchievements.length}</div>
                <div className="text-sm text-gray-600">Unlocked</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <div className="text-2xl font-bold">{achievements.length}</div>
                <div className="text-sm text-gray-600">Total</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                <div className="text-2xl font-bold">
                  {unlockedAchievements.reduce((sum: number, a: Achievement) => sum + a.points, 0)}
                </div>
                <div className="text-sm text-gray-600">Points</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Flame className="w-8 h-8 mx-auto mb-2 text-red-500" />
                <div className="text-2xl font-bold">
                  {Math.round((unlockedAchievements.length / achievements.length) * 100)}%
                </div>
                <div className="text-sm text-gray-600">Complete</div>
              </CardContent>
            </Card>
          </div>

          {/* Unlocked Achievements */}
          {unlockedAchievements.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-green-700">🎉 Unlocked Achievements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unlockedAchievements.map((achievement: Achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    onClick={() => setSelectedAchievement(achievement)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Locked Achievements */}
          {lockedAchievements.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-700">🔒 Available Achievements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lockedAchievements.map((achievement: Achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    onClick={() => setSelectedAchievement(achievement)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'collaborative' && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Team Challenges</h2>
            <p className="text-gray-600">Work together with classmates to unlock special rewards</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {collaborativeRewards.map((reward: CollaborativeReward) => (
              <CollaborativeRewardCard
                key={reward.id}
                reward={reward}
                onJoin={(id) => joinCollaborativeReward.mutate(id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Achievement Detail Modal */}
      <Dialog open={!!selectedAchievement} onOpenChange={() => setSelectedAchievement(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              {selectedAchievement && (
                <>
                  {React.createElement(
                    selectedAchievement.icon === 'trophy' ? Trophy : 
                    selectedAchievement.icon === 'star' ? Star : Trophy,
                    { className: "w-6 h-6 mr-2" }
                  )}
                  {selectedAchievement.title}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          
          {selectedAchievement && (
            <div className="space-y-4">
              <p className="text-gray-600">{selectedAchievement.description}</p>
              
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="capitalize">
                  {selectedAchievement.category}
                </Badge>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 mr-1" />
                  <span className="font-semibold">{selectedAchievement.points} points</span>
                </div>
              </div>

              {selectedAchievement.progress !== undefined && selectedAchievement.maxProgress && (
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{selectedAchievement.progress}/{selectedAchievement.maxProgress}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${(selectedAchievement.progress / selectedAchievement.maxProgress) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              )}

              {selectedAchievement.unlockedAt && (
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center text-green-700">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">
                      Unlocked on {new Date(selectedAchievement.unlockedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              {selectedAchievement.isCollaborative && selectedAchievement.collaborators && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center text-blue-700 mb-2">
                    <Users className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">Team Achievement</span>
                  </div>
                  <div className="text-sm text-blue-600">
                    Collaborators: {selectedAchievement.collaborators.join(', ')}
                  </div>
                </div>
              )}

              {selectedAchievement.earnedAt && (
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center text-green-700">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">
                      Claimed on {new Date(selectedAchievement.earnedAt!).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              {!selectedAchievement.earnedAt && (
                <Button 
                  onClick={() => claimAchievement(selectedAchievement)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Claim Achievement
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}