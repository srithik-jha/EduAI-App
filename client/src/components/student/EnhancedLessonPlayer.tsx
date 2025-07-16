import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Play, Pause, SkipForward, RotateCcw, Lightbulb, 
  Heart, Zap, Trophy, Clock, BookOpen, Star,
  CheckCircle, XCircle, Target, Brain
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import VideoGenerator from "./VideoGenerator";

interface LessonPlayerProps {
  pathId: number;
  topic: string;
  onComplete: (xp: number, eduCoins: number) => void;
}

interface QuestionData {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  hint?: string;
}

interface LessonSection {
  type: 'concept' | 'practice' | 'experiment' | 'writing';
  title: string;
  content?: string;
  problems?: QuestionData[];
  interactive?: any;
}

interface LessonContent {
  content?: {
    sections?: any[];
    title?: string;
  };
  topic?: string;
  adaptiveElements?: {
    hints?: any;
    extensions?: any;
  };
}

export default function EnhancedLessonPlayer({ pathId, topic, onComplete }: LessonPlayerProps) {
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [streak, setStreak] = useState(0);
  const [usedBoosts, setUsedBoosts] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);

  const queryClient = useQueryClient();

  const { data: lessonContent, isLoading } = useQuery<LessonContent>({
    queryKey: ["/api/lessons/content", pathId, topic],
    enabled: !!pathId && !!topic
  });

  const { data: userCurrency } = useQuery({
    queryKey: ["/api/users/currency"]
  });

  const { data: userInventory } = useQuery({
    queryKey: ["/api/users/inventory"]
  });

  const awardProgress = useMutation({
    mutationFn: (data: { xp: number; eduCoins: number; activity: string }) =>
      apiRequest("/api/users/award-progress", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/currency"] });
    }
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  if (isLoading || !lessonContent) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Brain className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-pulse" />
              <p className="text-lg font-semibold">Loading personalized lesson...</p>
              <p className="text-sm text-gray-600 mt-2">Preparing {topic} content</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const sections: LessonSection[] = lessonContent?.content?.sections || [];
  const currentSectionData = sections[currentSection];
  const hasBooster = (type: string) => Array.isArray(userInventory) && userInventory.some((item: any) => 
    item.shopItem?.itemData?.type === type && item.isActive
  );

  const handleAnswer = (answerIndex: number) => {
    if (selectedAnswer !== null) return;
    
    setSelectedAnswer(answerIndex);
    const currentProblem = currentSectionData.problems?.[currentQuestion];
    const isCorrect = answerIndex === currentProblem?.correct;
    
    if (isCorrect) {
      setScore(prev => prev + 10);
      setStreak(prev => prev + 1);
      
      // Award EduCoins for correct answers
      const coinsEarned = streak >= 3 ? 15 : 10; // Bonus for streaks
      awardProgress.mutate({
        xp: 25,
        eduCoins: coinsEarned,
        activity: `Correct answer: ${topic}`
      });
    } else {
      setHearts(prev => Math.max(0, prev - 1));
      setStreak(0);
    }
    
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    const hasMoreQuestions = currentSectionData.problems && currentQuestion < currentSectionData.problems.length - 1;
    const hasMoreSections = currentSection < sections.length - 1;
    
    if (hasMoreQuestions) {
      setCurrentQuestion(prev => prev + 1);
    } else if (hasMoreSections) {
      setCurrentSection(prev => prev + 1);
      setCurrentQuestion(0);
    } else {
      // Lesson complete
      const finalXP = score * 2 + streak * 5;
      const finalCoins = score + (streak >= 5 ? 50 : 20); // Streak bonus
      
      awardProgress.mutate({
        xp: finalXP,
        eduCoins: finalCoins,
        activity: `Completed lesson: ${topic}`
      });
      
      onComplete(finalXP, finalCoins);
      return;
    }
    
    setSelectedAnswer(null);
    setShowExplanation(false);
    setShowHint(false);
  };

  const useHintBoost = () => {
    if (hasBooster('hint') && !usedBoosts.includes('hint')) {
      setShowHint(true);
      setUsedBoosts(prev => [...prev, 'hint']);
    }
  };

  const useHeartRefill = () => {
    if (hasBooster('heart_refill') && !usedBoosts.includes('heart_refill')) {
      setHearts(5);
      setUsedBoosts(prev => [...prev, 'heart_refill']);
    }
  };

  const renderBoosterBar = () => (
    <div className="flex items-center space-x-2 mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border">
      <div className="flex items-center space-x-4 flex-1">
        <div className="flex items-center">
          <Heart className="w-4 h-4 text-red-500 mr-1" />
          <span className="font-semibold">{hearts}</span>
        </div>
        <div className="flex items-center">
          <Zap className="w-4 h-4 text-yellow-500 mr-1" />
          <span className="font-semibold">Streak: {streak}</span>
        </div>
        <div className="flex items-center">
          <Trophy className="w-4 h-4 text-orange-500 mr-1" />
          <span className="font-semibold">{score} XP</span>
        </div>
        <div className="flex items-center">
          <Clock className="w-4 h-4 text-blue-500 mr-1" />
          <span className="text-sm">{Math.floor(timeSpent / 60)}:{(timeSpent % 60).toString().padStart(2, '0')}</span>
        </div>
      </div>
      
      <div className="flex space-x-2">
        {hasBooster('hint') && !usedBoosts.includes('hint') && (
          <Button size="sm" variant="outline" onClick={useHintBoost}>
            <Lightbulb className="w-4 h-4 mr-1" />
            Hint
          </Button>
        )}
        {hasBooster('heart_refill') && hearts < 3 && !usedBoosts.includes('heart_refill') && (
          <Button size="sm" variant="outline" onClick={useHeartRefill}>
            <Heart className="w-4 h-4 mr-1" />
            Refill
          </Button>
        )}
      </div>
    </div>
  );

  const renderProgress = () => {
    const totalSteps = sections.reduce((acc, section) => 
      acc + (section.problems?.length || 1), 0
    );
    const currentStep = sections.slice(0, currentSection).reduce((acc, section) => 
      acc + (section.problems?.length || 1), 0
    ) + currentQuestion + 1;
    
    return (
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-lg">{lessonContent?.content?.title}</h3>
          <Badge variant="outline">
            {currentStep} / {totalSteps}
          </Badge>
        </div>
        <Progress value={(currentStep / totalSteps) * 100} className="h-2" />
      </div>
    );
  };

  const renderConceptSection = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <BookOpen className="w-5 h-5 mr-2 text-blue-500" />
          {currentSectionData.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700 mb-4 leading-relaxed">
          {currentSectionData.content}
        </p>
        
        {currentSectionData.interactive && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold mb-2 text-blue-800">Interactive Element</h4>
            <p className="text-blue-700">
              {currentSectionData.interactive.description || "Interactive content available"}
            </p>
          </div>
        )}
        
        <div className="flex justify-end mt-6">
          <Button onClick={nextQuestion}>
            Continue <SkipForward className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderPracticeSection = () => {
    const problems = currentSectionData.problems || [];
    const currentProblem = problems[currentQuestion];
    
    if (!currentProblem) return null;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2 text-green-500" />
            {currentSectionData.title}
            <Badge variant="secondary" className="ml-2">
              {currentQuestion + 1} / {problems.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <h4 className="text-lg font-semibold mb-4">{currentProblem.question}</h4>
            
            {showHint && currentProblem.hint && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center mb-2">
                  <Lightbulb className="w-4 h-4 text-yellow-600 mr-2" />
                  <span className="font-semibold text-yellow-800">Hint</span>
                </div>
                <p className="text-yellow-700">{currentProblem.hint}</p>
              </div>
            )}
            
            <div className="space-y-3">
              {currentProblem.options.map((option, index) => (
                <Button
                  key={index}
                  variant={selectedAnswer === index ? 
                    (index === currentProblem.correct ? "default" : "destructive") : 
                    "outline"
                  }
                  className={`w-full text-left justify-start h-auto p-4 ${
                    selectedAnswer !== null && index === currentProblem.correct ? 
                    "bg-green-100 border-green-500 hover:bg-green-100" : ""
                  }`}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                >
                  <div className="flex items-center w-full">
                    <span className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold mr-3">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1">{option}</span>
                    {selectedAnswer !== null && index === currentProblem.correct && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                    {selectedAnswer === index && index !== currentProblem.correct && (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </div>
          
          {showExplanation && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h5 className="font-semibold mb-2 text-blue-800">Explanation</h5>
              <p className="text-blue-700">{currentProblem.explanation}</p>
            </div>
          )}
          
          {selectedAnswer !== null && (
            <div className="flex justify-end">
              <Button onClick={nextQuestion}>
                {currentQuestion < problems.length - 1 || currentSection < sections.length - 1 ? 
                  "Next Question" : "Complete Lesson"
                }
                <SkipForward className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (hearts <= 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Heart className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h3 className="text-xl font-semibold mb-2">Out of Hearts!</h3>
          <p className="text-gray-600 mb-4">
            You need hearts to continue. Wait for them to refill or use a Heart Refill booster.
          </p>
          {hasBooster('heart_refill') && (
            <Button onClick={useHeartRefill}>
              <Heart className="w-4 h-4 mr-2" />
              Use Heart Refill
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Video Generator Modal Trigger */}
      <div className="flex justify-end mb-2">
        <VideoGenerator topic={topic} lessonId={pathId} lessonContent={lessonContent?.content?.title || topic} />
      </div>
      {renderBoosterBar()}
      {renderProgress()}
      
      <div className="flex items-center justify-between mb-4">
        <Button
          variant={isPlaying ? "secondary" : "default"}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
          {isPlaying ? "Pause" : "Play"}
        </Button>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
            <RotateCcw className="w-4 h-4 mr-1" />
            Restart
          </Button>
        </div>
      </div>
      
      {currentSectionData?.type === 'concept' && renderConceptSection()}
      {currentSectionData?.type === 'practice' && renderPracticeSection()}
    </div>
  );
}