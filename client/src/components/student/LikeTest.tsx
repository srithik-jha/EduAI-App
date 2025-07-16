

import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ThumbsUp, 
  ThumbsDown, 
  Star, 
  Target, 
  Trophy, 
  Brain, 
  CheckCircle, 
  XCircle,
  Loader2,
  RefreshCw,
  TrendingUp,
  BookOpen,
  Calculator,
  Palette,
  Globe,
  Music,
  Heart
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
}

interface TestResult {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  xpEarned: number;
  timeSpent: number;
  accuracy: number;
}

export default function LikeTest() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [testResults, setTestResults] = useState<TestResult | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [timeSpent, setTimeSpent] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  // Mock test questions with variety
  const mockQuestions: TestQuestion[] = [
    {
      id: "1",
      question: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correctAnswer: 2,
      explanation: "Paris is the capital and largest city of France.",
      subject: "Geography",
      difficulty: "easy",
      xpReward: 10
    },
    {
      id: "2",
      question: "Solve: 2x + 5 = 13",
      options: ["x = 3", "x = 4", "x = 5", "x = 6"],
      correctAnswer: 1,
      explanation: "2x + 5 = 13 → 2x = 8 → x = 4",
      subject: "Math",
      difficulty: "medium",
      xpReward: 15
    },
    {
      id: "3",
      question: "Which planet is closest to the Sun?",
      options: ["Venus", "Mercury", "Earth", "Mars"],
      correctAnswer: 1,
      explanation: "Mercury is the first planet from the Sun in our solar system.",
      subject: "Science",
      difficulty: "easy",
      xpReward: 10
    },
    {
      id: "4",
      question: "What is the past tense of 'go'?",
      options: ["goed", "went", "gone", "going"],
      correctAnswer: 1,
      explanation: "The past tense of 'go' is 'went'.",
      subject: "English",
      difficulty: "medium",
      xpReward: 15
    },
    {
      id: "5",
      question: "What is 15% of 200?",
      options: ["20", "25", "30", "35"],
      correctAnswer: 2,
      explanation: "15% of 200 = 0.15 × 200 = 30",
      subject: "Math",
      difficulty: "medium",
      xpReward: 15
    }
  ];

  const subjects = [
    { name: "Math", icon: <Calculator className="w-5 h-5" />, color: "text-blue-600" },
    { name: "Science", icon: <Globe className="w-5 h-5" />, color: "text-green-600" },
    { name: "English", icon: <BookOpen className="w-5 h-5" />, color: "text-purple-600" },
    { name: "Geography", icon: <Globe className="w-5 h-5" />, color: "text-orange-600" },
    { name: "Art", icon: <Palette className="w-5 h-5" />, color: "text-pink-600" },
    { name: "Music", icon: <Music className="w-5 h-5" />, color: "text-yellow-600" }
  ];

  const currentQuestion = mockQuestions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === mockQuestions.length - 1;

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (testStarted && !testCompleted) {
      interval = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [testStarted, testCompleted]);

  // Submit answer mutation
  const submitAnswerMutation = useMutation({
    mutationFn: async (answerData: any) => {
      try {
        const response = await fetch(`/api/student/${user?.id}/test-answer`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(answerData)
        });
        
        if (!response.ok) {
          throw new Error('Failed to submit answer');
        }
        
        return await response.json();
      } catch (error) {
        console.error("Answer submission error:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Update XP and progress
      queryClient.invalidateQueries({ queryKey: ["student-progress", user?.id] });
      
      if (selectedAnswer === currentQuestion.correctAnswer) {
        setCorrectAnswers(prev => prev + 1);
        toast({
          title: "Correct!",
          description: `+${currentQuestion.xpReward} XP earned!`,
        });
      } else {
        toast({
          title: "Incorrect",
          description: "Keep trying! Learning is a process.",
          variant: "destructive",
        });
      }

      setShowExplanation(true);
      
      setTimeout(() => {
        setShowExplanation(false);
        setSelectedAnswer(null);
        
        if (isLastQuestion) {
          completeTest();
        } else {
          setCurrentQuestionIndex(prev => prev + 1);
        }
      }, 2000);
    },
    onError: (error) => {
      console.error("Answer submission failed:", error);
      toast({
        title: "Error",
        description: "Failed to submit answer. Please try again.",
        variant: "destructive",
      });
    }
  });

  const startTest = (subject: string) => {
    setSelectedSubject(subject);
    setTestStarted(true);
    setTestCompleted(false);
    setCurrentQuestionIndex(0);
    setTimeSpent(0);
    setCorrectAnswers(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
  };

  const submitAnswer = () => {
    if (selectedAnswer === null) {
      toast({
        title: "No Answer Selected",
        description: "Please select an answer before submitting.",
        variant: "destructive",
      });
      return;
    }

    const answerData = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: selectedAnswer === currentQuestion.correctAnswer,
      xpReward: currentQuestion.xpReward,
      timeSpent: timeSpent,
      subject: selectedSubject,
      studentId: user?.id
    };

    submitAnswerMutation.mutate(answerData);
  };

  const completeTest = () => {
    const totalQuestions = mockQuestions.length;
    const score = (correctAnswers / totalQuestions) * 100;
    const totalXP = mockQuestions.reduce((sum, q) => sum + q.xpReward, 0);
    const earnedXP = Math.round(totalXP * (correctAnswers / totalQuestions));

    const results: TestResult = {
      score,
      totalQuestions,
      correctAnswers,
      xpEarned: earnedXP,
      timeSpent,
      accuracy: (correctAnswers / totalQuestions) * 100
    };

    setTestResults(results);
    setTestCompleted(true);
    setTestStarted(false);

    // Update student progress
    queryClient.invalidateQueries({ queryKey: ["student-dashboard", user?.id] });
  };

  const resetTest = () => {
    setTestStarted(false);
    setTestCompleted(false);
    setTestResults(null);
    setCurrentQuestionIndex(0);
    setTimeSpent(0);
    setCorrectAnswers(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setSelectedSubject("");
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <Star className="w-4 h-4" />;
      case 'medium': return <Target className="w-4 h-4" />;
      case 'hard': return <Trophy className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  if (!testStarted && !testCompleted) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Skill Review & XP Boost</h1>
          <p className="text-slate-600">Test your knowledge and earn XP to level up!</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <Card key={subject.name} className="edu-card cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => startTest(subject.name)}>
              <CardContent className="p-6 text-center">
                <div className={`mx-auto mb-4 ${subject.color}`}>
                  {subject.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{subject.name}</h3>
                <p className="text-sm text-slate-600 mb-4">
                  Test your {subject.name.toLowerCase()} skills and earn XP
                </p>
                <Badge variant="outline" className="text-xs">
                  +10-15 XP per question
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8">
          <Card className="edu-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                How it works
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                    <BookOpen className="w-6 h-6 text-blue-600" />
                  </div>
                  <h4 className="font-medium mb-1">Choose Subject</h4>
                  <p className="text-sm text-slate-600">Pick a subject to test your skills</p>
                </div>
                <div className="text-center">
                  <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                    <Brain className="w-6 h-6 text-green-600" />
                  </div>
                  <h4 className="font-medium mb-1">Answer Questions</h4>
                  <p className="text-sm text-slate-600">Solve problems and learn from explanations</p>
                </div>
                <div className="text-center">
                  <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                  <h4 className="font-medium mb-1">Earn XP</h4>
                  <p className="text-sm text-slate-600">Gain experience points and level up</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (testCompleted && testResults) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Test Complete!</h1>
          <p className="text-slate-600">Great job completing the {selectedSubject} test</p>
        </div>

        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Your Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{testResults.score}%</div>
                  <div className="text-sm text-slate-600">Score</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">+{testResults.xpEarned}</div>
                  <div className="text-sm text-slate-600">XP Earned</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Correct Answers</span>
                  <span className="font-medium">{testResults.correctAnswers}/{testResults.totalQuestions}</span>
                </div>
                <div className="flex justify-between">
                  <span>Accuracy</span>
                  <span className="font-medium">{testResults.accuracy.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Time Spent</span>
                  <span className="font-medium">{Math.floor(testResults.timeSpent / 60)}:{(testResults.timeSpent % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>

              <Progress value={testResults.accuracy} className="h-3" />

              <div className="flex gap-3">
                <Button onClick={resetTest} className="flex-1">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={resetTest} variant="outline" className="flex-1">
                  <BookOpen className="w-4 h-4 mr-2" />
                  New Subject
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-slate-800">{selectedSubject} Test</h1>
          <Badge variant="outline">
            Question {currentQuestionIndex + 1} of {mockQuestions.length}
          </Badge>
        </div>
        <Progress value={((currentQuestionIndex + 1) / mockQuestions.length) * 100} className="h-2" />
      </div>

      <Card className="edu-card">
        <CardContent className="p-6">
          <div className="space-y-6">
            {/* Question Header */}
            <div className="flex items-center justify-between">
              <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                <div className="flex items-center gap-1">
                  {getDifficultyIcon(currentQuestion.difficulty)}
                  {currentQuestion.difficulty}
                </div>
              </Badge>
              <div className="text-sm text-slate-500">
                +{currentQuestion.xpReward} XP
              </div>
            </div>

            {/* Question */}
            <div>
              <h3 className="text-lg font-medium mb-4">{currentQuestion.question}</h3>
              
              {/* Answer Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAnswer(index)}
                    disabled={showExplanation}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-colors ${
                      selectedAnswer === index
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    } ${
                      showExplanation && index === currentQuestion.correctAnswer
                        ? 'border-green-500 bg-green-50'
                        : ''
                    } ${
                      showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer
                        ? 'border-red-500 bg-red-50'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedAnswer === index
                          ? 'border-blue-500 bg-blue-500 text-white'
                          : 'border-slate-300'
                      }`}>
                        {showExplanation && index === currentQuestion.correctAnswer && (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        {showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer && (
                          <XCircle className="w-4 h-4" />
                        )}
                        {!showExplanation && selectedAnswer === index && (
                          <div className="w-2 h-2 bg-white rounded-full" />
                        )}
                      </div>
                      <span className="font-medium">{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Explanation */}
            {showExplanation && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Explanation</h4>
                <p className="text-blue-700">{currentQuestion.explanation}</p>
              </div>
            )}

            {/* Submit Button */}
            {!showExplanation && (
              <Button 
                onClick={submitAnswer}
                disabled={selectedAnswer === null || submitAnswerMutation.isPending}
                className="w-full"
              >
                {submitAnswerMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ThumbsUp className="w-4 h-4 mr-2" />
                    Submit Answer
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 