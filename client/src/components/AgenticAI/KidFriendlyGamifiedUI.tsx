import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Star, 
  Trophy, 
  Sparkles, 
  Heart, 
  Brain,
  Zap,
  Target,
  CheckCircle,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Award
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GameProgress {
  level: number;
  experience: number;
  coins: number;
  streak: number;
  achievements: string[];
  currentQuest: {
    title: string;
    description: string;
    progress: number;
    reward: number;
  };
}

interface KidFriendlyGamifiedUIProps {
  studentId: string;
  onActivityComplete?: (activityId: string, xp: number) => void;
}

const KidFriendlyGamifiedUI: React.FC<KidFriendlyGamifiedUIProps> = ({
  studentId,
  onActivityComplete
}) => {
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null);
  const [friendDialogOpen, setFriendDialogOpen] = useState(false);
  const [gameProgress, setGameProgress] = useState<GameProgress>({
    level: 7,
    experience: 250,
    coins: 1250,
    streak: 12,
    achievements: ["First Steps", "Math Master", "Reading Champion"],
    currentQuest: {
      title: "Complete 3 Lessons Today",
      description: "Keep your learning streak alive!",
      progress: 2,
      reward: 50
    }
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [animations, setAnimations] = useState(true);
  const { toast } = useToast();
  
  // Add toast cooldown to prevent spam
  const lastToastTime = useRef<number>(0);
  const TOAST_COOLDOWN = 2000; // 2 seconds between toasts

  const showToast = useCallback((title: string, description: string) => {
    const now = Date.now();
    if (now - lastToastTime.current > TOAST_COOLDOWN) {
      // Check if agent notifications are enabled (stored in localStorage)
      const agentNotificationsEnabled = localStorage.getItem('agentNotifications') !== 'false';
      if (agentNotificationsEnabled) {
        toast({ title, description });
        lastToastTime.current = now;
      }
    }
  }, [toast]);

  const completeQuest = () => {
    const newProgress = gameProgress.currentQuest.progress + 1;
    setGameProgress(prev => ({
      ...prev,
      currentQuest: {
        ...prev.currentQuest,
        progress: newProgress,
        experience: prev.experience + 50,
        coins: prev.coins + 25
      }
    }));

    if (newProgress >= 3) {
      // Quest completed!
      setGameProgress(prev => ({
        ...prev,
        level: prev.level + 1,
        experience: 0,
        currentQuest: {
          ...prev.currentQuest,
          progress: 0,
          title: 'New quest unlocked!',
          achievements: [...prev.achievements, 'Quest Master']
        }
      }));

      onActivityComplete?.(gameProgress.currentQuest.title, gameProgress.currentQuest.reward);
      
      showToast("🎉 Quest Completed!", "You leveled up! Great job!");
    } else {
      showToast("🌟 Progress!", "Keep going! You're doing great!");
    }
  };

  const getLevelProgress = () => {
    const xpInLevel = 240; // Mock XP in current level
    const xpForNextLevel = 300;
    return (xpInLevel / xpForNextLevel) * 100;
  };

  const getCharacterEmoji = () => {
    if (gameProgress.level >= 10) return '👑';
    if (gameProgress.level >= 5) return '🚀';
    if (gameProgress.level >= 3) return '⭐';
    return '🌟';
  };

  const handleFriendClick = (friendType: string) => {
    setSelectedFriend(friendType);
    setFriendDialogOpen(true);
  };

  const handleFriendAction = (action: string) => {
    if (selectedFriend) {
      showToast(`${selectedFriend} Activated!`, `Your ${selectedFriend.toLowerCase()} is ready to help you ${action.toLowerCase()}!`);
    }
    setFriendDialogOpen(false);
  };

  const getFriendDialogContent = () => {
    switch (selectedFriend) {
      case "Study Buddy":
        return {
          title: "Study Buddy",
          description: "Your AI study assistant is here to help!",
          actions: [
            { label: "Plan Study Time", action: "plan your study schedule" },
            { label: "Review Lessons", action: "review your recent lessons" },
            { label: "Practice Problems", action: "get practice problems" }
          ]
        };
      case "Wellness Friend":
        return {
          title: "Wellness Friend",
          description: "Let's check how you're feeling today!",
          actions: [
            { label: "Mood Check", action: "check your mood" },
            { label: "Stress Relief", action: "do stress relief activities" },
            { label: "Energy Boost", action: "get energy boosting tips" }
          ]
        };
      case "Reward Master":
        return {
          title: "Reward Master",
          description: "Time to celebrate your achievements!",
          actions: [
            { label: "View Rewards", action: "see your earned rewards" },
            { label: "Claim Prizes", action: "claim your prizes" },
            { label: "Set Goals", action: "set new learning goals" }
          ]
        };
      case "Lesson Helper":
        return {
          title: "Lesson Helper",
          description: "Ready to create amazing lessons for you!",
          actions: [
            { label: "Create Lesson", action: "create a new lesson" },
            { label: "Customize Content", action: "customize lesson content" },
            { label: "Add Activities", action: "add fun activities" }
          ]
        };
      case "Grading Assistant":
        return {
          title: "Grading Assistant",
          description: "I can help teachers grade your work fairly!",
          actions: [
            { label: "Grade Assignment", action: "grade an assignment" },
            { label: "Give Feedback", action: "provide detailed feedback" },
            { label: "Track Progress", action: "track your progress" }
          ]
        };
      case "Energy Booster":
        return {
          title: "Energy Booster",
          description: "Let's boost your learning energy!",
          actions: [
            { label: "Quick Exercise", action: "do a quick exercise" },
            { label: "Brain Break", action: "take a brain break" },
            { label: "Motivation", action: "get motivated" }
          ]
        };
      default:
        return {
          title: "AI Friend",
          description: "How can I help you today?",
          actions: [
            { label: "Get Help", action: "help you learn" }
          ]
        };
    }
  };

  // Example: Add a function to call the reward agent API (if needed for rewards)
  const callRewardAgent = async () => {
    try {
      // Example call to backend agent API
      const response = await fetch('/api/agents/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: studentId,
          userRole: 'student',
          gradeLevel: 'unknown', // TODO: get real gradeLevel if available
          learningStyle: '', // TODO: get real learningStyle if available
          preferences: {}, // TODO: get real preferences if available
          userBehavior: [], // TODO: get real user behavior if available
          achievementHistory: gameProgress.achievements,
          currentBalance: gameProgress.coins
        }),
      });
      const data = await response.json();
      if (data.success && data.result) {
        // Optionally update UI with reward recommendations
        showToast("Rewards Updated!", "AI has new personalized rewards for you!");
      } else {
        throw new Error(data.error || 'Failed to get rewards');
      }
    } catch (error) {
      showToast("Error", "Failed to get rewards");
    }
  };

  return (
    <div className="space-y-6">
      {/* Character Profile */}
      <Card className="bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <span className="text-3xl">{getCharacterEmoji()}</span>
            <span>Your Learning Adventure</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="ml-auto"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-blue-600">Level {gameProgress.level}</div>
              <div className="text-sm text-blue-600">Adventure Level</div>
              <Progress value={getLevelProgress()} className="mt-2" />
            </div>
            <div className="text-center p-3 bg-white rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-yellow-600">{gameProgress.coins} 🪙</div>
              <div className="text-sm text-yellow-600">EduCoins</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-green-600">{gameProgress.streak} 🔥</div>
              <div className="text-sm text-green-600">Day Streak</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg shadow-sm">
              <div className="text-2xl font-bold text-purple-600">{gameProgress.achievements.length} 🏆</div>
              <div className="text-sm text-purple-600">Achievements</div>
            </div>
          </div>

          {/* Current Quest */}
          <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-orange-500" />
                <h3 className="font-semibold text-orange-800">Current Quest</h3>
              </div>
              <p className="text-orange-700 mb-3">{gameProgress.currentQuest.title}</p>
              <p className="text-orange-700 mb-3">{gameProgress.currentQuest.description}</p>
              <div className="flex items-center justify-between">
                <Progress value={(gameProgress.currentQuest.progress / 3) * 100} className="flex-1 mr-4" />
                <span className="text-sm font-medium text-orange-800">
                  {gameProgress.currentQuest.progress}/3 • +{gameProgress.currentQuest.reward} XP
                </span>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      {/* AI Agents Hub */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Brain className="w-5 h-5" />
            AI Learning Friends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Study Buddy */}
            <Card 
              className="bg-white border-2 border-green-200 hover:border-green-300 transition-all cursor-pointer hover:scale-105"
              onClick={() => handleFriendClick("Study Buddy")}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">📚</div>
                <h4 className="font-semibold text-green-700 mb-1">Study Buddy</h4>
                <p className="text-sm text-green-600 mb-3">Helps you plan your study time!</p>
                <Badge className="bg-green-100 text-green-800">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </CardContent>
            </Card>

            {/* Wellness Friend */}
            <Card 
              className="bg-white border-2 border-pink-200 hover:border-pink-300 transition-all cursor-pointer hover:scale-105"
              onClick={() => handleFriendClick("Wellness Friend")}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">💖</div>
                <h4 className="font-semibold text-pink-700 mb-1">Wellness Friend</h4>
                <p className="text-sm text-pink-600 mb-3">Keeps you happy and healthy!</p>
                <Badge className="bg-pink-100 text-pink-800">
                  <Heart className="w-3 h-3 mr-1" />
                  Caring
                </Badge>
              </CardContent>
            </Card>

            {/* Reward Master */}
            <Card 
              className="bg-white border-2 border-yellow-200 hover:border-yellow-300 transition-all cursor-pointer hover:scale-105"
              onClick={() => handleFriendClick("Reward Master")}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">🎁</div>
                <h4 className="font-semibold text-yellow-700 mb-1">Reward Master</h4>
                <p className="text-sm text-yellow-600 mb-3">Gives you awesome rewards!</p>
                <Badge className="bg-yellow-100 text-yellow-800">
                  <Star className="w-3 h-3 mr-1" />
                  Generous
                </Badge>
              </CardContent>
            </Card>

            {/* Lesson Helper */}
            <Card 
              className="bg-white border-2 border-purple-200 hover:border-purple-300 transition-all cursor-pointer hover:scale-105"
              onClick={() => handleFriendClick("Lesson Helper")}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">🎯</div>
                <h4 className="font-semibold text-purple-700 mb-1">Lesson Helper</h4>
                <p className="text-sm text-purple-600 mb-3">Creates fun lessons for you!</p>
                <Badge className="bg-purple-100 text-purple-800">
                  <Target className="w-3 h-3 mr-1" />
                  Creative
                </Badge>
              </CardContent>
            </Card>

            {/* Grading Assistant */}
            <Card 
              className="bg-white border-2 border-blue-200 hover:border-blue-300 transition-all cursor-pointer hover:scale-105"
              onClick={() => handleFriendClick("Grading Assistant")}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">📝</div>
                <h4 className="font-semibold text-blue-700 mb-1">Grading Assistant</h4>
                <p className="text-sm text-blue-600 mb-3">Helps teachers grade your work!</p>
                <Badge className="bg-blue-100 text-blue-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Fair
                </Badge>
              </CardContent>
            </Card>

            {/* Energy Booster */}
            <Card 
              className="bg-white border-2 border-orange-200 hover:border-orange-300 transition-all cursor-pointer hover:scale-105"
              onClick={() => handleFriendClick("Energy Booster")}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">⚡</div>
                <h4 className="font-semibold text-orange-700 mb-1">Energy Booster</h4>
                <p className="text-sm text-orange-600 mb-3">Boosts your learning energy!</p>
                <Badge className="bg-orange-100 text-orange-800">
                  <Zap className="w-3 h-3 mr-1" />
                  Energetic
                </Badge>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Award className="w-5 h-5" />
            Your Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {gameProgress.achievements.map((achievement, index) => (
              <div key={index} className="text-center p-3 bg-white rounded-lg shadow-sm border-2 border-green-200">
                <div className="text-2xl mb-2">🏆</div>
                <div className="text-sm font-medium text-green-700">{achievement}</div>
                <div className="text-xs text-green-600 mt-1">Unlocked!</div>
              </div>
            ))}
            {/* Placeholder for future achievements */}
            {Array.from({ length: 8 - gameProgress.achievements.length }, (_, i) => (
              <div key={`placeholder-${i}`} className="text-center p-3 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
                <div className="text-2xl mb-2 text-gray-400">🔒</div>
                <div className="text-sm font-medium text-gray-500">Secret Achievement</div>
                <div className="text-xs text-gray-400 mt-1">Keep learning!</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Button className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600">
          <Play className="w-4 h-4 mr-2" />
          Start Learning
        </Button>
        <Button variant="outline" className="border-green-300 text-green-700 hover:bg-green-50">
          <Target className="w-4 h-4 mr-2" />
          Set Goals
        </Button>
        <Button variant="outline" className="border-yellow-300 text-yellow-700 hover:bg-yellow-50">
          <Star className="w-4 h-4 mr-2" />
          View Rewards
        </Button>
        <Button variant="outline" className="border-pink-300 text-pink-700 hover:bg-pink-50">
          <Heart className="w-4 h-4 mr-2" />
          Wellness Check
        </Button>
      </div>

      {/* Fun Facts */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <h3 className="font-semibold text-indigo-800">Did You Know?</h3>
          </div>
          <p className="text-indigo-700 text-sm">
            🧠 Your brain is like a supercomputer that gets stronger every time you learn something new!
            🌟 Every mistake you make is just your brain learning and growing!
            💪 You're doing amazing - keep up the great work!
          </p>
        </CardContent>
      </Card>

      {/* AI Friend Dialog */}
      <Dialog open={friendDialogOpen} onOpenChange={setFriendDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="text-2xl">
                {selectedFriend === "Study Buddy" && "📚"}
                {selectedFriend === "Wellness Friend" && "💖"}
                {selectedFriend === "Reward Master" && "🎁"}
                {selectedFriend === "Lesson Helper" && "🎯"}
                {selectedFriend === "Grading Assistant" && "📝"}
                {selectedFriend === "Energy Booster" && "⚡"}
              </span>
              {getFriendDialogContent().title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">{getFriendDialogContent().description}</p>
            <div className="space-y-2">
              {getFriendDialogContent().actions.map((action, index) => (
                <Button
                  key={index}
                  onClick={() => handleFriendAction(action.action)}
                  className="w-full justify-start"
                  variant="outline"
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default KidFriendlyGamifiedUI; 