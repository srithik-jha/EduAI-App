import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Star, 
  Trophy, 
  Flame, 
  Zap, 
  Crown,
  Target,
  TrendingUp,
  Volume2,
  VolumeX,
  Sparkles,
  Award,
  Timer,
  CheckCircle2,
  XCircle,
  RotateCcw
} from "lucide-react";

interface ProgressState {
  currentXp: number;
  level: number;
  streak: number;
  hearts: number;
  correctAnswers: number;
  totalQuestions: number;
  perfectLessons: number;
  achievements: string[];
  soundEnabled: boolean;
  animationsEnabled: boolean;
}

interface FeedbackEvent {
  type: 'correct' | 'incorrect' | 'perfect' | 'levelUp' | 'streak' | 'achievement';
  message: string;
  xpGained?: number;
  achievement?: string;
}

export default function EnhancedProgress() {
  const [progress, setProgress] = useState<ProgressState>({
    currentXp: 1240,
    level: 7,
    streak: 12,
    hearts: 5,
    correctAnswers: 23,
    totalQuestions: 25,
    perfectLessons: 3,
    achievements: ['first-lesson', 'streak-3', 'perfect-lesson'],
    soundEnabled: true,
    animationsEnabled: true
  });

  const [recentFeedback, setRecentFeedback] = useState<FeedbackEvent[]>([]);
  const [showLevelUpAnimation, setShowLevelUpAnimation] = useState(false);
  const [showStreakAnimation, setShowStreakAnimation] = useState(false);
  const [showPerfectAnimation, setShowPerfectAnimation] = useState(false);
  const [currentAnimation, setCurrentAnimation] = useState<string | null>(null);

  const xpForNextLevel = 1500;
  const xpProgress = (progress.currentXp / xpForNextLevel) * 100;
  const accuracyRate = Math.round((progress.correctAnswers / progress.totalQuestions) * 100);

  // Simulate correct answer
  const handleCorrectAnswer = (xpGained: number = 10) => {
    if (progress.soundEnabled) {
      playSound('correct');
    }

    setProgress(prev => ({
      ...prev,
      currentXp: prev.currentXp + xpGained,
      correctAnswers: prev.correctAnswers + 1,
      totalQuestions: prev.totalQuestions + 1
    }));

    addFeedback({
      type: 'correct',
      message: 'Correct! Well done!',
      xpGained
    });

    if (progress.animationsEnabled) {
      triggerAnimation('correct');
    }

    // Check for level up
    if (progress.currentXp + xpGained >= xpForNextLevel) {
      handleLevelUp();
    }
  };

  // Simulate incorrect answer
  const handleIncorrectAnswer = () => {
    if (progress.soundEnabled) {
      playSound('incorrect');
    }

    setProgress(prev => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
      totalQuestions: prev.totalQuestions + 1
    }));

    addFeedback({
      type: 'incorrect',
      message: 'Not quite right. Try again!'
    });

    if (progress.animationsEnabled) {
      triggerAnimation('incorrect');
    }
  };

  // Simulate perfect lesson completion
  const handlePerfectLesson = () => {
    if (progress.soundEnabled) {
      playSound('perfect');
    }

    setProgress(prev => ({
      ...prev,
      perfectLessons: prev.perfectLessons + 1,
      currentXp: prev.currentXp + 50
    }));

    addFeedback({
      type: 'perfect',
      message: 'Perfect lesson! Amazing work!',
      xpGained: 50
    });

    setShowPerfectAnimation(true);
    setTimeout(() => setShowPerfectAnimation(false), 3000);
  };

  // Handle level up
  const handleLevelUp = () => {
    if (progress.soundEnabled) {
      playSound('levelUp');
    }

    setProgress(prev => ({
      ...prev,
      level: prev.level + 1,
      currentXp: prev.currentXp - xpForNextLevel
    }));

    addFeedback({
      type: 'levelUp',
      message: `Level ${progress.level + 1} reached! Congratulations!`,
      xpGained: 100
    });

    setShowLevelUpAnimation(true);
    setTimeout(() => setShowLevelUpAnimation(false), 4000);
  };

  // Handle streak continuation
  const handleStreakContinue = () => {
    if (progress.soundEnabled) {
      playSound('streak');
    }

    setProgress(prev => ({
      ...prev,
      streak: prev.streak + 1,
      currentXp: prev.currentXp + 15
    }));

    addFeedback({
      type: 'streak',
      message: `${progress.streak + 1} day streak! Keep it up!`,
      xpGained: 15
    });

    setShowStreakAnimation(true);
    setTimeout(() => setShowStreakAnimation(false), 2500);
  };

  // Handle heart refill
  const handleHeartRefill = () => {
    setProgress(prev => ({
      ...prev,
      hearts: 5
    }));

    if (progress.soundEnabled) {
      playSound('refill');
    }
  };

  const playSound = (type: string) => {
    // In a real app, you would play actual sound files
    console.log(`Playing ${type} sound effect`);
  };

  const addFeedback = (feedback: FeedbackEvent) => {
    setRecentFeedback(prev => [feedback, ...prev.slice(0, 4)]);
  };

  const triggerAnimation = (type: string) => {
    setCurrentAnimation(type);
    setTimeout(() => setCurrentAnimation(null), 1000);
  };

  const toggleSound = () => {
    setProgress(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const toggleAnimations = () => {
    setProgress(prev => ({ ...prev, animationsEnabled: !prev.animationsEnabled }));
  };

  return (
    <div className="space-y-6 relative">
      {/* Level Up Animation */}
      {showLevelUpAnimation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 pointer-events-none">
          <div className="text-center animate-bounce">
            <Crown className="w-24 h-24 text-yellow-500 mx-auto mb-4 animate-spin" />
            <h2 className="text-4xl font-bold text-white mb-2">LEVEL UP!</h2>
            <p className="text-xl text-yellow-300">Level {progress.level} Reached!</p>
            <div className="flex justify-center mt-4">
              {[...Array(5)].map((_, i) => (
                <Sparkles 
                  key={i} 
                  className="w-8 h-8 text-yellow-400 animate-pulse mx-2" 
                  style={{ animationDelay: `${i * 0.2}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Perfect Lesson Animation */}
      {showPerfectAnimation && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 pointer-events-none">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-lg animate-bounce">
            <div className="flex items-center space-x-2">
              <Star className="w-6 h-6 fill-current" />
              <span className="font-bold">PERFECT!</span>
              <Star className="w-6 h-6 fill-current" />
            </div>
          </div>
        </div>
      )}

      {/* Streak Animation */}
      {showStreakAnimation && (
        <div className="fixed top-32 right-8 z-50 pointer-events-none">
          <div className="bg-gradient-to-r from-orange-400 to-red-500 text-white px-4 py-2 rounded-lg shadow-lg animate-pulse">
            <div className="flex items-center space-x-2">
              <Flame className="w-5 h-5" />
              <span className="font-bold">{progress.streak} Day Streak!</span>
            </div>
          </div>
        </div>
      )}

      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Progress & Feedback</h2>
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={toggleSound}
            className={progress.soundEnabled ? 'text-blue-600' : 'text-gray-400'}
          >
            {progress.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={toggleAnimations}
            className={progress.animationsEnabled ? 'text-purple-600' : 'text-gray-400'}
          >
            <Sparkles className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Progress Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className={`relative overflow-hidden ${currentAnimation === 'correct' ? 'animate-pulse bg-green-50' : ''}`}>
          <CardContent className="p-4 text-center">
            <div className="relative">
              <Crown className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              {showLevelUpAnimation && (
                <div className="absolute inset-0 bg-yellow-200 rounded-full animate-ping"></div>
              )}
            </div>
            <div className="text-2xl font-bold text-slate-800">Level {progress.level}</div>
            <Progress value={xpProgress} className="h-2 mt-2" />
            <p className="text-xs text-slate-600 mt-1">{progress.currentXp}/{xpForNextLevel} XP</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <CardContent className="p-4 text-center">
            <div className="flex justify-center mb-2">
              {[...Array(5)].map((_, i) => (
                <Heart 
                  key={i} 
                  className={`w-5 h-5 transition-all duration-300 ${
                    i < progress.hearts 
                      ? 'text-red-500 fill-current scale-110' 
                      : 'text-gray-300 scale-90'
                  } ${currentAnimation === 'incorrect' && i === progress.hearts ? 'animate-bounce' : ''}`} 
                />
              ))}
            </div>
            <div className="text-2xl font-bold text-red-600">{progress.hearts}/5</div>
            <p className="text-xs text-slate-600">Hearts</p>
            {progress.hearts < 5 && (
              <Button size="sm" variant="outline" className="mt-2" onClick={handleHeartRefill}>
                <RotateCcw className="w-3 h-3 mr-1" />
                Refill
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className={`relative ${showStreakAnimation ? 'animate-pulse bg-orange-50' : ''}`}>
          <CardContent className="p-4 text-center">
            <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2 animate-pulse" />
            <div className="text-2xl font-bold text-orange-600">{progress.streak}</div>
            <p className="text-xs text-slate-600">Day Streak</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={handleStreakContinue}>
              <Flame className="w-3 h-3 mr-1" />
              Continue
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Target className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-600">{accuracyRate}%</div>
            <p className="text-xs text-slate-600">Accuracy</p>
            <p className="text-xs text-slate-500 mt-1">{progress.correctAnswers}/{progress.totalQuestions}</p>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Demo Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="w-5 h-5 mr-2 text-blue-500" />
            Interactive Feedback Demo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-3">
            <Button 
              onClick={() => handleCorrectAnswer(15)} 
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Correct Answer
            </Button>
            
            <Button 
              onClick={handleIncorrectAnswer} 
              className="bg-red-600 hover:bg-red-700"
            >
              <XCircle className="w-4 h-4 mr-2" />
              Wrong Answer
            </Button>
            
            <Button 
              onClick={handlePerfectLesson} 
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              <Star className="w-4 h-4 mr-2" />
              Perfect Lesson
            </Button>
            
            <Button 
              onClick={handleLevelUp} 
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Crown className="w-4 h-4 mr-2" />
              Level Up
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentFeedback.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Try the demo buttons above to see feedback!</p>
            ) : (
              recentFeedback.map((feedback, index) => (
                <div 
                  key={index} 
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-500 ${
                    feedback.type === 'correct' ? 'bg-green-50 border-green-200' :
                    feedback.type === 'incorrect' ? 'bg-red-50 border-red-200' :
                    feedback.type === 'perfect' ? 'bg-yellow-50 border-yellow-200' :
                    feedback.type === 'levelUp' ? 'bg-purple-50 border-purple-200' :
                    feedback.type === 'streak' ? 'bg-orange-50 border-orange-200' :
                    'bg-blue-50 border-blue-200'
                  } ${index === 0 ? 'animate-in slide-in-from-top duration-500' : ''}`}
                >
                  <div className="flex items-center space-x-3">
                    {feedback.type === 'correct' && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                    {feedback.type === 'incorrect' && <XCircle className="w-5 h-5 text-red-500" />}
                    {feedback.type === 'perfect' && <Star className="w-5 h-5 text-yellow-500 fill-current" />}
                    {feedback.type === 'levelUp' && <Crown className="w-5 h-5 text-purple-500" />}
                    {feedback.type === 'streak' && <Flame className="w-5 h-5 text-orange-500" />}
                    {feedback.type === 'achievement' && <Trophy className="w-5 h-5 text-blue-500" />}
                    
                    <div>
                      <p className="font-medium text-slate-800">{feedback.message}</p>
                      {feedback.achievement && (
                        <p className="text-sm text-slate-600">Achievement: {feedback.achievement}</p>
                      )}
                    </div>
                  </div>
                  
                  {feedback.xpGained && (
                    <Badge className="bg-blue-100 text-blue-800">
                      +{feedback.xpGained} XP
                    </Badge>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Achievement Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Award className="w-5 h-5 mr-2 text-purple-500" />
            Achievement Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center justify-between mb-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <Badge variant="outline">3/{progress.perfectLessons >= 5 ? 5 : 5}</Badge>
              </div>
              <h4 className="font-semibold text-slate-800">Perfectionist</h4>
              <p className="text-sm text-slate-600">Complete 5 perfect lessons</p>
              <Progress value={(progress.perfectLessons / 5) * 100} className="h-1 mt-2" />
            </div>
            
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between mb-2">
                <Target className="w-5 h-5 text-green-500" />
                <Badge variant="outline">{accuracyRate}/90%</Badge>
              </div>
              <h4 className="font-semibold text-slate-800">Sharp Shooter</h4>
              <p className="text-sm text-slate-600">Maintain 90% accuracy</p>
              <Progress value={accuracyRate} className="h-1 mt-2" />
            </div>
            
            <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center justify-between mb-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <Badge variant="outline">{progress.streak}/30</Badge>
              </div>
              <h4 className="font-semibold text-slate-800">Dedication Master</h4>
              <p className="text-sm text-slate-600">Reach a 30-day streak</p>
              <Progress value={(progress.streak / 30) * 100} className="h-1 mt-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}