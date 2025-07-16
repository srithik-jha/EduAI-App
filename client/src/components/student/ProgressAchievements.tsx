import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trophy, Medal, Star, Target, Flame, Zap, Crown, Award, TrendingUp, BookOpen, Brain, Clock, Users, Calendar, CheckCircle, Plus, BarChart3, XCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";

interface Achievement {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedDate?: string;
  icon: string;
  points: number;
}

interface CollaborativeChallenge {
  id: number;
  title: string;
  description: string;
  requiredParticipants: number;
  currentParticipants: number;
  participants: string[];
  reward: {
    type: 'currency' | 'item' | 'badge';
    amount?: number;
  };
  deadline: string;
  category: string;
}

export default function ProgressAchievements() {
  const { user } = useAuth();
  const [goalsDialogOpen, setGoalsDialogOpen] = useState(false);
  const [statsDialogOpen, setStatsDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Join challenge mutation
  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: number) => {
      const response = await apiRequest("POST", `/api/student/${user?.id}/join-challenge`, {
        challengeId
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Challenge Joined!",
        description: "You've successfully joined the collaborative challenge.",
      });
      // Refresh any relevant data
      queryClient.invalidateQueries({ queryKey: ["/api/student", user?.id, "dashboard"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to join challenge. Please try again.",
        variant: "destructive",
      });
    }
  });

  const studentLevel = 0;
  const currentXP = 0;
  const nextLevelXP = 1500;
  const xpProgress = 0;
  const subjects = [
    { name: "Mathematics", progress: 78, grade: "A-", color: "bg-blue-500" },
    { name: "Science", progress: 85, grade: "A", color: "bg-green-500" },
    { name: "English", progress: 72, grade: "B+", color: "bg-purple-500" },
    { name: "History", progress: 68, grade: "B", color: "bg-orange-500" }
  ];

  const achievements: Achievement[] = [
    {
      id: "first-lesson",
      title: "First Steps",
      description: "Complete your first lesson",
      category: "learning",
      progress: 1,
      maxProgress: 1,
      unlocked: true,
      unlockedDate: "2025-03-10",
      icon: "🎯",
      points: 50
    },
    {
      id: "streak-7",
      title: "Week Warrior",
      description: "Maintain a 7-day learning streak",
      category: "consistency",
      progress: 5,
      maxProgress: 7,
      unlocked: false,
      icon: "🔥",
      points: 100
    },
    {
      id: "perfect-score",
      title: "Perfect Score",
      description: "Get 100% on any quiz",
      category: "excellence",
      progress: 0,
      maxProgress: 1,
      unlocked: false,
      icon: "⭐",
      points: 150
    },
    {
      id: "math-master",
      title: "Math Master",
      description: "Complete 10 math lessons",
      category: "subject",
      progress: 7,
      maxProgress: 10,
      unlocked: false,
      icon: "🔢",
      points: 200
    }
  ];

  const collaborativeChallenges: CollaborativeChallenge[] = [
    {
      id: 1,
      title: "Math Marathon",
      description: "Complete 50 math problems as a team",
      requiredParticipants: 5,
      currentParticipants: 3,
      participants: ["student1", "student2", "student3"],
      reward: { type: 'currency', amount: 100 },
      deadline: "2025-01-20",
      category: "Mathematics"
    },
    {
      id: 2,
      title: "Science Explorer",
      description: "Complete 3 science experiments together",
      requiredParticipants: 3,
      currentParticipants: 2,
      participants: ["student1", "student2"],
      reward: { type: 'badge' },
      deadline: "2025-01-25",
      category: "Science"
    },
    {
      id: 3,
      title: "Reading Circle",
      description: "Read and discuss 5 books as a group",
      requiredParticipants: 4,
      currentParticipants: 4,
      participants: ["student1", "student2", "student3", "student4"],
      reward: { type: 'item' },
      deadline: "2025-01-30",
      category: "English"
    }
  ];

  const handleSetNewGoal = () => {
    if (newGoal.trim()) {
      toast({
        title: "Goal Set!",
        description: `New goal: ${newGoal}`,
      });
      setNewGoal("");
      setGoalsDialogOpen(false);
    }
  };

  const handleJoinChallenge = (challengeId: number) => {
    joinChallengeMutation.mutate(challengeId);
  };

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const lockedAchievements = achievements.filter(a => !a.unlocked);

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
    <div className="space-y-6 relative">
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
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-edu-green" />
            Subject Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {subjects.map((subject) => (
              <div key={subject.name} className="text-center">
                <div className={`${subject.color} text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2`}>
                  <span className="font-bold">{subject.grade}</span>
                </div>
                <p className="font-medium text-sm">{subject.name}</p>
                <p className="text-xs text-muted-foreground">{subject.progress}%</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Collaborative Challenges */}
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-500" />
            Collaborative Challenges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {collaborativeChallenges.map((challenge) => (
              <div key={challenge.id} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-purple-800">{challenge.title}</h4>
                    <p className="text-sm text-purple-600">{challenge.description}</p>
                  </div>
                  <Badge variant="outline" className="text-purple-700 border-purple-300">
                    {challenge.category}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-purple-600">
                    <span className="font-medium">{challenge.currentParticipants}/{challenge.requiredParticipants}</span> participants
                  </div>
                  <div className="text-sm text-purple-600">
                    Due: {new Date(challenge.deadline).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <span className="text-purple-600">Reward: </span>
                    <span className="font-semibold">
                      {challenge.reward.type === 'currency' && `${challenge.reward.amount} EduCoins`}
                      {challenge.reward.type === 'item' && 'Special Item'}
                      {challenge.reward.type === 'badge' && 'Exclusive Badge'}
                    </span>
                  </div>
                  
                  <Button 
                    onClick={() => handleJoinChallenge(challenge.id)}
                    disabled={challenge.currentParticipants >= challenge.requiredParticipants || challenge.participants.includes('current_user')}
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {challenge.participants.includes('current_user') ? 'Joined' : 'Join Challenge'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
            Achievements & Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{unlockedAchievements.length}</div>
              <div className="text-sm text-yellow-600">Achievements Unlocked</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{lockedAchievements.length}</div>
              <div className="text-sm text-blue-600">Available to Unlock</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {achievements.reduce((sum, a) => sum + (a.unlocked ? a.points : 0), 0)}
              </div>
              <div className="text-sm text-green-600">Total Points Earned</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {Math.round((unlockedAchievements.length / achievements.length) * 100)}%
              </div>
              <div className="text-sm text-purple-600">Completion Rate</div>
            </div>
          </div>

          {/* Achievement Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {achievements.map((achievement) => (
              <Card 
                key={achievement.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  achievement.unlocked ? 'border-green-200 bg-green-50' : 'border-gray-200'
                }`}
              >
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-2">{achievement.icon}</div>
                  <h4 className="font-semibold text-slate-800 mb-1">{achievement.title}</h4>
                  <p className="text-xs text-slate-600 mb-3">{achievement.description}</p>
                  
                  {achievement.unlocked ? (
                    <div className="space-y-2">
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Unlocked
                      </Badge>
                      <div className="text-xs text-green-600">
                        +{achievement.points} points
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Progress</span>
                        <span>{achievement.progress}/{achievement.maxProgress}</span>
                      </div>
                      <Progress value={(achievement.progress / achievement.maxProgress) * 100} className="h-2" />
                      <Badge variant="outline" className="text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {achievement.points} points
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Achievements */}
      {unlockedAchievements.length > 0 && (
        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="w-5 h-5 mr-2 text-green-500" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {unlockedAchievements.slice(0, 3).map((achievement) => (
                <div key={achievement.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{achievement.icon}</span>
                    <div>
                      <h4 className="font-semibold text-green-800">{achievement.title}</h4>
                      <p className="text-sm text-green-600">{achievement.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-green-800">+{achievement.points} points</div>
                    <div className="text-xs text-green-600">
                      {achievement.unlockedDate && new Date(achievement.unlockedDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Weekly Goals */}
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <Target className="w-5 h-5 mr-2 text-orange-500" />
            Weekly Goals
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setGoalsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Goal
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center">
                <Target className="w-4 h-4 text-orange-600 mr-2" />
                <span className="text-sm font-medium text-orange-800">Complete 5 lessons</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={60} className="h-2 w-20" />
                <span className="text-xs text-orange-600">3/5</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-orange-600 mr-2" />
                <span className="text-sm font-medium text-orange-800">Earn 200 XP</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={75} className="h-2 w-20" />
                <span className="text-xs text-orange-600">150/200</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Goals Dialog */}
      <Dialog open={goalsDialogOpen} onOpenChange={setGoalsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set New Goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Goal Description</label>
              <input
                type="text"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                className="w-full p-2 border rounded-md"
                placeholder="e.g., Complete 3 math lessons"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setGoalsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSetNewGoal}>
                Set Goal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Stats Dialog */}
      <Dialog open={statsDialogOpen} onOpenChange={setStatsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detailed Statistics</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">12</div>
                <div className="text-sm text-blue-600">Lessons Completed</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">8</div>
                <div className="text-sm text-green-600">Days Active</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">85%</div>
                <div className="text-sm text-purple-600">Average Score</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">5</div>
                <div className="text-sm text-orange-600">Achievements</div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}